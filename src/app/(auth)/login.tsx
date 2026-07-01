import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Button from '../../components/Button';
import Input from '../../components/Input';
import useTheme from '../../hooks/useTheme';
import apiClient from '../../services/apiClient';
import { useAppDispatch } from '../../store';
import { loginUser } from '../../store/authSlice';
import { LoginFields, loginSchema } from '../../utils/validation';

export default function LoginScreen() {
  const theme = useTheme();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFields>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFields) => {
    setLoading(true);
    try {
      let token = 'mock_jwt_token_for_testing';
      let id = 1;
      let firstName = 'Emily';
      let lastName = 'Smith';
      let email = 'emily.smith@example.com';
      let image = 'https://dummyjson.com/icon/emilys/128';

      try {
        // 1. Authenticate with DummyJSON API
        const response = await apiClient.post('/auth/login', {
          username: data.username,
          password: data.password,
          expiresInMins: 60, // optional
        });
        token = response.data.accessToken || response.data.token;
        id = response.data.id;
        firstName = response.data.firstName;
        lastName = response.data.lastName;
        email = response.data.email;
        image = response.data.image;
      } catch (netError: any) {
        console.warn('API connection failed, falling back to mock user session:', netError.message);
        if (data.username !== 'emilys') {
          firstName = data.username.charAt(0).toUpperCase() + data.username.slice(1);
          lastName = 'User';
          email = `${data.username}@example.com`;
        }
      }

      // 2. Dispatch to Redux Store (handles securing token and user object)
      await dispatch(
        loginUser({
          token,
          user: {
            id: String(id),
            name: `${firstName} ${lastName}`,
            email,
            avatarUrl: image,
            bio: 'Developer at large (Mock Mode)',
          },
        })
      ).unwrap();

      // 3. Navigate to main tabs (dashboard)
      router.replace('/(tabs)');
    } catch (error: any) {
      console.error(error);
      const message = error.response?.data?.message || error.message || (typeof error === 'string' ? error : '') || 'Login failed. Please check your credentials.';
      Alert.alert('Authentication Error', message);
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = async (provider: 'Google' | 'Facebook') => {
    setLoading(true);
    try {
      // Simulate 1.5 seconds OAuth network response/validation lag
      await new Promise((resolve) => setTimeout(resolve, 1500));

      const mockToken = `${provider.toLowerCase()}_oauth_mock_token_${Math.random().toString(36).substring(2, 9)}`;
      const mockEmail = `emily.johnson@${provider.toLowerCase()}.com`;
      const mockName = `Emily Johnson (${provider})`;
      const mockAvatar = 'https://dummyjson.com/icon/emilys/128';

      await dispatch(
        loginUser({
          token: mockToken,
          user: {
            id: `${provider.toLowerCase()}_${Date.now()}`,
            name: mockName,
            email: mockEmail,
            avatarUrl: mockAvatar,
            bio: `Authenticated via ${provider} OAuth`,
          },
        })
      ).unwrap();

      router.replace('/(tabs)');
    } catch (error: any) {
      console.error(error);
      Alert.alert('Social Authentication Error', `Failed to log in with ${provider}`);
    } finally {
      setLoading(false);
    }
  };

  const fillTestCredentials = () => {
    setValue('username', 'emilys');
    setValue('password', 'emilyspass');
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">

          {/* Logo Section */}
          <View style={styles.logoSection}>
            <View style={[styles.logoBg, { backgroundColor: theme.colors.primaryLight }]}>
              <Ionicons name="flash-outline" size={48} color={theme.colors.primary} />
            </View>
            <Text style={[styles.appName, { color: theme.colors.text }]}>AntigravityApp</Text>
            <Text style={[styles.appSubtitle, { color: theme.colors.textMuted }]}>
              Production-Grade React Native Boilerplate
            </Text>
          </View>

          {/* Form Card */}
          <View style={[styles.formCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
            <Text style={[styles.formTitle, { color: theme.colors.text }]}>Welcome Back</Text>
            <Text style={[styles.formSubtitle, { color: theme.colors.textMuted }]}>
              Login to access your dashboard
            </Text>

            {/* Username Input */}
            <Controller
              control={control}
              name="username"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Username"
                  placeholder="Enter username"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.username?.message}
                  leftIcon="person-outline"
                  autoCapitalize="none"
                />
              )}
            />

            {/* Password Input */}
            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Password"
                  placeholder="Enter password"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.password?.message}
                  leftIcon="lock-closed-outline"
                  secureTextEntry
                  autoCapitalize="none"
                />
              )}
            />

            {/* Forgot Password */}
            <TouchableOpacity
              onPress={() => router.push('/(auth)/forgot-password')}
              style={styles.forgotBtn}
            >
              <Text style={[styles.forgotText, { color: theme.colors.primary }]}>
                Forgot Password?
              </Text>
            </TouchableOpacity>

            {/* Submit Button */}
            <Button
              title="Sign In"
              onPress={handleSubmit(onSubmit)}
              loading={loading}
              style={styles.submitBtn}
            />

            {/* Social Logins Divider */}
            <View style={styles.dividerRow}>
              <View style={[styles.dividerLine, { backgroundColor: theme.colors.border }]} />
              <Text style={[styles.dividerText, { color: theme.colors.textMuted }]}>or continue with</Text>
              <View style={[styles.dividerLine, { backgroundColor: theme.colors.border }]} />
            </View>

            {/* Social buttons */}
            <View style={styles.socialRow}>
              <TouchableOpacity
                onPress={() => handleSocialLogin('Google')}
                disabled={loading}
                style={[
                  styles.socialBtn,
                  { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }
                ]}
              >
                <Ionicons name="logo-google" size={18} color="#EA4335" />
                <Text style={[styles.socialBtnText, { color: theme.colors.text }]}>Google</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => handleSocialLogin('Facebook')}
                disabled={loading}
                style={[
                  styles.socialBtn,
                  { borderColor: theme.colors.border, backgroundColor: theme.colors.surface }
                ]}
              >
                <Ionicons name="logo-facebook" size={18} color="#1877F2" />
                <Text style={[styles.socialBtnText, { color: theme.colors.text }]}>Facebook</Text>
              </TouchableOpacity>
            </View>

            {/* Test Credentials Helper */}
            <TouchableOpacity
              onPress={fillTestCredentials}
              style={[styles.testBox, { backgroundColor: theme.colors.primaryLight, borderColor: theme.colors.primary }]}
            >
              <View style={styles.testHeader}>
                <Ionicons name="information-circle" size={16} color={theme.colors.primary} />
                <Text style={[styles.testTitle, { color: theme.colors.primary }]}>Test Credentials</Text>
              </View>
              <Text style={[styles.testText, { color: theme.colors.text }]}>
                Tap here to auto-fill mock credentials (emilys / emilyspass)
              </Text>
            </TouchableOpacity>
          </View>

          {/* Register Footer */}
          <View style={styles.footer}>
            <Text style={[styles.footerText, { color: theme.colors.textMuted }]}>
              Don{"'"}t have an account?{' '}
            </Text>
            <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
              <Text style={[styles.footerLink, { color: theme.colors.primary }]}>Sign Up</Text>
            </TouchableOpacity>
          </View>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 40,
    justifyContent: 'center',
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoBg: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  appName: {
    fontSize: 26,
    fontWeight: '800',
    marginBottom: 4,
  },
  appSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  formCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    // Android Shadow
    elevation: 4,
    // iOS Shadow
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  formSubtitle: {
    fontSize: 14,
    marginBottom: 20,
  },
  forgotBtn: {
    alignSelf: 'flex-end',
    marginBottom: 24,
  },
  forgotText: {
    fontSize: 14,
    fontWeight: '600',
  },
  submitBtn: {
    width: '100%',
    height: 48,
    marginBottom: 8,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    paddingHorizontal: 12,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  socialBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 0.48,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
  },
  socialBtnText: {
    marginLeft: 8,
    fontWeight: '600',
    fontSize: 14,
  },
  testBox: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 8,
    padding: 12,
  },
  testHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  testTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginLeft: 6,
  },
  testText: {
    fontSize: 12,
    lineHeight: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 32,
  },
  footerText: {
    fontSize: 14,
  },
  footerLink: {
    fontSize: 14,
    fontWeight: '700',
  },
});
