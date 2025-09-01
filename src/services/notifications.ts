import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { NOTIFICATION_CONFIG } from '../constants';
import { useNotificationStore } from '../store';

class NotificationService {
  private expoPushToken: string | null = null;

  constructor() {
    this.configureNotifications();
  }

  // Configurer les notifications
  private configureNotifications(): void {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
  }

  // Demander les permissions de notification
  async requestPermissions(): Promise<boolean> {
    if (Device.isDevice) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;

      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }

      if (finalStatus !== 'granted') {
        console.log('Permission de notification refusée');
        return false;
      }

      return true;
    } else {
      console.log('Notifications non disponibles sur l\'émulateur');
      return false;
    }
  }

  // Obtenir le token de notification
  async getExpoPushToken(): Promise<string | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        return null;
      }

      if (Device.isDevice) {
        const token = await Notifications.getExpoPushTokenAsync({
          projectId: process.env.EXPO_PROJECT_ID,
        });
        this.expoPushToken = token.data;
        return token.data;
      } else {
        console.log('Token de notification non disponible sur l\'émulateur');
        return null;
      }
    } catch (error) {
      console.error('Erreur lors de la récupération du token de notification:', error);
      return null;
    }
  }

  // Créer un canal de notification (Android)
  async createNotificationChannel(): Promise<void> {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(NOTIFICATION_CONFIG.CHANNEL_ID, {
        name: NOTIFICATION_CONFIG.CHANNEL_NAME,
        description: NOTIFICATION_CONFIG.CHANNEL_DESCRIPTION,
        sound: 'default',
        priority: Notifications.AndroidNotificationPriority.HIGH,
        vibrate: [0, 250, 250, 250],
        enableVibrate: true,
        enableLights: true,
        lightColor: '#FF0000',
      });
    }
  }

  // Envoyer une notification locale
  async sendLocalNotification(
    title: string,
    body: string,
    data?: any,
    sound: boolean = true
  ): Promise<void> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: null, // Notification immédiate
      });

      // Ajouter à l'historique des notifications
      useNotificationStore.getState().addNotification({
        id: Date.now().toString(),
        title,
        body,
        data,
        timestamp: new Date().toISOString(),
        isRead: false,
      });
    } catch (error) {
      console.error('Erreur lors de l\'envoi de la notification locale:', error);
    }
  }

  // Envoyer une notification d'alerte SOS
  async sendSOSNotification(
    alertId: string,
    userLocation: { latitude: number; longitude: number },
    userName: string
  ): Promise<void> {
    const title = '🚨 ALERTE SOS';
    const body = `${userName} a déclenché une alerte SOS. Position: ${userLocation.latitude.toFixed(4)}, ${userLocation.longitude.toFixed(4)}`;
    
    await this.sendLocalNotification(title, body, {
      type: 'sos_alert',
      alertId,
      userLocation,
      userName,
    });
  }

  // Envoyer une notification de message
  async sendMessageNotification(
    alertId: string,
    senderName: string,
    message: string
  ): Promise<void> {
    const title = `💬 Nouveau message de ${senderName}`;
    const body = message.length > 50 ? `${message.substring(0, 50)}...` : message;
    
    await this.sendLocalNotification(title, body, {
      type: 'chat_message',
      alertId,
      senderName,
      message,
    });
  }

  // Envoyer une notification de statut d'alerte
  async sendAlertStatusNotification(
    alertId: string,
    status: string,
    rescuerName?: string
  ): Promise<void> {
    let title = '';
    let body = '';

    switch (status) {
      case 'in_progress':
        title = '🔄 Alerte en cours';
        body = rescuerName ? `${rescuerName} est en route vers vous` : 'Un secouriste est en route';
        break;
      case 'resolved':
        title = '✅ Alerte résolue';
        body = 'Votre alerte SOS a été résolue';
        break;
      case 'cancelled':
        title = '❌ Alerte annulée';
        body = 'Votre alerte SOS a été annulée';
        break;
      default:
        return;
    }

    await this.sendLocalNotification(title, body, {
      type: 'alert_status',
      alertId,
      status,
      rescuerName,
    });
  }

  // Configurer les listeners de notification
  setupNotificationListeners(): void {
    // Listener pour les notifications reçues quand l'app est ouverte
    const notificationListener = Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification reçue:', notification);
    });

    // Listener pour les notifications cliquées
    const responseListener = Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notification cliquée:', response);
      
      const data = response.notification.request.content.data;
      if (data?.type === 'sos_alert' && data?.alertId) {
        // Naviguer vers l'alerte
        // navigation.navigate('AlertDetail', { alertId: data.alertId });
      } else if (data?.type === 'chat_message' && data?.alertId) {
        // Naviguer vers le chat
        // navigation.navigate('Chat', { alertId: data.alertId });
      }
    });

    // Retourner les fonctions de nettoyage
    return () => {
      Notifications.removeNotificationSubscription(notificationListener);
      Notifications.removeNotificationSubscription(responseListener);
    };
  }

  // Annuler toutes les notifications
  async cancelAllNotifications(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  // Obtenir les notifications non lues
  async getBadgeCount(): Promise<number> {
    return await Notifications.getBadgeCountAsync();
  }

  // Définir le badge count
  async setBadgeCount(count: number): Promise<void> {
    await Notifications.setBadgeCountAsync(count);
  }

  // Vérifier si les notifications sont activées
  async areNotificationsEnabled(): Promise<boolean> {
    const { status } = await Notifications.getPermissionsAsync();
    return status === 'granted';
  }
}

export const notificationService = new NotificationService();
