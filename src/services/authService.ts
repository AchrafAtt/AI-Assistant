import axios, { AxiosInstance } from 'axios';
import config from '../config';

class AuthService {
  private api: AxiosInstance;
  private authToken: string | null = null;
  private isAuthenticated: boolean = false;

  constructor() {
    this.api = axios.create({
      baseURL: config.laravelApiBaseUrl,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
      },
      timeout: 15000,
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor
    this.api.interceptors.request.use(
      (config) => {
        if (this.authToken) {
          config.headers.Authorization = `Bearer ${this.authToken}`;
        }
        console.log(`🚀 Laravel API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
      },
      (error) => {
        console.error('❌ Laravel API Request Error:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.api.interceptors.response.use(
      (response) => {
        console.log(`✅ Laravel API Response: ${response.status} ${response.config.url}`);
        return response;
      },
      (error) => {
        console.error('❌ Laravel API Response Error:', error.response?.data || error.message);
        return Promise.reject(error);
      }
    );
  }

  async authenticate(): Promise<boolean> {
    try {
      console.log('🔐 Authenticating with Laravel API...');
      const response = await this.api.post('/auth/login', {
        email_pro: config.laravelAdminEmail,
        password: config.laravelAdminPassword,
      });

      const data = response.data as { access_token?: string; token_type?: string; expires_in?: number };
      if (data.access_token) {
        this.authToken = data.access_token;
        this.isAuthenticated = true;
        console.log('✅ Authentication successful');
        return true;
      } else {
        console.error('❌ Authentication failed: No access token received');
        return false;
      }
    } catch (error: any) {
      console.error('❌ Authentication failed:', error.response?.data || error.message);
      this.isAuthenticated = false;
      return false;
    }
  }

  async ensureAuthenticated(): Promise<void> {
    if (!this.isAuthenticated || !this.authToken) {
      console.log('🔄 Re-authenticating...');
      const success = await this.authenticate();
      if (!success) {
        throw new Error('Authentication required. Please check your Laravel API credentials.');
      }
    }
  }

  getApiInstance(): AxiosInstance {
    return this.api;
  }

  getAuthToken(): string | null {
    return this.authToken;
  }

  isAuth(): boolean {
    return this.isAuthenticated;
  }

  // Health check
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    try {
      await this.ensureAuthenticated();
      const response = await this.api.get('/collaborators'); // Assuming there's a collaborators endpoint
      return {
        status: 'healthy',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Health check failed:', error);
      throw new Error('Laravel API health check failed');
    }
  }
}

export default new AuthService();
