# Infrastructure Setup Documentation

This document describes the core infrastructure setup for the Insurance Broker Portal.

## Database Schema

The application uses Supabase (PostgreSQL) with the following tables:

### Core Tables

1. **brokerages** - Multi-tenant brokerage organizations
2. **users** - Authentication and role management
3. **agents** - Insurance agent profiles and onboarding data
4. **carriers** - Insurance carrier information
5. **carrier_links** - Agent-to-carrier relationships
6. **leads** - Lead capture and management
7. **quote_requests** - Quote request submissions
8. **quote_estimates** - Generated quote estimates
9. **email_templates** - Customizable email templates
10. **email_logs** - Email delivery tracking
11. **seo_pages** - SEO metadata and content management

### Migrations

Database migrations are located in `supabase/migrations/`:

- `20240101000000_initial_schema.sql` - Creates all tables, indexes, and triggers
- `20240101000001_rls_policies.sql` - Implements Row Level Security policies
- `20240101000002_storage_buckets.sql` - Configures storage buckets and policies

To apply migrations:

```bash
# Using Supabase CLI
supabase db push

# Or apply manually in Supabase Dashboard > SQL Editor
```

## Row Level Security (RLS)

All tables have RLS enabled with role-based policies:

### Role Hierarchy

1. **super_admin** - Full system access
2. **broker_admin** - Manage agents, carriers, leads within their brokerage
3. **agent** - View assigned leads, access carriers, manage own profile

### Key RLS Policies

- **Agents**: Can view/update own record; admins can manage all in their brokerage
- **Leads**: Agents see assigned leads; admins see all in their brokerage
- **Carriers**: All authenticated users can view active carriers
- **Public Access**: Lead and quote request creation allowed without authentication

## Storage Configuration

### Buckets

- **documents** - Stores E&O certificates and other agent documents
  - Private bucket with role-based access
  - 10MB file size limit (configurable)
  - PDF files only (configurable)

### Storage Policies

- Authenticated users can upload documents
- Users can view their own documents
- Admins can view all documents in their brokerage
- Super admins can view all documents

## Authentication

### Supabase Auth

- Email/password authentication
- Session management with automatic refresh
- Role-based access control via `users` table

### Middleware

Authentication middleware (`src/middleware.ts`) protects routes:

- **Protected routes**: Require authentication
- **Admin routes**: Require broker_admin or super_admin role
- **Super admin routes**: Require super_admin role only

### Helper Functions

Located in `src/lib/auth.ts`:

- `getCurrentUser()` - Get authenticated user
- `getUserRole()` - Get user's role
- `isAdmin()` - Check if user is admin
- `requireAuth()` - Throw error if not authenticated
- `requireAdmin()` - Throw error if not admin
- `canAccessBrokerage()` - Check brokerage access
- `canAccessAgent()` - Check agent access
- `canAccessLead()` - Check lead access

## Type Definitions

TypeScript types are organized in `src/types/`:

- `common.ts` - Shared types and enums
- `database.ts` - Database table types
- `agent.ts` - Agent-specific types
- `carrier.ts` - Carrier-specific types
- `lead.ts` - Lead-specific types
- `quote.ts` - Quote-specific types
- `index.ts` - Central export

## Environment Variables

Required environment variables (see `.env.example`):

### Supabase
```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

### Email Service
```
EMAIL_PROVIDER=resend
RESEND_API_KEY=your-resend-api-key
EMAIL_FROM=noreply@yourdomain.com
```

### Application
```
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=Insurance Broker Portal
```

### Optional Configuration
```
DEMO_MODE=false
RATE_LIMIT_REQUESTS_PER_HOUR=10
MAX_FILE_SIZE_MB=10
ALLOWED_FILE_TYPES=application/pdf
```

## Utility Libraries

### Database Helpers (`src/lib/db.ts`)

- `executeQuery()` - Execute queries with error handling
- `getById()` - Get single record by ID
- `getMany()` - Get multiple records with filtering
- `create()` - Create new record
- `update()` - Update record by ID
- `deleteById()` - Delete record by ID
- `exists()` - Check if record exists
- `count()` - Count records

### Storage Helpers (`src/lib/storage.ts`)

- `uploadFile()` - Upload file to storage
- `uploadAgentDocument()` - Upload agent document
- `deleteFile()` - Delete file from storage
- `getSignedUrl()` - Get signed URL for private file
- `listFiles()` - List files in directory
- `fileExists()` - Check if file exists
- `getFileMetadata()` - Get file metadata

### Validation (`src/lib/validators.ts`)

- Zod schemas for all input types
- `validateFileUpload()` - Validate file uploads
- `sanitizeText()` - Sanitize text input
- `validateEmail()` - Validate and sanitize email
- `validatePhone()` - Validate and sanitize phone
- `validateZipCode()` - Validate ZIP code

## Configuration Management

Environment configuration is managed in `src/config/env.ts`:

- Type-safe environment variable access
- Validation on startup
- Feature flags
- Default values

## Security Features

1. **Row Level Security** - Database-level access control
2. **Input Validation** - Server-side validation with Zod
3. **Input Sanitization** - XSS prevention
4. **File Upload Validation** - Type and size restrictions
5. **Rate Limiting** - Configurable request limits
6. **Authentication Middleware** - Route protection
7. **Role-Based Access Control** - Fine-grained permissions

## Next Steps

After infrastructure setup:

1. Run database migrations
2. Configure environment variables
3. Test authentication flow
4. Verify RLS policies
5. Test file upload functionality
6. Proceed to feature implementation (Task 2+)

## Troubleshooting

### Database Connection Issues
- Verify Supabase URL and keys in `.env.local`
- Check Supabase project status
- Ensure migrations are applied

### Authentication Issues
- Clear browser cookies/localStorage
- Verify user exists in `users` table
- Check RLS policies are enabled

### File Upload Issues
- Verify storage bucket exists
- Check file size and type restrictions
- Ensure storage policies are configured

### RLS Policy Issues
- Test with different user roles
- Check helper functions return correct values
- Verify policies in Supabase Dashboard
