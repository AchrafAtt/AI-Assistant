import { Tool } from '../types';
import { collaboratorTools } from './collaboratorTools';
import { statisticsTools } from './statistics';
import { teamsTools } from './teams';

// Central tool registry
export class ToolRegistry {
  private tools: Map<string, Tool> = new Map();

  constructor() {
    this.registerTools();
  }

  private registerTools(): void {
    // Register collaborator tools
    collaboratorTools.forEach(tool => {
      this.tools.set(tool.name, tool);
      console.log(`🔧 Registered tool: ${tool.name}`);
    });

    // Register statistics tools
    statisticsTools.forEach(tool => {
      this.tools.set(tool.name, tool);
      console.log(`📊 Registered statistics tool: ${tool.name}`);
    });

    // Register teams tools
    teamsTools.forEach(tool => {
      this.tools.set(tool.name, tool);
      console.log(`🏢 Registered teams tool: ${tool.name}`);
    });
  }

  getAllTools(): Tool[] {
    return Array.from(this.tools.values());
  }

  getTool(name: string): Tool | undefined {
    return this.tools.get(name);
  }

  getToolDefinitions() {
    return this.getAllTools().map(tool => ({
      type: 'function' as const,
      function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.parameters
      }
    }));
  }

  async executeTool(name: string, params: any): Promise<any> {
    const tool = this.getTool(name);
    
    if (!tool) {
      throw new Error(`Tool '${name}' not found`);
    }

    console.log(`🔧 Executing tool: ${name}`);
    return await tool.execute(params);
  }
}

// Export singleton instance
export default new ToolRegistry();
