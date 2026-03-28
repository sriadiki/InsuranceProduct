-- Enable Row Level Security on all tables
ALTER TABLE brokerages ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE carriers ENABLE ROW LEVEL SECURITY;
ALTER TABLE carrier_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE quote_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE quote_estimates ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_pages ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user's role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
  SELECT role FROM users WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper function to get current user's brokerage_id
CREATE OR REPLACE FUNCTION get_user_brokerage()
RETURNS UUID AS $$
  SELECT brokerage_id FROM users WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- Brokerages policies
CREATE POLICY "Super admins can view all brokerages"
  ON brokerages FOR SELECT
  USING (get_user_role() = 'super_admin');

CREATE POLICY "Broker admins can view their brokerage"
  ON brokerages FOR SELECT
  USING (
    get_user_role() IN ('broker_admin', 'agent') 
    AND id = get_user_brokerage()
  );

CREATE POLICY "Super admins can manage all brokerages"
  ON brokerages FOR ALL
  USING (get_user_role() = 'super_admin');

-- Users policies
CREATE POLICY "Users can view their own record"
  ON users FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "Super admins can view all users"
  ON users FOR SELECT
  USING (get_user_role() = 'super_admin');

CREATE POLICY "Broker admins can view users in their brokerage"
  ON users FOR SELECT
  USING (
    get_user_role() = 'broker_admin' 
    AND brokerage_id = get_user_brokerage()
  );

CREATE POLICY "Super admins can manage all users"
  ON users FOR ALL
  USING (get_user_role() = 'super_admin');

CREATE POLICY "Broker admins can manage users in their brokerage"
  ON users FOR ALL
  USING (
    get_user_role() = 'broker_admin' 
    AND brokerage_id = get_user_brokerage()
  );

-- Agents policies
CREATE POLICY "Agents can view their own record"
  ON agents FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "Super admins can view all agents"
  ON agents FOR SELECT
  USING (get_user_role() = 'super_admin');

CREATE POLICY "Broker admins can view agents in their brokerage"
  ON agents FOR SELECT
  USING (
    get_user_role() = 'broker_admin' 
    AND brokerage_id = get_user_brokerage()
  );

CREATE POLICY "Agents can update their own record"
  ON agents FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "Super admins can manage all agents"
  ON agents FOR ALL
  USING (get_user_role() = 'super_admin');

CREATE POLICY "Broker admins can manage agents in their brokerage"
  ON agents FOR ALL
  USING (
    get_user_role() = 'broker_admin' 
    AND brokerage_id = get_user_brokerage()
  );

-- Carriers policies
CREATE POLICY "Authenticated users can view active carriers"
  ON carriers FOR SELECT
  USING (is_active = true AND auth.uid() IS NOT NULL);

CREATE POLICY "Super admins can manage all carriers"
  ON carriers FOR ALL
  USING (get_user_role() = 'super_admin');

CREATE POLICY "Broker admins can manage carriers"
  ON carriers FOR ALL
  USING (get_user_role() = 'broker_admin');

-- Carrier links policies
CREATE POLICY "Agents can view their own carrier links"
  ON carrier_links FOR SELECT
  USING (
    agent_id IN (SELECT id FROM agents WHERE user_id = auth.uid())
  );

CREATE POLICY "Super admins can view all carrier links"
  ON carrier_links FOR SELECT
  USING (get_user_role() = 'super_admin');

CREATE POLICY "Broker admins can view carrier links in their brokerage"
  ON carrier_links FOR SELECT
  USING (
    get_user_role() = 'broker_admin' 
    AND agent_id IN (
      SELECT id FROM agents WHERE brokerage_id = get_user_brokerage()
    )
  );

CREATE POLICY "Super admins can manage all carrier links"
  ON carrier_links FOR ALL
  USING (get_user_role() = 'super_admin');

CREATE POLICY "Broker admins can manage carrier links in their brokerage"
  ON carrier_links FOR ALL
  USING (
    get_user_role() = 'broker_admin' 
    AND agent_id IN (
      SELECT id FROM agents WHERE brokerage_id = get_user_brokerage()
    )
  );

-- Leads policies
CREATE POLICY "Agents can view their assigned leads"
  ON leads FOR SELECT
  USING (
    assigned_agent_id IN (SELECT id FROM agents WHERE user_id = auth.uid())
  );

CREATE POLICY "Super admins can view all leads"
  ON leads FOR SELECT
  USING (get_user_role() = 'super_admin');

CREATE POLICY "Broker admins can view leads in their brokerage"
  ON leads FOR SELECT
  USING (
    get_user_role() = 'broker_admin' 
    AND brokerage_id = get_user_brokerage()
  );

CREATE POLICY "Agents can update their assigned leads"
  ON leads FOR UPDATE
  USING (
    assigned_agent_id IN (SELECT id FROM agents WHERE user_id = auth.uid())
  );

CREATE POLICY "Super admins can manage all leads"
  ON leads FOR ALL
  USING (get_user_role() = 'super_admin');

CREATE POLICY "Broker admins can manage leads in their brokerage"
  ON leads FOR ALL
  USING (
    get_user_role() = 'broker_admin' 
    AND brokerage_id = get_user_brokerage()
  );

-- Public lead creation (for lead capture forms)
CREATE POLICY "Anyone can create leads"
  ON leads FOR INSERT
  WITH CHECK (true);

-- Quote requests policies
CREATE POLICY "Agents can view quote requests for their leads"
  ON quote_requests FOR SELECT
  USING (
    lead_id IN (
      SELECT id FROM leads 
      WHERE assigned_agent_id IN (
        SELECT id FROM agents WHERE user_id = auth.uid()
      )
    )
  );

CREATE POLICY "Super admins can view all quote requests"
  ON quote_requests FOR SELECT
  USING (get_user_role() = 'super_admin');

CREATE POLICY "Broker admins can view quote requests in their brokerage"
  ON quote_requests FOR SELECT
  USING (
    get_user_role() = 'broker_admin' 
    AND lead_id IN (
      SELECT id FROM leads WHERE brokerage_id = get_user_brokerage()
    )
  );

-- Public quote request creation
CREATE POLICY "Anyone can create quote requests"
  ON quote_requests FOR INSERT
  WITH CHECK (true);

-- Quote estimates policies
CREATE POLICY "Users can view estimates for their quote requests"
  ON quote_estimates FOR SELECT
  USING (
    quote_request_id IN (
      SELECT id FROM quote_requests WHERE lead_id IN (
        SELECT id FROM leads 
        WHERE assigned_agent_id IN (
          SELECT id FROM agents WHERE user_id = auth.uid()
        )
      )
    )
    OR get_user_role() IN ('super_admin', 'broker_admin')
  );

CREATE POLICY "System can create quote estimates"
  ON quote_estimates FOR INSERT
  WITH CHECK (true);

-- Email templates policies
CREATE POLICY "Authenticated users can view active templates"
  ON email_templates FOR SELECT
  USING (is_active = true AND auth.uid() IS NOT NULL);

CREATE POLICY "Super admins can manage all templates"
  ON email_templates FOR ALL
  USING (get_user_role() = 'super_admin');

CREATE POLICY "Broker admins can manage templates in their brokerage"
  ON email_templates FOR ALL
  USING (
    get_user_role() = 'broker_admin' 
    AND brokerage_id = get_user_brokerage()
  );

-- Email logs policies
CREATE POLICY "Agents can view email logs for their leads"
  ON email_logs FOR SELECT
  USING (
    lead_id IN (
      SELECT id FROM leads 
      WHERE assigned_agent_id IN (
        SELECT id FROM agents WHERE user_id = auth.uid()
      )
    )
  );

CREATE POLICY "Super admins can view all email logs"
  ON email_logs FOR SELECT
  USING (get_user_role() = 'super_admin');

CREATE POLICY "Broker admins can view email logs in their brokerage"
  ON email_logs FOR SELECT
  USING (
    get_user_role() = 'broker_admin' 
    AND lead_id IN (
      SELECT id FROM leads WHERE brokerage_id = get_user_brokerage()
    )
  );

CREATE POLICY "System can create email logs"
  ON email_logs FOR INSERT
  WITH CHECK (true);

-- SEO pages policies
CREATE POLICY "Anyone can view published SEO pages"
  ON seo_pages FOR SELECT
  USING (is_published = true);

CREATE POLICY "Super admins can manage all SEO pages"
  ON seo_pages FOR ALL
  USING (get_user_role() = 'super_admin');

CREATE POLICY "Broker admins can manage SEO pages in their brokerage"
  ON seo_pages FOR ALL
  USING (
    get_user_role() = 'broker_admin' 
    AND brokerage_id = get_user_brokerage()
  );
