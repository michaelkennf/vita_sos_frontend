import * as Location from 'expo-location';
import { Location as LocationType } from '../types';
import { LOCATION_CONFIG } from '../constants';
import { useLocationStore } from '../store';

class LocationService {
  private locationSubscription: Location.LocationSubscription | null = null;
  private isTracking = false;

  // Demander les permissions de localisation
  async requestPermissions(): Promise<boolean> {
    const { status } = await Location.requestForegroundPermissionsAsync();
    return status === 'granted';
  }

  // Vérifier les permissions
  async checkPermissions(): Promise<boolean> {
    const { status } = await Location.getForegroundPermissionsAsync();
    return status === 'granted';
  }

  // Obtenir la position actuelle
  async getCurrentLocation(): Promise<LocationType | null> {
    try {
      const hasPermission = await this.checkPermissions();
      if (!hasPermission) {
        const granted = await this.requestPermissions();
        if (!granted) {
          throw new Error('Permission de localisation refusée');
        }
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeout: LOCATION_CONFIG.TIMEOUT,
        maximumAge: LOCATION_CONFIG.MAXIMUM_AGE,
      });

      const address = await this.getAddressFromCoordinates(
        location.coords.latitude,
        location.coords.longitude
      );

      const locationData: LocationType = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        address,
      };

      // Mettre à jour le store
      useLocationStore.getState().setCurrentLocation(locationData);

      return locationData;
    } catch (error) {
      console.error('Erreur lors de la récupération de la localisation:', error);
      return null;
    }
  }

  // Obtenir l'adresse à partir des coordonnées
  async getAddressFromCoordinates(latitude: number, longitude: number): Promise<string | undefined> {
    try {
      const addressResponse = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (addressResponse.length > 0) {
        const address = addressResponse[0];
        const addressParts = [
          address.street,
          address.city,
          address.region,
          address.country,
        ].filter(Boolean);

        return addressParts.join(', ');
      }
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'adresse:', error);
    }
    return undefined;
  }

  // Commencer le suivi de localisation
  async startLocationTracking(): Promise<void> {
    if (this.isTracking) {
      return;
    }

    try {
      const hasPermission = await this.checkPermissions();
      if (!hasPermission) {
        const granted = await this.requestPermissions();
        if (!granted) {
          throw new Error('Permission de localisation refusée');
        }
      }

      this.locationSubscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 10000, // Mettre à jour toutes les 10 secondes
          distanceInterval: LOCATION_CONFIG.DISTANCE_FILTER,
        },
        (location) => {
          const locationData: LocationType = {
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          };

          // Mettre à jour le store
          useLocationStore.getState().setCurrentLocation(locationData);
        }
      );

      this.isTracking = true;
    } catch (error) {
      console.error('Erreur lors du démarrage du suivi de localisation:', error);
    }
  }

  // Arrêter le suivi de localisation
  stopLocationTracking(): void {
    if (this.locationSubscription) {
      this.locationSubscription.remove();
      this.locationSubscription = null;
      this.isTracking = false;
    }
  }

  // Calculer la distance entre deux points (formule de Haversine)
  calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Rayon de la Terre en km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) *
        Math.cos(this.deg2rad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c; // Distance en km
    return distance;
  }

  // Convertir les degrés en radians
  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  // Vérifier si la localisation est activée
  async isLocationEnabled(): Promise<boolean> {
    try {
      const isEnabled = await Location.hasServicesEnabledAsync();
      return isEnabled;
    } catch (error) {
      console.error('Erreur lors de la vérification des services de localisation:', error);
      return false;
    }
  }

  // Obtenir la précision de la localisation
  getLocationAccuracy(): Location.Accuracy {
    return Location.Accuracy.High;
  }

  // Formater la distance pour l'affichage
  formatDistance(distance: number): string {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m`;
    } else {
      return `${distance.toFixed(1)}km`;
    }
  }

  // Formater les coordonnées pour l'affichage
  formatCoordinates(latitude: number, longitude: number): string {
    return `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`;
  }
}

export const locationService = new LocationService();
