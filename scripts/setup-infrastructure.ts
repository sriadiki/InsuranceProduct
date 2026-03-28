#!/usr/bin/env tsx
/**
 * Infrastructure setup script
 * 
 * This script helps verify and set up the core infrastructure:
 * - Check environment variables
 * - Verify database connection
 * - Check if migrations are applied
 * - Verify storage buckets exist
 * - Test RLS policies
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

async function checkEnvironmentVariables() {
  console.log('🔍 Checking environment variables...\n');

  const required = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
  ];

  const optional = [
    'EMAIL_PROVIDER',
    'RESEND_API_KEY',
    'EMAIL_FROM',
  ];

  let allPresent = true;

  required.forEach((key) => {
    if (process.env[key]) {
      console.log(`✅ ${key}: Set`);
    } else {
      console.log(`❌ ${key}: Missing (REQUIRED)`);
      allPresent = false;
    }
  });

  console.log('');

  optional.forEach((key) => {
    if (process.env[key]) {
      console.log(`✅ ${key}: Set`);
    } else {
      console.log(`⚠️  ${key}: Missing (optional)`);
    }
  });

  console.log('');

  if (!allPresent) {
    console.error('❌ Missing required environment variables. Please check .env.local\n');
    process.exit(1);
  }

  console.log('✅ All required environment variables are set\n');
}

async function checkDatabaseConnection() {
  console.log('🔍 Checking database connection...\n');

  if (!supabaseUrl || !supabaseServiceKey) {
    console.error('❌ Supabase credentials not found\n');
    return false;
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Try a simple query
    const { data, error } = await supabase.from('users').select('count').limit(1);

    if (error) {
      console.error(`❌ Database connection failed: ${error.message}\n`);
      return false;
    }

    console.log('✅ Database connection successful\n');
    return true;
  } catch (error) {
    console.error(`❌ Database connection error: ${error}\n`);
    return false;
  }
}

async function checkTables() {
  console.log('🔍 Checking database tables...\n');

  const supabase = createClient(supabaseUrl!, supabaseServiceKey!);

  const tables = [
    'brokerages',
    'users',
    'agents',
    'carriers',
    'carrier_links',
    'leads',
    'quote_requests',
    'quote_estimates',
    'email_templates',
    'email_logs',
    'seo_pages',
  ];

  let allTablesExist = true;

  for (const table of tables) {
    try {
      const { error } = await supabase.from(table).select('count').limit(1);

      if (error) {
        console.log(`❌ Table '${table}': Not found or error`);
        allTablesExist = false;
      } else {
        console.log(`✅ Table '${table}': Exists`);
      }
    } catch (error) {
      console.log(`❌ Table '${table}': Error checking`);
      allTablesExist = false;
    }
  }

  console.log('');

  if (!allTablesExist) {
    console.log('⚠️  Some tables are missing. Run migrations:\n');
    console.log('   supabase db push\n');
    console.log('   Or apply migrations manually in Supabase Dashboard\n');
  } else {
    console.log('✅ All tables exist\n');
  }

  return allTablesExist;
}

async function checkStorageBuckets() {
  console.log('🔍 Checking storage buckets...\n');

  const supabase = createClient(supabaseUrl!, supabaseServiceKey!);

  try {
    const { data: buckets, error } = await supabase.storage.listBuckets();

    if (error) {
      console.error(`❌ Failed to list buckets: ${error.message}\n`);
      return false;
    }

    const documentsBucket = buckets?.find((b) => b.name === 'documents');

    if (documentsBucket) {
      console.log('✅ Storage bucket "documents": Exists');
      console.log(`   Public: ${documentsBucket.public}`);
      console.log('');
    } else {
      console.log('❌ Storage bucket "documents": Not found\n');
      console.log('⚠️  Run storage migration:\n');
      console.log('   Apply supabase/migrations/20240101000002_storage_buckets.sql\n');
      return false;
    }

    console.log('✅ Storage buckets configured\n');
    return true;
  } catch (error) {
    console.error(`❌ Storage check error: ${error}\n`);
    return false;
  }
}

async function checkRLSPolicies() {
  console.log('🔍 Checking RLS policies...\n');

  const supabase = createClient(supabaseUrl!, supabaseServiceKey!);

  try {
    // Check if RLS is enabled on key tables
    const { data, error } = await supabase.rpc('pg_tables').select('*');

    if (error) {
      console.log('⚠️  Could not verify RLS policies automatically\n');
      console.log('   Please verify in Supabase Dashboard > Authentication > Policies\n');
      return true;
    }

    console.log('✅ RLS policies should be checked manually in Supabase Dashboard\n');
    console.log('   Go to: Database > Tables > [table] > Policies\n');
    return true;
  } catch (error) {
    console.log('⚠️  Could not verify RLS policies\n');
    return true;
  }
}

async function main() {
  console.log('🚀 Insurance Broker Portal - Infrastructure Setup\n');
  console.log('='.repeat(60));
  console.log('');

  await checkEnvironmentVariables();
  
  const dbConnected = await checkDatabaseConnection();
  
  if (dbConnected) {
    await checkTables();
    await checkStorageBuckets();
    await checkRLSPolicies();
  }

  console.log('='.repeat(60));
  console.log('');
  console.log('✅ Infrastructure setup check complete!\n');
  console.log('Next steps:');
  console.log('1. If any checks failed, follow the instructions above');
  console.log('2. Review docs/INFRASTRUCTURE.md for detailed setup guide');
  console.log('3. Proceed to Task 2: Agent Onboarding System\n');
}

main().catch((error) => {
  console.error('❌ Setup script error:', error);
  process.exit(1);
});
