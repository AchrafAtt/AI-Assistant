import { ActivityTypes } from "@microsoft/agents-activity";
import { AgentApplication, MemoryStorage, TurnContext } from "@microsoft/agents-hosting";
import { ReActAgent } from "./reactAgent";
import authService from "./services/authService";
import config from "./config";

// Initialize ReAct Agent
const reactAgent = new ReActAgent();

// Define storage and application
const storage = new MemoryStorage();
export const agentApp = new AgentApplication({
  storage,
});

// Initialize authentication on startup
(async () => {
  console.log('🔐 Initializing HR ReAct Agent...');
  try {
    const success = await authService.authenticate();
    if (success) {
      console.log('✅ Authentication successful - Agent ready!');
    } else {
      console.log('❌ Authentication failed - Check Laravel API connection');
    }
  } catch (error) {
    console.error('💥 Initialization error:', error);
  }
})();

agentApp.conversationUpdate("membersAdded", async (context: TurnContext) => {
  await context.sendActivity(`👋 Hi there! I'm your HR ReAct Agent. I can help you manage collaborators and HR operations.

🤖 **What I can do:**
- Get collaborator information with teams and family details
- Support pagination for large datasets
- Provide structured, detailed employee information

💡 **Try asking:**
- "Show me all collaborators"
- "Get collaborators from page 2"
- "List all employees"

I use a Reasoning and Acting approach to help you efficiently!`);
});

// Listen for ANY message to be received. MUST BE AFTER ANY OTHER MESSAGE HANDLERS
agentApp.activity(ActivityTypes.Message, async (context: TurnContext) => {
  try {
    const userMessage = context.activity.text;
    console.log(`📨 Received message: "${userMessage}"`);
    
    // Process message through ReAct agent
    const response = await reactAgent.processMessage(userMessage);
    
    // Send the response
    await context.sendActivity(response);
    
  } catch (error: any) {
    console.error('❌ Error processing message:', error);
    await context.sendActivity(`❌ Sorry, I encountered an error while processing your request: ${error.message}\n\nPlease try again or check if the Laravel API is running.`);
  }
});
