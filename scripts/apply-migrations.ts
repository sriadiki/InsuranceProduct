#!/usr/bin/env tsx
/**
 * Apply database migrations programmatically
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

// Load environment variables
const envPath = path.join(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach((line) => {
    const [key, ...valueParts] = line.split('=');
    if (key && valueParts.length > 0) {
      process.env[key.trim()] = valueParts.join('=').trim();
    }
  });
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function applyMigration(filename: string) {
  console.log(`\n📝 Applying migration: ${filename}`);
  
  const migrationPath = path.join(process.cwd(), 'supabase', 'migrations', filename);
  
  if (!fs.existsSync(migrationPath)) {
    console.error(`❌ Migration file not found: ${filename}`);
    return false;
  }
  
  const sql = fs.readFileSync(migrationPath, 'utf-8');
  
  try {
    const { error } = await supabase.rpc('exec_sql', { sql_string: sql });
    
    if (error) {
      // Try direct execution via REST API
      const response = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': supabaseServiceKey,
          'Authorization': `Bearer ${supabaseServiceKey}`,
        },
        body: JSON.stringify({ sql_string: sql }),
      });
      
      if (!response.ok) {
        // If RPC doesn't work, we need to use the SQL editor or CLI
        console.log('⚠️  Cannot apply migrations programmatically.');
        console.log('   Please apply migrations manually:');
        console.log('   1. Go to Supabase Dashboard > SQL Editor');
        console.log(`   2. Copy and paste the contents of: ${filename}`);
        console.log('   3. Click "Run"');
        return false;
      }
    }
    
    console.log(`✅ Migration applied: ${filename}`);
    return true;
  } catch (error) {
    console.error(`❌ Error applying migration: ${error}`);
    return false;
  }
}

async function main() {
  console.log('🚀 Applying Database Migrations\n');
  console.log('='.repeat(60));
  
  const migrations = [
    '20240101000000_initial_schema.sql',
    '20240101000001_rls_policies.sql',
    '20240101000002_storage_buckets.sql',
  ];
  
  console.log('\n⚠️  Note: Supabase does not support programmatic SQL execution via the client library.');
  console.log('   Migrations must be applied manually through the Supabase Dashboard.\n');
  
  console.log('📋 To apply migrations:');
  console.log('   1. Go to: https://supabase.com/dashboard/project/gbrmkyidfhiutjrooacr/sql');
  console.log('   2. For each migration file below, copy its contents and run in SQL Editor:\n');
  
  migrations.forEach((migration, index) => {
    console.log(`   ${index + 1}. supabase/migrations/${migration}`);
  });
  
  console.log('\n='.repeat(60));
  console.log('\n✅ After applying migrations, run: npm test\n');
}

main().catch((error) => {
  console.error('❌ Script error:', error);
  process.exit(1);
});
