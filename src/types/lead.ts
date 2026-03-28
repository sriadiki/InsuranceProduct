// Lead-specific types and interfaces

import { LeadStatus, InsuranceProduct } from './common';

export interface LeadInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  insuranceType: InsuranceProduct;
  zipCode: string;
  source: 'homepage' | 'landing_page' | 'quote_widget';
  metadata?: Record<string, any>;
}

export interface LeadData extends LeadInput {
  id: string;
  brokerageId?: string;
  status: LeadStatus;
  assignedAgentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface LeadWithAgent extends LeadData {
  agentName?: string;
  agentEmail?: string;
}

export interface LeadFilter {
  status?: LeadStatus;
  insuranceType?: InsuranceProduct;
  assignedAgentId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  searchQuery?: string;
}

export interface LeadAssignment {
  leadId: string;
  agentId: string;
  reason?: string;
}

export interface LeadStatusUpdate {
  leadId: string;
  status: LeadStatus;
  notes?: string;
}
