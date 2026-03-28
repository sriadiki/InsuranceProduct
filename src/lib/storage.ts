// Storage helper utilities for Supabase Storage

import { createServerClient, createPublicClient } from './supabase';
import { validateFileUpload } from './validators';
import { env } from '@/config/env';
import type { Result } from '@/types/common';
import type { SupabaseClient } from '@supabase/supabase-js';

const DOCUMENTS_BUCKET = 'documents';

/**
 * Upload a file to Supabase Storage
 */
export async function uploadFile(
  file: File,
  path: string,
  options?: {
    bucket?: string;
    upsert?: boolean;
    client?: SupabaseClient;
  }
): Promise<Result<{ url: string; path: string }>> {
  try {
    // Validate file
    const validation = validateFileUpload(
      file,
      env.fileUpload.maxSizeMB,
      env.fileUpload.allowedTypes
    );

    if (!validation.valid) {
      return {
        success: false,
        error: validation.error,
      };
    }

    const supabase = options?.client || createServerClient();
    const bucket = options?.bucket || DOCUMENTS_BUCKET;

    // Upload file
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file, {
        upsert: options?.upsert || false,
        contentType: file.type,
      });

    if (error) {
      console.error('Storage upload error:', error);
      return {
        success: false,
        error: error.message || 'Failed to upload file',
      };
    }

    // Get public URL
    const {
      data: { publicUrl },
    } = supabase.storage.from(bucket).getPublicUrl(data.path);

    return {
      success: true,
      data: {
        url: publicUrl,
        path: data.path,
      },
    };
  } catch (error) {
    console.error('Unexpected upload error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred',
    };
  }
}

/**
 * Upload a document for an agent (E&O certificate, etc.)
 */
export async function uploadAgentDocument(
  file: File,
  agentId: string,
  documentType: string,
  client?: SupabaseClient
): Promise<Result<{ url: string; path: string }>> {
  const timestamp = Date.now();
  const fileName = `${documentType}_${timestamp}.pdf`;
  const path = `${agentId}/${fileName}`;

  return uploadFile(file, path, { client });
}

/**
 * Delete a file from Supabase Storage
 */
export async function deleteFile(
  path: string,
  bucket: string = DOCUMENTS_BUCKET,
  client?: SupabaseClient
): Promise<Result<void>> {
  try {
    const supabase = client || createServerClient();

    const { error } = await supabase.storage.from(bucket).remove([path]);

    if (error) {
      console.error('Storage delete error:', error);
      return {
        success: false,
        error: error.message || 'Failed to delete file',
      };
    }

    return {
      success: true,
    };
  } catch (error) {
    console.error('Unexpected delete error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred',
    };
  }
}

/**
 * Get a signed URL for a private file
 */
export async function getSignedUrl(
  path: string,
  expiresIn: number = 3600,
  bucket: string = DOCUMENTS_BUCKET,
  client?: SupabaseClient
): Promise<Result<string>> {
  try {
    const supabase = client || createServerClient();

    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, expiresIn);

    if (error) {
      console.error('Storage signed URL error:', error);
      return {
        success: false,
        error: error.message || 'Failed to generate signed URL',
      };
    }

    return {
      success: true,
      data: data.signedUrl,
    };
  } catch (error) {
    console.error('Unexpected signed URL error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred',
    };
  }
}

/**
 * List files in a directory
 */
export async function listFiles(
  path: string,
  bucket: string = DOCUMENTS_BUCKET
): Promise<Result<Array<{ name: string; id: string; updated_at: string; size: number }>>> {
  try {
    const supabase = createServerClient();

    const { data, error } = await supabase.storage.from(bucket).list(path);

    if (error) {
      console.error('Storage list error:', error);
      return {
        success: false,
        error: error.message || 'Failed to list files',
      };
    }

    return {
      success: true,
      data: data || [],
    };
  } catch (error) {
    console.error('Unexpected list error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred',
    };
  }
}

/**
 * Check if a file exists
 */
export async function fileExists(
  path: string,
  bucket: string = DOCUMENTS_BUCKET
): Promise<boolean> {
  try {
    const supabase = createServerClient();

    const { data, error } = await supabase.storage.from(bucket).list(path);

    return !error && data && data.length > 0;
  } catch (error) {
    console.error('File exists check error:', error);
    return false;
  }
}

/**
 * Get file metadata
 */
export async function getFileMetadata(
  path: string,
  bucket: string = DOCUMENTS_BUCKET
): Promise<Result<{ size: number; mimetype: string; lastModified: Date }>> {
  try {
    const supabase = createServerClient();

    // Download file to get metadata (head request)
    const { data, error } = await supabase.storage.from(bucket).download(path);

    if (error) {
      console.error('Storage metadata error:', error);
      return {
        success: false,
        error: error.message || 'Failed to get file metadata',
      };
    }

    return {
      success: true,
      data: {
        size: data.size,
        mimetype: data.type,
        lastModified: new Date(data.lastModified),
      },
    };
  } catch (error) {
    console.error('Unexpected metadata error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred',
    };
  }
}
