import authService from '../services/authService';
import { Tool, ApiResponse, Collaborator } from '../types';

export const getCollaboratorsTool: Tool = {
  name: 'get_collaborators',
  description: 'Get all collaborators with their teams and family members. Supports pagination.',
  parameters: {
    type: 'object',
    properties: {
      page: {
        type: 'number',
        description: 'Page number for pagination (default: 1)',
        minimum: 1
      }
    },
    required: []
  },
  execute: async (params: { page?: number }) => {
    try {
      console.log(`🔧 Executing tool: get_collaborators with params:`, params);
      
      // Ensure authentication
      await authService.ensureAuthenticated();
      
      // Get the API instance
      const api = authService.getApiInstance();
      
      // Make request to Laravel API
      const response = await api.get('/collaborators', {
        params: {
          page: params.page || 1
        }
      });
      
      const apiResponse = response.data as ApiResponse<Collaborator[]>;
      
      // Format the response for the agent
      const result = {
        success: true,
        collaborators: apiResponse.data,
        pagination: apiResponse.pagination,
        message: `Found ${apiResponse.data.length} collaborators`,
        total_count: apiResponse.pagination?.total || apiResponse.data.length
      };
      
      console.log(`✅ Tool execution successful: ${result.total_count} collaborators retrieved`);
      return result;
      
    } catch (error: any) {
      console.error(`❌ Tool execution failed:`, error.response?.data || error.message);
      
      return {
        success: false,
        error: error.response?.data?.message || error.message,
        message: 'Failed to retrieve collaborators. Please check API connection and authentication.'
      };
    }
  }
};

// Export tool registry for easy access
export const collaboratorTools = [getCollaboratorsTool];

// Helper function to format collaborator data for display
export function formatCollaboratorForDisplay(collaborator: Collaborator): string {
  let formatted = `👤 **${collaborator.first_name} ${collaborator.last_name}**\n`;
  formatted += `📧 Email: ${collaborator.email_pro}\n`;
  formatted += `📱 Phone: ${collaborator.phone}\n`;
  
  if (collaborator.teams && collaborator.teams.length > 0) {
    formatted += `🏢 Teams: ${collaborator.teams.map(team => team.name).join(', ')}\n`;
  }
  
  if (collaborator.family_members && collaborator.family_members.length > 0) {
    formatted += `👨‍👩‍👧‍👦 Family: ${collaborator.family_members.length} member(s)\n`;
  }
  
  return formatted;
}

// Helper function to format all collaborators
export function formatCollaboratorsList(collaborators: Collaborator[], pagination?: any): string {
  let result = `👥 **Collaborators List**\n\n`;
  
  collaborators.forEach((collaborator, index) => {
    result += `${index + 1}. ${formatCollaboratorForDisplay(collaborator)}\n`;
  });
  
  if (pagination) {
    result += `\n📄 **Pagination**: Page ${pagination.current_page} of ${pagination.last_page} (${pagination.total} total collaborators)`;
  }
  
  return result;
}
