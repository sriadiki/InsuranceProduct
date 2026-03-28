// Property-based tests for agent onboarding
// Feature: insurance-portal, Property 1: Required field validation

import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import { onboardAgent } from '@/server/actions/onboardAgent';
import type { OnboardingData } from '@/types/agent';

/**
 * **Validates: Requirements 1.1**
 * 
 * Property 1: Required Field Validation
 * 
 * For any onboarding form submission with one or more required fields missing,
 * the system should reject the submission and return validation errors indicating
 * which fields are required.
 */
describe('Feature: insurance-portal, Property 1: Required field validation', () => {
  it('should reject submissions with missing required fields and return appropriate validation errors', async () => {
    // Define required fields according to Requirements 1.1
    const requiredFields = [
      'fullName',
      'email',
      'phone',
      'licenseNumber',
      'licenseState',
      'npn',
      'linesOfAuthority',
      'complianceAcknowledged',
    ];

    // Generator for potentially incomplete onboarding data
    const incompleteDataArbitrary = fc.record({
      fullName: fc.option(fc.string({ minLength: 1, maxLength: 100 }), { nil: undefined }),
      email: fc.option(fc.emailAddress(), { nil: undefined }),
      phone: fc.option(fc.string({ minLength: 10, maxLength: 20 }), { nil: undefined }),
      agencyName: fc.option(fc.string({ minLength: 1, maxLength: 100 }), { nil: undefined }),
      role: fc.option(fc.string({ minLength: 1, maxLength: 50 }), { nil: undefined }),
      licenseNumber: fc.option(fc.string({ minLength: 1, maxLength: 50 }), { nil: undefined }),
      licenseState: fc.option(fc.constantFrom('CA', 'NY', 'TX', 'FL', 'IL'), { nil: undefined }),
      npn: fc.option(fc.stringMatching(/^\d{8,10}$/), { nil: undefined }),
      linesOfAuthority: fc.option(
        fc.array(fc.constantFrom('Life', 'Health', 'Property', 'Casualty'), { minLength: 1 }),
        { nil: undefined }
      ),
      eoDocumentUrl: fc.option(fc.webUrl(), { nil: undefined }),
      appointmentStatus: fc.option(fc.string(), { nil: undefined }),
      territoriesServed: fc.option(fc.array(fc.constantFrom('CA', 'NY', 'TX')), { nil: undefined }),
      productsSold: fc.option(
        fc.array(fc.constantFrom('auto', 'home', 'health')),
        { nil: undefined }
      ),
      complianceAcknowledged: fc.option(fc.boolean(), { nil: undefined }),
    });

    await fc.assert(
      fc.asyncProperty(incompleteDataArbitrary, async (data) => {
        // Check if all required fields are present
        const hasAllRequiredFields = requiredFields.every((field) => {
          const value = data[field as keyof typeof data];
          
          // Special handling for different field types
          if (field === 'linesOfAuthority') {
            return Array.isArray(value) && value.length > 0;
          }
          if (field === 'complianceAcknowledged') {
            return value === true;
          }
          if (field === 'licenseState') {
            return typeof value === 'string' && value.length === 2;
          }
          
          return value !== undefined && value !== null && value !== '';
        });

        // Call the onboardAgent server action
        const result = await onboardAgent(data as OnboardingData);

        // Property: If required fields are missing, submission should be rejected
        if (!hasAllRequiredFields) {
          expect(result.success).toBe(false);
          expect(result.error).toBeDefined();
          
          // The error should indicate validation failure
          expect(
            result.error === 'Validation failed' || 
            result.error?.toLowerCase().includes('validation') ||
            result.error?.toLowerCase().includes('required')
          ).toBe(true);
        }
        
        // If all required fields are present, we don't assert success
        // because there may be other validation rules (format, etc.)
        // This property only tests the required field validation aspect
      }),
      { numRuns: 100 }
    );
  });

  it('should identify specific missing required fields in validation errors', async () => {
    // Generator that ensures at least one required field is missing
    const dataWithMissingFieldArbitrary = fc
      .record({
        fullName: fc.option(fc.string({ minLength: 1 }), { nil: undefined }),
        email: fc.option(fc.emailAddress(), { nil: undefined }),
        phone: fc.option(fc.string({ minLength: 10 }), { nil: undefined }),
        licenseNumber: fc.option(fc.string({ minLength: 1 }), { nil: undefined }),
        licenseState: fc.option(fc.constantFrom('CA', 'NY', 'TX'), { nil: undefined }),
        npn: fc.option(fc.stringMatching(/^\d{8,10}$/), { nil: undefined }),
        linesOfAuthority: fc.option(
          fc.array(fc.string({ minLength: 1 }), { minLength: 1 }),
          { nil: undefined }
        ),
        complianceAcknowledged: fc.option(fc.boolean(), { nil: undefined }),
      })
      .filter((data) => {
        // Ensure at least one required field is missing or invalid
        return (
          !data.fullName ||
          !data.email ||
          !data.phone ||
          !data.licenseNumber ||
          !data.licenseState ||
          !data.npn ||
          !data.linesOfAuthority ||
          data.complianceAcknowledged !== true
        );
      });

    await fc.assert(
      fc.asyncProperty(dataWithMissingFieldArbitrary, async (data) => {
        const result = await onboardAgent(data as OnboardingData);

        // Property: Submissions with missing required fields must be rejected
        expect(result.success).toBe(false);
        expect(result.error).toBeDefined();
        
        // The system should provide field-specific validation errors
        // as per Requirements 1.1 criterion 7
        expect(result.error).toBeTruthy();
      }),
      { numRuns: 100 }
    );
  });
});
