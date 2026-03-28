// Quote-specific types and interfaces

import { InsuranceProduct } from './common';

export interface QuoteRequestInput {
  insuranceType: InsuranceProduct;
  zipCode: string;
  coverageAmount?: number;
  deductible?: number;
  additionalInfo?: Record<string, any>;
  leadId?: string;
}

export interface QuoteRequestData extends QuoteRequestInput {
  id: string;
  createdAt: Date;
}

export interface QuoteEstimateData {
  id: string;
  quoteRequestId: string;
  lowEstimate: number;
  highEstimate: number;
  assumptions: string[];
  disclaimer: string;
  validUntil: Date;
  createdAt: Date;
}

export interface QuoteResult {
  request: QuoteRequestData;
  estimate: QuoteEstimateData;
}

export interface QuoteCalculationParams {
  insuranceType: InsuranceProduct;
  zipCode: string;
  coverageAmount?: number;
  deductible?: number;
  additionalInfo?: Record<string, any>;
}

export interface QuoteFilter {
  insuranceType?: InsuranceProduct;
  dateFrom?: Date;
  dateTo?: Date;
  hasLead?: boolean;
}
