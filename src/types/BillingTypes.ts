export type ModelType = 'gemini-2.5-pro' | 'gemini-2.5-flash' | 'gemini-2.5-flash-lite';

export interface TokenUsage {
  organization_id: string;
  doctor_id?: string;
  doctor_name?: string;
  model_used: ModelType;
  total_tokens: number;
  input_tokens: number;
  output_tokens: number;
  usage_count: number;
  timestamp: string;
}

export interface OrganizationUsage {
  organization_id: string;
  total_tokens: number;
  input_tokens: number;
  output_tokens: number;
  usage_count: number;
  model_used: ModelType;
  month?: string;
  date?: string;
}

export interface DoctorUsage {
  organization_id: string;
  doctor_id: string;
  doctor_name: string;
  total_tokens: number;
  input_tokens: number;
  output_tokens: number;
  usage_count: number;
  model_used: ModelType;
  month?: string;
  date?: string;
}

export interface CostBreakdown {
  usd: number;
  inr: number;
}

export interface Organization {
  id: string;
  name: string;
  city?: string; // Optional - may not be in production response
  state?: string; // Optional - may not be in production response
  password?: string; // For mock authentication only
}

export interface DashboardSummary {
  totalTokensMonth: number;
  totalTokensToday: number;
  totalCostUSD: number;
  totalCostINR: number;
  mostUsedModel: ModelType;
  totalPatientsProcessed: number;
}

export interface User {
  email: string;
  password: string; // Hashed in production, plain for demo
  organizationId: string;
  organizationName: string;
  createdAt: string;
}


