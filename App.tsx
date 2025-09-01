import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from './src/store';
import { HomeScreen } from './src/screens/HomeScreen';
import { LoginScreen } from './src/screens/LoginScreen';
import { RegisterScreen } from './src/screens/RegisterScreen';
import { VerifyOTPScreen } from './src/screens/VerifyOTPScreen';
import { ProfileScreen } from './src/screens/ProfileScreen';
import { AlertsScreen } from './src/screens/AlertsScreen';
import { ChatScreen } from './src/screens/ChatScreen';
import { COLORS } from './src/constants';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Tab Navigator pour les utilisateurs connectés
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Alerts') {
            iconName = focused ? 'alert-circle' : 'alert-circle-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          } else {
            iconName = 'help-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.gray[500],
        tabBarStyle: {
          backgroundColor: COLORS.neutral,
          borderTopColor: COLORS.gray[200],
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen}
        options={{ title: 'Accueil' }}
      />
      <Tab.Screen 
        name="Alerts" 
        component={AlertsScreen}
        options={{ title: 'Alertes' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{ title: 'Profil' }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const { isAuthenticated, isLoading } = useAuthStore();

  useEffect(() => {
    // Initialisation de l'application
    console.log('VitaSOS - Application de secours d\'urgence');
  }, []);

  if (isLoading) {
    // Écran de chargement
    return null;
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="light" backgroundColor={COLORS.primary} />
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
          }}
        >
          {isAuthenticated ? (
            // Écrans pour utilisateurs connectés
            <>
              <Stack.Screen name="MainTabs" component={MainTabs} />
              <Stack.Screen 
                name="Chat" 
                component={ChatScreen}
                options={{
                  headerShown: true,
                  title: 'Chat',
                  headerStyle: { backgroundColor: COLORS.primary },
                  headerTintColor: COLORS.neutral,
                }}
              />
              <Stack.Screen 
                name="AlertDetail" 
                component={AlertsScreen} // Placeholder - to be replaced with AlertDetailScreen
                options={{
                  headerShown: true,
                  title: 'Détails de l\'alerte',
                  headerStyle: { backgroundColor: COLORS.primary },
                  headerTintColor: COLORS.neutral,
                }}
              />
              <Stack.Screen 
                name="EditProfile" 
                component={ProfileScreen} // Placeholder - to be replaced with EditProfileScreen
                options={{
                  headerShown: true,
                  title: 'Modifier le profil',
                  headerStyle: { backgroundColor: COLORS.primary },
                  headerTintColor: COLORS.neutral,
                }}
              />
              <Stack.Screen 
                name="EmergencyContacts" 
                component={ProfileScreen} // Placeholder - to be replaced with EmergencyContactsScreen
                options={{
                  headerShown: true,
                  title: 'Contacts d\'urgence',
                  headerStyle: { backgroundColor: COLORS.primary },
                  headerTintColor: COLORS.neutral,
                }}
              />
              <Stack.Screen 
                name="MedicalInfo" 
                component={ProfileScreen} // Placeholder - to be replaced with MedicalInfoScreen
                options={{
                  headerShown: true,
                  title: 'Informations médicales',
                  headerStyle: { backgroundColor: COLORS.primary },
                  headerTintColor: COLORS.neutral,
                }}
              />
              <Stack.Screen 
                name="ChangePassword" 
                component={ProfileScreen} // Placeholder - to be replaced with ChangePasswordScreen
                options={{
                  headerShown: true,
                  title: 'Changer le mot de passe',
                  headerStyle: { backgroundColor: COLORS.primary },
                  headerTintColor: COLORS.neutral,
                }}
              />
              <Stack.Screen 
                name="PrivacyPolicy" 
                component={ProfileScreen} // Placeholder - to be replaced with PrivacyPolicyScreen
                options={{
                  headerShown: true,
                  title: 'Politique de confidentialité',
                  headerStyle: { backgroundColor: COLORS.primary },
                  headerTintColor: COLORS.neutral,
                }}
              />
              <Stack.Screen 
                name="TermsOfService" 
                component={ProfileScreen} // Placeholder - to be replaced with TermsOfServiceScreen
                options={{
                  headerShown: true,
                  title: 'Conditions d\'utilisation',
                  headerStyle: { backgroundColor: COLORS.primary },
                  headerTintColor: COLORS.neutral,
                }}
              />
            </>
          ) : (
            // Écrans d'authentification
            <>
              <Stack.Screen name="Login" component={LoginScreen} />
              <Stack.Screen 
                name="Register" 
                component={RegisterScreen}
                options={{
                  headerShown: true,
                  title: 'Créer un compte',
                  headerStyle: { backgroundColor: COLORS.primary },
                  headerTintColor: COLORS.neutral,
                }}
              />
              <Stack.Screen 
                name="VerifyOTP" 
                component={VerifyOTPScreen}
                options={{
                  headerShown: true,
                  title: 'Vérification',
                  headerStyle: { backgroundColor: COLORS.primary },
                  headerTintColor: COLORS.neutral,
                }}
              />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
