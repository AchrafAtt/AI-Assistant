// Teams API Response Types
export interface TeamMember {
  id: string;
  company_name: string;
  picture: string | null;
  phone_number: string;
  email: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  created_by?: number | null;
  updated_by?: number | null;
  users?: TeamUser[];
}

export interface TeamUser {
  id: number;
  first_name: string;
  last_name: string;
  email_pro: string;
  profile_picture?: string;
  department?: string;
}

export interface Team {
  id: number;
  name: string;
  description?: string;
  company_name: string;
  picture: string | null;
  phone_number: string;
  email: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  created_by?: number | null;
  updated_by?: number | null;
  users?: TeamUser[];
  users_count?: number;
}

export interface TeamsListResponse {
  status: string;
  data: Team[];
  pagination: {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
  };
}

export interface TeamDetailResponse {
  status: string;
  data: Team;
}

export interface TeamUsersResponse {
  status: string;
  data: Array<{
    id: number;
    profile_picture: string;
  }>;
}

export interface TeamCreateUpdateResponse {
  status: string;
  message: string;
  data: Team;
}

// Team query parameters
export interface TeamQueryParams {
  page?: number;
  per_page?: number;
  withTrashed?: boolean;
  onlyTrashed?: boolean;
}

// Team creation/update data
export interface TeamCreateData {
  name: string;
  description?: string;
  company_name: string;
  phone_number: string;
  email: string;
  picture?: File;
}

export interface TeamUpdateData extends Partial<TeamCreateData> {
  id: number;
}
