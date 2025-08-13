// Tool interface for ReAct agent
export interface Tool {
  name: string;
  description: string;
  parameters: {
    type: string;
    properties: Record<string, any>;
    required: string[];
  };
  execute: (params: any) => Promise<any>;
}

// OpenAI function call structure
export interface FunctionCall {
  name: string;
  arguments: string;
}

// Collaborator types from Laravel API
export interface Collaborator {
  id: number;
  first_name: string;
  last_name: string;
  email_pro: string;
  phone: string;
  teams?: Team[];
  family_members?: FamilyMember[];
}

export interface Team {
  id: number;
  name: string;
  description?: string;
}

export interface FamilyMember {
  id: number;
  name: string;
  relationship: string;
  birth_date?: string;
}

// API Response structure
export interface ApiResponse<T> {
  status: string;
  data: T;
  pagination?: {
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
  };
}

// ReAct cycle state
export interface ReActState {
  iteration: number;
  thoughts: string[];
  actions: string[];
  observations: string[];
  finalAnswer?: string;
}
