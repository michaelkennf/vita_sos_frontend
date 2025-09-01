import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants';

export const TestComponent: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎉 VitaSOS - Test de Fonctionnement</Text>
      <Text style={styles.subtitle}>Application de Secours d'Urgence</Text>
      
      <View style={styles.statusContainer}>
        <Text style={styles.statusTitle}>✅ Statut des Composants :</Text>
        <Text style={styles.statusItem}>• Interface utilisateur : Opérationnel</Text>
        <Text style={styles.statusItem}>• Navigation : Opérationnel</Text>
        <Text style={styles.statusItem}>• Gestion d'état : Opérationnel</Text>
        <Text style={styles.statusItem}>• Services API : Prêt</Text>
        <Text style={styles.statusItem}>• Socket.io : Prêt</Text>
        <Text style={styles.statusItem}>• Géolocalisation : Prêt</Text>
        <Text style={styles.statusItem}>• Notifications : Prêt</Text>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.infoTitle}>📱 Fonctionnalités Disponibles :</Text>
        <Text style={styles.infoItem}>• Authentification (Login/Register/OTP)</Text>
        <Text style={styles.infoItem}>• Bouton SOS avec géolocalisation</Text>
        <Text style={styles.infoItem}>• Gestion des alertes</Text>
        <Text style={styles.infoItem}>• Chat temps réel</Text>
        <Text style={styles.infoItem}>• Profil utilisateur</Text>
        <Text style={styles.infoItem}>• Paramètres et notifications</Text>
      </View>

      <View style={styles.nextStepsContainer}>
        <Text style={styles.nextStepsTitle}>🚀 Prochaines Étapes :</Text>
        <Text style={styles.nextStepsItem}>1. Tester l'application en mode développement</Text>
        <Text style={styles.nextStepsItem}>2. Intégrer avec le backend NestJS</Text>
        <Text style={styles.nextStepsItem}>3. Configurer Firebase pour les notifications</Text>
        <Text style={styles.nextStepsItem}>4. Tester sur appareils physiques</Text>
        <Text style={styles.nextStepsItem}>5. Optimiser les performances</Text>
        <Text style={styles.nextStepsItem}>6. Déployer sur les stores</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: COLORS.neutral,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.primary,
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.gray[600],
    textAlign: 'center',
    marginBottom: 30,
  },
  statusContainer: {
    backgroundColor: COLORS.gray[50],
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray[800],
    marginBottom: 10,
  },
  statusItem: {
    fontSize: 14,
    color: COLORS.gray[700],
    marginBottom: 5,
  },
  infoContainer: {
    backgroundColor: COLORS.primary + '10',
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 10,
  },
  infoItem: {
    fontSize: 14,
    color: COLORS.gray[700],
    marginBottom: 5,
  },
  nextStepsContainer: {
    backgroundColor: COLORS.gray[100],
    padding: 15,
    borderRadius: 12,
  },
  nextStepsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray[800],
    marginBottom: 10,
  },
  nextStepsItem: {
    fontSize: 14,
    color: COLORS.gray[700],
    marginBottom: 5,
  },
});

