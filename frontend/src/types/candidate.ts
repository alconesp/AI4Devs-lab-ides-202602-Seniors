export interface CandidateFormData {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  headline: string;
  summary: string;
}

export interface WorkExperienceEntry {
  id: string; // client-side only, for React key
  company_name: string;
  title: string;
  start_date: string;
  end_date: string;
  description: string;
}

export interface CandidateCreatePayload {
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  headline?: string;
  summary?: string;
}

export interface WorkExperiencePayload {
  company_name: string;
  title: string;
  start_date: string;
  end_date?: string;
  description?: string;
}

export interface CandidateApiResponse {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  headline?: string;
  summary?: string;
  created_at: string;
  updated_at: string;
}

export interface WorkExperienceApiResponse {
  id: string;
  candidate_id: string;
  company_name: string;
  title: string;
  start_date: string;
  end_date?: string;
  description?: string;
  created_at: string;
  updated_at: string;
}
