/**
 * Authentication service
 * High-level auth operations using BackendClient
 */

import { BackendClient } from './BackendClient';
import { BackendAuthResult, AuthUser } from '@/lib/auth/types';

export class AuthService {
  private static instance: AuthService;
  private backendClient: BackendClient;

  private constructor() {
    this.backendClient = BackendClient.getInstance();
  }

  static getInstance(): AuthService {
    if (!AuthService.instance) {
      AuthService.instance = new AuthService();
    }
    return AuthService.instance;
  }

  /**
   * Logout from backend
   */
  async logout(): Promise<void> {
    console.log('🔧 AuthService: Logging out');
    await this.backendClient.logout();
    console.log('🔧 AuthService: ✅ Logout completed');
  }

  /**
   * Check if user is authenticated with backend
   */
  async checkAuthentication(): Promise<BackendAuthResult> {
    return this.backendClient.checkAuthStatus();
  }

  /**
   * Get current user from backend
   */
  async getCurrentUser(): Promise<AuthUser | null> {
    const result = await this.backendClient.checkAuthStatus();
    return result.success ? result.user || null : null;
  }

  /**
   * Refresh user data from backend
   */
  async refreshUserData(): Promise<AuthUser | null> {
    return this.getCurrentUser();
  }

  /**
   * Make authenticated API call
   */
  async apiCall<T = any>(url: string, options: RequestInit = {}): Promise<{ data?: T; error?: string }> {
    return this.backendClient.apiCall<T>(url, options);
  }

  /**
   * Get current auth token
   */
  getCurrentToken(): string | null {
    return this.backendClient.getToken();
  }
}