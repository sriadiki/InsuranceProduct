// Authentication helper functions

import { createServerClient } from './supabase';
import { UserRole } from '@/types/common';

/**
 * Get the current authenticated user
 */
export async function getCurrentUser() {
  const supabase = createServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    return null;
  }

  const { data: user } = await supabase
    .from('users')
    .select('*')
    .eq('id', session.user.id)
    .single();

  return user;
}

/**
 * Get the current user's role
 */
export async function getUserRole(): Promise<UserRole | null> {
  const user = await getCurrentUser();
  return user?.role || null;
}

/**
 * Check if the current user has a specific role
 */
export async function hasRole(role: UserRole): Promise<boolean> {
  const userRole = await getUserRole();
  return userRole === role;
}

/**
 * Check if the current user is an admin (broker_admin or super_admin)
 */
export async function isAdmin(): Promise<boolean> {
  const userRole = await getUserRole();
  return userRole === 'broker_admin' || userRole === 'super_admin';
}

/**
 * Check if the current user is a super admin
 */
export async function isSuperAdmin(): Promise<boolean> {
  return hasRole('super_admin');
}

/**
 * Get the current user's brokerage ID
 */
export async function getUserBrokerageId(): Promise<string | null> {
  const user = await getCurrentUser();
  return user?.brokerage_id || null;
}

/**
 * Require authentication - throws error if not authenticated
 */
export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('Authentication required');
  }
  return user;
}

/**
 * Require specific role - throws error if user doesn't have the role
 */
export async function requireRole(role: UserRole) {
  const user = await requireAuth();
  if (user.role !== role) {
    throw new Error(`Role ${role} required`);
  }
  return user;
}

/**
 * Require admin role - throws error if user is not an admin
 */
export async function requireAdmin() {
  const user = await requireAuth();
  if (user.role !== 'broker_admin' && user.role !== 'super_admin') {
    throw new Error('Admin role required');
  }
  return user;
}

/**
 * Require super admin role - throws error if user is not a super admin
 */
export async function requireSuperAdmin() {
  return requireRole('super_admin');
}

/**
 * Check if user can access a specific brokerage
 */
export async function canAccessBrokerage(brokerageId: string): Promise<boolean> {
  const user = await getCurrentUser();
  if (!user) return false;

  // Super admins can access all brokerages
  if (user.role === 'super_admin') return true;

  // Other users can only access their own brokerage
  return user.brokerage_id === brokerageId;
}

/**
 * Check if user can access a specific agent
 */
export async function canAccessAgent(agentId: string): Promise<boolean> {
  const supabase = createServerClient();
  const user = await getCurrentUser();
  if (!user) return false;

  // Super admins can access all agents
  if (user.role === 'super_admin') return true;

  // Get the agent's brokerage
  const { data: agent } = await supabase
    .from('agents')
    .select('brokerage_id, user_id')
    .eq('id', agentId)
    .single();

  if (!agent) return false;

  // Agents can access their own record
  if (agent.user_id === user.id) return true;

  // Broker admins can access agents in their brokerage
  if (user.role === 'broker_admin' && agent.brokerage_id === user.brokerage_id) {
    return true;
  }

  return false;
}

/**
 * Check if user can access a specific lead
 */
export async function canAccessLead(leadId: string): Promise<boolean> {
  const supabase = createServerClient();
  const user = await getCurrentUser();
  if (!user) return false;

  // Super admins can access all leads
  if (user.role === 'super_admin') return true;

  // Get the lead
  const { data: lead } = await supabase
    .from('leads')
    .select('brokerage_id, assigned_agent_id')
    .eq('id', leadId)
    .single();

  if (!lead) return false;

  // Broker admins can access leads in their brokerage
  if (user.role === 'broker_admin' && lead.brokerage_id === user.brokerage_id) {
    return true;
  }

  // Agents can access their assigned leads
  if (user.role === 'agent') {
    const { data: agent } = await supabase
      .from('agents')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (agent && lead.assigned_agent_id === agent.id) {
      return true;
    }
  }

  return false;
}
