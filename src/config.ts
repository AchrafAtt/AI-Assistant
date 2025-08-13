const config = {
  // OpenAI Configuration
  openAIKey: process.env.OPENAI_API_KEY,
  openAIModelName: process.env.OPENAI_MODEL || "gpt-4-turbo-preview",

  // Laravel API Configuration
  laravelApiBaseUrl: process.env.LARAVEL_API_BASE_URL || 'http://127.0.0.1:8000/api',
  laravelAdminEmail: process.env.LARAVEL_ADMIN_EMAIL || 'admin@gmail.com',
  laravelAdminPassword: process.env.LARAVEL_ADMIN_PASSWORD || 'password',
  
  // Bot Configuration
  port: process.env.PORT || 3978,
  
  // ReAct Configuration
  maxIterations: 5,
  temperature: 0.1,
};

export default config;
