// Common types used across the application

export type InsuranceProduct = 'auto' | 'home' | 'health';
export type UserRole = 'super_admin' | 'broker_admin' | 'agent';
export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
export type OnboardingStatus = 'pending' | 'approved' | 'rejected';
export type EmailStatus = 'sent' | 'failed' | 'bounced';

export interface Result<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ErrorResponse {
  success: false;
  error: string;
  validationErrors?: ValidationError[];
}

export interface Address {
  street?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
}
