import { Organization, DoctorUsage, OrganizationUsage, ModelType } from '@/types/BillingTypes';
import { verifyUser } from './userService';
import { getDoctorName } from '@/data/doctors';
import { getApiBaseUrl } from './environmentService';

// Get API base URL dynamically from environment selector or .env
// This function is called each time to get the current environment's URL
const getAPIBaseURL = () => getApiBaseUrl();

// API functions
/**
 * Authenticate user by email and password
 * Returns organization info if authentication succeeds
 */
export async function authenticateUser(email: string, password: string): Promise<Organization | null> {
  // First, check local user database
  const user = verifyUser(email, password);
  if (user) {
    return {
      id: user.organizationId,
      name: user.organizationName,
      city: '',
      state: '',
    };
  }

  // Try backend API
  try {
      const response = await fetch(`${getAPIBaseURL()}/users/authenticate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    
    if (!response.ok) {
      const errorText = await response.text().catch(() => response.statusText);
      throw new Error(`Authentication failed (${response.status}): ${errorText || response.statusText}`);
    }
    
    const data = await response.json();
    // Backend should return user info with organization details
    const org: Organization = {
      id: String(data.organization_id || data.org_id || ''),
      name: data.organization_name || data.orgname || '',
      city: data.city || '',
      state: data.state || '',
    };
    
    if (!org.id || !org.name) {
      throw new Error('Invalid response format from authentication endpoint. Expected organization_id and organization_name');
    }
    return org;
  } catch (err) {
    if (err instanceof Error) {
      throw err;
    }
    throw new Error('Network error during authentication');
  }
}

/**
 * @deprecated Use authenticateUser instead
 * Kept for backward compatibility
 */
export async function authenticateOrganization(orgId: string, password: string): Promise<Organization | null> {
  try {
    const response = await fetch(`${getAPIBaseURL()}/organizations/${orgId}/authenticate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    
    if (!response.ok) {
      const errorText = await response.text().catch(() => response.statusText);
      throw new Error(`Authentication failed (${response.status}): ${errorText || response.statusText}`);
    }
    
    const data = await response.json();
    // Ensure the response has the expected structure
    // Backend may return organization_id instead of id, orgname instead of name
    const org: Organization = {
      id: String(data.id || data.organization_id || orgId),
      name: data.name || data.orgname || '',
      city: data.city || '',
      state: data.state || '',
    };
    
    if (!org.id || !org.name) {
      throw new Error('Invalid response format from authentication endpoint. Expected id/organization_id and name/orgname');
    }
    return org;
  } catch (err) {
    if (err instanceof Error) {
      throw err;
    }
    throw new Error('Network error during authentication');
  }
}

export async function getOrgMonthlyUsage(
  orgId: string,
  fromMonth: string,
  toMonth: string
): Promise<OrganizationUsage[]> {
  const response = await fetch(
    `${getAPIBaseURL()}/org-token-stats/${orgId}?from_month=${fromMonth}&to_month=${toMonth}`
  );
  if (!response.ok) {
    const errorText = await response.text().catch(() => response.statusText);
    throw new Error(`Failed to fetch organization monthly usage (${response.status}): ${errorText || response.statusText}`);
  }
  
  const data = await response.json();
  
  // Backend MUST return array format with model breakdown
  // Expected format: [{ organization_id, total_tokens, input_tokens, output_tokens, usage_count, model_used, month }]
  // If backend returns nested format, it needs to be fixed on backend side
  
  if (Array.isArray(data)) {
    // Validate that each entry has required fields
    return data.map((item: any) => ({
      organization_id: String(item.organization_id || item.org_id || orgId),
      total_tokens: item.total_tokens || 0,
      input_tokens: item.input_tokens || 0,
      output_tokens: item.output_tokens || 0,
      usage_count: item.usage_count || 0,
      model_used: (item.model_used || 'gemini-2.5-flash') as ModelType,
      month: item.month,
    }));
  }
  
  // If backend returns wrong format (nested), throw error to alert backend team
  throw new Error('Backend response format is incorrect. Expected array of objects with model breakdown. Backend must return separate entries for each model per month. See BACKEND_API_SPEC.md for required format.');
}

export async function getOrgDailyUsage(
  orgId: string,
  fromDate: string,
  toDate: string
): Promise<OrganizationUsage[]> {
  const response = await fetch(
    `${getAPIBaseURL()}/org-daily-token-usage/${orgId}?from_date=${fromDate}&to_date=${toDate}`
  );
  if (!response.ok) {
    const errorText = await response.text().catch(() => response.statusText);
    throw new Error(`Failed to fetch organization daily usage (${response.status}): ${errorText || response.statusText}`);
  }
  
  const data = await response.json();
  
  // Backend MUST return array format with model breakdown
  // Expected format: [{ organization_id, total_tokens, input_tokens, output_tokens, usage_count, model_used, date }]
  
  if (Array.isArray(data)) {
    // Validate that each entry has required fields
    return data.map((item: any) => ({
      organization_id: String(item.organization_id || item.org_id || orgId),
      total_tokens: item.total_tokens || 0,
      input_tokens: item.input_tokens || 0,
      output_tokens: item.output_tokens || 0,
      usage_count: item.usage_count || 0,
      model_used: (item.model_used || 'gemini-2.5-flash') as ModelType,
      date: item.date,
    }));
  }
  
  // If backend returns wrong format, throw error
  throw new Error('Backend response format is incorrect. Expected array of objects with model breakdown. Backend must return separate entries for each model per day.');
}

export async function getDoctorMonthlyUsage(
  orgId: string,
  fromMonth: string,
  toMonth: string
): Promise<DoctorUsage[]> {
  const response = await fetch(
    `${getAPIBaseURL()}/org-doctors-token-usage/${orgId}?from_month=${fromMonth}&to_month=${toMonth}`
  );
  if (!response.ok) {
    const errorText = await response.text().catch(() => response.statusText);
    throw new Error(`Failed to fetch doctor monthly usage (${response.status}): ${errorText || response.statusText}`);
  }
  
  const data = await response.json();
  
  // Backend MUST return array format with model breakdown
  // Expected format: [{ organization_id, doctor_id, doctor_name, total_tokens, input_tokens, output_tokens, usage_count, model_used, month }]
  
  if (Array.isArray(data)) {
    // Validate that each entry has required fields
    return data.map((item: any) => {
      const doctorId = String(item.doctor_id || '');
      // If doctor_name is empty or not provided, look it up from doctor data
      const doctorName = item.doctor_name || getDoctorName(doctorId) || '';
      
      return {
        organization_id: String(item.organization_id || item.org_id || orgId),
        doctor_id: doctorId,
        doctor_name: doctorName,
        total_tokens: item.total_tokens || 0,
        input_tokens: item.input_tokens || 0,
        output_tokens: item.output_tokens || 0,
        usage_count: item.usage_count || 0,
        model_used: (item.model_used || 'gemini-2.5-flash') as ModelType,
        month: item.month,
      };
    });
  }
  
  // If backend returns wrong format, throw error
  throw new Error('Backend response format is incorrect. Expected array of objects with model breakdown. Backend must return separate entries for each doctor-model combination per month.');
}

export async function getDoctorDailyUsage(
  orgId: string,
  fromDate: string,
  toDate: string
): Promise<DoctorUsage[]> {
  const response = await fetch(
    `${getAPIBaseURL()}/org-doctors-daily-usage/${orgId}?from_date=${fromDate}&to_date=${toDate}`
  );
  if (!response.ok) {
    const errorText = await response.text().catch(() => response.statusText);
    throw new Error(`Failed to fetch doctor daily usage (${response.status}): ${errorText || response.statusText}`);
  }
  
  const data = await response.json();
  
  // Backend MUST return array format with model breakdown
  // Expected format: [{ organization_id, doctor_id, doctor_name, total_tokens, input_tokens, output_tokens, usage_count, model_used, date }]
  
  if (Array.isArray(data)) {
    // Validate that each entry has required fields
    return data.map((item: any) => {
      const doctorId = String(item.doctor_id || '');
      // If doctor_name is empty or not provided, look it up from doctor data
      const doctorName = item.doctor_name || getDoctorName(doctorId) || '';
      
      return {
        organization_id: String(item.organization_id || item.org_id || orgId),
        doctor_id: doctorId,
        doctor_name: doctorName,
        total_tokens: item.total_tokens || 0,
        input_tokens: item.input_tokens || 0,
        output_tokens: item.output_tokens || 0,
        usage_count: item.usage_count || 0,
        model_used: (item.model_used || 'gemini-2.5-flash') as ModelType,
        date: item.date,
      };
    });
  }
  
  // If backend returns wrong format, throw error
  throw new Error('Backend response format is incorrect. Expected array of objects with model breakdown. Backend must return separate entries for each doctor-model combination per day.');
}

// NEW: Consolidated dashboard endpoint - returns all data in one call
export interface DashboardData {
  organization_monthly_usage: OrganizationUsage[];
  organization_daily_usage: OrganizationUsage[];
  doctor_monthly_usage: DoctorUsage[];
  doctor_daily_usage: DoctorUsage[];
}

export async function getDashboardData(
  orgId: string,
  fromMonth: string,
  toMonth: string,
  fromDate: string,
  toDate: string
): Promise<DashboardData> {
  // Use consolidated endpoint
  const response = await fetch(
    `${getAPIBaseURL()}/dashboard/${orgId}?from_month=${fromMonth}&to_month=${toMonth}&from_date=${fromDate}&to_date=${toDate}`
  );
  
  if (!response.ok) {
    const errorText = await response.text().catch(() => response.statusText);
    throw new Error(`Failed to fetch dashboard data (${response.status}): ${errorText || response.statusText}`);
  }
  
  const data = await response.json();
  
  // Validate response structure
  if (!data.organization_monthly_usage || !data.organization_daily_usage || 
      !data.doctor_monthly_usage || !data.doctor_daily_usage) {
    throw new Error('Backend response format is incorrect. Expected object with: organization_monthly_usage, organization_daily_usage, doctor_monthly_usage, doctor_daily_usage');
  }
  
  // Transform and validate each array
  const transformOrgUsage = (items: any[]): OrganizationUsage[] => {
    return items.map((item: any) => ({
      organization_id: String(item.organization_id || item.org_id || orgId),
      total_tokens: item.total_tokens || 0,
      input_tokens: item.input_tokens || 0,
      output_tokens: item.output_tokens || 0,
      usage_count: item.usage_count || 0,
      model_used: (item.model_used || 'gemini-2.5-flash') as ModelType,
      month: item.month,
      date: item.date,
    }));
  };
  
  const transformDoctorUsage = (items: any[]): DoctorUsage[] => {
    return items.map((item: any) => {
      const doctorId = String(item.doctor_id || '');
      // If doctor_name is empty or not provided, look it up from doctor data
      const doctorName = item.doctor_name || getDoctorName(doctorId) || '';
      
      return {
        organization_id: String(item.organization_id || item.org_id || orgId),
        doctor_id: doctorId,
        doctor_name: doctorName,
        total_tokens: item.total_tokens || 0,
        input_tokens: item.input_tokens || 0,
        output_tokens: item.output_tokens || 0,
        usage_count: item.usage_count || 0,
        model_used: (item.model_used || 'gemini-2.5-flash') as ModelType,
        month: item.month,
        date: item.date,
      };
    });
  };
  
  return {
    organization_monthly_usage: transformOrgUsage(data.organization_monthly_usage || []),
    organization_daily_usage: transformOrgUsage(data.organization_daily_usage || []),
    doctor_monthly_usage: transformDoctorUsage(data.doctor_monthly_usage || []),
    doctor_daily_usage: transformDoctorUsage(data.doctor_daily_usage || []),
  };
}


