import { 
  BulkBasicStatisticsResponse, 
  RetentionResponse, 
  MonthlyAbsenteeismResponse, 
  UsersOnLeaveResponse 
} from './types';

/**
 * Format basic statistics for display
 */
export function formatBasicStatistics(data: BulkBasicStatisticsResponse['data']): string {
  let formatted = `📊 **Company Statistics Overview**\n\n`;
  
  // Users Section
  formatted += `👥 **Users** (${data.users.total_users} total, ${data.users.growth_percentage > 0 ? '+' : ''}${data.users.growth_percentage}% growth)\n`;
  formatted += `   • Gender: ${data.users.diversity.gender.male} male, ${data.users.diversity.gender.female} female\n`;
  formatted += `   • Top Countries: ${Object.entries(data.users.diversity.ethnicity).slice(0, 3).map(([country, count]) => `${country} (${count})`).join(', ')}\n\n`;
  
  // Teams Section
  formatted += `🏢 **Teams** (${data.teams.total_teams} total, ${data.teams.growth_percentage > 0 ? '+' : ''}${data.teams.growth_percentage}% growth)\n\n`;
  
  // Interns Section
  formatted += `🎓 **Interns** (${data.interns.total_interns} total, ${data.interns.growth_percentage > 0 ? '+' : ''}${data.interns.growth_percentage}% growth)\n\n`;
  
  // Equipment Section
  formatted += `💻 **Equipment**\n`;
  formatted += `   • Total: ${data.equipment.total_equipment}\n`;
  formatted += `   • Assigned: ${data.equipment.total_assignments}\n`;
  formatted += `   • Available: ${data.equipment.available_count}\n`;
  formatted += `   • Damaged: ${data.equipment.damaged_count}\n\n`;
  
  // Requests Section (last 3 months)
  const requestEntries = Object.entries(data.requests).slice(-3);
  if (requestEntries.length > 0) {
    formatted += `📋 **Recent Requests** (last 3 months)\n`;
    requestEntries.forEach(([month, count]) => {
      const monthName = new Date(2024, parseInt(month) - 1, 1).toLocaleString('default', { month: 'long' });
      formatted += `   • ${monthName}: ${count} requests\n`;
    });
  }
  
  return formatted;
}

/**
 * Format retention rates for display
 */
export function formatRetentionRates(data: RetentionResponse): string {
  let formatted = `📈 **Employee Retention Rates - ${data.year}**\n\n`;
  
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  const rates = Object.entries(data.retention_rates)
    .sort(([a], [b]) => parseInt(a) - parseInt(b))
    .map(([month, rate]) => {
      const monthName = monthNames[parseInt(month) - 1];
      const emoji = rate >= 90 ? '🟢' : rate >= 80 ? '🟡' : '🔴';
      return `${emoji} ${monthName}: ${rate.toFixed(1)}%`;
    });
  
  formatted += rates.join('\n');
  
  const avgRate = Object.values(data.retention_rates).reduce((a, b) => a + b, 0) / Object.keys(data.retention_rates).length;
  formatted += `\n\n📊 **Average Retention Rate**: ${avgRate.toFixed(1)}%`;
  
  return formatted;
}

/**
 * Format absenteeism rates for display
 */
export function formatAbsenteeismRates(data: MonthlyAbsenteeismResponse): string {
  let formatted = `📉 **Absenteeism Rates by Department - ${data.year}**\n\n`;
  
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];
  
  // Get all departments
  const allDepartments = new Set<string>();
  Object.values(data.data).forEach(monthData => {
    Object.keys(monthData).forEach(dept => allDepartments.add(dept));
  });
  
  // Format by department
  Array.from(allDepartments).forEach(department => {
    formatted += `🏢 **${department}**\n`;
    
    Object.entries(data.data).forEach(([month, monthData]) => {
      if (monthData[department]) {
        const deptData = monthData[department];
        const monthName = monthNames[parseInt(month) - 1];
        const emoji = deptData.rate <= 2 ? '🟢' : deptData.rate <= 5 ? '🟡' : '🔴';
        formatted += `   ${emoji} ${monthName}: ${deptData.rate.toFixed(1)}% (${deptData.user_count} employees)\n`;
      }
    });
    formatted += '\n';
  });
  
  return formatted;
}

/**
 * Format users on leave for display
 */
export function formatUsersOnLeave(data: UsersOnLeaveResponse): string {
  let formatted = `🏖️ **Users on Leave - ${data.period.month}**\n\n`;
  
  // Summary section
  formatted += `📊 **Summary**\n`;
  formatted += `• Total users on leave: ${data.data.summary.total_users_on_leave}\n`;
  formatted += `• Currently on leave: ${data.data.summary.currently_on_leave}\n`;
  formatted += `• Total leave days this month: ${data.data.summary.total_leave_days_this_month}\n\n`;
  
  // Leave type breakdown
  if (Object.keys(data.data.summary.leave_type_breakdown).length > 0) {
    formatted += `📋 **Leave Types**\n`;
    Object.entries(data.data.summary.leave_type_breakdown).forEach(([type, stats]) => {
      formatted += `• ${type}: ${stats.count} users (${stats.total_days} days)\n`;
    });
    formatted += '\n';
  }
  
  // Department breakdown
  if (Object.keys(data.data.summary.department_breakdown).length > 0) {
    formatted += `🏢 **By Department**\n`;
    Object.entries(data.data.summary.department_breakdown).forEach(([dept, stats]) => {
      formatted += `• ${dept}: ${stats.count} users (${stats.total_days} days)\n`;
    });
    formatted += '\n';
  }
  
  // Individual users (limit to first 10)
  if (data.data.users_on_leave.length > 0) {
    formatted += `👤 **Individual Users** (showing ${Math.min(10, data.data.users_on_leave.length)} of ${data.data.users_on_leave.length})\n`;
    
    data.data.users_on_leave.slice(0, 10).forEach(userLeave => {
      const statusEmoji = userLeave.leave.is_currently_on_leave ? '🔴' : '🟡';
      formatted += `${statusEmoji} **${userLeave.user.full_name}** (${userLeave.user.department})\n`;
      formatted += `   • Leave: ${userLeave.leave.start_date} to ${userLeave.leave.end_date}\n`;
      formatted += `   • Type: ${userLeave.leave.leave_type}\n`;
      formatted += `   • Days this month: ${userLeave.leave.leave_days_this_month}\n\n`;
    });
    
    if (data.data.users_on_leave.length > 10) {
      formatted += `... and ${data.data.users_on_leave.length - 10} more users\n`;
    }
  }
  
  return formatted;
}

/**
 * Format statistics summary for quick overview
 */
export function formatStatisticsSummary(stats: any): string {
  return `📊 **Quick Statistics Summary**\n\n` +
    `👥 Users: ${stats.users?.total_users || 'N/A'}\n` +
    `🏢 Teams: ${stats.teams?.total_teams || 'N/A'}\n` +
    `🎓 Interns: ${stats.interns?.total_interns || 'N/A'}\n` +
    `💻 Equipment: ${stats.equipment?.total_equipment || 'N/A'}\n`;
}
