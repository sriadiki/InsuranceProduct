# Insurance Broker Portal Steering
## Global rules 
You are implementing an insurance broker portal in Next.js App Router.

Follow these rules:
- Use the existing folder structure exactly.
- Keep marketing, auth, and dashboard routes separated by route groups.
- Build server-safe, production-style code.
- Use Supabase for auth and Postgres data.
- Use reusable components and shared utilities.
- Keep forms validated on both client and server.
- Make all quote results clearly labeled as approximate and non-binding.
- Build SEO-first public pages with metadata, OG tags, and schema.
- Add audit-friendly lead and onboarding flows.
- Create clean UI for mobile and desktop.
- Prefer simple, demo-ready implementation over overengineering.

When implementing any page:
1. Create the page UI.
2. Wire it to the correct data source or mock seed data.
3. Add loading, error, and empty states.
4. Add accessibility labels and responsive behavior.
5. Ensure any submitted form creates or updates database records.
6. If AI is used, return structured JSON only.


## Product Overview
Build a multi-tenant insurance broker portal for small businesses and independent brokers who sell home, auto, and health insurance through multiple carriers.

The portal must support:
- Agent onboarding with licensing and compliance details.
- Carrier directory with links to approved CPQ / carrier portals.
- SEO-optimized public homepage with strong CTAs.
- Lead capture for visitors who request help or quote estimates.
- AI-generated first-response email to new leads.
- Approximate quote generation without requiring an appointment.

This is a broker marketplace and lead-conversion platform, not a full underwriting or binding quote engine.

## Target Users
- Super Admin
- Broker Admin
- Agent
- Visitor / Lead

## Product Goals
- Convert anonymous visitors into leads.
- Help agents onboard quickly and accurately.
- Let brokers manage multiple carriers in one place.
- Support a fast demoable quote flow.
- Increase lead capture through SEO and CTAs.

## Core UX Principles
- Mobile-first.
- Conversion-first homepage.
- Clear calls to action above the fold.
- Minimal form friction.
- Fast page loads.
- Trust and compliance messaging.
- Approximate quote language must be clearly labeled non-binding.

## Important Business Rules
- Approximate quotes must never be presented as binding.
- Carrier links are appointment-specific and should only be shown to authorized agents.
- Store license and compliance fields for each agent.
- Leads must trigger an immediate first-response email.
- The homepage should support SEO content blocks, FAQs, and schema markup.
- Show only carriers/CPQ links available to the logged-in agent.

## Data Sensitivity
Handle all agent and lead data as confidential.
Do not expose private contact details or compliance documents publicly.
Mask sensitive fields in logs and UI where appropriate.

## Success Criteria
- A visitor can request an approximate quote from the homepage.
- An agent can complete onboarding and upload compliance documents.
- An admin can manage carriers and links.
- A lead triggers an immediate automated email.
- The homepage is SEO-ready and demo-ready.

