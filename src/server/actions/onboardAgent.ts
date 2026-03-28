'use server';

// Server actions for agent onboarding

import { revalidatePath } from 'next/cache';
import { createAgent, updateAgentStatus, getAgentById } from '@/server/services/agent-service';
import { requireAdmin, getCurrentUser } from '@/lib/auth';
import type { Result } from '@/types/common';
import type { OnboardingData, AgentProfile } from '@/types/agent';

/**
 * Submit agent onboarding application
 */
export async function onboardAgent(
  data: OnboardingData
): Promise<Result<AgentProfile>> {
  try {
    // Create agent record with pending status
    const result = await createAgent(data);

    if (!result.success) {
      return result;
    }

    // Revalidate relevant paths
    revalidatePath('/dashboard/agents');
    revalidatePath('/agents/onboarding');

    return result;
  } catch (error) {
    console.error('Onboard agent action error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to submit onboarding',
    };
  }
}

/**
 * Approve agent onboarding (admin only)
 */
export async function approveAgent(agentId: string): Promise<Result<AgentProfile>> {
  try {
    // Check admin authorization
    const user = await requireAdmin();

    // Verify agent exists and is in pending status
    const agentResult = await getAgentById(agentId);
    if (!agentResult.success) {
      return {
        success: false,
        error: 'Agent not found',
      };
    }

    if (agentResult.data!.onboardingStatus !== 'pending') {
      return {
        success: false,
        error: 'Agent is not in pending status',
      };
    }

    // Update agent status to approved
    const result = await updateAgentStatus(agentId, 'approved', user.id);

    if (!result.success) {
      return result;
    }

    // Revalidate relevant paths
    revalidatePath('/dashboard/agents');
    revalidatePath(`/dashboard/agents/${agentId}`);

    return result;
  } catch (error) {
    console.error('Approve agent action error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to approve agent',
    };
  }
}

/**
 * Reject agent onboarding (admin only)
 */
export async function rejectAgent(
  agentId: string,
  reason?: string
): Promise<Result<AgentProfile>> {
  try {
    // Check admin authorization
    const user = await requireAdmin();

    // Verify agent exists and is in pending status
    const agentResult = await getAgentById(agentId);
    if (!agentResult.success) {
      return {
        success: false,
        error: 'Agent not found',
      };
    }

    if (agentResult.data!.onboardingStatus !== 'pending') {
      return {
        success: false,
        error: 'Agent is not in pending status',
      };
    }

    // Update agent status to rejected
    const result = await updateAgentStatus(agentId, 'rejected', user.id);

    if (!result.success) {
      return result;
    }

    // TODO: Send rejection notification email with reason
    // This would be implemented in task 6 (email automation)

    // Revalidate relevant paths
    revalidatePath('/dashboard/agents');
    revalidatePath(`/dashboard/agents/${agentId}`);

    return result;
  } catch (error) {
    console.error('Reject agent action error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to reject agent',
    };
  }
}

/**
 * Get pending agent onboarding submissions (admin only)
 */
export async function getPendingAgents(): Promise<Result<AgentProfile[]>> {
  try {
    // Check admin authorization
    await requireAdmin();

    const { getAgents } = await import('@/server/services/agent-service');
    const result = await getAgents({ status: 'pending' });

    return result;
  } catch (error) {
    console.error('Get pending agents action error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch pending agents',
    };
  }
}

/**
 * Get agent profile by ID
 */
export async function getAgentProfile(agentId: string): Promise<Result<AgentProfile>> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return {
        success: false,
        error: 'Authentication required',
      };
    }

    const result = await getAgentById(agentId);
    return result;
  } catch (error) {
    console.error('Get agent profile action error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to fetch agent profile',
    };
  }
}
