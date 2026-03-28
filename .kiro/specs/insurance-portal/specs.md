# Insurance Broker Portal Spec

## Summary
Create a broker portal for small business insurance agents to manage onboarding, carrier access, lead capture, and approximate quote requests for home, auto, and health insurance.

## Personas
### Super Admin
- Manages broker accounts, platform settings, and approval workflows.

### Broker Admin
- Manages agents, carriers, lead routing, homepage content, and SEO settings.

### Agent
- Completes onboarding, views assigned leads, accesses carrier CPQ links, and follows up with prospects.

### Visitor / Lead
- Visits public homepage, submits quote request, and receives first-response email.

## Key Features

### 1. Agent Onboarding
Agent onboarding must collect:
- Full name
- Email
- Phone number
- Agency name
- Role
- License number
- License state
- NPN
- Lines of authority
- E&O certificate upload
- Appointment status
- Territories served
- Products sold
- Compliance acknowledgment

#### Acceptance Criteria
- Form validates required fields.
- Documents can be uploaded.
- Onboarding status can be tracked.
- Admin can approve or reject an agent.

### 2. Carrier / CPQ Directory
The portal must show carrier cards with:
- Carrier name
- Supported line of business
- CPQ / portal URL
- Appointed status
- Notes for agents

#### Acceptance Criteria
- Logged-in agents only see approved carrier links.
- Each link opens in a new tab.
- Admin can add/edit/remove carriers.

### 3. Public Homepage
The homepage must include:
- Hero section with CTA
- Service cards for home, auto, health
- Trust section
- Testimonials
- FAQ
- Lead capture form
- Approximate quote widget
- SEO metadata
- Local SEO content blocks
- Schema markup

#### Acceptance Criteria
- CTA is visible above the fold.
- Page is responsive.
- Metadata and OG tags are present.
- Homepage converts visitors into leads.

### 4. Lead Capture and First Email
When a visitor submits their info:
- Create a lead record.
- Assign product category.
- Generate a first-response email.
- Send email automatically.
- Notify assigned agent or broker admin.

#### Acceptance Criteria
- Lead appears in dashboard.
- Email log is stored.
- Email content is personalized.
- A follow-up task is created.

### 5. Approximate Quote
The homepage quote widget must:
- Collect minimal visitor data.
- Return an estimated monthly range.
- Include assumptions and a disclaimer.
- Never imply a binding quote.

#### Acceptance Criteria
- Quote result is shown within a few seconds.
- Quote output includes low/high range.
- User can submit quote request afterward.

## Suggested Data Model
- users
- agents
- brokerages
- carriers
- carrier_links
- leads
- quote_requests
- quote_estimates
- onboarding_documents
- email_templates
- email_logs
- seo_pages
- appointments

## API / Server Actions
- createLead
- generateApproxQuote
- sendFirstResponseEmail
- onboardAgent
- assignCarrierLink
- updateHomepageSeoContent

## Nonfunctional Requirements
- Secure authentication
- Server-side validation
- Audit logging for lead and onboarding actions
- Fast page performance
- SEO-friendly rendering
- Accessible UI

## Demo Mode Requirements
For demo purposes:
- Use seeded data.
- Use simplified quote rules.
- Use mocked or sandbox email sending if needed.
- Show all major flows in under 3 minutes.