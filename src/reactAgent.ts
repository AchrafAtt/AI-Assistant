import { OpenAI } from 'openai';
import config from './config';
import toolRegistry from './tools/toolRegistry';
import { ReActState } from './types';
import { formatCollaboratorsList } from './tools/collaboratorTools';

export class ReActAgent {
  private openai: OpenAI;
  private maxIterations: number;

  constructor() {
    this.openai = new OpenAI({
      apiKey: config.openAIKey,
    });
    this.maxIterations = config.maxIterations;
  }

  async processMessage(userMessage: string): Promise<string> {
    console.log(`🧠 Processing user message: "${userMessage}"`);
    
    const state: ReActState = {
      iteration: 0,
      thoughts: [],
      actions: [],
      observations: [],
    };

    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
      {
        role: 'system',
        content: this.getSystemPrompt()
      },
      {
        role: 'user',
        content: userMessage
      }
    ];

    while (state.iteration < this.maxIterations) {
      try {
        console.log(`🔄 ReAct iteration ${state.iteration + 1}/${this.maxIterations}`);
        
        const response = await this.openai.chat.completions.create({
          model: config.openAIModelName,
          messages,
          tools: toolRegistry.getToolDefinitions(),
          tool_choice: 'auto',
          temperature: config.temperature,
        });

        const assistantMessage = response.choices[0].message;
        messages.push(assistantMessage);

        // Log the assistant's thought process
        if (assistantMessage.content) {
          console.log(`💭 Assistant thought: ${assistantMessage.content}`);
          state.thoughts.push(assistantMessage.content);
        }

        // Check if the assistant wants to use tools
        if (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0) {
          console.log(`🔧 Assistant wants to use ${assistantMessage.tool_calls.length} tool(s)`);
          
          // Execute each tool call
          for (const toolCall of assistantMessage.tool_calls) {
            const toolResult = await this.executeToolCall(toolCall, state);
            
            messages.push({
              role: 'tool',
              tool_call_id: toolCall.id,
              content: JSON.stringify(toolResult)
            });
          }
        } else {
          // No more tool calls, we have the final response
          state.finalAnswer = assistantMessage.content || 'I apologize, but I could not process your request.';
          console.log(`✅ ReAct cycle completed with final answer`);
          break;
        }

        state.iteration++;
      } catch (error: any) {
        console.error('❌ Error in ReAct iteration:', error);
        state.finalAnswer = 'I encountered an error while processing your request. Please try again.';
        break;
      }
    }

    if (state.iteration >= this.maxIterations && !state.finalAnswer) {
      state.finalAnswer = 'I reached the maximum number of iterations. Please try rephrasing your request.';
    }

    return state.finalAnswer || 'Unable to process your request.';
  }

  private async executeToolCall(
    toolCall: OpenAI.Chat.Completions.ChatCompletionMessageToolCall,
    state: ReActState
  ): Promise<any> {
    try {
      const toolName = toolCall.function.name;
      const toolArgs = JSON.parse(toolCall.function.arguments);
      
      console.log(`🔧 Executing tool: ${toolName} with args:`, toolArgs);
      state.actions.push(`${toolName}(${JSON.stringify(toolArgs)})`);

      const result = await toolRegistry.executeTool(toolName, toolArgs);
      
      console.log(`📊 Tool result:`, result);
      state.observations.push(`Tool ${toolName} returned: ${JSON.stringify(result)}`);

      return result;
    } catch (error: any) {
      console.error(`❌ Tool execution error:`, error);
      const errorResult = { 
        success: false, 
        error: `Error executing tool: ${error.message}` 
      };
      state.observations.push(`Tool execution failed: ${error.message}`);
      return errorResult;
    }
  }

  private getSystemPrompt(): string {
    return `You are an HR Assistant AI that helps manage collaborators, teams, and HR operations using a Reasoning and Acting (ReAct) approach.

**Your Capabilities:**
- Access collaborator information with teams and family members
- Manage team information, members, and team operations
- Retrieve comprehensive company statistics and analytics
- Generate retention and absenteeism reports
- Monitor employee leave patterns
- Support pagination for large datasets
- Provide detailed, structured information about employees, teams, and company metrics

**Available Tools:**

📊 **Statistics Tools:**
- get_all_basic_statistics: Get comprehensive dashboard statistics (users, teams, interns, equipment, requests)
- get_retention_rates: Get employee retention rates by month for a specific year
- get_absenteeism_rates: Get absenteeism rates by department and month for a specific year
- get_users_on_leave_this_month: Get detailed information about users currently on leave

👥 **Collaborator Tools:**
- get_collaborators: Get all collaborators with pagination support

🏢 **Teams Tools:**
- get_all_teams: Get all teams with pagination and filtering options (active/trashed)
- get_team_by_id: Get detailed information about a specific team including members
- get_team_users: Get simple user list for a specific team
- search_teams: Search teams by name, description, or company
- get_teams_stats: Get comprehensive teams statistics and metrics
- create_team: Create a new team with company name, email, phone, and optional description

**ReAct Instructions:**
1. **Think**: Analyze what the user needs
2. **Act**: Use appropriate tools to gather information
3. **Observe**: Process the results
4. **Reason**: Decide if more actions are needed or if you can respond

**Response Guidelines:**
- Be professional and helpful
- Format responses clearly with proper structure
- Use emojis for better readability
- Provide pagination info when relevant
- Include summary statistics and key insights
- If tool calls fail, explain the issue clearly

**Query Examples:**

*Statistics:*
- "Show me company statistics" → use get_all_basic_statistics
- "What's the retention rate for 2024?" → use get_retention_rates
- "Show absenteeism by department" → use get_absenteeism_rates
- "Who's on leave this month?" → use get_users_on_leave_this_month

*Collaborators:*
- "Show me all collaborators" → use get_collaborators
- "Get collaborators from page 2" → use get_collaborators with page parameter

*Teams:*
- "Show me all teams" → use get_all_teams
- "Get team details for team 5" → use get_team_by_id
- "Search for development teams" → use search_teams
- "Show teams statistics" → use get_teams_stats
- "Who are the members of team 3?" → use get_team_users
- "Create a team for Acme Corp with email info@acme.com" → use create_team

Always show your reasoning process and provide helpful, structured responses with relevant insights and summaries.`;
  }

  // Method to get ReAct state for debugging
  getReActTrace(state: ReActState): string {
    let trace = "🧠 **ReAct Trace:**\n\n";
    
    for (let i = 0; i < state.iteration; i++) {
      trace += `**Iteration ${i + 1}:**\n`;
      if (state.thoughts[i]) trace += `💭 Thought: ${state.thoughts[i]}\n`;
      if (state.actions[i]) trace += `🔧 Action: ${state.actions[i]}\n`;
      if (state.observations[i]) trace += `📊 Observation: ${state.observations[i]}\n\n`;
    }
    
    return trace;
  }
}
