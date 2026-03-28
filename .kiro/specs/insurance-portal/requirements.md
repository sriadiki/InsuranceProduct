# Requirements Document

## Introduction

The Insurance Broker Portal is a web-based platform that enables small business insurance agents to manage their operations, including agent onboarding, carrier access, lead management, and approximate quote generation for home, auto, and health insurance products. The system serves four distinct user personas: Super Admins who manage platform-wide settings, Broker Admins who manage agents and content, Agents who handle leads and access carrier tools, and Visitors who request quotes and become leads.

## Glossary

- **Portal**: The Insurance Broker Portal web application
- **Super_Admin**: A user with platform-wide administrative privileges
- **Broker_Admin**: A user who manages agents, carriers, and content for their brokerage
- **Agent**: A licensed insurance agent who handles leads and accesses carrier systems
- **Visitor**: An unauthenticated user browsing the public homepage
- **Lead**: A visitor who has submitted contact information or a quote request
- **Carrier**: An insurance company that provides insurance products
- **CPQ**: Configure, Price, Quote - a carrier's quoting system
- **Carrier_Link**: A reference to a carrier's CPQ portal URL with metadata
- **Onboarding**: The process of collecting and verifying agent credentials and documents
- **E&O_Certificate**: Errors and Omissions insurance certificate document
- **NPN**: National Producer Number - a unique identifier for insurance agents
- **Line_of_Authority**: The types of insurance an agent is licensed to sell
- **Quote_Request**: A visitor's submission requesting insurance pricing information
- **Approximate_Quote**: A non-binding estimated price range for insurance coverage
- **First_Response_Email**: An automated email sent immediately after lead capture
- **SEO_Metadata**: Search engine optimization tags and structured data
- **Schema_Markup**: Structured data format for search engines
- **Appointment_Status**: Whether an agent is authorized to sell a carrier's products
- **Lead_Assignment**: The process of routing a lead to a specific agent
- **Audit_Log**: A record of system actions for compliance and tracking

## Requirements

### Requirement 1: Agent Onboarding Data Collection

**User Story:** As a Broker Admin, I want to collect comprehensive agent information during onboarding, so that I can verify credentials and maintain compliance records.

#### Acceptance Criteria

1. THE Portal SHALL collect full name, email, phone number, agency name, and role from the Agent
2. THE Portal SHALL collect license number, license state, and NPN from the Agent
3. THE Portal SHALL collect lines of authority, territories served, and products sold from the Agent
4. THE Portal SHALL provide file upload capability for E&O_Certificate documents
5. THE Portal SHALL collect appointment status for each Carrier
6. THE Portal SHALL require compliance acknowledgment before submission
7. WHEN required fields are missing, THE Portal SHALL display field-specific validation errors
8. WHEN the Agent submits the onboarding form, THE Portal SHALL create an onboarding record with "pending" status

### Requirement 2: Agent Onboarding Approval Workflow

**User Story:** As a Broker Admin, I want to review and approve agent onboarding submissions, so that I can ensure only qualified agents access the platform.

#### Acceptance Criteria

1. WHEN an Agent submits onboarding, THE Portal SHALL notify the Broker_Admin
2. THE Portal SHALL display pending onboarding submissions to the Broker_Admin
3. THE Broker_Admin SHALL be able to approve or reject onboarding submissions
4. WHEN the Broker_Admin approves an onboarding, THE Portal SHALL activate the Agent account
5. WHEN the Broker_Admin rejects an onboarding, THE Portal SHALL record the rejection reason
6. THE Portal SHALL log all approval and rejection actions to the Audit_Log

### Requirement 3: Carrier Directory Management

**User Story:** As a Broker Admin, I want to manage carrier information and CPQ links, so that agents can access the correct carrier systems.

#### Acceptance Criteria

1. THE Portal SHALL store carrier name, supported lines of business, and CPQ portal URL for each Carrier
2. THE Portal SHALL store appointment status and agent-specific notes for each Carrier_Link
3. THE Broker_Admin SHALL be able to create, update, and delete Carrier records
4. THE Broker_Admin SHALL be able to assign Carrier_Links to specific Agents
5. WHEN a Carrier_Link is created, THE Portal SHALL validate the CPQ URL format
6. THE Portal SHALL log all carrier management actions to the Audit_Log

### Requirement 4: Carrier Directory Access for Agents

**User Story:** As an Agent, I want to view my assigned carrier links, so that I can access CPQ systems to generate quotes.

#### Acceptance Criteria

1. THE Portal SHALL display Carrier cards showing name, line of business, and appointment status to authenticated Agents
2. THE Portal SHALL display only Carrier_Links assigned to the authenticated Agent
3. WHEN an Agent clicks a Carrier card, THE Portal SHALL open the CPQ URL in a new browser tab
4. THE Portal SHALL display agent-specific notes for each Carrier_Link
5. WHERE an Agent has no assigned carriers, THE Portal SHALL display an informational message

### Requirement 5: Public Homepage Structure

**User Story:** As a Visitor, I want to view insurance services and company information, so that I can decide whether to request a quote.

#### Acceptance Criteria

1. THE Portal SHALL display a hero section with a call-to-action above the fold
2. THE Portal SHALL display service cards for home insurance, auto insurance, and health insurance
3. THE Portal SHALL display a trust section with credibility indicators
4. THE Portal SHALL display customer testimonials
5. THE Portal SHALL display a frequently asked questions section
6. THE Portal SHALL render all homepage content in a responsive layout
7. THE Portal SHALL include SEO_Metadata in the page head
8. THE Portal SHALL include Schema_Markup for organization and service information

### Requirement 6: Lead Capture Form

**User Story:** As a Visitor, I want to submit my contact information, so that an agent can follow up with me about insurance options.

#### Acceptance Criteria

1. THE Portal SHALL display a lead capture form on the public homepage
2. THE Portal SHALL collect name, email, phone number, and insurance type from the Visitor
3. WHEN required fields are missing, THE Portal SHALL display validation errors
4. WHEN the Visitor submits the form, THE Portal SHALL create a Lead record
5. WHEN a Lead is created, THE Portal SHALL assign a product category based on insurance type
6. WHEN a Lead is created, THE Portal SHALL trigger First_Response_Email generation
7. THE Portal SHALL validate email format before accepting submission
8. THE Portal SHALL validate phone number format before accepting submission

### Requirement 7: First Response Email Generation

**User Story:** As a Lead, I want to receive an immediate email response, so that I know my request was received and what to expect next.

#### Acceptance Criteria

1. WHEN a Lead is created, THE Portal SHALL generate a First_Response_Email within 5 seconds
2. THE Portal SHALL personalize the First_Response_Email with the Lead's name
3. THE Portal SHALL include next steps and expected response time in the First_Response_Email
4. THE Portal SHALL include contact information in the First_Response_Email
5. WHEN the First_Response_Email is sent, THE Portal SHALL log the email to email_logs
6. IF email sending fails, THEN THE Portal SHALL log the error and retry up to 3 times
7. THE Portal SHALL send the First_Response_Email to the email address provided by the Lead

### Requirement 8: Lead Assignment and Notification

**User Story:** As a Broker Admin, I want leads to be automatically assigned to agents, so that prospects receive timely follow-up.

#### Acceptance Criteria

1. WHEN a Lead is created, THE Portal SHALL assign the Lead to an Agent based on product category and territory
2. WHERE no Agent matches the assignment criteria, THE Portal SHALL assign the Lead to the Broker_Admin
3. WHEN a Lead is assigned, THE Portal SHALL notify the assigned Agent via email
4. THE Portal SHALL display assigned Leads in the Agent's dashboard
5. THE Portal SHALL log all Lead_Assignment actions to the Audit_Log

### Requirement 9: Approximate Quote Widget

**User Story:** As a Visitor, I want to get an estimated insurance price range, so that I can understand approximate costs before providing detailed information.

#### Acceptance Criteria

1. THE Portal SHALL display an approximate quote widget on the public homepage
2. THE Portal SHALL collect insurance type, coverage level, and basic demographic information from the Visitor
3. WHEN the Visitor submits the widget, THE Portal SHALL generate an Approximate_Quote within 3 seconds
4. THE Portal SHALL display a monthly premium range with low and high estimates
5. THE Portal SHALL display assumptions used in the calculation
6. THE Portal SHALL display a disclaimer stating the quote is not binding
7. THE Portal SHALL provide an option to convert the Approximate_Quote into a Quote_Request
8. THE Portal SHALL validate all input fields before processing the quote

### Requirement 10: Approximate Quote Calculation

**User Story:** As a Visitor, I want quote estimates to be based on reasonable assumptions, so that the range is helpful for planning purposes.

#### Acceptance Criteria

1. THE Portal SHALL calculate Approximate_Quote ranges using predefined rate tables for each insurance type
2. THE Portal SHALL apply coverage level multipliers to base rates
3. THE Portal SHALL apply demographic factors to adjust estimates
4. THE Portal SHALL return a range with a minimum 20% spread between low and high estimates
5. THE Portal SHALL store Quote_Request records with all input parameters
6. THE Portal SHALL log all quote calculations to the Audit_Log

### Requirement 11: Quote Request Conversion

**User Story:** As a Visitor, I want to submit a quote request after seeing an approximate quote, so that I can receive a detailed proposal from an agent.

#### Acceptance Criteria

1. WHEN a Visitor views an Approximate_Quote, THE Portal SHALL display a "Request Detailed Quote" button
2. WHEN the Visitor clicks the button, THE Portal SHALL display the lead capture form pre-filled with quote parameters
3. WHEN the Visitor submits the form, THE Portal SHALL create both a Lead and a Quote_Request record
4. THE Portal SHALL link the Quote_Request to the Lead record
5. THE Portal SHALL include the Approximate_Quote data in the Lead assignment notification

### Requirement 12: SEO Content Management

**User Story:** As a Broker Admin, I want to manage SEO metadata and content blocks, so that the homepage ranks well in search results.

#### Acceptance Criteria

1. THE Portal SHALL allow the Broker_Admin to edit page title, meta description, and Open Graph tags
2. THE Portal SHALL allow the Broker_Admin to edit local SEO content blocks
3. THE Portal SHALL allow the Broker_Admin to edit Schema_Markup for organization and services
4. WHEN the Broker_Admin saves SEO changes, THE Portal SHALL validate required fields
5. WHEN the Broker_Admin saves SEO changes, THE Portal SHALL update the public homepage within 60 seconds
6. THE Portal SHALL log all SEO content changes to the Audit_Log

### Requirement 13: Authentication and Authorization

**User Story:** As a Super Admin, I want role-based access control, so that users can only access features appropriate to their role.

#### Acceptance Criteria

1. THE Portal SHALL require authentication for all dashboard pages
2. THE Portal SHALL support Super_Admin, Broker_Admin, and Agent roles
3. THE Portal SHALL restrict Super_Admin features to users with Super_Admin role
4. THE Portal SHALL restrict Broker_Admin features to users with Broker_Admin or Super_Admin role
5. THE Portal SHALL restrict Agent features to users with Agent, Broker_Admin, or Super_Admin role
6. WHEN an unauthenticated user accesses a protected page, THE Portal SHALL redirect to the login page
7. WHEN an authenticated user accesses an unauthorized page, THE Portal SHALL display a 403 error
8. THE Portal SHALL log all authentication and authorization events to the Audit_Log

### Requirement 14: Data Validation and Security

**User Story:** As a Super Admin, I want all user inputs validated on the server, so that the system is protected from malicious data.

#### Acceptance Criteria

1. THE Portal SHALL validate all form inputs on the server before processing
2. THE Portal SHALL sanitize all text inputs to prevent injection attacks
3. THE Portal SHALL validate file uploads for type, size, and content
4. THE Portal SHALL limit file uploads to PDF format for E&O_Certificate documents
5. THE Portal SHALL limit file uploads to 10MB maximum size
6. IF validation fails, THEN THE Portal SHALL return specific error messages without exposing system details
7. THE Portal SHALL rate-limit public form submissions to 10 requests per IP address per hour
8. THE Portal SHALL log all validation failures to the Audit_Log

### Requirement 15: Performance and Accessibility

**User Story:** As a Visitor, I want the homepage to load quickly and be accessible, so that I can easily find information and request quotes.

#### Acceptance Criteria

1. THE Portal SHALL render the public homepage with a Largest Contentful Paint under 2.5 seconds
2. THE Portal SHALL achieve a Cumulative Layout Shift score under 0.1
3. THE Portal SHALL achieve a First Input Delay under 100 milliseconds
4. THE Portal SHALL meet WCAG 2.1 Level AA accessibility standards
5. THE Portal SHALL provide keyboard navigation for all interactive elements
6. THE Portal SHALL provide ARIA labels for all form inputs
7. THE Portal SHALL provide sufficient color contrast ratios for all text
8. THE Portal SHALL support screen readers for all content

### Requirement 16: Demo Mode Operation

**User Story:** As a Super Admin, I want a demo mode with seeded data, so that I can demonstrate all features quickly without real data.

#### Acceptance Criteria

1. WHERE demo mode is enabled, THE Portal SHALL use seeded data for all entities
2. WHERE demo mode is enabled, THE Portal SHALL use simplified quote calculation rules
3. WHERE demo mode is enabled, THE Portal SHALL mock email sending without external API calls
4. WHERE demo mode is enabled, THE Portal SHALL display a demo mode indicator in the UI
5. THE Portal SHALL allow toggling demo mode via environment configuration
6. WHERE demo mode is enabled, THE Portal SHALL complete all major user flows within 3 minutes

### Requirement 17: Audit Logging and Compliance

**User Story:** As a Super Admin, I want comprehensive audit logs, so that I can track system usage and maintain compliance.

#### Acceptance Criteria

1. THE Portal SHALL log all Lead creation events with timestamp, IP address, and input data
2. THE Portal SHALL log all Agent onboarding events with timestamp and admin user
3. THE Portal SHALL log all Carrier_Link assignments with timestamp and admin user
4. THE Portal SHALL log all SEO content changes with timestamp and admin user
5. THE Portal SHALL log all authentication events with timestamp and user identifier
6. THE Portal SHALL log all Quote_Request events with timestamp and input parameters
7. THE Portal SHALL retain Audit_Log entries for a minimum of 7 years
8. THE Portal SHALL provide Audit_Log search and export capabilities to Super_Admin users

### Requirement 18: Email Template Management

**User Story:** As a Broker Admin, I want to customize email templates, so that communications reflect my brand and messaging.

#### Acceptance Criteria

1. THE Portal SHALL provide editable templates for First_Response_Email messages
2. THE Portal SHALL provide editable templates for Lead_Assignment notification messages
3. THE Portal SHALL support template variables for personalization (name, insurance type, quote details)
4. WHEN the Broker_Admin saves a template, THE Portal SHALL validate template syntax
5. WHEN the Broker_Admin saves a template, THE Portal SHALL preview the rendered output
6. THE Portal SHALL use the active template version for all new emails
7. THE Portal SHALL log all template changes to the Audit_Log

### Requirement 19: Dashboard and Reporting

**User Story:** As an Agent, I want to view my assigned leads and their status, so that I can prioritize follow-up activities.

#### Acceptance Criteria

1. THE Portal SHALL display a dashboard showing assigned Leads for the authenticated Agent
2. THE Portal SHALL display Lead status, contact information, insurance type, and creation date
3. THE Portal SHALL allow the Agent to filter Leads by status, insurance type, and date range
4. THE Portal SHALL allow the Agent to sort Leads by creation date, status, or insurance type
5. THE Portal SHALL display Quote_Request details when associated with a Lead
6. THE Portal SHALL allow the Agent to update Lead status and add notes
7. THE Portal SHALL log all Lead status changes to the Audit_Log

### Requirement 20: Parser and Serializer for Configuration

**User Story:** As a developer, I want to parse and serialize configuration files, so that system settings can be managed externally.

#### Acceptance Criteria

1. WHEN a valid configuration file is provided, THE Portal SHALL parse it into a Configuration object
2. WHEN an invalid configuration file is provided, THE Portal SHALL return a descriptive error message
3. THE Portal SHALL format Configuration objects back into valid configuration files
4. FOR ALL valid Configuration objects, parsing then formatting then parsing SHALL produce an equivalent object (round-trip property)
5. THE Portal SHALL validate configuration schema before applying changes
6. IF configuration parsing fails, THEN THE Portal SHALL use default configuration values
