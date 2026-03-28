// Carrier-specific types and interfaces

import { InsuranceProduct } from './common';

export interface CarrierData {
  name: string;
  lineOfBusiness: InsuranceProduct[];
  cpqUrl: string;
  logoUrl?: string;
  appointmentRequired?: boolean;
  notes?: string;
  isActive?: boolean;
}

export interface CarrierWithAppointment {
  id: string;
  name: string;
  lineOfBusiness: InsuranceProduct[];
  cpqUrl: string;
  logoUrl?: string;
  appointmentRequired: boolean;
  notes?: string;
  isActive: boolean;
  isAppointed?: boolean;
  appointmentDate?: Date;
  linkNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CarrierLinkData {
  carrierId: string;
  agentId: string;
  isAppointed: boolean;
  appointmentDate?: Date;
  notes?: string;
}

export interface CarrierFilter {
  lineOfBusiness?: InsuranceProduct;
  appointmentStatus?: 'appointed' | 'not_appointed' | 'all';
  searchQuery?: string;
}
