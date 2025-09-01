import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAlertStore } from '../store';
import { apiService } from '../services/api';
import { COLORS } from '../constants';
import { Alert as AlertType } from '../types';

export const AlertsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'resolved'>('all');
  
  const { alerts, setAlerts, updateAlert } = useAlertStore();

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    try {
      const response = await apiService.getAlerts();
      setAlerts(response.alerts);
    } catch (error) {
      console.error('Erreur lors du chargement des alertes:', error);
      Alert.alert('Erreur', 'Impossible de charger les alertes');
    } finally {
      setIsLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAlerts();
    setRefreshing(false);
  };

  const handleAlertPress = (alert: AlertType) => {
    navigation.navigate('AlertDetail', { alertId: alert.id });
  };

  const getFilteredAlerts = () => {
    switch (filter) {
      case 'active':
        return alerts.filter(alert => alert.status === 'active');
      case 'resolved':
        return alerts.filter(alert => alert.status === 'resolved');
      default:
        return alerts;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return COLORS.danger;
      case 'resolved':
        return COLORS.gray[500];
      case 'pending':
        return COLORS.primary;
      default:
        return COLORS.gray[500];
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active':
        return 'Active';
      case 'resolved':
        return 'Résolue';
      case 'pending':
        return 'En attente';
      default:
        return status;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return COLORS.danger;
      case 'high':
        return '#FF6B35';
      case 'medium':
        return '#FFA500';
      case 'low':
        return COLORS.gray[500];
      default:
        return COLORS.gray[500];
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'Critique';
      case 'high':
        return 'Élevée';
      case 'medium':
        return 'Moyenne';
      case 'low':
        return 'Faible';
      default:
        return priority;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderAlertItem = ({ item }: { item: AlertType }) => (
    <TouchableOpacity
      style={styles.alertItem}
      onPress={() => handleAlertPress(item)}
    >
      <View style={styles.alertHeader}>
        <View style={styles.alertInfo}>
          <Text style={styles.alertTitle}>
            Alerte #{item.id.slice(-6)}
          </Text>
          <Text style={styles.alertDescription} numberOfLines={2}>
            {item.description}
          </Text>
        </View>
        <View style={styles.alertStatus}>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: getStatusColor(item.status) },
            ]}
          >
            <Text style={styles.statusText}>
              {getStatusLabel(item.status)}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.alertDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="time" size={16} color={COLORS.gray[600]} />
          <Text style={styles.detailText}>
            {formatDate(item.createdAt)}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="location" size={16} color={COLORS.gray[600]} />
          <Text style={styles.detailText} numberOfLines={1}>
            {item.address || `${item.latitude}, ${item.longitude}`}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="warning" size={16} color={COLORS.gray[600]} />
          <Text style={styles.detailText}>
            Priorité: {getPriorityLabel(item.priority)}
          </Text>
          <View
            style={[
              styles.priorityIndicator,
              { backgroundColor: getPriorityColor(item.priority) },
            ]}
          />
        </View>

        {item.assignedRescuer && (
          <View style={styles.detailRow}>
            <Ionicons name="person" size={16} color={COLORS.gray[600]} />
            <Text style={styles.detailText}>
              Assigné à: {item.assignedRescuer.firstName} {item.assignedRescuer.lastName}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.alertActions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Chat', { alertId: item.id })}
        >
          <Ionicons name="chatbubble" size={20} color={COLORS.primary} />
          <Text style={styles.actionText}>Chat</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('AlertDetail', { alertId: item.id })}
        >
          <Ionicons name="eye" size={20} color={COLORS.primary} />
          <Text style={styles.actionText}>Détails</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="alert-circle" size={80} color={COLORS.gray[400]} />
      <Text style={styles.emptyTitle}>Aucune alerte</Text>
      <Text style={styles.emptySubtitle}>
        {filter === 'all'
          ? 'Aucune alerte n\'a été créée'
          : `Aucune alerte ${filter === 'active' ? 'active' : 'résolue'}`}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Alertes</Text>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={loadAlerts}
          disabled={isLoading}
        >
          <Ionicons
            name="refresh"
            size={24}
            color={isLoading ? COLORS.gray[400] : COLORS.primary}
          />
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        {[
          { key: 'all', label: 'Toutes', count: alerts.length },
          { key: 'active', label: 'Actives', count: alerts.filter(a => a.status === 'active').length },
          { key: 'resolved', label: 'Résolues', count: alerts.filter(a => a.status === 'resolved').length },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.filterTab,
              filter === tab.key && styles.filterTabActive,
            ]}
            onPress={() => setFilter(tab.key as any)}
          >
            <Text
              style={[
                styles.filterTabText,
                filter === tab.key && styles.filterTabTextActive,
              ]}
            >
              {tab.label} ({tab.count})
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Alerts List */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Chargement des alertes...</Text>
        </View>
      ) : (
        <FlatList
          data={getFilteredAlerts()}
          renderItem={renderAlertItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          ListEmptyComponent={renderEmptyState}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.neutral,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray[200],
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.gray[800],
  },
  refreshButton: {
    padding: 5,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray[200],
  },
  filterTab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 20,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  filterTabActive: {
    backgroundColor: COLORS.primary,
  },
  filterTabText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.gray[600],
  },
  filterTabTextActive: {
    color: COLORS.neutral,
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 15,
    fontSize: 16,
    color: COLORS.gray[600],
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.gray[800],
    marginTop: 20,
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 16,
    color: COLORS.gray[600],
    textAlign: 'center',
  },
  alertItem: {
    backgroundColor: COLORS.neutral,
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: COLORS.gray[200],
    elevation: 2,
    shadowColor: COLORS.gray[800],
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  alertHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  alertInfo: {
    flex: 1,
    marginRight: 10,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.gray[800],
    marginBottom: 5,
  },
  alertDescription: {
    fontSize: 14,
    color: COLORS.gray[600],
    lineHeight: 20,
  },
  alertStatus: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.neutral,
  },
  alertDetails: {
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  detailText: {
    fontSize: 14,
    color: COLORS.gray[600],
    marginLeft: 8,
    flex: 1,
  },
  priorityIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: 8,
  },
  alertActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: COLORS.gray[100],
    paddingTop: 15,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 15,
  },
  actionText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '500',
    marginLeft: 5,
  },
});
