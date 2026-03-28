// Database table types matching the schema

import { InsuranceProduct, UserRole, LeadStatus, OnboardingStatus, EmailStatus, Address } from './common';

export interface Brokerage {
  id: string;
  name: string;
  website?: string;
  phone?: string;
  address?: Address;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface User {
  id: string;
  email: string;
  role: UserRole;
  brokerage_id?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Agent {
  id: string;
  user_id?: string;
  brokerage_id?: string;
  full_name: string;
  email: string;
  phone: string;
  agency_name?: string;
  role?: string;
  license_number: string;
  license_state: string;
  npn: string;
  lines_of_authority: string[];
  eo_document_url?: string;
  appointment_status?: string;
  territories_served?: string[];
  products_sold?: InsuranceProduct[];
  compliance_acknowledged: boolean;
  onboarding_status: OnboardingStatus;
  approved_at?: Date;
  approved_by?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Carrier {
  id: string;
  name: string;
  line_of_business: InsuranceProduct[];
  cpq_url: string;
  logo_url?: string;
  appointment_required: boolean;
  notes?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CarrierLink {
  id: string;
  carrier_id: string;
  agent_id: string;
  is_appointed: boolean;
  appointment_date?: Date;
  notes?: string;
  created_at: Date;
  updated_at: Date;
}

export interface Lead {
  id: string;
  brokerage_id?: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  insurance_type: InsuranceProduct;
  zip_code: string;
  source: string;
  status: LeadStatus;
  assigned_agent_id?: string;
  metadata?: Record<string, any>;
  created_at: Date;
  updated_at: Date;
}

export interface QuoteRequest {
  id: string;
  lead_id?: string;
  insurance_type: InsuranceProduct;
  zip_code: string;
  coverage_amount?: number;
  deductible?: number;
  additional_info?: Record<string, any>;
  created_at: Date;
}

export interface QuoteEstimate {
  id: string;
  quote_request_id: string;
  low_estimate: number;
  high_estimate: number;
  assumptions: string[];
  disclaimer: string;
  valid_until: Date;
  created_at: Date;
}

export interface EmailTemplate {
  id: string;
  brokerage_id?: string;
  name: string;
  subject: string;
  body_html: string;
  body_text: string;
  variables?: string[];
  type: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface EmailLog {
  id: string;
  lead_id?: string;
  template_id?: string;
  to_email: string;
  subject: string;
  sent_at: Date;
  status: EmailStatus;
  error_message?: string;
  metadata?: Record<string, any>;
}

export interface SeoPage {
  id: string;
  brokerage_id?: string;
  page_path: string;
  title: string;
  description: string;
  keywords?: string[];
  og_image?: string;
  schema_markup?: Record<string, any>;
  content_blocks?: Record<string, any>;
  is_published: boolean;
  created_at: Date;
  updated_at: Date;
}
