// Types d'utilisateurs
export enum UserRole {
  CITIZEN = 'citizen',
  RESCUER = 'rescuer',
  ADMIN = 'admin',
}

export enum UserStatus {
  ACTIVE = 'active',
  PENDING = 'pending',
  SUSPENDED = 'suspended',
  INACTIVE = 'inactive',
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  organization?: string;
  professionalId?: string;
  documents?: string;
  latitude?: number;
  longitude?: number;
  address?: string;
  shareLocation: boolean;
  language: string;
  medicalInfo?: string;
  emergencyContacts?: string[];
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
}

// Types d'alertes
export enum AlertStatus {
  ACTIVE = 'active',
  IN_PROGRESS = 'in_progress',
  RESOLVED = 'resolved',
  CANCELLED = 'cancelled',
}

export enum AlertPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export interface Alert {
  id: string;
  userId: string;
  user: User;
  status: AlertStatus;
  priority: AlertPriority;
  latitude: number;
  longitude: number;
  address?: string;
  description?: string;
  emergencyType?: string;
  assignedRescuerId?: string;
  assignedRescuer?: User;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

// Types de messages
export enum MessageType {
  TEXT = 'text',
  IMAGE = 'image',
  VOICE = 'voice',
  LOCATION = 'location',
  SYSTEM = 'system',
}

export interface ChatMessage {
  id: string;
  alertId: string;
  alert?: Alert;
  senderId?: string;
  sender?: User;
  type: MessageType;
  content: string;
  mediaUrl?: string;
  mediaType?: string;
  mediaSize?: number;
  latitude?: number;
  longitude?: number;
  isRead?: boolean;
  isEdited?: boolean;
  editedAt?: string;
  createdAt: string;
}

// Types d'authentification
export interface LoginCredentials {
  emailOrPhone: string;
  password: string;
}

export interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  userType: UserRole;
  organization?: string;
  professionalId?: string;
  documents?: string;
  language?: string;
  medicalInfo?: string;
  emergencyContacts?: string[];
  relationshipToUser?: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

// Types de géolocalisation
export interface Location {
  latitude: number;
  longitude: number;
  address?: string;
}

// Types de navigation
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  Login: undefined;
  Register: undefined;
  Home: undefined;
  Alerts: undefined;
  AlertDetail: { alertId: string };
  Chat: { alertId: string };
  Profile: undefined;
  Settings: undefined;
  Map: undefined;
};

// Types d'état global
export interface AppState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  currentLocation: Location | null;
  activeAlerts: Alert[];
  notifications: any[];
}

// Types d'API
export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Types de notifications
export interface Notification {
  id: string;
  title: string;
  body: string;
  data?: any;
  timestamp: string;
  isRead: boolean;
}

// Types de formulaires
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'password' | 'phone' | 'select' | 'textarea';
  required: boolean;
  validation?: any;
  options?: { label: string; value: any }[];
}
