# Insurance Broker Portal - Design Document

## Overview

The Insurance Broker Portal is a multi-tenant web application that enables small business insurance agents to manage their operations, access carrier systems, capture leads, and provide approximate insurance quotes. The system serves four distinct user personas with different access levels and capabilities.

### System Goals

- Streamline agent onboarding with document collection and approval workflows
- Provide centralized access to carrier CPQ (Configure, Price, Quote) systems
- Capture and route leads from public-facing marketing pages
- Generate approximate insurance quotes for home, auto, and health insurance
- Automate first-response email communications
- Support SEO optimization for lead generation

### Technology Stack

- **Frontend**: Next.js 14+ (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Server Actions
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Email**: Email service integration (Resend/SendGrid)
- **File Storage**: Supabase Storage
- **Deployment**: Vercel

## Architecture

### System Architecture

The application follows a modern serverless architecture with clear separation between public marketing pages and authenticated dashboard areas.

```mermaid
graph TB
    subgraph "Client Layer"
        A[Public Pages] --> B[Marketing Site]
        A --> C[Quote Widget]
        D[Dashboard] --> E[Agent Portal]
        D --> F[Admin Portal]
    end
    
    subgraph "Application Layer"
        B --> G[Next.js App Router]
        C --> G
        E --> G
        F --> G
        G --> H[Server Actions]
        G --> I[API Routes]
    end
    
    subgraph "Service Layer"
        H --> J[Agent Service]
        H --> K[Lead Service]
        H --> L[Quote Service]
        H --> M[Email Service]
        I --> J
        I --> K
        I --> L
        I --> M
    end
    
    subgraph "Data Layer"
        J --> N[Supabase DB]
        K --> N
        L --> N
        M --> N
        J --> O[Supabase Storage]
        M --> P[Email Provider]
    end
```

### Route Structure

**Public Routes** (Marketing Layout):
- `/` - Homepage with hero, services, quote widget
- `/auto-insurance` - Auto insurance landing page
- `/home-insurance` - Home insurance landing page
- `/health-insurance` - Health insurance landing page
- `/quote` - Standalone quote request page
- `/contact` - Contact form

**Auth Routes**:
- `/login` - Agent/admin login
- `/signup` - Agent registration
- `/forgot-password` - Password recovery

**Protected Routes** (Dashboard Layout):
- `/dashboard` - Overview dashboard
- `/agents` - Agent management (admin only)
- `/agents/onboarding` - Agent onboarding form
- `/agents/[id]` - Agent detail view
- `/carriers` - Carrier directory
- `/carriers/[id]` - Carrier detail view
- `/leads` - Lead management
- `/leads/[id]` - Lead detail view
- `/quote-requests` - Quote request queue
- `/seo` - SEO content management (admin only)
- `/settings` - User settings

### Authentication & Authorization

**Role-Based Access Control (RBAC)**:

- **Super Admin**: Full system access, broker account management
- **Broker Admin**: Manage agents, carriers, leads, SEO content
- **Agent**: View assigned leads, access carriers, complete onboarding
- **Visitor**: Public pages only, no authentication required

**Implementation**:
- Supabase Auth for authentication
- Row Level Security (RLS) policies for data access
- Middleware for route protection
- Role checks in Server Actions and API routes

## Components and Interfaces

### Core Components

#### 1. Agent Onboarding Flow

**Components**:
- `OnboardingForm` - Multi-step form component
- `DocumentUpload` - File upload with validation
- `OnboardingStatus` - Progress indicator
- `OnboardingReview` - Admin approval interface

**Key Interfaces**:
```typescript
interface OnboardingData {
  fullName: string;
  email: string;
  phone: string;
  agencyName: string;
  role: string;
  licenseNumber: string;
  licenseState: string;
  npn: string;
  linesOfAuthority: string[];
  eoDocumentUrl: string;
  appointmentStatus: AppointmentStatus;
  territoriesServed: string[];
  productsSold: InsuranceProduct[];
  complianceAcknowledged: boolean;
  status: 'pending' | 'approved' | 'rejected';
}
```

#### 2. Carrier Directory

**Components**:
- `CarrierGrid` - Display carrier cards
- `CarrierCard` - Individual carrier information
- `CarrierForm` - Add/edit carrier (admin)
- `CarrierFilter` - Filter by line of business

**Key Interfaces**:
```typescript
interface Carrier {
  id: string;
  name: string;
  lineOfBusiness: InsuranceProduct[];
  cpqUrl: string;
  logoUrl?: string;
  appointmentRequired: boolean;
  notes?: string;
  isActive: boolean;
}

interface CarrierLink {
  id: string;
  carrierId: string;
  agentId: string;
  isAppointed: boolean;
  appointmentDate?: Date;
  notes?: string;
}
```

#### 3. Lead Capture System

**Components**:
- `LeadForm` - Public lead capture form
- `LeadList` - Dashboard lead table
- `LeadDetail` - Individual lead view
- `LeadAssignment` - Assign leads to agents

**Key Interfaces**:
```typescript
interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  insuranceType: InsuranceProduct;
  zipCode: string;
  source: 'homepage' | 'landing_page' | 'quote_widget';
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
  assignedAgentId?: string;
  createdAt: Date;
  updatedAt: Date;
}
```

#### 4. Quote Engine

**Components**:
- `QuoteWidget` - Public quote form
- `QuoteResults` - Display estimated range
- `QuoteRequestList` - Dashboard view

**Key Interfaces**:
```typescript
interface QuoteRequest {
  id: string;
  leadId?: string;
  insuranceType: InsuranceProduct;
  zipCode: string;
  coverageAmount?: number;
  deductible?: number;
  additionalInfo: Record<string, any>;
  createdAt: Date;
}

interface QuoteEstimate {
  id: string;
  quoteRequestId: string;
  lowEstimate: number;
  highEstimate: number;
  assumptions: string[];
  disclaimer: string;
  validUntil: Date;
}
```

#### 5. Email System

**Components**:
- `EmailTemplateEditor` - Admin template management
- `EmailLog` - View sent emails
- `EmailPreview` - Preview before sending

**Key Interfaces**:
```typescript
interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  bodyHtml: string;
  bodyText: string;
  variables: string[];
  type: 'first_response' | 'follow_up' | 'quote_ready';
}

interface EmailLog {
  id: string;
  leadId?: string;
  templateId: string;
  to: string;
  subject: string;
  sentAt: Date;
  status: 'sent' | 'failed' | 'bounced';
  errorMessage?: string;
}
```

### API Design

#### Server Actions

**Agent Management**:
```typescript
// src/server/actions/onboardAgent.ts
async function onboardAgent(data: OnboardingData): Promise<Result<Agent>>

// src/server/actions/approveAgent.ts
async function approveAgent(agentId: string): Promise<Result<void>>
```

**Lead Management**:
```typescript
// src/server/actions/createLead.ts
async function createLead(data: LeadInput): Promise<Result<Lead>>

// src/server/actions/assignLead.ts
async function assignLead(leadId: string, agentId: string): Promise<Result<void>>
```

**Quote Generation**:
```typescript
// src/server/actions/generateQuote.ts
async function generateQuote(request: QuoteRequest): Promise<Result<QuoteEstimate>>
```

**Email**:
```typescript
// src/server/actions/sendFirstEmail.ts
async function sendFirstEmail(leadId: string): Promise<Result<EmailLog>>
```

#### API Routes

**Webhooks**:
```typescript
// POST /api/webhooks
// Handle external integrations (email bounces, carrier updates)
```

**Public APIs**:
```typescript
// POST /api/leads
// Public lead submission endpoint

// POST /api/quotes
// Public quote request endpoint
```

## Data Models

### Database Schema

#### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'broker_admin', 'agent')),
  brokerage_id UUID REFERENCES brokerages(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Brokerages Table
```sql
CREATE TABLE brokerages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  website TEXT,
  phone TEXT,
  address JSONB,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Agents Table
```sql
CREATE TABLE agents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  brokerage_id UUID REFERENCES brokerages(id),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  agency_name TEXT,
  role TEXT,
  license_number TEXT NOT NULL,
  license_state TEXT NOT NULL,
  npn TEXT NOT NULL,
  lines_of_authority TEXT[] NOT NULL,
  eo_document_url TEXT,
  appointment_status TEXT,
  territories_served TEXT[],
  products_sold TEXT[],
  compliance_acknowledged BOOLEAN DEFAULT false,
  onboarding_status TEXT DEFAULT 'pending' CHECK (onboarding_status IN ('pending', 'approved', 'rejected')),
  approved_at TIMESTAMPTZ,
  approved_by UUID REFERENCES users(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Carriers Table
```sql
CREATE TABLE carriers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  line_of_business TEXT[] NOT NULL,
  cpq_url TEXT NOT NULL,
  logo_url TEXT,
  appointment_required BOOLEAN DEFAULT true,
  notes TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Carrier Links Table
```sql
CREATE TABLE carrier_links (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  carrier_id UUID REFERENCES carriers(id) ON DELETE CASCADE,
  agent_id UUID REFERENCES agents(id) ON DELETE CASCADE,
  is_appointed BOOLEAN DEFAULT false,
  appointment_date TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(carrier_id, agent_id)
);
```

#### Leads Table
```sql
CREATE TABLE leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brokerage_id UUID REFERENCES brokerages(id),
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  insurance_type TEXT NOT NULL CHECK (insurance_type IN ('auto', 'home', 'health')),
  zip_code TEXT NOT NULL,
  source TEXT NOT NULL,
  status TEXT DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'qualified', 'converted', 'lost')),
  assigned_agent_id UUID REFERENCES agents(id),
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Quote Requests Table
```sql
CREATE TABLE quote_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id UUID REFERENCES leads(id),
  insurance_type TEXT NOT NULL,
  zip_code TEXT NOT NULL,
  coverage_amount NUMERIC,
  deductible NUMERIC,
  additional_info JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Quote Estimates Table
```sql
CREATE TABLE quote_estimates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_request_id UUID REFERENCES quote_requests(id) ON DELETE CASCADE,
  low_estimate NUMERIC NOT NULL,
  high_estimate NUMERIC NOT NULL,
  assumptions TEXT[] NOT NULL,
  disclaimer TEXT NOT NULL,
  valid_until TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Email Templates Table
```sql
CREATE TABLE email_templates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brokerage_id UUID REFERENCES brokerages(id),
  name TEXT NOT NULL,
  subject TEXT NOT NULL,
  body_html TEXT NOT NULL,
  body_text TEXT NOT NULL,
  variables TEXT[],
  type TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### Email Logs Table
```sql
CREATE TABLE email_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lead_id UUID REFERENCES leads(id),
  template_id UUID REFERENCES email_templates(id),
  to_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  sent_at TIMESTAMPTZ DEFAULT NOW(),
  status TEXT NOT NULL CHECK (status IN ('sent', 'failed', 'bounced')),
  error_message TEXT,
  metadata JSONB
);
```

#### SEO Pages Table
```sql
CREATE TABLE seo_pages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  brokerage_id UUID REFERENCES brokerages(id),
  page_path TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  keywords TEXT[],
  og_image TEXT,
  schema_markup JSONB,
  content_blocks JSONB,
  is_published BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(brokerage_id, page_path)
);
```

### TypeScript Type Definitions

```typescript
// src/types/common.ts
export type InsuranceProduct = 'auto' | 'home' | 'health';
export type UserRole = 'super_admin' | 'broker_admin' | 'agent';
export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
export type OnboardingStatus = 'pending' | 'approved' | 'rejected';
export type EmailStatus = 'sent' | 'failed' | 'bounced';

export interface Result<T> {
  success: boolean;
  data?: T;
  error?: string;
}
```

### Row Level Security (RLS) Policies

**Agents Table**:
- Super admins can view all agents
- Broker admins can view agents in their brokerage
- Agents can view only their own record

**Leads Table**:
- Super admins can view all leads
- Broker admins can view leads in their brokerage
- Agents can view leads assigned to them

**Carriers Table**:
- All authenticated users can view active carriers
- Only admins can create/update/delete carriers



## Correctness Properties

A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.

### Property 1: Required Field Validation

For any onboarding form submission with one or more required fields missing, the system should reject the submission and return validation errors indicating which fields are required.

**Validates: Requirements 1.1**

### Property 2: File Upload Success

For any valid file (meeting size and type constraints), uploading to the document storage system should succeed and return a valid URL that can be used to retrieve the file.

**Validates: Requirements 1.2**

### Property 3: Onboarding Status Round-Trip

For any agent onboarding record created with a specific status, querying that record should return the same status value.

**Validates: Requirements 1.3**

### Property 4: Agent Status Transitions

For any agent in 'pending' status, when an admin performs an approve or reject action, the agent's status should transition to 'approved' or 'rejected' respectively, and the transition should be persisted.

**Validates: Requirements 1.4**

### Property 5: Carrier Access Filtering

For any authenticated agent user, when querying the carrier directory, all returned carriers should have is_active = true and the agent should have appropriate access permissions.

**Validates: Requirements 2.1**

### Property 6: Carrier CRUD Round-Trip

For any valid carrier data, an admin should be able to create a carrier record, retrieve it with the same data, update any field and retrieve the updated value, and delete it such that subsequent queries return not found.

**Validates: Requirements 2.3**

### Property 7: Page Metadata Completeness

For any public marketing page, the rendered HTML should contain all required SEO metadata fields including title, description, Open Graph tags, and canonical URL.

**Validates: Requirements 3.3**

### Property 8: Lead Creation Round-Trip

For any valid lead data submitted through the public form, creating the lead should result in a record that appears in the dashboard query results with all submitted fields preserved.

**Validates: Requirements 4.1**

### Property 9: Email Logging Side Effect

For any email sent through the system, there should be a corresponding email_log record created with matching recipient, subject, and timestamp information.

**Validates: Requirements 4.2**

### Property 10: Email Personalization

For any lead data, the generated first-response email should contain personalized content including the lead's name, requested insurance type, and other submitted information.

**Validates: Requirements 4.3**

### Property 11: Follow-Up Task Creation

For any new lead created in the system, there should be a corresponding follow-up task created and assigned to the appropriate agent or broker admin.

**Validates: Requirements 4.4**

### Property 12: Quote Result Completeness

For any quote request, the generated quote estimate should include both a low estimate value and a high estimate value, along with a disclaimer stating that this is not a binding quote.

**Validates: Requirements 5.2, 5.4**

## Error Handling

### Validation Errors

**Client-Side Validation**:
- Form inputs validated before submission
- Real-time feedback for invalid entries
- Clear error messages with correction guidance

**Server-Side Validation**:
- All inputs re-validated on the server
- Zod schemas for type-safe validation
- Structured error responses with field-level details

**Error Response Format**:
```typescript
interface ValidationError {
  field: string;
  message: string;
  code: string;
}

interface ErrorResponse {
  success: false;
  error: string;
  validationErrors?: ValidationError[];
}
```

### Database Errors

**Constraint Violations**:
- Unique constraint violations return user-friendly messages
- Foreign key violations handled gracefully
- Transaction rollbacks on multi-step operation failures

**Connection Errors**:
- Retry logic for transient failures
- Circuit breaker pattern for sustained outages
- Fallback to cached data where appropriate

### External Service Errors

**Email Service Failures**:
- Queue failed emails for retry
- Log all failures with error details
- Admin notification for sustained failures

**File Upload Failures**:
- Validate file before upload attempt
- Provide clear feedback on size/type restrictions
- Cleanup partial uploads on failure

### Authentication & Authorization Errors

**Authentication Failures**:
- Clear messaging for invalid credentials
- Rate limiting on login attempts
- Account lockout after repeated failures

**Authorization Failures**:
- 403 Forbidden for insufficient permissions
- Redirect to appropriate page based on role
- Audit log for authorization violations

### Error Monitoring

**Logging Strategy**:
- Structured logging with correlation IDs
- Error severity levels (info, warn, error, critical)
- PII redaction in logs

**Monitoring & Alerts**:
- Error rate monitoring
- Performance degradation alerts
- Failed email delivery notifications
- Database connection pool exhaustion alerts

## Testing Strategy

### Dual Testing Approach

This system requires both unit testing and property-based testing to ensure comprehensive coverage:

- **Unit tests**: Verify specific examples, edge cases, error conditions, and integration points
- **Property tests**: Verify universal properties across all inputs through randomization

Unit tests should focus on concrete scenarios and edge cases, while property tests validate that correctness properties hold across a wide range of generated inputs. Together, they provide both specific regression protection and general correctness guarantees.

### Property-Based Testing

**Framework**: fast-check (TypeScript property-based testing library)

**Configuration**:
- Minimum 100 iterations per property test
- Each test tagged with reference to design document property
- Tag format: `Feature: insurance-portal, Property {number}: {property_text}`

**Property Test Examples**:

```typescript
// Property 1: Required Field Validation
test('Feature: insurance-portal, Property 1: Required field validation', () => {
  fc.assert(
    fc.property(
      fc.record({
        fullName: fc.option(fc.string(), { nil: undefined }),
        email: fc.option(fc.emailAddress(), { nil: undefined }),
        // ... other fields with optional values
      }),
      async (data) => {
        const hasAllRequired = validateRequiredFields(data);
        const result = await onboardAgent(data);
        
        if (!hasAllRequired) {
          expect(result.success).toBe(false);
          expect(result.validationErrors).toBeDefined();
        }
      }
    ),
    { numRuns: 100 }
  );
});

// Property 8: Lead Creation Round-Trip
test('Feature: insurance-portal, Property 8: Lead creation round-trip', () => {
  fc.assert(
    fc.property(
      fc.record({
        firstName: fc.string({ minLength: 1 }),
        lastName: fc.string({ minLength: 1 }),
        email: fc.emailAddress(),
        phone: fc.string({ minLength: 10 }),
        insuranceType: fc.constantFrom('auto', 'home', 'health'),
        zipCode: fc.string({ minLength: 5, maxLength: 5 }),
      }),
      async (leadData) => {
        const created = await createLead(leadData);
        expect(created.success).toBe(true);
        
        const retrieved = await getLeadById(created.data.id);
        expect(retrieved.data).toMatchObject(leadData);
      }
    ),
    { numRuns: 100 }
  );
});
```

### Unit Testing

**Framework**: Jest / Vitest

**Coverage Areas**:

1. **Component Testing**:
   - Form validation and submission
   - Conditional rendering based on user role
   - Error state handling
   - Loading states

2. **Server Action Testing**:
   - Success paths with valid data
   - Error handling with invalid data
   - Authorization checks
   - Database transaction rollbacks

3. **Service Layer Testing**:
   - Email template rendering
   - Quote calculation logic
   - Lead assignment algorithms
   - File upload validation

4. **Integration Testing**:
   - End-to-end onboarding flow
   - Lead capture to email workflow
   - Quote request to estimate generation
   - Admin approval workflows

**Example Unit Tests**:

```typescript
describe('createLead', () => {
  it('should create a lead with valid data', async () => {
    const leadData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
      phone: '555-0100',
      insuranceType: 'auto',
      zipCode: '12345',
    };
    
    const result = await createLead(leadData);
    
    expect(result.success).toBe(true);
    expect(result.data.email).toBe(leadData.email);
  });
  
  it('should reject lead with invalid email', async () => {
    const leadData = {
      firstName: 'John',
      lastName: 'Doe',
      email: 'invalid-email',
      phone: '555-0100',
      insuranceType: 'auto',
      zipCode: '12345',
    };
    
    const result = await createLead(leadData);
    
    expect(result.success).toBe(false);
    expect(result.validationErrors).toContainEqual(
      expect.objectContaining({ field: 'email' })
    );
  });
});
```

### End-to-End Testing

**Framework**: Playwright

**Critical User Flows**:
1. Visitor submits quote request → receives email → lead appears in dashboard
2. Agent completes onboarding → admin approves → agent accesses carriers
3. Admin adds carrier → agent sees carrier in directory → clicks CPQ link
4. Lead assigned to agent → agent views lead details → updates status

### Performance Testing

**Load Testing**:
- Simulate concurrent quote requests
- Test database connection pool under load
- Verify email queue processing capacity

**Benchmarks**:
- Page load time < 2 seconds
- Quote generation < 3 seconds
- Lead creation < 1 second
- Email delivery < 5 seconds

### Demo Mode Testing

**Seeded Data Requirements**:
- 3-5 sample agents (various statuses)
- 10-15 sample carriers
- 20-30 sample leads
- Pre-configured email templates

**Demo Flow Validation**:
- Complete onboarding in < 2 minutes
- Submit and view quote in < 30 seconds
- Lead capture to email in < 1 minute
- Admin approval workflow in < 30 seconds

### Continuous Integration

**CI Pipeline**:
1. Lint and type checking
2. Unit tests (with coverage threshold: 80%)
3. Property-based tests (100 iterations each)
4. Integration tests
5. Build verification
6. E2E tests (on staging)

**Pre-deployment Checks**:
- All tests passing
- No TypeScript errors
- No ESLint errors
- Database migrations validated
- Environment variables configured

---

## Implementation Notes

### Phase 1: Core Infrastructure
- Database schema and migrations
- Authentication setup
- Basic routing structure
- RLS policies

### Phase 2: Agent Onboarding
- Onboarding form components
- Document upload functionality
- Admin approval interface
- Email notifications

### Phase 3: Carrier Management
- Carrier CRUD operations
- Carrier directory UI
- Agent-carrier linking
- Access control

### Phase 4: Lead Capture
- Public lead forms
- Lead dashboard
- Lead assignment logic
- First-response email automation

### Phase 5: Quote Engine
- Quote calculation logic
- Quote widget UI
- Quote request management
- Results display

### Phase 6: SEO & Polish
- SEO metadata management
- Schema markup
- Performance optimization
- Accessibility audit

