import authService from '../../services/authService';
import { Tool } from '../../types';
import { 
  BulkBasicStatisticsResponse, 
  RetentionResponse, 
  MonthlyAbsenteeismResponse, 
  UsersOnLeaveResponse 
} from './types';

/**
 * Tool to get all basic statistics in one bulk request
 */
export const getAllBasicStatisticsTool: Tool = {
  name: 'get_all_basic_statistics',
  description: 'Get comprehensive dashboard statistics including users, teams, interns, equipment, and requests data',
  parameters: {
    type: 'object',
    properties: {},
    required: []
  },
  execute: async (): Promise<any> => {
    try {
      console.log(`🔧 Executing tool: get_all_basic_statistics`);
      
      await authService.ensureAuthenticated();
      const api = authService.getApiInstance();
      
      const response = await api.get('/statistics/basic');
      const data = response.data as BulkBasicStatisticsResponse;
      
      if (!data.success) {
        throw new Error('Failed to retrieve basic statistics');
      }
      
      const result = {
        success: true,
        data: data.data,
        meta: data.meta,
        summary: `Retrieved statistics for ${data.data.users.total_users} users, ${data.data.teams.total_teams} teams, ${data.data.interns.total_interns} interns, and ${data.data.equipment.total_equipment} equipment items`
      };
      
      console.log(`✅ Basic statistics retrieved successfully in ${data.meta.execution_time}s`);
      return result;
      
    } catch (error: any) {
      console.error(`❌ Failed to get basic statistics:`, error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message,
        message: 'Failed to retrieve basic statistics'
      };
    }
  }
};

/**
 * Tool to get retention rates for a specific year
 */
export const getRetentionRatesTool: Tool = {
  name: 'get_retention_rates',
  description: 'Get employee retention rates by month for a specific year',
  parameters: {
    type: 'object',
    properties: {
      year: {
        type: 'number',
        description: 'Year to get retention rates for (e.g., 2024)',
        minimum: 2000,
        maximum: 2100
      }
    },
    required: []
  },
  execute: async (params: { year?: number }): Promise<any> => {
    try {
      const year = params.year || new Date().getFullYear();
      console.log(`🔧 Executing tool: get_retention_rates for year ${year}`);
      
      await authService.ensureAuthenticated();
      const api = authService.getApiInstance();
      
      const response = await api.get('/statistics/retention', {
        params: { year }
      });
      
      const data = response.data as RetentionResponse;
      
      if (!data.success) {
        throw new Error('Failed to retrieve retention rates');
      }
      
      const result = {
        success: true,
        year: data.year,
        retention_rates: data.retention_rates,
        meta: data.meta,
        summary: `Retrieved retention rates for ${year}. Average retention: ${Object.values(data.retention_rates).reduce((a, b) => a + b, 0) / Object.keys(data.retention_rates).length}%`
      };
      
      console.log(`✅ Retention rates retrieved for ${year} in ${data.meta.execution_time}s`);
      return result;
      
    } catch (error: any) {
      console.error(`❌ Failed to get retention rates:`, error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message,
        message: 'Failed to retrieve retention rates'
      };
    }
  }
};

/**
 * Tool to get absenteeism rates for a specific year
 */
export const getAbsenteeismRatesTool: Tool = {
  name: 'get_absenteeism_rates',
  description: 'Get employee absenteeism rates by department and month for a specific year',
  parameters: {
    type: 'object',
    properties: {
      year: {
        type: 'number',
        description: 'Year to get absenteeism rates for (e.g., 2024)',
        minimum: 2000,
        maximum: 2100
      }
    },
    required: []
  },
  execute: async (params: { year?: number }): Promise<any> => {
    try {
      const year = params.year || new Date().getFullYear();
      console.log(`🔧 Executing tool: get_absenteeism_rates for year ${year}`);
      
      await authService.ensureAuthenticated();
      const api = authService.getApiInstance();
      
      const response = await api.get('/statistics/absenteeism', {
        params: { year }
      });
      
      const data = response.data as MonthlyAbsenteeismResponse;
      
      if (!data.success) {
        throw new Error('Failed to retrieve absenteeism rates');
      }
      
      // Calculate summary statistics
      const totalDepartments = new Set();
      let totalRateSum = 0;
      let rateCount = 0;
      
      Object.values(data.data).forEach(monthData => {
        Object.entries(monthData).forEach(([dept, deptData]) => {
          totalDepartments.add(dept);
          totalRateSum += deptData.rate;
          rateCount++;
        });
      });
      
      const avgAbsenteeismRate = rateCount > 0 ? (totalRateSum / rateCount).toFixed(2) : 0;
      
      const result = {
        success: true,
        year: data.year,
        data: data.data,
        meta: data.meta,
        summary: `Retrieved absenteeism rates for ${year}. ${totalDepartments.size} departments tracked. Average absenteeism rate: ${avgAbsenteeismRate}%`
      };
      
      console.log(`✅ Absenteeism rates retrieved for ${year} in ${data.meta.execution_time}s`);
      return result;
      
    } catch (error: any) {
      console.error(`❌ Failed to get absenteeism rates:`, error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message,
        message: 'Failed to retrieve absenteeism rates'
      };
    }
  }
};

/**
 * Tool to get users currently on leave this month
 */
export const getUsersOnLeaveThisMonthTool: Tool = {
  name: 'get_users_on_leave_this_month',
  description: 'Get list of users currently on leave this month with detailed leave information',
  parameters: {
    type: 'object',
    properties: {},
    required: []
  },
  execute: async (): Promise<any> => {
    try {
      console.log(`🔧 Executing tool: get_users_on_leave_this_month`);
      
      await authService.ensureAuthenticated();
      const api = authService.getApiInstance();
      
      const response = await api.get('/statistics/users-on-leave');
      const data = response.data as UsersOnLeaveResponse;
      
      if (!data.success) {
        throw new Error('Failed to retrieve users on leave');
      }
      
      const result = {
        success: true,
        data: data.data,
        period: data.period,
        meta: data.meta,
        summary: `Found ${data.data.summary.total_users_on_leave} users on leave this month. ${data.data.summary.currently_on_leave} currently on leave. Total leave days: ${data.data.summary.total_leave_days_this_month}`
      };
      
      console.log(`✅ Users on leave retrieved in ${data.meta.execution_time}s`);
      return result;
      
    } catch (error: any) {
      console.error(`❌ Failed to get users on leave:`, error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message,
        message: 'Failed to retrieve users on leave this month'
      };
    }
  }
};

// Export all statistics tools
export const statisticsTools = [
  getAllBasicStatisticsTool,
  getRetentionRatesTool,
  getAbsenteeismRatesTool,
  getUsersOnLeaveThisMonthTool
];
