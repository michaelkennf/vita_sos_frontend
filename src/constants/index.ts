// Configuration de l'API
export const API_BASE_URL = 'http://localhost:3001/api/v1';
export const SOCKET_URL = 'http://localhost:3001';

// Couleurs de l'application
export const COLORS = {
  primary: '#0077B6',
  danger: '#E63946',
  neutral: '#FFFFFF',
  gray: {
    50: '#f9fafb',
    100: '#f3f4f6',
    200: '#e5e7eb',
    300: '#d1d5db',
    400: '#9ca3af',
    500: '#6b7280',
    600: '#4b5563',
    700: '#374151',
    800: '#1f2937',
    900: '#111827',
  }
};

// Messages d'erreur
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Erreur de connexion réseau',
  AUTH_ERROR: 'Identifiants invalides',
  VALIDATION_ERROR: 'Données invalides',
  UNKNOWN_ERROR: 'Une erreur inattendue s\'est produite',
};

// Messages de succès
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Connexion réussie',
  REGISTER_SUCCESS: 'Inscription réussie',
  ALERT_SENT: 'Alerte SOS envoyée avec succès',
  PROFILE_UPDATED: 'Profil mis à jour',
};

// Configuration de géolocalisation
export const LOCATION_CONFIG = {
  ACCURACY: 10,
  TIMEOUT: 15000,
  MAXIMUM_AGE: 10000,
  DISTANCE_FILTER: 10,
};

// Configuration des notifications
export const NOTIFICATION_CONFIG = {
  CHANNEL_ID: 'vitasos-alerts',
  CHANNEL_NAME: 'Alertes VitaSOS',
  CHANNEL_DESCRIPTION: 'Notifications d\'alertes SOS',
};

// Limites de l'application
export const LIMITS = {
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  MAX_MESSAGE_LENGTH: 1000,
  MAX_ALERTS_PER_USER: 5,
  SEARCH_RADIUS_KM: 10,
};

// Configuration de stockage
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_DATA: 'user_data',
  SETTINGS: 'app_settings',
  LOCATION_HISTORY: 'location_history',
};
