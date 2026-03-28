// Unit tests for agent service

import { describe, it, expect, beforeEach } from 'vitest';
import {
  validateAgentData,
  validateLicenseNumber,
  validateNPN,
} from '@/server/services/agent-service';
import type { OnboardingData } from '@/types/agent';

describe('Agent Service Validation', () => {
  describe('validateLicenseNumber', () => {
    it('should accept valid license numbers', () => {
      const result = validateLicenseNumber('ABC123', 'CA');
      expect(result.valid).toBe(true);
    });

    it('should reject empty license numbers', () => {
      const result = validateLicenseNumber('', 'CA');
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });

    it('should reject license numbers with invalid characters', () => {
      const result = validateLicenseNumber('ABC@123', 'CA');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('letters, numbers, and hyphens');
    });
  });

  describe('validateNPN', () => {
    it('should accept valid 8-digit NPN', () => {
      const result = validateNPN('12345678');
      expect(result.valid).toBe(true);
    });

    it('should accept valid 10-digit NPN', () => {
      const result = validateNPN('1234567890');
      expect(result.valid).toBe(true);
    });

    it('should reject NPN with less than 8 digits', () => {
      const result = validateNPN('1234567');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('8-10 digits');
    });

    it('should reject NPN with more than 10 digits', () => {
      const result = validateNPN('12345678901');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('8-10 digits');
    });

    it('should reject NPN with non-numeric characters', () => {
      const result = validateNPN('ABC12345');
      expect(result.valid).toBe(false);
      expect(result.error).toContain('8-10 digits');
    });

    it('should reject empty NPN', () => {
      const result = validateNPN('');
      expect(result.valid).toBe(false);
      expect(result.error).toBeDefined();
    });
  });

  describe('validateAgentData', () => {
    const validData: OnboardingData = {
      fullName: 'John Doe',
      email: 'john@example.com',
      phone: '555-010-0000',
      agencyName: 'Test Agency',
      role: 'Agent',
      licenseNumber: 'ABC123',
      licenseState: 'CA',
      npn: '12345678',
      linesOfAuthority: ['Life', 'Health'],
      territoriesServed: ['CA', 'NV'],
      productsSold: ['auto', 'home'],
      complianceAcknowledged: true,
    };

    it('should accept valid agent data', () => {
      const result = validateAgentData(validData);
      expect(result.valid).toBe(true);
      expect(result.errors).toBeUndefined();
    });

    it('should reject data with missing required fields', () => {
      const invalidData = { ...validData, fullName: '' };
      const result = validateAgentData(invalidData);
      expect(result.valid).toBe(false);
      expect(result.errors).toBeDefined();
      expect(result.errors?.some((e) => e.field === 'fullName')).toBe(true);
    });

    it('should reject data with invalid email', () => {
      const invalidData = { ...validData, email: 'invalid-email' };
      const result = validateAgentData(invalidData);
      expect(result.valid).toBe(false);
      expect(result.errors).toBeDefined();
      expect(result.errors?.some((e) => e.field === 'email')).toBe(true);
    });

    it('should reject data without compliance acknowledgment', () => {
      const invalidData = { ...validData, complianceAcknowledged: false };
      const result = validateAgentData(invalidData);
      expect(result.valid).toBe(false);
      expect(result.errors).toBeDefined();
      expect(result.errors?.some((e) => e.field === 'complianceAcknowledged')).toBe(true);
    });

    it('should reject data with empty lines of authority', () => {
      const invalidData = { ...validData, linesOfAuthority: [] };
      const result = validateAgentData(invalidData);
      expect(result.valid).toBe(false);
      expect(result.errors).toBeDefined();
      expect(result.errors?.some((e) => e.field === 'linesOfAuthority')).toBe(true);
    });
  });
});
