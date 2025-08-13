// Statistics API Response Types
export interface RetentionResponse {
  success: boolean;
  year: number;
  retention_rates: { [month: number]: number };
  meta: {
    execution_time: number;
    timestamp: string;
    data_type: string;
  };
}

export interface MonthlyAbsenteeismResponse {
  success: boolean;
  data: {
    [month: string]: {
      [department: string]: {
        rate: number;
        total_work_days: number;
        total_absence_days: number;
        user_count: number;
      };
    };
  };
  year: number;
  meta: {
    execution_time: number;
    timestamp: string;
    data_type: string;
  };
}

export interface BulkBasicStatisticsResponse {
  success: boolean;
  data: {
    users: {
      total_users: number;
      growth_percentage: number;
      diversity: {
        gender: { male: number; female: number };
        age_ranges: { [range: string]: number };
        ethnicity: { [country: string]: number };
        ratios: {
          gender: { [key: string]: number };
          age_ranges: { [key: string]: number };
          country: { [key: string]: number };
        };
      };
    };
    teams: {
      total_teams: number;
      growth_percentage: number;
    };
    interns: {
      total_interns: number;
      growth_percentage: number;
    };
    equipment: {
      total_assignments: number;
      available_count: number;
      damaged_count: number;
      total_equipment: number;
    };
    requests: { [month: number]: number };
  };
  meta: {
    execution_time: number;
    timestamp: string;
    endpoints_count: number;
  };
}

export interface UsersOnLeaveResponse {
  success: boolean;
  data: {
    users_on_leave: Array<{
      user: {
        id: number;
        full_name: string;
        first_name: string;
        last_name: string;
        email: string;
        department: string;
      };
      leave: {
        id: number;
        start_date: string;
        end_date: string;
        leave_type: string;
        exception_type: string | null;
        request_date: string;
        total_leave_days: number;
        leave_days_this_month: number;
        is_currently_on_leave: boolean;
      };
    }>;
    summary: {
      total_users_on_leave: number;
      currently_on_leave: number;
      total_leave_days_this_month: number;
      leave_type_breakdown: { [type: string]: { count: number; total_days: number } };
      department_breakdown: { [dept: string]: { count: number; total_days: number } };
    };
  };
  period: {
    month: string;
    start_date: string;
    end_date: string;
  };
  meta: {
    execution_time: number;
    timestamp: string;
    data_type: string;
  };
}
