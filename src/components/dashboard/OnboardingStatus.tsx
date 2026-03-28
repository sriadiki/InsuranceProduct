'use client';

// Component to display onboarding progress and status

import type { OnboardingStatus as Status } from '@/types/common';

interface OnboardingStatusProps {
  status: Status;
  submittedAt?: Date;
  approvedAt?: Date;
  approvedBy?: string;
}

export function OnboardingStatus({
  status,
  submittedAt,
  approvedAt,
  approvedBy,
}: OnboardingStatusProps) {
  const getStatusColor = (status: Status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: Status) => {
    switch (status) {
      case 'pending':
        return '⏳';
      case 'approved':
        return '✓';
      case 'rejected':
        return '✗';
      default:
        return '?';
    }
  };

  const getStatusMessage = (status: Status) => {
    switch (status) {
      case 'pending':
        return 'Your application is under review. We will notify you once it has been processed.';
      case 'approved':
        return 'Congratulations! Your application has been approved. You now have full access to the portal.';
      case 'rejected':
        return 'Your application was not approved. Please contact support for more information.';
      default:
        return 'Status unknown';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-bold mb-4">Onboarding Status</h2>

      <div className="space-y-4">
        <div
          className={`flex items-center justify-between p-4 rounded-lg border ${getStatusColor(
            status
          )}`}
        >
          <div className="flex items-center space-x-3">
            <span className="text-2xl">{getStatusIcon(status)}</span>
            <div>
              <p className="font-semibold capitalize">{status}</p>
              <p className="text-sm">{getStatusMessage(status)}</p>
            </div>
          </div>
        </div>

        <div className="space-y-2 text-sm text-gray-600">
          {submittedAt && (
            <div className="flex justify-between">
              <span>Submitted:</span>
              <span className="font-medium">
                {new Date(submittedAt).toLocaleDateString()}
              </span>
            </div>
          )}

          {approvedAt && (
            <div className="flex justify-between">
              <span>Processed:</span>
              <span className="font-medium">
                {new Date(approvedAt).toLocaleDateString()}
              </span>
            </div>
          )}

          {status === 'pending' && (
            <div className="mt-4 p-3 bg-blue-50 rounded-md">
              <p className="text-sm text-blue-800">
                <strong>What happens next?</strong>
              </p>
              <ul className="list-disc list-inside text-sm text-blue-700 mt-2 space-y-1">
                <li>Our team will review your credentials</li>
                <li>We will verify your license and E&O certificate</li>
                <li>You will receive an email notification within 2-3 business days</li>
              </ul>
            </div>
          )}

          {status === 'approved' && (
            <div className="mt-4 p-3 bg-green-50 rounded-md">
              <p className="text-sm text-green-800">
                <strong>You can now:</strong>
              </p>
              <ul className="list-disc list-inside text-sm text-green-700 mt-2 space-y-1">
                <li>Access carrier CPQ systems</li>
                <li>View and manage assigned leads</li>
                <li>Generate quotes for customers</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
