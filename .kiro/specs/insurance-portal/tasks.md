# Implementation Plan: Insurance Broker Portal

## Overview

This implementation plan breaks down the Insurance Broker Portal into incremental, testable steps. The approach follows a layered architecture: database schema → services → server actions → UI components → integration. Each major feature includes property-based tests to validate correctness properties from the design document.

## Tasks

- [x] 1. Set up core infrastructure and database schema
  - Create Supabase database migrations for all tables (users, brokerages, agents, carriers, carrier_links, leads, quote_requests, quote_estimates, email_templates, email_logs, seo_pages)
  - Set up Row Level Security (RLS) policies for each table based on role-based access control
  - Configure Supabase Storage buckets for document uploads (E&O certificates)
  - Create TypeScript type definitions in src/types/ matching database schema
  - Set up authentication middleware for route protection
  - Configure environment variables for Supabase, email service, and other integrations
  - _Requirements: All features depend on this foundation_

- [x] 2. Implement agent onboarding system
  - [x] 2.1 Create agent service layer
    - Implement agent CRUD operations in src/server/services/agent-service.ts
    - Add validation logic for license numbers, NPN, and required fields
    - Implement document upload validation (file type, size limits)
    - _Requirements: 1.1, 1.2, 1.3, 1.4_
  
  - [x] 2.2 Write property test for required field validation
    - **Property 1: Required Field Validation**
    - **Validates: Requirements 1.1**
    - Test that submissions with missing required fields are rejected with appropriate validation errors
  
  - [x] 2.3 Write property test for file upload success
    - **Property 2: File Upload Success**
    - **Validates: Requirements 1.2**
    - Test that valid files upload successfully and return retrievable URLs
  
  - [ ] 2.4 Write property test for onboarding status round-trip
    - **Property 3: Onboarding Status Round-Trip**
    - **Validates: Requirements 1.3**
    - Test that created agent records preserve their status values when queried
  
  - [x] 2.5 Create onboarding server actions
    - Implement onboardAgent action in src/server/actions/onboardAgent.ts
    - Implement approveAgent and rejectAgent actions
    - Add authorization checks (only admins can approve/reject)
    - _Requirements: 1.4_
  
  - [ ]* 2.6 Write property test for agent status transitions
    - **Property 4: Agent Status Transitions**
    - **Validates: Requirements 1.4**
    - Test that pending agents transition correctly to approved/rejected status
  
  - [x] 2.7 Build onboarding UI components
    - Create OnboardingForm component with multi-step wizard
    - Create DocumentUpload component with drag-and-drop
    - Create OnboardingStatus component showing progress
    - Create OnboardingReview component for admin approval
    - Add form validation with Zod schemas
    - _Requirements: 1.1, 1.2, 1.3, 1.4_
  
  - [ ]* 2.8 Write unit tests for onboarding components
    - Test form validation and error display
    - Test file upload UI interactions
    - Test admin approval/rejection flows
    - _Requirements: 1.1, 1.2, 1.4_

- [x] 3. Checkpoint - Verify onboarding system
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 4. Implement carrier management system
  - [ ] 4.1 Create carrier service layer
    - Implement carrier CRUD operations in src/server/services/carrier-service.ts (if not exists)
    - Implement carrier-agent linking logic
    - Add filtering by line of business and appointment status
    - _Requirements: 2.1, 2.2, 2.3_
  
  - [ ]* 4.2 Write property test for carrier access filtering
    - **Property 5: Carrier Access Filtering**
    - **Validates: Requirements 2.1**
    - Test that agents only see active carriers they have permission to access
  
  - [ ]* 4.3 Write property test for carrier CRUD round-trip
    - **Property 6: Carrier CRUD Round-Trip**
    - **Validates: Requirements 2.3**
    - Test that carriers can be created, retrieved, updated, and deleted correctly
  
  - [ ] 4.4 Create carrier server actions
    - Implement createCarrier, updateCarrier, deleteCarrier actions
    - Implement assignCarrierLink action for agent-carrier relationships
    - Add admin-only authorization checks
    - _Requirements: 2.3_
  
  - [ ] 4.5 Build carrier directory UI components
    - Create CarrierGrid component displaying carrier cards
    - Create CarrierCard component with CPQ link (opens in new tab)
    - Create CarrierFilter component for filtering by line of business
    - Create CarrierForm component for admin add/edit operations
    - Display appointment status for each carrier
    - _Requirements: 2.1, 2.2, 2.3_
  
  - [ ]* 4.6 Write unit tests for carrier components
    - Test carrier filtering logic
    - Test external link behavior (new tab)
    - Test admin CRUD operations
    - _Requirements: 2.1, 2.2, 2.3_

- [ ] 5. Implement lead capture and management system
  - [ ] 5.1 Create lead service layer
    - Implement lead CRUD operations in src/server/services/lead-service.ts
    - Implement lead assignment logic (route to agents based on territory/product)
    - Add lead status management (new, contacted, qualified, converted, lost)
    - _Requirements: 4.1, 4.4_
  
  - [ ]* 5.2 Write property test for lead creation round-trip
    - **Property 8: Lead Creation Round-Trip**
    - **Validates: Requirements 4.1**
    - Test that submitted lead data is preserved when queried from dashboard
  
  - [ ]* 5.3 Write property test for follow-up task creation
    - **Property 11: Follow-Up Task Creation**
    - **Validates: Requirements 4.4**
    - Test that new leads automatically create follow-up tasks for assigned agents
  
  - [ ] 5.4 Create lead server actions
    - Implement createLead action in src/server/actions/createLead.ts
    - Implement assignLead action for manual assignment
    - Implement updateLeadStatus action
    - Add validation for lead data (email, phone, zip code)
    - _Requirements: 4.1_
  
  - [ ] 5.5 Build public lead capture form
    - Create LeadForm component for public pages
    - Add client-side validation with real-time feedback
    - Integrate with createLead server action
    - Add success/error messaging
    - _Requirements: 4.1_
  
  - [ ] 5.6 Build lead management dashboard
    - Create LeadList component with filtering and sorting
    - Create LeadDetail component showing full lead information
    - Create LeadAssignment component for assigning leads to agents
    - Add status update functionality
    - Implement role-based filtering (agents see only their leads)
    - _Requirements: 4.1, 4.4_
  
  - [ ]* 5.7 Write unit tests for lead components
    - Test lead form validation
    - Test lead filtering by status and assignment
    - Test role-based access control
    - _Requirements: 4.1, 4.4_

- [ ] 6. Implement email automation system
  - [ ] 6.1 Create email service layer
    - Implement email sending in src/server/services/email-service.ts
    - Implement template rendering with variable substitution
    - Add email logging functionality
    - Integrate with email provider (Resend/SendGrid)
    - _Requirements: 4.2, 4.3_
  
  - [ ]* 6.2 Write property test for email logging side effect
    - **Property 9: Email Logging Side Effect**
    - **Validates: Requirements 4.2**
    - Test that every sent email creates a corresponding email_log record
  
  - [ ]* 6.3 Write property test for email personalization
    - **Property 10: Email Personalization**
    - **Validates: Requirements 4.3**
    - Test that generated emails contain personalized lead information
  
  - [ ] 6.4 Create email server actions
    - Implement sendFirstEmail action in src/server/actions/sendFirstEmail.ts
    - Add retry logic for failed email sends
    - Implement email template management actions (admin only)
    - _Requirements: 4.2, 4.3_
  
  - [ ] 6.5 Integrate email automation with lead creation
    - Modify createLead action to trigger sendFirstEmail automatically
    - Add agent notification when lead is assigned
    - _Requirements: 4.2, 4.3_
  
  - [ ] 6.6 Build email management UI (admin)
    - Create EmailTemplateEditor component for template management
    - Create EmailLog component to view sent emails
    - Create EmailPreview component for testing templates
    - _Requirements: 4.2, 4.3_
  
  - [ ]* 6.7 Write unit tests for email system
    - Test template variable substitution
    - Test email retry logic
    - Test email logging
    - _Requirements: 4.2, 4.3_

- [ ] 7. Checkpoint - Verify lead and email systems
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 8. Implement quote engine
  - [ ] 8.1 Create quote service layer
    - Implement quote calculation logic in src/server/services/quote-service.ts (if not exists)
    - Add estimation algorithms for auto, home, and health insurance
    - Implement assumption generation based on input data
    - Add disclaimer text generation
    - _Requirements: 5.1, 5.2, 5.3, 5.4_
  
  - [ ]* 8.2 Write property test for quote result completeness
    - **Property 12: Quote Result Completeness**
    - **Validates: Requirements 5.2, 5.4**
    - Test that quote estimates include low/high values and disclaimer
  
  - [ ] 8.3 Create quote server actions
    - Implement generateQuote action in src/server/actions/generateQuote.ts
    - Add validation for quote request data
    - Link quote requests to leads when applicable
    - _Requirements: 5.1, 5.2_
  
  - [ ] 8.4 Build quote widget for public pages
    - Create QuoteWidget component with minimal data collection
    - Create QuoteResults component displaying estimate range
    - Add assumptions and disclaimer display
    - Integrate with generateQuote server action
    - _Requirements: 5.1, 5.2, 5.3, 5.4_
  
  - [ ] 8.5 Build quote request management dashboard
    - Create QuoteRequestList component for viewing all quote requests
    - Add filtering by insurance type and date
    - Link quote requests to associated leads
    - _Requirements: 5.1_
  
  - [ ]* 8.6 Write unit tests for quote system
    - Test quote calculation algorithms
    - Test assumption generation
    - Test disclaimer inclusion
    - Test edge cases (invalid zip codes, extreme coverage amounts)
    - _Requirements: 5.1, 5.2, 5.3, 5.4_

- [ ] 9. Implement public marketing pages
  - [ ] 9.1 Create homepage with all required sections
    - Build hero section with prominent CTA
    - Create service cards for auto, home, and health insurance
    - Add trust section with credibility indicators
    - Add testimonials section
    - Add FAQ section with common questions
    - Integrate LeadForm component
    - Integrate QuoteWidget component
    - _Requirements: 3.1, 3.4_
  
  - [ ] 9.2 Create insurance-specific landing pages
    - Create /auto-insurance page with targeted content
    - Create /home-insurance page with targeted content
    - Create /health-insurance page with targeted content
    - Add insurance-type-specific lead forms
    - _Requirements: 3.1_
  
  - [ ] 9.3 Implement SEO optimization
    - Add metadata generation for all public pages
    - Implement Open Graph tags for social sharing
    - Add schema markup (Organization, LocalBusiness, FAQPage)
    - Create dynamic sitemap generation
    - Add canonical URLs
    - _Requirements: 3.3_
  
  - [ ]* 9.4 Write property test for page metadata completeness
    - **Property 7: Page Metadata Completeness**
    - **Validates: Requirements 3.3**
    - Test that all public pages include required SEO metadata
  
  - [ ] 9.5 Build SEO content management (admin)
    - Create SEO page editor for managing metadata
    - Add schema markup editor
    - Add local SEO content block management
    - _Requirements: 3.3_
  
  - [ ]* 9.6 Write unit tests for marketing pages
    - Test responsive design breakpoints
    - Test CTA visibility and functionality
    - Test form integration
    - _Requirements: 3.1, 3.2, 3.4_

- [ ] 10. Implement dashboard and navigation
  - [ ] 10.1 Create dashboard layout
    - Build DashboardLayout component with navigation sidebar
    - Implement role-based navigation menu
    - Add user profile dropdown
    - Add logout functionality
    - _Requirements: All dashboard features_
  
  - [ ] 10.2 Create dashboard overview page
    - Build dashboard summary with key metrics
    - Add recent leads widget
    - Add pending onboarding widget (admin only)
    - Add quick actions section
    - _Requirements: All dashboard features_
  
  - [ ] 10.3 Create settings page
    - Build user profile settings
    - Add password change functionality
    - Add notification preferences
    - _Requirements: All dashboard features_
  
  - [ ]* 10.4 Write unit tests for dashboard
    - Test role-based navigation visibility
    - Test metric calculations
    - Test quick actions
    - _Requirements: All dashboard features_

- [ ] 11. Implement authentication flows
  - [ ] 11.1 Create authentication pages
    - Build login page with email/password
    - Build signup page for agent registration
    - Build forgot password page with reset flow
    - Integrate with Supabase Auth
    - _Requirements: All features require authentication_
  
  - [ ] 11.2 Implement authentication middleware
    - Create middleware for route protection
    - Add role-based access control checks
    - Implement redirect logic for unauthorized access
    - _Requirements: All features require authentication_
  
  - [ ]* 11.3 Write unit tests for authentication
    - Test login success and failure cases
    - Test signup validation
    - Test password reset flow
    - Test role-based redirects
    - _Requirements: All features require authentication_

- [ ] 12. Checkpoint - Verify complete system integration
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 13. Implement demo mode and seed data
  - [ ] 13.1 Create database seed script
    - Add seed data for sample brokerages
    - Add seed data for sample agents (various statuses)
    - Add seed data for sample carriers
    - Add seed data for sample leads
    - Add seed data for email templates
    - Create script in scripts/seed-demo-data.ts
    - _Requirements: Demo mode requirements_
  
  - [ ] 13.2 Configure demo mode features
    - Add demo mode flag to environment variables
    - Implement simplified quote rules for demo
    - Configure sandbox email sending for demo
    - Add demo data reset functionality
    - _Requirements: Demo mode requirements_
  
  - [ ]* 13.3 Write unit tests for seed script
    - Test that seed data creates all required records
    - Test that seed data is valid and consistent
    - _Requirements: Demo mode requirements_

- [ ] 14. Performance optimization and polish
  - [ ] 14.1 Optimize page performance
    - Implement image optimization with Next.js Image component
    - Add loading states for all async operations
    - Implement skeleton loaders for better perceived performance
    - Optimize database queries with proper indexing
    - _Requirements: Nonfunctional requirements_
  
  - [ ] 14.2 Implement error boundaries and error handling
    - Add error boundaries for React components
    - Implement global error handler
    - Add user-friendly error messages
    - Implement error logging and monitoring
    - _Requirements: Error handling from design_
  
  - [ ] 14.3 Accessibility audit and fixes
    - Add ARIA labels to interactive elements
    - Ensure keyboard navigation works throughout
    - Test with screen readers
    - Fix color contrast issues
    - Add focus indicators
    - _Requirements: Nonfunctional requirements_
  
  - [ ]* 14.4 Write integration tests for critical flows
    - Test complete onboarding flow (visitor → agent → approval)
    - Test lead capture to email workflow
    - Test quote request to estimate generation
    - Test admin approval workflows
    - _Requirements: All features_

- [ ] 15. Final checkpoint and deployment preparation
  - Ensure all tests pass, ask the user if questions arise.
  - Verify all environment variables are documented
  - Confirm database migrations are ready
  - Review security settings and RLS policies

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Property-based tests use fast-check with minimum 100 iterations
- All property tests are tagged with format: `Feature: insurance-portal, Property {number}: {property_text}`
- Checkpoints ensure incremental validation and provide opportunities for user feedback
- Implementation follows layered architecture: database → services → actions → UI
- All server actions include authorization checks based on user role
- All forms include both client-side and server-side validation
