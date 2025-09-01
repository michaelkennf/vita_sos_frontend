import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as SecureStore from 'expo-secure-store';
import { User, Alert, Location, AppState } from '../types';

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (user: User, token: string) => void;
  logout: () => void;
  setLoading: (loading: boolean) => void;
  updateUser: (user: Partial<User>) => void;
}

interface AlertStore {
  alerts: Alert[];
  activeAlerts: Alert[];
  currentAlert: Alert | null;
  setAlerts: (alerts: Alert[]) => void;
  addAlert: (alert: Alert) => void;
  updateAlert: (alertId: string, updates: Partial<Alert>) => void;
  setCurrentAlert: (alert: Alert | null) => void;
  clearAlerts: () => void;
}

interface LocationStore {
  currentLocation: Location | null;
  locationHistory: Location[];
  setCurrentLocation: (location: Location) => void;
  addToHistory: (location: Location) => void;
  clearHistory: () => void;
}

interface NotificationStore {
  notifications: any[];
  unreadCount: number;
  addNotification: (notification: any) => void;
  markAsRead: (notificationId: string) => void;
  clearNotifications: () => void;
}

// Store d'authentification
export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      login: (user: User, token: string) =>
        set({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
        }),
      logout: () =>
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        }),
      setLoading: (loading: boolean) =>
        set({ isLoading: loading }),
      updateUser: (userUpdates: Partial<User>) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...userUpdates } : null,
        })),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => SecureStore),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// Store des alertes
export const useAlertStore = create<AlertStore>((set, get) => ({
  alerts: [],
  activeAlerts: [],
  currentAlert: null,
  setAlerts: (alerts: Alert[]) =>
    set({
      alerts,
      activeAlerts: alerts.filter(alert => alert.status === 'active'),
    }),
  addAlert: (alert: Alert) =>
    set((state) => ({
      alerts: [alert, ...state.alerts],
      activeAlerts: alert.status === 'active' 
        ? [alert, ...state.activeAlerts] 
        : state.activeAlerts,
    })),
  updateAlert: (alertId: string, updates: Partial<Alert>) =>
    set((state) => ({
      alerts: state.alerts.map(alert =>
        alert.id === alertId ? { ...alert, ...updates } : alert
      ),
      activeAlerts: state.activeAlerts.map(alert =>
        alert.id === alertId ? { ...alert, ...updates } : alert
      ),
      currentAlert: state.currentAlert?.id === alertId
        ? { ...state.currentAlert, ...updates }
        : state.currentAlert,
    })),
  setCurrentAlert: (alert: Alert | null) =>
    set({ currentAlert: alert }),
  clearAlerts: () =>
    set({ alerts: [], activeAlerts: [], currentAlert: null }),
}));

// Store de géolocalisation
export const useLocationStore = create<LocationStore>((set, get) => ({
  currentLocation: null,
  locationHistory: [],
  setCurrentLocation: (location: Location) =>
    set((state) => ({
      currentLocation: location,
      locationHistory: [location, ...state.locationHistory.slice(0, 49)], // Garder les 50 dernières
    })),
  addToHistory: (location: Location) =>
    set((state) => ({
      locationHistory: [location, ...state.locationHistory.slice(0, 49)],
    })),
  clearHistory: () =>
    set({ locationHistory: [] }),
}));

// Store des notifications
export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  addNotification: (notification: any) =>
    set((state) => ({
      notifications: [notification, ...state.notifications],
      unreadCount: state.unreadCount + 1,
    })),
  markAsRead: (notificationId: string) =>
    set((state) => ({
      notifications: state.notifications.map(notif =>
        notif.id === notificationId ? { ...notif, isRead: true } : notif
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    })),
  clearNotifications: () =>
    set({ notifications: [], unreadCount: 0 }),
}));

// Store principal combiné
export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  currentLocation: null,
  activeAlerts: [],
  notifications: [],
}));
