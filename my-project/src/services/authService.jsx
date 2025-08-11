import { apiService } from './api';

class AuthService {
  async login(credentials) {
    const response = await apiService.post('/auth/login/', credentials);
    
    if (response.success) {
      return {
        success: true,
        token: response.data.token,
        user: response.data.user,
      };
    } else {
      return {
        success: false,
        error: response.error || 'Login failed',
      };
    }
  }

  async logout(token) {
    const response = await apiService.post('/auth/logout/', {});
    return response;
  }

  async getProfile() {
    const response = await apiService.get('/auth/profile/');
    return response;
  }
}

export const authService = new AuthService();