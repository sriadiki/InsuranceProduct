// Agent service layer - handles agent CRUD operations and business logic

import { createServerClient, createAdminClient } from '@/lib/supabase';
import { onboardingDataSchema } from '@/lib/validators';
import { uploadAgentDocument } from '@/lib/storage';
import type { Result } from '@/types/common';
import type { OnboardingData, AgentProfile } from '@/types/agent';
import { z } from 'zod';

/**
 * Create a new agent onboarding record
 */
export async function createAgent(
  data: OnboardingData
): Promise<Result<AgentProfile>> {
  try {
    // Validate input data
    const validationResult = onboardingDataSchema.safeParse(data);
    if (!validationResult.success) {
      return {
        success: false,
        error: 'Validation failed',
      };
    }

    const validatedData = validationResult.data;

    // Use admin client to bypass RLS for creation
    const supabase = createAdminClient();

    // Insert agent record
    const { data: agent, error } = await supabase
      .from('agents')
      .insert({
        full_name: validatedData.fullName,
        email: validatedData.email,
        phone: validatedData.phone,
        agency_name: validatedData.agencyName,
        role: validatedData.role,
        license_number: validatedData.licenseNumber,
        license_state: validatedData.licenseState,
        npn: validatedData.npn,
        lines_of_authority: validatedData.linesOfAuthority,
        eo_document_url: validatedData.eoDocumentUrl,
        appointment_status: validatedData.appointmentStatus,
        territories_served: validatedData.territoriesServed,
        products_sold: validatedData.productsSold,
        compliance_acknowledged: validatedData.complianceAcknowledged,
        onboarding_status: 'pending',
      })
      .select()
      .single();

    if (error) {
      console.error('Agent creation error:', error);
      return {
        success: false,
        error: error.message || 'Failed to create agent',
      };
    }

    return {
      success: true,
      data: mapDatabaseAgentToProfile(agent),
    };
  } catch (error) {
    console.error('Unexpected agent creation error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred',
    };
  }
}

/**
 * Get agent by ID
 */
export async function getAgentById(agentId: string): Promise<Result<AgentProfile>> {
  try {
    const supabase = createServerClient();

    const { data: agent, error } = await supabase
      .from('agents')
      .select('*')
      .eq('id', agentId)
      .single();

    if (error) {
      console.error('Agent fetch error:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch agent',
      };
    }

    if (!agent) {
      return {
        success: false,
        error: 'Agent not found',
      };
    }

    return {
      success: true,
      data: mapDatabaseAgentToProfile(agent),
    };
  } catch (error) {
    console.error('Unexpected agent fetch error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred',
    };
  }
}

/**
 * Get all agents with optional filtering
 */
export async function getAgents(filters?: {
  status?: 'pending' | 'approved' | 'rejected';
  brokerageId?: string;
}): Promise<Result<AgentProfile[]>> {
  try {
    const supabase = createServerClient();

    let query = supabase.from('agents').select('*');

    if (filters?.status) {
      query = query.eq('onboarding_status', filters.status);
    }

    if (filters?.brokerageId) {
      query = query.eq('brokerage_id', filters.brokerageId);
    }

    const { data: agents, error } = await query.order('created_at', { ascending: false });

    if (error) {
      console.error('Agents fetch error:', error);
      return {
        success: false,
        error: error.message || 'Failed to fetch agents',
      };
    }

    return {
      success: true,
      data: agents.map(mapDatabaseAgentToProfile),
    };
  } catch (error) {
    console.error('Unexpected agents fetch error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred',
    };
  }
}

/**
 * Update agent information
 */
export async function updateAgent(
  agentId: string,
  updates: Partial<OnboardingData>
): Promise<Result<AgentProfile>> {
  try {
    const supabase = createServerClient();

    // Build update object
    const updateData: Record<string, any> = {};

    if (updates.fullName) updateData.full_name = updates.fullName;
    if (updates.email) updateData.email = updates.email;
    if (updates.phone) updateData.phone = updates.phone;
    if (updates.agencyName) updateData.agency_name = updates.agencyName;
    if (updates.role) updateData.role = updates.role;
    if (updates.licenseNumber) updateData.license_number = updates.licenseNumber;
    if (updates.licenseState) updateData.license_state = updates.licenseState;
    if (updates.npn) updateData.npn = updates.npn;
    if (updates.linesOfAuthority) updateData.lines_of_authority = updates.linesOfAuthority;
    if (updates.eoDocumentUrl) updateData.eo_document_url = updates.eoDocumentUrl;
    if (updates.appointmentStatus) updateData.appointment_status = updates.appointmentStatus;
    if (updates.territoriesServed) updateData.territories_served = updates.territoriesServed;
    if (updates.productsSold) updateData.products_sold = updates.productsSold;
    if (updates.complianceAcknowledged !== undefined) {
      updateData.compliance_acknowledged = updates.complianceAcknowledged;
    }

    const { data: agent, error } = await supabase
      .from('agents')
      .update(updateData)
      .eq('id', agentId)
      .select()
      .single();

    if (error) {
      console.error('Agent update error:', error);
      return {
        success: false,
        error: error.message || 'Failed to update agent',
      };
    }

    return {
      success: true,
      data: mapDatabaseAgentToProfile(agent),
    };
  } catch (error) {
    console.error('Unexpected agent update error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred',
    };
  }
}

/**
 * Update agent onboarding status (approve/reject)
 */
export async function updateAgentStatus(
  agentId: string,
  status: 'approved' | 'rejected',
  approvedBy: string
): Promise<Result<AgentProfile>> {
  try {
    const supabase = createAdminClient();

    const updateData: Record<string, any> = {
      onboarding_status: status,
      approved_by: approvedBy,
    };

    if (status === 'approved') {
      updateData.approved_at = new Date().toISOString();
    }

    const { data: agent, error } = await supabase
      .from('agents')
      .update(updateData)
      .eq('id', agentId)
      .select()
      .single();

    if (error) {
      console.error('Agent status update error:', error);
      return {
        success: false,
        error: error.message || 'Failed to update agent status',
      };
    }

    return {
      success: true,
      data: mapDatabaseAgentToProfile(agent),
    };
  } catch (error) {
    console.error('Unexpected agent status update error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred',
    };
  }
}

/**
 * Delete agent
 */
export async function deleteAgent(agentId: string): Promise<Result<void>> {
  try {
    const supabase = createServerClient();

    const { error } = await supabase.from('agents').delete().eq('id', agentId);

    if (error) {
      console.error('Agent deletion error:', error);
      return {
        success: false,
        error: error.message || 'Failed to delete agent',
      };
    }

    return {
      success: true,
    };
  } catch (error) {
    console.error('Unexpected agent deletion error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred',
    };
  }
}

/**
 * Upload agent document (E&O certificate)
 */
export async function uploadAgentDocumentFile(
  file: File,
  agentId: string,
  documentType: string = 'eo_certificate'
): Promise<Result<{ url: string; path: string }>> {
  try {
    // Validate file
    if (!file) {
      return {
        success: false,
        error: 'No file provided',
      };
    }

    // Upload to storage
    const uploadResult = await uploadAgentDocument(file, agentId, documentType);

    if (!uploadResult.success) {
      return uploadResult;
    }

    // Update agent record with document URL
    const supabase = createServerClient();
    const { error: updateError } = await supabase
      .from('agents')
      .update({ eo_document_url: uploadResult.data!.url })
      .eq('id', agentId);

    if (updateError) {
      console.error('Agent document URL update error:', updateError);
      return {
        success: false,
        error: 'File uploaded but failed to update agent record',
      };
    }

    return uploadResult;
  } catch (error) {
    console.error('Unexpected document upload error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'An unexpected error occurred',
    };
  }
}

/**
 * Validate agent data
 */
export function validateAgentData(data: OnboardingData): {
  valid: boolean;
  errors?: Array<{ field: string; message: string }>;
} {
  const result = onboardingDataSchema.safeParse(data);

  if (result.success) {
    return { valid: true };
  }

  const errors = result.error.errors.map((err) => ({
    field: err.path.join('.'),
    message: err.message,
  }));

  return {
    valid: false,
    errors,
  };
}

/**
 * Validate license number format
 */
export function validateLicenseNumber(licenseNumber: string, state: string): {
  valid: boolean;
  error?: string;
} {
  if (!licenseNumber || licenseNumber.trim().length === 0) {
    return {
      valid: false,
      error: 'License number is required',
    };
  }

  // Basic validation - alphanumeric with optional hyphens
  const licenseRegex = /^[A-Z0-9-]+$/i;
  if (!licenseRegex.test(licenseNumber)) {
    return {
      valid: false,
      error: 'License number must contain only letters, numbers, and hyphens',
    };
  }

  return { valid: true };
}

/**
 * Validate NPN (National Producer Number)
 */
export function validateNPN(npn: string): {
  valid: boolean;
  error?: string;
} {
  if (!npn || npn.trim().length === 0) {
    return {
      valid: false,
      error: 'NPN is required',
    };
  }

  // NPN should be numeric and typically 8-10 digits
  const npnRegex = /^\d{8,10}$/;
  if (!npnRegex.test(npn)) {
    return {
      valid: false,
      error: 'NPN must be 8-10 digits',
    };
  }

  return { valid: true };
}

/**
 * Map database agent record to AgentProfile type
 */
function mapDatabaseAgentToProfile(agent: any): AgentProfile {
  return {
    id: agent.id,
    userId: agent.user_id,
    brokerageId: agent.brokerage_id,
    fullName: agent.full_name,
    email: agent.email,
    phone: agent.phone,
    agencyName: agent.agency_name,
    licenseNumber: agent.license_number,
    licenseState: agent.license_state,
    npn: agent.npn,
    linesOfAuthority: agent.lines_of_authority,
    eoDocumentUrl: agent.eo_document_url,
    onboardingStatus: agent.onboarding_status,
    approvedAt: agent.approved_at ? new Date(agent.approved_at) : undefined,
    approvedBy: agent.approved_by,
    createdAt: new Date(agent.created_at),
    updatedAt: new Date(agent.updated_at),
  };
}
