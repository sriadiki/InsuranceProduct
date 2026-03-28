'use client';

// Multi-step onboarding form for agent registration

import { useState } from 'react';
import { onboardAgent } from '@/server/actions/onboardAgent';
import { DocumentUpload } from './DocumentUpload';
import type { OnboardingData } from '@/types/agent';
import type { InsuranceProduct } from '@/types/common';

type FormStep = 'personal' | 'license' | 'documents' | 'compliance';

interface FormErrors {
  [key: string]: string;
}

export function OnboardingForm() {
  const [currentStep, setCurrentStep] = useState<FormStep>('personal');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const [formData, setFormData] = useState<Partial<OnboardingData>>({
    fullName: '',
    email: '',
    phone: '',
    agencyName: '',
    role: '',
    licenseNumber: '',
    licenseState: '',
    npn: '',
    linesOfAuthority: [],
    territoriesServed: [],
    productsSold: [],
    eoDocumentUrl: '',
    appointmentStatus: '',
    complianceAcknowledged: false,
  });

  const updateField = (field: keyof OnboardingData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validateStep = (step: FormStep): boolean => {
    const newErrors: FormErrors = {};

    if (step === 'personal') {
      if (!formData.fullName?.trim()) {
        newErrors.fullName = 'Full name is required';
      }
      if (!formData.email?.trim()) {
        newErrors.email = 'Email is required';
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = 'Invalid email format';
      }
      if (!formData.phone?.trim()) {
        newErrors.phone = 'Phone number is required';
      }
    }

    if (step === 'license') {
      if (!formData.licenseNumber?.trim()) {
        newErrors.licenseNumber = 'License number is required';
      }
      if (!formData.licenseState?.trim()) {
        newErrors.licenseState = 'License state is required';
      }
      if (!formData.npn?.trim()) {
        newErrors.npn = 'NPN is required';
      } else if (!/^\d{8,10}$/.test(formData.npn)) {
        newErrors.npn = 'NPN must be 8-10 digits';
      }
      if (!formData.linesOfAuthority || formData.linesOfAuthority.length === 0) {
        newErrors.linesOfAuthority = 'At least one line of authority is required';
      }
    }

    if (step === 'documents') {
      if (!formData.eoDocumentUrl?.trim()) {
        newErrors.eoDocumentUrl = 'E&O certificate is required';
      }
    }

    if (step === 'compliance') {
      if (!formData.complianceAcknowledged) {
        newErrors.complianceAcknowledged = 'You must acknowledge compliance requirements';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (!validateStep(currentStep)) {
      return;
    }

    const steps: FormStep[] = ['personal', 'license', 'documents', 'compliance'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex < steps.length - 1) {
      setCurrentStep(steps[currentIndex + 1]);
    }
  };

  const handleBack = () => {
    const steps: FormStep[] = ['personal', 'license', 'documents', 'compliance'];
    const currentIndex = steps.indexOf(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(steps[currentIndex - 1]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateStep('compliance')) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const result = await onboardAgent(formData as OnboardingData);

      if (result.success) {
        setSubmitSuccess(true);
      } else {
        setSubmitError(result.error || 'Failed to submit onboarding application');
      }
    } catch (error) {
      setSubmitError('An unexpected error occurred');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDocumentUpload = (url: string) => {
    updateField('eoDocumentUrl', url);
  };

  if (submitSuccess) {
    return (
      <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow">
        <div className="text-center">
          <div className="text-green-600 text-5xl mb-4">✓</div>
          <h2 className="text-2xl font-bold mb-2">Application Submitted!</h2>
          <p className="text-gray-600 mb-4">
            Your onboarding application has been submitted successfully. Our team will review
            your information and get back to you within 2-3 business days.
          </p>
          <p className="text-sm text-gray-500">
            You will receive an email notification once your application has been reviewed.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow">
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-2">Agent Onboarding</h2>
        <div className="flex items-center justify-between">
          {(['personal', 'license', 'documents', 'compliance'] as FormStep[]).map((step, index) => (
            <div key={step} className="flex items-center flex-1">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  currentStep === step
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {index + 1}
              </div>
              {index < 3 && (
                <div className="flex-1 h-1 bg-gray-200 mx-2" />
              )}
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {currentStep === 'personal' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold mb-4">Personal Information</h3>
            
            <div>
              <label className="block text-sm font-medium mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) => updateField('fullName', e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
              />
              {errors.fullName && (
                <p className="text-red-500 text-sm mt-1">{errors.fullName}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => updateField('email', e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
              />
              {errors.email && (
                <p className="text-red-500 text-sm mt-1">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Phone <span className="text-red-500">*</span>
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => updateField('phone', e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
              />
              {errors.phone && (
                <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Agency Name</label>
              <input
                type="text"
                value={formData.agencyName}
                onChange={(e) => updateField('agencyName', e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Role</label>
              <input
                type="text"
                value={formData.role}
                onChange={(e) => updateField('role', e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
                placeholder="e.g., Agent, Senior Agent"
              />
            </div>
          </div>
        )}

        {currentStep === 'license' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold mb-4">License Information</h3>
            
            <div>
              <label className="block text-sm font-medium mb-1">
                License Number <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.licenseNumber}
                onChange={(e) => updateField('licenseNumber', e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
              />
              {errors.licenseNumber && (
                <p className="text-red-500 text-sm mt-1">{errors.licenseNumber}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                License State <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.licenseState}
                onChange={(e) => updateField('licenseState', e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="">Select state</option>
                <option value="CA">California</option>
                <option value="TX">Texas</option>
                <option value="FL">Florida</option>
                <option value="NY">New York</option>
                {/* Add more states as needed */}
              </select>
              {errors.licenseState && (
                <p className="text-red-500 text-sm mt-1">{errors.licenseState}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                NPN (National Producer Number) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.npn}
                onChange={(e) => updateField('npn', e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
                placeholder="8-10 digits"
              />
              {errors.npn && (
                <p className="text-red-500 text-sm mt-1">{errors.npn}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Lines of Authority <span className="text-red-500">*</span>
              </label>
              <div className="space-y-2">
                {['Life', 'Health', 'Property', 'Casualty', 'Auto'].map((line) => (
                  <label key={line} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.linesOfAuthority?.includes(line)}
                      onChange={(e) => {
                        const current = formData.linesOfAuthority || [];
                        if (e.target.checked) {
                          updateField('linesOfAuthority', [...current, line]);
                        } else {
                          updateField('linesOfAuthority', current.filter((l) => l !== line));
                        }
                      }}
                      className="mr-2"
                    />
                    {line}
                  </label>
                ))}
              </div>
              {errors.linesOfAuthority && (
                <p className="text-red-500 text-sm mt-1">{errors.linesOfAuthority}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Products Sold</label>
              <div className="space-y-2">
                {(['auto', 'home', 'health'] as InsuranceProduct[]).map((product) => (
                  <label key={product} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.productsSold?.includes(product)}
                      onChange={(e) => {
                        const current = formData.productsSold || [];
                        if (e.target.checked) {
                          updateField('productsSold', [...current, product]);
                        } else {
                          updateField('productsSold', current.filter((p) => p !== product));
                        }
                      }}
                      className="mr-2"
                    />
                    {product.charAt(0).toUpperCase() + product.slice(1)} Insurance
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {currentStep === 'documents' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold mb-4">Documents</h3>
            
            <div>
              <label className="block text-sm font-medium mb-1">
                E&O Certificate <span className="text-red-500">*</span>
              </label>
              <DocumentUpload
                onUploadComplete={handleDocumentUpload}
                currentUrl={formData.eoDocumentUrl}
              />
              {errors.eoDocumentUrl && (
                <p className="text-red-500 text-sm mt-1">{errors.eoDocumentUrl}</p>
              )}
            </div>
          </div>
        )}

        {currentStep === 'compliance' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold mb-4">Compliance</h3>
            
            <div className="bg-gray-50 p-4 rounded-md">
              <h4 className="font-medium mb-2">Compliance Requirements</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                <li>I certify that all information provided is accurate and complete</li>
                <li>I maintain valid E&O insurance coverage</li>
                <li>I agree to comply with all applicable insurance regulations</li>
                <li>I will maintain my license in good standing</li>
                <li>I understand that false information may result in termination</li>
              </ul>
            </div>

            <label className="flex items-start">
              <input
                type="checkbox"
                checked={formData.complianceAcknowledged}
                onChange={(e) => updateField('complianceAcknowledged', e.target.checked)}
                className="mt-1 mr-2"
              />
              <span className="text-sm">
                I acknowledge and agree to the compliance requirements listed above{' '}
                <span className="text-red-500">*</span>
              </span>
            </label>
            {errors.complianceAcknowledged && (
              <p className="text-red-500 text-sm mt-1">{errors.complianceAcknowledged}</p>
            )}
          </div>
        )}

        {submitError && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-600 text-sm">{submitError}</p>
          </div>
        )}

        <div className="flex justify-between mt-6">
          <button
            type="button"
            onClick={handleBack}
            disabled={currentStep === 'personal'}
            className="px-4 py-2 border rounded-md disabled:opacity-50"
          >
            Back
          </button>

          {currentStep !== 'compliance' ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Next
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Application'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
