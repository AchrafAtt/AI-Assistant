import authService from '../../services/authService';
import { Tool } from '../../types';
import { 
  TeamsListResponse, 
  TeamDetailResponse, 
  TeamUsersResponse,
  TeamQueryParams,
  Team
} from './types';
import { 
  formatTeamsList, 
  formatTeamDetails, 
  formatTeamUsers, 
  formatTeamsSearchResults, 
  formatTeamsStats 
} from './formatters';

/**
 * Tool to get all teams with optional filtering and pagination
 */
export const getAllTeamsTool: Tool = {
  name: 'get_all_teams',
  description: 'Get all teams with optional filtering (active, trashed, or all) and pagination support',
  parameters: {
    type: 'object',
    properties: {
      page: {
        type: 'number',
        description: 'Page number for pagination (default: 1)',
        minimum: 1
      },
      per_page: {
        type: 'number',
        description: 'Number of teams per page (default: 15, max: 100)',
        minimum: 1,
        maximum: 100
      },
      withTrashed: {
        type: 'boolean',
        description: 'Include deleted teams in results'
      },
      onlyTrashed: {
        type: 'boolean',
        description: 'Show only deleted teams'
      }
    },
    required: []
  },
  execute: async (params: TeamQueryParams): Promise<any> => {
    try {
      console.log(`🔧 Executing tool: get_all_teams with params:`, params);
      
      await authService.ensureAuthenticated();
      const api = authService.getApiInstance();
      
      const queryParams: any = {
        page: params.page || 1,
        per_page: params.per_page || 15
      };
      
      if (params.withTrashed) queryParams.withTrashed = 'true';
      if (params.onlyTrashed) queryParams.onlyTrashed = 'true';
      
      const response = await api.get('/teams', { params: queryParams });
      const data = response.data as TeamsListResponse;
      
      const result = {
        success: true,
        teams: data.data,
        pagination: data.pagination,
        message: `Found ${data.data.length} teams`,
        total_count: data.pagination.total,
        filter_applied: params.onlyTrashed ? 'deleted_only' : params.withTrashed ? 'including_deleted' : 'active_only'
      };
      
      console.log(`✅ Teams retrieved: ${result.total_count} total teams`);
      return result;
      
    } catch (error: any) {
      console.error(`❌ Failed to get teams:`, error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message,
        message: 'Failed to retrieve teams'
      };
    }
  }
};

/**
 * Tool to get a specific team by ID with detailed information
 */
export const getTeamByIdTool: Tool = {
  name: 'get_team_by_id',
  description: 'Get detailed information about a specific team by its ID, including team members',
  parameters: {
    type: 'object',
    properties: {
      id: {
        type: 'number',
        description: 'Team ID to retrieve',
        minimum: 1
      }
    },
    required: ['id']
  },
  execute: async (params: { id: number }): Promise<any> => {
    try {
      console.log(`🔧 Executing tool: get_team_by_id for team ${params.id}`);
      
      await authService.ensureAuthenticated();
      const api = authService.getApiInstance();
      
      const response = await api.get(`/teams/${params.id}`);
      const teamData = response.data as Team;
      
      const result = {
        success: true,
        team: teamData,
        message: `Retrieved team: ${teamData.name}`,
        members_count: teamData.users?.length || 0,
        has_picture: !!teamData.picture
      };
      
      console.log(`✅ Team details retrieved for: ${teamData.name}`);
      return result;
      
    } catch (error: any) {
      console.error(`❌ Failed to get team ${params.id}:`, error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message,
        message: `Failed to retrieve team with ID ${params.id}`
      };
    }
  }
};

/**
 * Tool to get users in a specific team (simplified view)
 */
export const getTeamUsersTool: Tool = {
  name: 'get_team_users',
  description: 'Get list of users (members) in a specific team with their profile pictures',
  parameters: {
    type: 'object',
    properties: {
      id: {
        type: 'number',
        description: 'Team ID to get users for',
        minimum: 1
      }
    },
    required: ['id']
  },
  execute: async (params: { id: number }): Promise<any> => {
    try {
      console.log(`🔧 Executing tool: get_team_users for team ${params.id}`);
      
      await authService.ensureAuthenticated();
      const api = authService.getApiInstance();
      
      const response = await api.get(`/teams/${params.id}/users`);
      const data = response.data as TeamUsersResponse;
      
      const result = {
        success: true,
        team_id: params.id,
        users: data.data,
        message: `Found ${data.data.length} users in team`,
        users_count: data.data.length
      };
      
      console.log(`✅ Team users retrieved: ${result.users_count} users`);
      return result;
      
    } catch (error: any) {
      console.error(`❌ Failed to get team users:`, error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message,
        message: `Failed to retrieve users for team ${params.id}`
      };
    }
  }
};

/**
 * Tool to search teams by name or description
 */
export const searchTeamsTool: Tool = {
  name: 'search_teams',
  description: 'Search teams by name, description, or company name',
  parameters: {
    type: 'object',
    properties: {
      query: {
        type: 'string',
        description: 'Search query for team name, description, or company name',
        minLength: 1
      },
      page: {
        type: 'number',
        description: 'Page number for pagination (default: 1)',
        minimum: 1
      },
      per_page: {
        type: 'number',
        description: 'Number of teams per page (default: 15)',
        minimum: 1,
        maximum: 100
      }
    },
    required: ['query']
  },
  execute: async (params: { query: string; page?: number; per_page?: number }): Promise<any> => {
    try {
      console.log(`🔧 Executing tool: search_teams for query "${params.query}"`);
      
      await authService.ensureAuthenticated();
      const api = authService.getApiInstance();
      
      // Get all teams and filter client-side (since the API doesn't have search endpoint)
      const response = await api.get('/teams', {
        params: {
          page: params.page || 1,
          per_page: params.per_page || 15
        }
      });
      
      const data = response.data as TeamsListResponse;
      
      // Filter teams based on search query
      const filteredTeams = data.data.filter(team => 
        team.name.toLowerCase().includes(params.query.toLowerCase()) ||
        team.description?.toLowerCase().includes(params.query.toLowerCase()) ||
        team.company_name.toLowerCase().includes(params.query.toLowerCase())
      );
      
      const result = {
        success: true,
        teams: filteredTeams,
        query: params.query,
        message: `Found ${filteredTeams.length} teams matching "${params.query}"`,
        total_searched: data.data.length,
        matches_found: filteredTeams.length
      };
      
      console.log(`✅ Team search completed: ${result.matches_found} matches`);
      return result;
      
    } catch (error: any) {
      console.error(`❌ Failed to search teams:`, error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message,
        message: 'Failed to search teams'
      };
    }
  }
};

/**
 * Tool to get teams summary statistics
 */
export const getTeamsStatsTool: Tool = {
  name: 'get_teams_stats',
  description: 'Get summary statistics about teams (total, active, deleted, average team size)',
  parameters: {
    type: 'object',
    properties: {},
    required: []
  },
  execute: async (): Promise<any> => {
    try {
      console.log(`🔧 Executing tool: get_teams_stats`);
      
      await authService.ensureAuthenticated();
      const api = authService.getApiInstance();
      
      // Get active teams
      const activeResponse = await api.get('/teams');
      const activeData = activeResponse.data as TeamsListResponse;
      
      // Get trashed teams
      const trashedResponse = await api.get('/teams', {
        params: { onlyTrashed: 'true' }
      });
      const trashedData = trashedResponse.data as TeamsListResponse;
      
      // Calculate statistics
      const totalActive = activeData.pagination.total;
      const totalDeleted = trashedData.pagination.total;
      const totalTeams = totalActive + totalDeleted;
      
      const teamsWithUsers = activeData.data.filter(team => team.users && team.users.length > 0);
      const totalMembers = activeData.data.reduce((sum, team) => sum + (team.users?.length || 0), 0);
      const averageTeamSize = teamsWithUsers.length > 0 ? (totalMembers / teamsWithUsers.length).toFixed(1) : 0;
      
      const result = {
        success: true,
        stats: {
          total_teams: totalTeams,
          active_teams: totalActive,
          deleted_teams: totalDeleted,
          teams_with_members: teamsWithUsers.length,
          total_team_members: totalMembers,
          average_team_size: parseFloat(averageTeamSize.toString()),
        },
        message: `Teams statistics: ${totalActive} active teams with ${totalMembers} total members`
      };
      
      console.log(`✅ Teams statistics calculated`);
      return result;
      
    } catch (error: any) {
      console.error(`❌ Failed to get teams stats:`, error.response?.data || error.message);
      return {
        success: false,
        error: error.response?.data?.message || error.message,
        message: 'Failed to retrieve teams statistics'
      };
    }
  }
};

/**
 * Tool to create a new team
 */
export const createTeamTool: Tool = {
  name: 'create_team',
  description: 'Create a new team with company name, email, phone number, and optional description',
  parameters: {
    type: 'object',
    required: ['company_name', 'phone_number', 'email'],
    properties: {
      company_name: {
        type: 'string', 
        description: 'Company name (required)',
        minLength: 1,
        maxLength: 255
      },
      phone_number: {
        type: 'string',
        description: 'Team phone number (required)',
        minLength: 1,
        maxLength: 20
      },
      email: {
        type: 'string',
        description: 'Team email address (required, must be unique)',
        format: 'email'
      },
      description: {
        type: 'string',
        description: 'Team description (optional)',
        maxLength: 1000
      }
    }
  },
  execute: async (params: any) => {
    try {
      console.log('🏢 Creating team with params:', params);
      
      // Ensure authentication
      await authService.ensureAuthenticated();
      
      // Get the API instance
      const api = authService.getApiInstance();
      
      // Prepare the request data matching Laravel StoreTeamRequest
      const teamData = {
        company_name: params.company_name,
        phone_number: params.phone_number,
        email: params.email,
        description: params.description || null
      };

      // Make API request to create team using correct endpoint
      const response = await api.post('/teams', teamData);

      if (response.data.success) {
        const newTeam = response.data.data;
        return `✅ **Team Created Successfully!**\n\n${formatTeamDetails(newTeam)}\n\n🎉 Team has been created and is ready for use!`;
      } else {
        return `❌ **Failed to create team**: ${response.data.message || 'Unknown error occurred'}`;
      }
      
    } catch (error: any) {
      console.error('❌ Error creating team:', error);
      
      // Handle validation errors
      if (error.response?.status === 422 && error.response?.data?.errors) {
        const validationErrors = error.response.data.errors;
        let errorMessage = '❌ **Validation Errors:**\n\n';
        
        Object.keys(validationErrors).forEach(field => {
          errorMessage += `• **${field}**: ${validationErrors[field].join(', ')}\n`;
        });
        
        return errorMessage;
      }
      
      // Handle email uniqueness error
      if (error.response?.status === 422 && error.message.includes('email')) {
        return '❌ **Error**: This email address is already in use by another team. Please use a different email address.';
      }
      
      return `❌ **Error creating team**: ${error.response?.data?.message || error.message || 'Unknown error occurred'}`;
    }
  }
};

// Export all teams tools
export const teamsTools = [
  getAllTeamsTool,
  getTeamByIdTool,
  getTeamUsersTool,
  searchTeamsTool,
  getTeamsStatsTool,
  createTeamTool
];
