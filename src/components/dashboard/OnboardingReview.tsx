'use client';

// Admin component for reviewing and approving/rejecting agent onboarding

import { useState } from 'react';
import { approveAgent, rejectAgent } from '@/server/actions/onboardAgent';
import type { AgentProfile } from '@/types/agent';

interface OnboardingReviewProps {
  agent: AgentProfile;
  onStatusChange?: () => void;
}

export function OnboardingReview({ agent, onStatusChange }: OnboardingReviewProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  const handleApprove = async () => {
    setIsProcessing(true);
    setError(null);

    try {
      const result = await approveAgent(agent.id);

      if (result.success) {
        onStatusChange?.();
      } else {
        setError(result.error || 'Failed to approve agent');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    setIsProcessing(true);
    setError(null);

    try {
      const result = await rejectAgent(agent.id, rejectionReason);

      if (result.success) {
        setShowRejectModal(false);
        onStatusChange?.();
      } else {
        setError(result.error || 'Failed to reject agent');
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b">
        <h2 className="text-xl font-bold">Agent Onboarding Review</h2>
        <p className="text-sm text-gray-600 mt-1">
          Review the agent's credentials and documentation
        </p>
      </div>

      <div className="p-6 space-y-6">
        {/* Personal Information */}
        <div>
          <h3 className="font-semibold mb-3">Personal Information</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Full Name:</span>
              <p className="font-medium">{agent.fullName}</p>
            </div>
            <div>
              <span className="text-gray-600">Email:</span>
              <p className="font-medium">{agent.email}</p>
            </div>
            <div>
              <span className="text-gray-600">Phone:</span>
              <p className="font-medium">{agent.phone}</p>
            </div>
            {agent.agencyName && (
              <div>
                <span className="text-gray-600">Agency:</span>
                <p className="font-medium">{agent.agencyName}</p>
              </div>
            )}
          </div>
        </div>

        {/* License Information */}
        <div>
          <h3 className="font-semibold mb-3">License Information</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">License Number:</span>
              <p className="font-medium">{agent.licenseNumber}</p>
            </div>
            <div>
              <span className="text-gray-600">License State:</span>
              <p className="font-medium">{agent.licenseState}</p>
            </div>
            <div>
              <span className="text-gray-600">NPN:</span>
              <p className="font-medium">{agent.npn}</p>
            </div>
            <div>
              <span className="text-gray-600">Lines of Authority:</span>
              <p className="font-medium">{agent.linesOfAuthority.join(', ')}</p>
            </div>
          </div>
        </div>

        {/* Documents */}
        <div>
          <h3 className="font-semibold mb-3">Documents</h3>
          {agent.eoDocumentUrl ? (
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
              <div className="flex items-center space-x-2">
                <span className="text-gray-600">📄</span>
                <span className="text-sm text-gray-700">E&O Certificate</span>
              </div>
              <a
                href={agent.eoDocumentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 text-sm hover:underline"
              >
                View Document
              </a>
            </div>
          ) : (
            <p className="text-sm text-gray-500">No E&O certificate uploaded</p>
          )}
        </div>

        {/* Submission Details */}
        <div>
          <h3 className="font-semibold mb-3">Submission Details</h3>
          <div className="text-sm text-gray-600">
            <p>
              Submitted: {new Date(agent.createdAt).toLocaleDateString()} at{' '}
              {new Date(agent.createdAt).toLocaleTimeString()}
            </p>
          </div>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {/* Action Buttons */}
        {agent.onboardingStatus === 'pending' && (
          <div className="flex space-x-3 pt-4 border-t">
            <button
              onClick={handleApprove}
              disabled={isProcessing}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
            >
              {isProcessing ? 'Processing...' : 'Approve'}
            </button>
            <button
              onClick={() => setShowRejectModal(true)}
              disabled={isProcessing}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
            >
              Reject
            </button>
          </div>
        )}

        {agent.onboardingStatus === 'approved' && (
          <div className="p-3 bg-green-50 border border-green-200 rounded-md">
            <p className="text-green-800 text-sm">
              ✓ This agent was approved on{' '}
              {agent.approvedAt && new Date(agent.approvedAt).toLocaleDateString()}
            </p>
          </div>
        )}

        {agent.onboardingStatus === 'rejected' && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-800 text-sm">
              ✗ This agent was rejected on{' '}
              {agent.approvedAt && new Date(agent.approvedAt).toLocaleDateString()}
            </p>
          </div>
        )}
      </div>

      {/* Rejection Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-bold mb-4">Reject Application</h3>
            <p className="text-sm text-gray-600 mb-4">
              Please provide a reason for rejecting this application. This will be sent to the
              agent.
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Reason for rejection..."
              className="w-full px-3 py-2 border rounded-md mb-4"
              rows={4}
            />
            <div className="flex space-x-3">
              <button
                onClick={() => setShowRejectModal(false)}
                disabled={isProcessing}
                className="flex-1 px-4 py-2 border rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={isProcessing || !rejectionReason.trim()}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50"
              >
                {isProcessing ? 'Processing...' : 'Confirm Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
