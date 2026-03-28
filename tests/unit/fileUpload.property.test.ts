// Property-based tests for file upload
// Feature: insurance-portal, Property 2: File upload success

import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import { uploadFile, uploadAgentDocument } from '@/lib/storage';
import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * **Validates: Requirements 1.2**
 * 
 * Property 2: File Upload Success
 * 
 * For any valid file (meeting size and type constraints), uploading to the
 * document storage system should succeed and return a valid URL that can be
 * used to retrieve the file.
 */
describe('Feature: insurance-portal, Property 2: File upload success', () => {
  // Mock Supabase client
  let mockSupabaseClient: SupabaseClient;

  beforeEach(() => {
    // Create a mock Supabase client
    mockSupabaseClient = {
      storage: {
        from: vi.fn((bucket: string) => ({
          upload: vi.fn(async (path: string, file: File) => ({
            data: { path },
            error: null,
          })),
          getPublicUrl: vi.fn((path: string) => ({
            data: { publicUrl: `https://example.com/storage/${path}` },
          })),
          createSignedUrl: vi.fn(async (path: string, expiresIn: number) => ({
            data: { signedUrl: `https://example.com/storage/signed/${path}?expires=${expiresIn}` },
            error: null,
          })),
        })),
      },
    } as any;
  });

  it('should successfully upload valid files and return retrievable URLs', async () => {
    // Generator for valid file properties
    const validFileArbitrary = fc.record({
      // File name components
      baseName: fc.stringMatching(/^[a-zA-Z0-9_-]{1,50}$/),
      // File content (small size for testing)
      contentSize: fc.integer({ min: 100, max: 1024 * 100 }), // 100 bytes to 100KB
      // Path components
      agentId: fc.uuid(),
      documentType: fc.constantFrom('eo_certificate', 'license', 'appointment'),
    });

    await fc.assert(
      fc.asyncProperty(validFileArbitrary, async ({ baseName, contentSize, agentId, documentType }) => {
        // Create a valid PDF file (mock)
        const pdfContent = new Uint8Array(contentSize).fill(0x25); // Fill with '%' (PDF marker)
        const blob = new Blob([pdfContent], { type: 'application/pdf' });
        const file = new File([blob], `${baseName}.pdf`, { type: 'application/pdf' });

        // Construct upload path
        const timestamp = Date.now();
        const path = `test/${agentId}/${documentType}_${timestamp}.pdf`;

        // Upload the file with mock client
        const uploadResult = await uploadFile(file, path, { 
          bucket: 'documents',
          client: mockSupabaseClient 
        });

        // Property: Valid files should upload successfully
        expect(uploadResult.success).toBe(true);
        expect(uploadResult.data).toBeDefined();
        
        if (uploadResult.success && uploadResult.data) {
          const { url, path: uploadedPath } = uploadResult.data;
          
          // Property: Upload should return a valid URL
          expect(url).toBeDefined();
          expect(typeof url).toBe('string');
          expect(url.length).toBeGreaterThan(0);
          
          // Property: URL should be a valid HTTP/HTTPS URL
          expect(url.startsWith('http://') || url.startsWith('https://')).toBe(true);
          
          // Property: Upload should return the path
          expect(uploadedPath).toBeDefined();
          expect(typeof uploadedPath).toBe('string');
          expect(uploadedPath.length).toBeGreaterThan(0);
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should successfully upload agent documents with proper path structure', async () => {
    // Generator for agent document uploads
    const agentDocumentArbitrary = fc.record({
      agentId: fc.uuid(),
      documentType: fc.constantFrom('eo_certificate', 'license', 'appointment_letter'),
      contentSize: fc.integer({ min: 1024, max: 1024 * 50 }), // 1KB to 50KB
    });

    await fc.assert(
      fc.asyncProperty(agentDocumentArbitrary, async ({ agentId, documentType, contentSize }) => {
        // Create a valid PDF file
        const pdfContent = new Uint8Array(contentSize).fill(0x25);
        const blob = new Blob([pdfContent], { type: 'application/pdf' });
        const file = new File([blob], `${documentType}.pdf`, { type: 'application/pdf' });

        // Upload using the agent document helper with mock client
        const uploadResult = await uploadAgentDocument(file, agentId, documentType, mockSupabaseClient);

        // Property: Agent document uploads should succeed
        expect(uploadResult.success).toBe(true);
        
        if (uploadResult.success && uploadResult.data) {
          const { url, path } = uploadResult.data;

          // Property: Path should include agent ID
          expect(path).toContain(agentId);
          
          // Property: Path should include document type
          expect(path).toContain(documentType);
          
          // Property: URL should be valid
          expect(url).toBeDefined();
          expect(url.startsWith('http')).toBe(true);
        }
      }),
      { numRuns: 100 }
    );
  });

  it('should reject files that exceed size limits', async () => {
    // Generator for oversized files
    const oversizedFileArbitrary = fc.record({
      // Size exceeding the 10MB limit (10 * 1024 * 1024 bytes)
      contentSize: fc.integer({ min: 11 * 1024 * 1024, max: 15 * 1024 * 1024 }),
      agentId: fc.uuid(),
    });

    await fc.assert(
      fc.asyncProperty(oversizedFileArbitrary, async ({ contentSize, agentId }) => {
        // Create an oversized file
        const content = new Uint8Array(contentSize).fill(0x25);
        const blob = new Blob([content], { type: 'application/pdf' });
        const file = new File([blob], 'oversized.pdf', { type: 'application/pdf' });

        const path = `test/${agentId}/oversized_${Date.now()}.pdf`;

        // Attempt to upload with mock client
        const uploadResult = await uploadFile(file, path, { client: mockSupabaseClient });

        // Property: Oversized files should be rejected
        expect(uploadResult.success).toBe(false);
        expect(uploadResult.error).toBeDefined();
        expect(uploadResult.error!.toLowerCase()).toContain('size');
      }),
      { numRuns: 50 } // Fewer runs for large file tests
    );
  });

  it('should reject files with invalid types', async () => {
    // Generator for invalid file types
    const invalidFileTypeArbitrary = fc.record({
      contentSize: fc.integer({ min: 100, max: 1024 * 10 }),
      mimeType: fc.constantFrom(
        'text/plain',
        'image/jpeg',
        'image/png',
        'application/zip',
        'application/javascript',
        'text/html'
      ),
      extension: fc.constantFrom('txt', 'jpg', 'png', 'zip', 'js', 'html'),
      agentId: fc.uuid(),
    });

    await fc.assert(
      fc.asyncProperty(invalidFileTypeArbitrary, async ({ contentSize, mimeType, extension, agentId }) => {
        // Create a file with invalid type
        const content = new Uint8Array(contentSize).fill(0x00);
        const blob = new Blob([content], { type: mimeType });
        const file = new File([blob], `document.${extension}`, { type: mimeType });

        const path = `test/${agentId}/invalid_${Date.now()}.${extension}`;

        // Attempt to upload with mock client
        const uploadResult = await uploadFile(file, path, { client: mockSupabaseClient });

        // Property: Invalid file types should be rejected
        expect(uploadResult.success).toBe(false);
        expect(uploadResult.error).toBeDefined();
        const errorLower = uploadResult.error!.toLowerCase();
        expect(
          errorLower.includes('type') ||
          errorLower.includes('format') ||
          errorLower.includes('pdf')
        ).toBe(true);
      }),
      { numRuns: 100 }
    );
  });
});
