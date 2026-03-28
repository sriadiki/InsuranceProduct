// Agent-specific types and interfaces

import { OnboardingStatus, InsuranceProduct } from './common';

export interface OnboardingData {
  fullName: string;
  email: string;
  phone: string;
  agencyName?: string;
  role?: string;
  licenseNumber: string;
  licenseState: string;
  npn: string;
  linesOfAuthority: string[];
  eoDocumentUrl?: string;
  appointmentStatus?: string;
  territoriesServed?: string[];
  productsSold?: InsuranceProduct[];
  complianceAcknowledged: boolean;
  status?: OnboardingStatus;
}

export interface AgentProfile {
  id: string;
  userId?: string;
  brokerageId?: string;
  fullName: string;
  email: string;
  phone: string;
  agencyName?: string;
  licenseNumber: string;
  licenseState: string;
  npn: string;
  linesOfAuthority: string[];
  eoDocumentUrl?: string;
  onboardingStatus: OnboardingStatus;
  approvedAt?: Date;
  approvedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AgentWithCarriers extends AgentProfile {
  carriers?: Array<{
    carrierId: string;
    carrierName: string;
    isAppointed: boolean;
    appointmentDate?: Date;
  }>;
}

export interface AgentStats {
  totalLeads: number;
  activeLeads: number;
  convertedLeads: number;
  conversionRate: number;
}
