import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useAuthStore } from '../store';
import { apiService } from '../services/api';
import { COLORS } from '../constants';

interface RegisterFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  userType: 'citizen' | 'rescuer' | 'closeContact';
  // Fields spécifiques aux citoyens
  emergencyContacts?: string[];
  medicalInfo?: string;
  // Fields spécifiques aux secouristes
  organization?: string;
  specialization?: string;
  licenseNumber?: string;
  // Fields spécifiques aux contacts proches
  relationshipToUser?: string;
}

const registerSchema = yup.object().shape({
  firstName: yup.string().required('Le prénom est requis'),
  lastName: yup.string().required('Le nom est requis'),
  email: yup.string().email('Email invalide').required('L\'email est requis'),
  phone: yup.string().required('Le téléphone est requis'),
  password: yup.string().min(8, 'Le mot de passe doit contenir au moins 8 caractères').required('Le mot de passe est requis'),
  confirmPassword: yup.string().oneOf([yup.ref('password')], 'Les mots de passe doivent correspondre').required('Confirmez le mot de passe'),
  userType: yup.string().oneOf(['citizen', 'rescuer', 'closeContact']).required('Le type d\'utilisateur est requis'),
});

export const RegisterScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [userType, setUserType] = useState<'citizen' | 'rescuer' | 'closeContact'>('citizen');
  
  const { login } = useAuthStore();

  const {
    control,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<RegisterFormData>({
    resolver: yupResolver(registerSchema),
    defaultValues: {
      userType: 'citizen',
    },
  });

  const onSubmit = async (data: RegisterFormData) => {
    if (isLoading) return;

    setIsLoading(true);

    try {
      // Envoyer l'OTP d'abord
      await apiService.sendOTP({ phone: data.phone });

      // Créer le compte
      const response = await apiService.register({
        ...data,
        userType,
      });

      if (response.success) {
        // Si c'est un citoyen ou secouriste, demander la vérification OTP
        if (userType === 'citizen' || userType === 'rescuer') {
          Alert.alert(
            'Vérification requise',
            'Un code de vérification a été envoyé par SMS. Veuillez le saisir pour activer votre compte.',
            [
              {
                text: 'Vérifier maintenant',
                onPress: () => navigation.navigate('VerifyOTP', { phone: data.phone }),
              },
            ]
          );
        } else {
          // Pour les contacts proches, connexion directe
          login(response.user, response.token);
          navigation.navigate('Home');
        }
      }
    } catch (error: any) {
      console.error('Erreur lors de l\'inscription:', error);
      Alert.alert(
        'Erreur d\'inscription',
        error.response?.data?.message || 'Une erreur est survenue lors de l\'inscription.',
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  const renderUserTypeFields = () => {
    switch (userType) {
      case 'citizen':
        return (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informations d'urgence</Text>
            <Controller
              control={control}
              name="medicalInfo"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={styles.input}
                  placeholder="Informations médicales (optionnel)"
                  value={value}
                  onChangeText={onChange}
                  multiline
                  numberOfLines={3}
                />
              )}
            />
          </View>
        );
      
      case 'rescuer':
        return (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informations professionnelles</Text>
            <Controller
              control={control}
              name="organization"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={styles.input}
                  placeholder="Organisation"
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />
            <Controller
              control={control}
              name="specialization"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={styles.input}
                  placeholder="Spécialisation"
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />
            <Controller
              control={control}
              name="licenseNumber"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={styles.input}
                  placeholder="Numéro de licence"
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />
          </View>
        );
      
      case 'closeContact':
        return (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Relation</Text>
            <Controller
              control={control}
              name="relationshipToUser"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  style={styles.input}
                  placeholder="Relation avec l'utilisateur"
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />
          </View>
        );
      
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={COLORS.primary} />
          </TouchableOpacity>
          <Text style={styles.title}>Créer un compte</Text>
        </View>

        {/* Type d'utilisateur */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Type d'utilisateur</Text>
          <View style={styles.userTypeContainer}>
            {[
              { key: 'citizen', label: 'Citoyen', icon: 'person' },
              { key: 'rescuer', label: 'Secouriste', icon: 'medical' },
              { key: 'closeContact', label: 'Contact proche', icon: 'people' },
            ].map((type) => (
              <TouchableOpacity
                key={type.key}
                style={[
                  styles.userTypeButton,
                  userType === type.key && styles.userTypeButtonActive,
                ]}
                onPress={() => setUserType(type.key as any)}
              >
                <Ionicons
                  name={type.icon as any}
                  size={24}
                  color={userType === type.key ? COLORS.neutral : COLORS.primary}
                />
                <Text
                  style={[
                    styles.userTypeText,
                    userType === type.key && styles.userTypeTextActive,
                  ]}
                >
                  {type.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Informations de base */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informations personnelles</Text>
          
          <Controller
            control={control}
            name="firstName"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, errors.firstName && styles.inputError]}
                placeholder="Prénom"
                value={value}
                onChangeText={onChange}
              />
            )}
          />
          {errors.firstName && (
            <Text style={styles.errorText}>{errors.firstName.message}</Text>
          )}

          <Controller
            control={control}
            name="lastName"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, errors.lastName && styles.inputError]}
                placeholder="Nom"
                value={value}
                onChangeText={onChange}
              />
            )}
          />
          {errors.lastName && (
            <Text style={styles.errorText}>{errors.lastName.message}</Text>
          )}

          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, errors.email && styles.inputError]}
                placeholder="Email"
                value={value}
                onChangeText={onChange}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            )}
          />
          {errors.email && (
            <Text style={styles.errorText}>{errors.email.message}</Text>
          )}

          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, value } }) => (
              <TextInput
                style={[styles.input, errors.phone && styles.inputError]}
                placeholder="Téléphone"
                value={value}
                onChangeText={onChange}
                keyboardType="phone-pad"
              />
            )}
          />
          {errors.phone && (
            <Text style={styles.errorText}>{errors.phone.message}</Text>
          )}
        </View>

        {/* Mot de passe */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sécurité</Text>
          
          <View style={styles.passwordContainer}>
            <TextInput
              style={[styles.input, styles.passwordInput, errors.password && styles.inputError]}
              placeholder="Mot de passe"
              value={watch('password')}
              onChangeText={(text) => control._formValues.password = text}
              secureTextEntry={!showPassword}
            />
            <TouchableOpacity
              style={styles.passwordToggle}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Ionicons
                name={showPassword ? 'eye-off' : 'eye'}
                size={20}
                color={COLORS.gray[500]}
              />
            </TouchableOpacity>
          </View>
          {errors.password && (
            <Text style={styles.errorText}>{errors.password.message}</Text>
          )}

          <View style={styles.passwordContainer}>
            <TextInput
              style={[styles.input, styles.passwordInput, errors.confirmPassword && styles.inputError]}
              placeholder="Confirmer le mot de passe"
              value={watch('confirmPassword')}
              onChangeText={(text) => control._formValues.confirmPassword = text}
              secureTextEntry={!showConfirmPassword}
            />
            <TouchableOpacity
              style={styles.passwordToggle}
              onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              <Ionicons
                name={showConfirmPassword ? 'eye-off' : 'eye'}
                size={20}
                color={COLORS.gray[500]}
              />
            </TouchableOpacity>
          </View>
          {errors.confirmPassword && (
            <Text style={styles.errorText}>{errors.confirmPassword.message}</Text>
          )}
        </View>

        {/* Champs spécifiques au type d'utilisateur */}
        {renderUserTypeFields()}

        {/* Bouton d'inscription */}
        <TouchableOpacity
          style={[styles.registerButton, isLoading && styles.registerButtonDisabled]}
          onPress={handleSubmit(onSubmit)}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color={COLORS.neutral} />
          ) : (
            <Text style={styles.registerButtonText}>Créer le compte</Text>
          )}
        </TouchableOpacity>

        {/* Lien vers la connexion */}
        <View style={styles.loginLink}>
          <Text style={styles.loginText}>Déjà un compte ? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginLinkText}>Se connecter</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.neutral,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.gray[200],
  },
  backButton: {
    marginRight: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: COLORS.gray[800],
  },
  section: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.gray[800],
    marginBottom: 15,
  },
  userTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  userTypeButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.gray[300],
    marginHorizontal: 5,
  },
  userTypeButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  userTypeText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.gray[700],
    marginTop: 5,
  },
  userTypeTextActive: {
    color: COLORS.neutral,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.gray[300],
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 15,
    fontSize: 16,
    marginBottom: 10,
    backgroundColor: COLORS.neutral,
  },
  inputError: {
    borderColor: COLORS.danger,
  },
  passwordContainer: {
    position: 'relative',
    marginBottom: 10,
  },
  passwordInput: {
    paddingRight: 50,
  },
  passwordToggle: {
    position: 'absolute',
    right: 15,
    top: 15,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: 14,
    marginBottom: 10,
  },
  registerButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 18,
    marginHorizontal: 20,
    marginTop: 20,
    alignItems: 'center',
  },
  registerButtonDisabled: {
    backgroundColor: COLORS.gray[400],
  },
  registerButtonText: {
    color: COLORS.neutral,
    fontSize: 18,
    fontWeight: '600',
  },
  loginLink: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
    paddingHorizontal: 20,
  },
  loginText: {
    fontSize: 16,
    color: COLORS.gray[600],
  },
  loginLinkText: {
    fontSize: 16,
    color: COLORS.primary,
    fontWeight: '600',
  },
});
