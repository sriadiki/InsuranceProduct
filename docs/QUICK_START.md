# Quick Start Guide

This guide will help you get the Insurance Broker Portal up and running quickly.

## Prerequisites

- Node.js 18+ installed
- Supabase account and project created
- Email service account (Resend or SendGrid) - optional for development

## Setup Steps

### 1. Clone and Install

```bash
# Install dependencies
npm install
```

### 2. Configure Environment Variables

Copy the example environment file:

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

**Where to find these values:**
1. Go to your Supabase project dashboard
2. Click "Settings" → "API"
3. Copy the URL and keys

### 3. Run Database Migrations

Apply the database schema:

```bash
# Using Supabase CLI (recommended)
supabase db push

# Or manually:
# 1. Go to Supabase Dashboard → SQL Editor
# 2. Run each migration file in order:
#    - supabase/migrations/20240101000000_initial_schema.sql
#    - supabase/migrations/20240101000001_rls_policies.sql
#    - supabase/migrations/20240101000002_storage_buckets.sql
```

### 4. Verify Setup

Run the setup verification script:

```bash
npm run setup:verify
# or
npx tsx scripts/setup-infrastructure.ts
```

This will check:
- ✅ Environment variables
- ✅ Database connection
- ✅ Tables exist
- ✅ Storage buckets configured

### 5. Start Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## Project Structure

```
insurance-portal/
├── src/
│   ├── app/              # Next.js App Router pages
│   │   ├── (auth)/       # Authentication pages
│   │   ├── (dashboard)/  # Protected dashboard pages
│   │   ├── (marketing)/  # Public marketing pages
│   │   └── api/          # API routes
│   ├── components/       # React components
│   ├── lib/              # Utility libraries
│   │   ├── auth.ts       # Authentication helpers
│   │   ├── db.ts         # Database helpers
│   │   ├── storage.ts    # File storage helpers
│   │   ├── supabase.ts   # Supabase client
│   │   └── validators.ts # Input validation
│   ├── types/            # TypeScript type definitions
│   ├── config/           # Configuration files
│   └── server/           # Server-side code
│       ├── actions/      # Server actions
│       └── services/     # Business logic services
├── supabase/
│   └── migrations/       # Database migrations
├── docs/                 # Documentation
└── scripts/              # Utility scripts
```

## Key Concepts

### Authentication & Authorization

The app uses role-based access control (RBAC):

- **super_admin**: Full system access
- **broker_admin**: Manage agents, carriers, leads in their brokerage
- **agent**: View assigned leads, access carriers

### Row Level Security (RLS)

All database tables use RLS policies to enforce access control at the database level.

### Type Safety

TypeScript types are defined for all database tables and API responses in `src/types/`.

## Common Tasks

### Create a New User

```typescript
import { createServerClient } from '@/lib/supabase';

const supabase = createServerClient();

// 1. Create auth user
const { data: authUser } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password',
});

// 2. Create user record
await supabase.from('users').insert({
  id: authUser.user.id,
  email: 'user@example.com',
  role: 'agent',
  brokerage_id: 'brokerage-uuid',
});
```

### Upload a File

```typescript
import { uploadAgentDocument } from '@/lib/storage';

const result = await uploadAgentDocument(
  file,
  agentId,
  'eo_certificate'
);

if (result.success) {
  console.log('File URL:', result.data.url);
}
```

### Query with RLS

```typescript
import { createServerClient } from '@/lib/supabase';

const supabase = createServerClient();

// RLS automatically filters based on authenticated user
const { data: leads } = await supabase
  .from('leads')
  .select('*')
  .eq('status', 'new');
```

### Validate Input

```typescript
import { leadInputSchema } from '@/lib/validators';

try {
  const validData = leadInputSchema.parse(input);
  // Data is valid
} catch (error) {
  // Handle validation errors
}
```

## Development Workflow

1. **Create feature branch**
   ```bash
   git checkout -b feature/your-feature
   ```

2. **Implement feature**
   - Add types in `src/types/`
   - Create service in `src/server/services/`
   - Create server action in `src/server/actions/`
   - Build UI components in `src/components/`
   - Add page in `src/app/`

3. **Test locally**
   ```bash
   npm run dev
   ```

4. **Run type checking**
   ```bash
   npm run type-check
   ```

5. **Commit and push**
   ```bash
   git add .
   git commit -m "feat: your feature description"
   git push origin feature/your-feature
   ```

## Troubleshooting

### "Authentication required" error

- Check if user is logged in
- Verify session is valid
- Check RLS policies allow the operation

### "Database operation failed" error

- Check Supabase connection
- Verify table exists
- Check RLS policies
- Review error logs

### File upload fails

- Check file size (default max: 10MB)
- Verify file type (default: PDF only)
- Ensure storage bucket exists
- Check storage policies

### Type errors

- Run `npm run type-check`
- Ensure types are imported correctly
- Check database schema matches types

## Next Steps

- Review [Infrastructure Documentation](./INFRASTRUCTURE.md)
- Implement Task 2: Agent Onboarding System
- Read the [Design Document](../.kiro/specs/insurance-portal/design.md)

## Getting Help

- Check documentation in `docs/`
- Review design document in `.kiro/specs/insurance-portal/`
- Check Supabase documentation: https://supabase.com/docs
- Check Next.js documentation: https://nextjs.org/docs
