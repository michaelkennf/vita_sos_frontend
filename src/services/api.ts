import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { API_BASE_URL } from '../constants';
import { useAuthStore } from '../store';
import { 
  LoginCredentials, 
  RegisterData, 
  AuthResponse, 
  User, 
  Alert, 
  ChatMessage,
  ApiResponse,
  PaginatedResponse 
} from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Intercepteur pour ajouter le token d'authentification
    this.api.interceptors.request.use(
      (config) => {
        const token = useAuthStore.getState().token;
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Intercepteur pour gérer les erreurs
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Token expiré, déconnecter l'utilisateur
          useAuthStore.getState().logout();
        }
        return Promise.reject(error);
      }
    );
  }

  // Authentification
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response: AxiosResponse<AuthResponse> = await this.api.post('/auth/login', credentials);
    return response.data;
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    const response: AxiosResponse<AuthResponse> = await this.api.post('/auth/register', data);
    return response.data;
  }

  async sendOTP(data: { phone: string }): Promise<{ success: boolean; message: string }> {
    const response: AxiosResponse<{ success: boolean; message: string }> = await this.api.post('/auth/send-otp', data);
    return response.data;
  }

  async verifyOTP(data: { phone: string; otp: string }): Promise<{ success: boolean; user: User; token: string; message: string }> {
    const response: AxiosResponse<{ success: boolean; user: User; token: string; message: string }> = await this.api.post('/auth/verify-otp', data);
    return response.data;
  }

  async refreshToken(): Promise<{ access_token: string }> {
    const response: AxiosResponse<{ access_token: string }> = await this.api.post('/auth/refresh');
    return response.data;
  }

  // Utilisateurs
  async getProfile(): Promise<User> {
    const response: AxiosResponse<User> = await this.api.get('/users/profile');
    return response.data;
  }

  async updateProfile(data: Partial<User>): Promise<User> {
    const response: AxiosResponse<User> = await this.api.patch('/users/profile', data);
    return response.data;
  }

  async updateLocation(location: { latitude: number; longitude: number; address?: string }): Promise<User> {
    const response: AxiosResponse<User> = await this.api.patch('/users/location', location);
    return response.data;
  }

  async getNearbyRescuers(latitude: number, longitude: number, radius: number = 10): Promise<User[]> {
    const response: AxiosResponse<User[]> = await this.api.get('/users/rescuers/nearby', {
      params: { latitude, longitude, radius }
    });
    return response.data;
  }

  // Alertes
  async createAlert(data: {
    latitude: number;
    longitude: number;
    address?: string;
    description?: string;
    emergencyType?: string;
    priority?: string;
  }): Promise<Alert> {
    const response: AxiosResponse<Alert> = await this.api.post('/alerts', data);
    return response.data;
  }

  async getAlerts(): Promise<{ alerts: Alert[] }> {
    const response: AxiosResponse<{ alerts: Alert[] }> = await this.api.get('/alerts');
    return response.data;
  }

  async getActiveAlerts(): Promise<Alert[]> {
    const response: AxiosResponse<Alert[]> = await this.api.get('/alerts/active');
    return response.data;
  }

  async getMyAlerts(): Promise<Alert[]> {
    const response: AxiosResponse<Alert[]> = await this.api.get('/alerts/my-alerts');
    return response.data;
  }

  async getAssignedAlerts(): Promise<Alert[]> {
    const response: AxiosResponse<Alert[]> = await this.api.get('/alerts/assigned');
    return response.data;
  }

  async getAlertById(alertId: string): Promise<Alert> {
    const response: AxiosResponse<Alert> = await this.api.get(`/alerts/${alertId}`);
    return response.data;
  }

  async updateAlert(alertId: string, data: Partial<Alert>): Promise<Alert> {
    const response: AxiosResponse<Alert> = await this.api.patch(`/alerts/${alertId}`, data);
    return response.data;
  }

  async assignRescuer(alertId: string, rescuerId: string): Promise<Alert> {
    const response: AxiosResponse<Alert> = await this.api.patch(`/alerts/${alertId}/assign`, { rescuerId });
    return response.data;
  }

  async resolveAlert(alertId: string): Promise<Alert> {
    const response: AxiosResponse<Alert> = await this.api.patch(`/alerts/${alertId}/resolve`);
    return response.data;
  }

  async cancelAlert(alertId: string): Promise<Alert> {
    const response: AxiosResponse<Alert> = await this.api.patch(`/alerts/${alertId}/cancel`);
    return response.data;
  }

  async getNearbyAlerts(latitude: number, longitude: number, radius: number = 10): Promise<Alert[]> {
    const response: AxiosResponse<Alert[]> = await this.api.get('/alerts/nearby', {
      params: { latitude, longitude, radius }
    });
    return response.data;
  }

  // Messages de chat
  async getChatMessages(alertId: string): Promise<{ messages: ChatMessage[] }> {
    const response: AxiosResponse<{ messages: ChatMessage[] }> = await this.api.get(`/chat/${alertId}/messages`);
    return response.data;
  }

  async sendChatMessage(data: {
    content: string;
    alertId: string;
    type: string;
  }): Promise<{ success: boolean; message: ChatMessage }> {
    const response: AxiosResponse<{ success: boolean; message: ChatMessage }> = await this.api.post(`/chat/${data.alertId}/messages`, data);
    return response.data;
  }

  async markMessageAsRead(messageId: string): Promise<void> {
    await this.api.patch(`/chat/messages/${messageId}/read`);
  }

  // Statistiques
  async getAlertStats(): Promise<any> {
    const response: AxiosResponse<any> = await this.api.get('/alerts/stats');
    return response.data;
  }

  async getUserStats(): Promise<any> {
    const response: AxiosResponse<any> = await this.api.get('/users/stats');
    return response.data;
  }

  // Méthodes supplémentaires
  async deleteAccount(): Promise<{ success: boolean }> {
    const response: AxiosResponse<{ success: boolean }> = await this.api.delete('/users/account');
    return response.data;
  }

  async changePassword(data: { currentPassword: string; newPassword: string }): Promise<{ success: boolean }> {
    const response: AxiosResponse<{ success: boolean }> = await this.api.patch('/users/change-password', data);
    return response.data;
  }
}

export const apiService = new ApiService();
