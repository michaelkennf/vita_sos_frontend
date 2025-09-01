import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Vibration,
  Dimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../store';
import { locationService } from '../services/location';
import { apiService } from '../services/api';
import { notificationService } from '../services/notifications';
import { COLORS } from '../constants';

const { width, height } = Dimensions.get('window');

export const HomeScreen: React.FC = () => {
  const [isSOSPressed, setIsSOSPressed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuthStore();

  useEffect(() => {
    // Initialiser les services au démarrage
    initializeServices();
  }, []);

  const initializeServices = async () => {
    try {
      // Demander les permissions de localisation
      await locationService.requestPermissions();
      
      // Demander les permissions de notification
      await notificationService.requestPermissions();
      
      // Créer le canal de notification
      await notificationService.createNotificationChannel();
      
      // Commencer le suivi de localisation
      await locationService.startLocationTracking();
    } catch (error) {
      console.error('Erreur lors de l\'initialisation des services:', error);
    }
  };

  const handleSOSPress = async () => {
    if (isLoading) return;

    setIsLoading(true);
    setIsSOSPressed(true);
    
    // Vibration pour feedback tactile
    Vibration.vibrate([0, 500, 200, 500]);

    try {
      // Obtenir la localisation actuelle
      const location = await locationService.getCurrentLocation();
      
      if (!location) {
        Alert.alert(
          'Erreur de localisation',
          'Impossible d\'obtenir votre position. Vérifiez que la localisation est activée.',
          [{ text: 'OK' }]
        );
        return;
      }

      // Créer l'alerte SOS
      const alert = await apiService.createAlert({
        latitude: location.latitude,
        longitude: location.longitude,
        address: location.address,
        description: 'Alerte SOS déclenchée',
        emergencyType: 'sos',
        priority: 'critical',
      });

      // Envoyer une notification locale
      await notificationService.sendSOSNotification(
        alert.id,
        { latitude: location.latitude, longitude: location.longitude },
        user?.firstName || 'Utilisateur'
      );

      Alert.alert(
        'Alerte SOS envoyée',
        'Votre alerte SOS a été envoyée avec succès. Les secouristes ont été notifiés.',
        [{ text: 'OK' }]
      );

    } catch (error) {
      console.error('Erreur lors de l\'envoi de l\'alerte SOS:', error);
      Alert.alert(
        'Erreur',
        'Impossible d\'envoyer l\'alerte SOS. Vérifiez votre connexion internet.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoading(false);
      setIsSOSPressed(false);
    }
  };

  const handleSOSPressIn = () => {
    setIsSOSPressed(true);
    Vibration.vibrate(100);
  };

  const handleSOSPressOut = () => {
    setIsSOSPressed(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.welcomeText}>
          Bonjour, {user?.firstName || 'Utilisateur'}
        </Text>
        <Text style={styles.subtitleText}>
          En cas d'urgence, appuyez sur le bouton SOS
        </Text>
      </View>

      {/* Zone principale avec le bouton SOS */}
      <View style={styles.mainContent}>
        {/* Bouton SOS */}
        <TouchableOpacity
          style={[
            styles.sosButton,
            isSOSPressed && styles.sosButtonPressed,
            isLoading && styles.sosButtonLoading,
          ]}
          onPress={handleSOSPress}
          onPressIn={handleSOSPressIn}
          onPressOut={handleSOSPressOut}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          <View style={styles.sosButtonInner}>
            <Ionicons
              name="warning"
              size={60}
              color={COLORS.neutral}
            />
            <Text style={styles.sosButtonText}>
              {isLoading ? 'ENVOI...' : 'SOS'}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Instructions */}
        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionsText}>
            Appuyez longuement pour déclencher une alerte SOS
          </Text>
          <Text style={styles.instructionsSubtext}>
            Votre position sera automatiquement partagée avec les secouristes
          </Text>
        </View>
      </View>

      {/* Footer avec informations */}
      <View style={styles.footer}>
        <View style={styles.statusContainer}>
          <View style={styles.statusItem}>
            <Ionicons name="location" size={20} color={COLORS.primary} />
            <Text style={styles.statusText}>Localisation active</Text>
          </View>
          <View style={styles.statusItem}>
            <Ionicons name="notifications" size={20} color={COLORS.primary} />
            <Text style={styles.statusText}>Notifications activées</Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.neutral,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 40,
    backgroundColor: COLORS.primary,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.neutral,
    marginBottom: 8,
  },
  subtitleText: {
    fontSize: 16,
    color: COLORS.neutral,
    opacity: 0.9,
  },
  mainContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  sosButton: {
    width: width * 0.6,
    height: width * 0.6,
    borderRadius: (width * 0.6) / 2,
    backgroundColor: COLORS.danger,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: COLORS.danger,
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    marginBottom: 40,
  },
  sosButtonPressed: {
    transform: [{ scale: 0.95 }],
    backgroundColor: '#d32f2f',
  },
  sosButtonLoading: {
    backgroundColor: COLORS.gray[500],
  },
  sosButtonInner: {
    alignItems: 'center',
  },
  sosButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.neutral,
    marginTop: 8,
    letterSpacing: 2,
  },
  instructionsContainer: {
    alignItems: 'center',
    maxWidth: 300,
  },
  instructionsText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray[800],
    textAlign: 'center',
    marginBottom: 8,
  },
  instructionsSubtext: {
    fontSize: 14,
    color: COLORS.gray[600],
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: COLORS.gray[50],
    paddingVertical: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.gray[200],
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    color: COLORS.gray[700],
    marginLeft: 8,
  },
});
