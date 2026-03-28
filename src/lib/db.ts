// Database helper utilities

import { createServerClient } from './supabase';
import type { Result } from '@/types/common';

/**
 * Execute a database query with error handling
 */
export async function executeQuery<T>(
  queryFn: () => Promise<{ data: T | null; error: any }>
): Promise<Result<T>> {
  try {
    const { data, error } = await queryFn();

    if (error) {
      console.error('Database error:', error);
      return {
        success: false,
        error: error.message || 'Database operation failed',
      };
    }

    if (!data) {
      return {
        success: false,
        error: 'No data returned',
      };
    }

    return {
      success: true,
      data,
    };
  } catch (error) {
    console.error('Unexpected error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred',
    };
  }
}

/**
 * Execute a database mutation (insert, update, delete) with error handling
 */
export async function executeMutation<T>(
  mutationFn: () => Promise<{ data: T | null; error: any }>
): Promise<Result<T>> {
  return executeQuery(mutationFn);
}

/**
 * Get a single record by ID
 */
export async function getById<T>(
  table: string,
  id: string,
  select = '*'
): Promise<Result<T>> {
  const supabase = createServerClient();
  return executeQuery(async () =>
    supabase.from(table).select(select).eq('id', id).single()
  );
}

/**
 * Get multiple records with optional filtering
 */
export async function getMany<T>(
  table: string,
  options?: {
    select?: string;
    filters?: Record<string, any>;
    orderBy?: { column: string; ascending?: boolean };
    limit?: number;
    offset?: number;
  }
): Promise<Result<T[]>> {
  const supabase = createServerClient();

  return executeQuery(async () => {
    let query = supabase.from(table).select(options?.select || '*');

    // Apply filters
    if (options?.filters) {
      Object.entries(options.filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          query = query.eq(key, value);
        }
      });
    }

    // Apply ordering
    if (options?.orderBy) {
      query = query.order(options.orderBy.column, {
        ascending: options.orderBy.ascending ?? true,
      });
    }

    // Apply pagination
    if (options?.limit) {
      query = query.limit(options.limit);
    }
    if (options?.offset) {
      query = query.range(options.offset, options.offset + (options.limit || 10) - 1);
    }

    return query;
  });
}

/**
 * Create a new record
 */
export async function create<T>(
  table: string,
  data: Partial<T>
): Promise<Result<T>> {
  const supabase = createServerClient();
  return executeMutation(async () =>
    supabase.from(table).insert(data).select().single()
  );
}

/**
 * Update a record by ID
 */
export async function update<T>(
  table: string,
  id: string,
  data: Partial<T>
): Promise<Result<T>> {
  const supabase = createServerClient();
  return executeMutation(async () =>
    supabase.from(table).update(data).eq('id', id).select().single()
  );
}

/**
 * Delete a record by ID
 */
export async function deleteById(
  table: string,
  id: string
): Promise<Result<void>> {
  const supabase = createServerClient();
  return executeMutation(async () =>
    supabase.from(table).delete().eq('id', id)
  );
}

/**
 * Check if a record exists
 */
export async function exists(
  table: string,
  filters: Record<string, any>
): Promise<boolean> {
  const supabase = createServerClient();
  let query = supabase.from(table).select('id', { count: 'exact', head: true });

  Object.entries(filters).forEach(([key, value]) => {
    query = query.eq(key, value);
  });

  const { count } = await query;
  return (count || 0) > 0;
}

/**
 * Count records with optional filtering
 */
export async function count(
  table: string,
  filters?: Record<string, any>
): Promise<number> {
  const supabase = createServerClient();
  let query = supabase.from(table).select('*', { count: 'exact', head: true });

  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        query = query.eq(key, value);
      }
    });
  }

  const { count: recordCount } = await query;
  return recordCount || 0;
}
