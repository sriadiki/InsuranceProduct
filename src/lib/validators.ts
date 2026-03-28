// Validation utilities and schemas

import { z } from 'zod';
import { InsuranceProduct, LeadStatus, OnboardingStatus } from '@/types/common';

// Common validation schemas
export const emailSchema = z.string().email('Invalid email address');

export const phoneSchema = z
  .string()
  .regex(/^\+?[\d\s\-()]+$/, 'Invalid phone number format')
  .min(10, 'Phone number must be at least 10 digits');

export const zipCodeSchema = z
  .string()
  .regex(/^\d{5}(-\d{4})?$/, 'Invalid ZIP code format');

export const urlSchema = z.string().url('Invalid URL format');

// Insurance product validation
export const insuranceProductSchema = z.enum(['auto', 'home', 'health']);

// Lead validation schemas
export const leadInputSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: emailSchema,
  phone: phoneSchema,
  insuranceType: insuranceProductSchema,
  zipCode: zipCodeSchema,
  source: z.enum(['homepage', 'landing_page', 'quote_widget']),
  metadata: z.record(z.any()).optional(),
});

export const leadStatusSchema = z.enum(['new', 'contacted', 'qualified', 'converted', 'lost']);

// Agent onboarding validation schemas
export const onboardingDataSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required'),
  email: emailSchema,
  phone: phoneSchema,
  agencyName: z.string().optional(),
  role: z.string().optional(),
  licenseNumber: z.string().min(1, 'License number is required'),
  licenseState: z.string().length(2, 'License state must be 2 characters'),
  npn: z.string().min(1, 'NPN is required'),
  linesOfAuthority: z.array(z.string()).min(1, 'At least one line of authority is required'),
  eoDocumentUrl: z.string().url().optional(),
  appointmentStatus: z.string().optional(),
  territoriesServed: z.array(z.string()).optional(),
  productsSold: z.array(insuranceProductSchema).optional(),
  complianceAcknowledged: z.boolean().refine((val) => val === true, {
    message: 'Compliance acknowledgment is required',
  }),
});

// Carrier validation schemas
export const carrierDataSchema = z.object({
  name: z.string().min(1, 'Carrier name is required'),
  lineOfBusiness: z.array(insuranceProductSchema).min(1, 'At least one line of business is required'),
  cpqUrl: urlSchema,
  logoUrl: urlSchema.optional(),
  appointmentRequired: z.boolean().optional(),
  notes: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const carrierLinkDataSchema = z.object({
  carrierId: z.string().uuid('Invalid carrier ID'),
  agentId: z.string().uuid('Invalid agent ID'),
  isAppointed: z.boolean(),
  appointmentDate: z.date().optional(),
  notes: z.string().optional(),
});

// Quote validation schemas
export const quoteRequestSchema = z.object({
  insuranceType: insuranceProductSchema,
  zipCode: zipCodeSchema,
  coverageAmount: z.number().positive().optional(),
  deductible: z.number().positive().optional(),
  additionalInfo: z.record(z.any()).optional(),
  leadId: z.string().uuid().optional(),
});

// File upload validation
export const fileUploadSchema = z.object({
  file: z.instanceof(File),
  maxSizeMB: z.number().default(10),
  allowedTypes: z.array(z.string()).default(['application/pdf']),
});

/**
 * Validate file upload
 */
export function validateFileUpload(
  file: File,
  maxSizeMB: number = 10,
  allowedTypes: string[] = ['application/pdf']
): { valid: boolean; error?: string } {
  // Check file size
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    return {
      valid: false,
      error: `File size exceeds ${maxSizeMB}MB limit`,
    };
  }

  // Check file type
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `File type ${file.type} is not allowed. Allowed types: ${allowedTypes.join(', ')}`,
    };
  }

  return { valid: true };
}

/**
 * Sanitize text input to prevent XSS
 */
export function sanitizeText(text: string): string {
  return text
    .replace(/[<>]/g, '') // Remove angle brackets
    .trim();
}

/**
 * Validate and sanitize email
 */
export function validateEmail(email: string): { valid: boolean; sanitized?: string; error?: string } {
  try {
    const sanitized = sanitizeText(email.toLowerCase());
    emailSchema.parse(sanitized);
    return { valid: true, sanitized };
  } catch (error) {
    return {
      valid: false,
      error: error instanceof z.ZodError ? error.errors[0].message : 'Invalid email',
    };
  }
}

/**
 * Validate and sanitize phone number
 */
export function validatePhone(phone: string): { valid: boolean; sanitized?: string; error?: string } {
  try {
    const sanitized = sanitizeText(phone);
    phoneSchema.parse(sanitized);
    return { valid: true, sanitized };
  } catch (error) {
    return {
      valid: false,
      error: error instanceof z.ZodError ? error.errors[0].message : 'Invalid phone number',
    };
  }
}

/**
 * Validate ZIP code
 */
export function validateZipCode(zipCode: string): { valid: boolean; error?: string } {
  try {
    zipCodeSchema.parse(zipCode);
    return { valid: true };
  } catch (error) {
    return {
      valid: false,
      error: error instanceof z.ZodError ? error.errors[0].message : 'Invalid ZIP code',
    };
  }
}
