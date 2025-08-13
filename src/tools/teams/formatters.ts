import { Team, TeamUser } from './types';

/**
 * Format a single team for display
 */
export function formatTeam(team: Team): string {
  let formatted = `🏢 **${team.name}**\n`;
  
  if (team.description) {
    formatted += `📝 ${team.description}\n`;
  }
  
  formatted += `🏪 Company: ${team.company_name}\n`;
  formatted += `📧 Email: ${team.email}\n`;
  formatted += `📱 Phone: ${team.phone_number}\n`;
  
  if (team.users && team.users.length > 0) {
    formatted += `👥 Members: ${team.users.length}\n`;
  }
  
  formatted += `📅 Created: ${new Date(team.created_at).toLocaleDateString()}\n`;
  
  if (team.deleted_at) {
    formatted += `🗑️ Deleted: ${new Date(team.deleted_at).toLocaleDateString()}\n`;
  }
  
  return formatted;
}

/**
 * Format teams list for display
 */
export function formatTeamsList(teams: Team[], pagination?: any): string {
  let result = `🏢 **Teams List**\n\n`;
  
  if (teams.length === 0) {
    return result + `No teams found.`;
  }
  
  teams.forEach((team, index) => {
    const statusEmoji = team.deleted_at ? '🗑️' : '✅';
    result += `${index + 1}. ${statusEmoji} **${team.name}**\n`;
    result += `   🏪 ${team.company_name}\n`;
    result += `   👥 ${team.users?.length || 0} members\n`;
    result += `   📧 ${team.email}\n\n`;
  });
  
  if (pagination) {
    result += `📄 **Pagination**: Page ${pagination.current_page} of ${pagination.last_page} (${pagination.total} total teams)`;
  }
  
  return result;
}

/**
 * Format team details with full information
 */
export function formatTeamDetails(team: Team): string {
  let formatted = `🏢 **Team Details: ${team.name}**\n\n`;
  
  // Basic Information
  formatted += `📋 **Basic Information**\n`;
  formatted += `• Name: ${team.name}\n`;
  if (team.description) {
    formatted += `• Description: ${team.description}\n`;
  }
  formatted += `• Company: ${team.company_name}\n`;
  formatted += `• Email: ${team.email}\n`;
  formatted += `• Phone: ${team.phone_number}\n`;
  
  if (team.picture) {
    formatted += `• Has Picture: Yes\n`;
  }
  
  formatted += `\n`;
  
  // Team Members
  if (team.users && team.users.length > 0) {
    formatted += `👥 **Team Members** (${team.users.length})\n`;
    team.users.forEach((user, index) => {
      formatted += `${index + 1}. ${user.first_name} ${user.last_name}\n`;
      formatted += `   📧 ${user.email_pro}\n`;
      if (user.department) {
        formatted += `   🏢 ${user.department}\n`;
      }
      formatted += `\n`;
    });
  } else {
    formatted += `👥 **Team Members**: No members assigned\n\n`;
  }
  
  // Metadata
  formatted += `📅 **Metadata**\n`;
  formatted += `• Created: ${new Date(team.created_at).toLocaleDateString()}\n`;
  formatted += `• Last Updated: ${new Date(team.updated_at).toLocaleDateString()}\n`;
  
  if (team.deleted_at) {
    formatted += `• Deleted: ${new Date(team.deleted_at).toLocaleDateString()}\n`;
  }
  
  return formatted;
}

/**
 * Format team users (simple view)
 */
export function formatTeamUsers(users: any[], teamId: number): string {
  let formatted = `👥 **Team Members** (Team ID: ${teamId})\n\n`;
  
  if (users.length === 0) {
    return formatted + `No members found in this team.`;
  }
  
  users.forEach((user, index) => {
    formatted += `${index + 1}. **User ID**: ${user.id}\n`;
    if (user.profile_picture && !user.profile_picture.includes('default-avatar')) {
      formatted += `   📸 Has Profile Picture\n`;
    } else {
      formatted += `   📸 Default Avatar\n`;
    }
    formatted += `\n`;
  });
  
  return formatted;
}

/**
 * Format teams search results
 */
export function formatTeamsSearchResults(teams: Team[], query: string, totalSearched: number): string {
  let formatted = `🔍 **Search Results for "${query}"**\n\n`;
  
  formatted += `📊 Found ${teams.length} matches out of ${totalSearched} teams\n\n`;
  
  if (teams.length === 0) {
    return formatted + `No teams found matching your search criteria.`;
  }
  
  teams.forEach((team, index) => {
    const statusEmoji = team.deleted_at ? '🗑️' : '✅';
    formatted += `${index + 1}. ${statusEmoji} **${team.name}**\n`;
    
    // Highlight matching parts
    if (team.name.toLowerCase().includes(query.toLowerCase())) {
      formatted += `   🎯 Name match\n`;
    }
    if (team.description?.toLowerCase().includes(query.toLowerCase())) {
      formatted += `   🎯 Description match\n`;
    }
    if (team.company_name.toLowerCase().includes(query.toLowerCase())) {
      formatted += `   🎯 Company match\n`;
    }
    
    formatted += `   🏪 ${team.company_name}\n`;
    formatted += `   👥 ${team.users?.length || 0} members\n\n`;
  });
  
  return formatted;
}

/**
 * Format teams statistics
 */
export function formatTeamsStats(stats: any): string {
  let formatted = `📊 **Teams Statistics Overview**\n\n`;
  
  formatted += `🏢 **Team Counts**\n`;
  formatted += `• Total Teams: ${stats.total_teams}\n`;
  formatted += `• Active Teams: ${stats.active_teams}\n`;
  formatted += `• Deleted Teams: ${stats.deleted_teams}\n`;
  formatted += `• Teams with Members: ${stats.teams_with_members}\n\n`;
  
  formatted += `👥 **Membership Statistics**\n`;
  formatted += `• Total Team Members: ${stats.total_team_members}\n`;
  formatted += `• Average Team Size: ${stats.average_team_size} members\n\n`;
  
  // Calculate percentages
  const activePercentage = stats.total_teams > 0 ? ((stats.active_teams / stats.total_teams) * 100).toFixed(1) : 0;
  const teamsWithMembersPercentage = stats.active_teams > 0 ? ((stats.teams_with_members / stats.active_teams) * 100).toFixed(1) : 0;
  
  formatted += `📈 **Key Metrics**\n`;
  formatted += `• Active Rate: ${activePercentage}%\n`;
  formatted += `• Teams with Members: ${teamsWithMembersPercentage}%\n`;
  
  return formatted;
}

/**
 * Format simple teams overview
 */
export function formatTeamsOverview(teams: Team[]): string {
  const totalMembers = teams.reduce((sum, team) => sum + (team.users?.length || 0), 0);
  const teamsWithMembers = teams.filter(team => team.users && team.users.length > 0).length;
  
  return `🏢 **Teams Overview**\n\n` +
    `• Total Teams: ${teams.length}\n` +
    `• Teams with Members: ${teamsWithMembers}\n` +
    `• Total Members: ${totalMembers}\n` +
    `• Average Team Size: ${teamsWithMembers > 0 ? (totalMembers / teamsWithMembers).toFixed(1) : 0} members`;
}
