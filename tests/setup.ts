// Test setup file - loads environment variables for tests
import { config } from 'dotenv';
import path from 'path';

// Load .env.local file for tests
config({ path: path.resolve(__dirname, '../.env.local') });

// Set test environment variables if not already set
if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://gbrmkyidfhiutjrooacr.supabase.co';
}

if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdicm1reWlkZmhpdXRqcm9vYWNyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ2NjY1NzQsImV4cCI6MjA5MDI0MjU3NH0.dNi3WnlFu8fhRrdNMn7l2fod0D78Hrc7sTHZ1d8dCFI';
}

if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdicm1reWlkZmhpdXRqcm9vYWNyIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NDY2NjU3NCwiZXhwIjoyMDkwMjQyNTc0fQ.bZFePBqCmc6RfL5qfpsbyafxegDO1oiJob7Vz_GrIuk';
}
