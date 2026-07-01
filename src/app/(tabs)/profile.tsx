import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';
import { useAppDispatch, useAppSelector } from '../../store';
import { logoutUser, updateProfile } from '../../store/authSlice';
import { toggleTheme } from '../../store/themeSlice';
import { profileSchema, ProfileFields } from '../../utils/validation';
import useTheme from '../../hooks/useTheme';
import Input from '../../components/Input';
import Button from '../../components/Button';

export default function ProfileScreen() {
  const theme = useTheme();
  const router = useRouter();
  const dispatch = useAppDispatch();

  const user = useAppSelector((state) => state.auth.user);
  const isDark = useAppSelector((state) => state.theme.isDark);

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFields>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      bio: user?.bio || '',
    },
  });

  const handleToggleTheme = () => {
    dispatch(toggleTheme());
  };

  const handleLogout = () => {
    Alert.alert(
      'Confirm Sign Out',
      'Are you sure you want to sign out from the application?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await dispatch(logoutUser()).unwrap();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  const onSubmit = async (data: ProfileFields) => {
    setLoading(true);
    try {
      await dispatch(updateProfile(data)).unwrap();
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    reset({
      name: user?.name || '',
      bio: user?.bio || '',
    });
    setIsEditing(false);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          
          {/* Profile Header Card */}
          <View style={[styles.profileCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
            <View style={[styles.avatarContainer, { backgroundColor: theme.colors.primaryLight }]}>
              <Ionicons name="person" size={50} color={theme.colors.primary} />
            </View>
            <Text style={[styles.profileName, { color: theme.colors.text }]}>
              {user?.name || 'Guest User'}
            </Text>
            <Text style={[styles.profileEmail, { color: theme.colors.textMuted }]}>
              {user?.email || 'guest@example.com'}
            </Text>
            {user?.bio && !isEditing && (
              <Text style={[styles.profileBio, { color: theme.colors.textMuted }]}>
                {user.bio}
              </Text>
            )}
          </View>

          {/* Edit Profile Form */}
          {isEditing ? (
            <View style={[styles.sectionCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Edit Profile Details</Text>
              
              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Full Name"
                    placeholder="Enter full name"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.name?.message}
                    leftIcon="person-outline"
                  />
                )}
              />

              <Controller
                control={control}
                name="bio"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Bio"
                    placeholder="Tell us about yourself"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.bio?.message}
                    leftIcon="newspaper-outline"
                    multiline
                    numberOfLines={3}
                    style={{ height: 60, textAlignVertical: 'top' }}
                  />
                )}
              />

              <View style={styles.btnRow}>
                <Button
                  title="Cancel"
                  onPress={handleCancelEdit}
                  variant="outline"
                  style={[styles.rowBtn, { marginRight: 8 }]}
                />
                <Button
                  title="Save Changes"
                  onPress={handleSubmit(onSubmit)}
                  loading={loading}
                  style={styles.rowBtn}
                />
              </View>
            </View>
          ) : (
            <View style={styles.actionRowContainer}>
              <Button
                title="Edit Profile"
                onPress={() => setIsEditing(true)}
                variant="outline"
                icon={<Ionicons name="create-outline" size={16} color={theme.colors.primary} />}
                style={styles.editBtn}
              />
            </View>
          )}

          {/* Preferences Section */}
          <View style={[styles.sectionCard, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>App Preferences</Text>
            
            {/* Dark Mode Switch */}
            <View style={[styles.preferenceRow, { borderBottomColor: theme.colors.border }]}>
              <View style={styles.prefLabelContainer}>
                <Ionicons name="moon-outline" size={20} color={theme.colors.textMuted} style={styles.prefIcon} />
                <Text style={[styles.prefText, { color: theme.colors.text }]}>Dark Mode</Text>
              </View>
              <Switch
                value={isDark}
                onValueChange={handleToggleTheme}
                trackColor={{ false: '#767577', true: theme.colors.primaryLight }}
                thumbColor={isDark ? theme.colors.primary : '#f4f3f4'}
              />
            </View>

            {/* Offline Diagnostics info */}
            <View style={styles.preferenceRow}>
              <View style={styles.prefLabelContainer}>
                <Ionicons name="wifi-outline" size={20} color={theme.colors.textMuted} style={styles.prefIcon} />
                <Text style={[styles.prefText, { color: theme.colors.text }]}>Connection Check</Text>
              </View>
              <Text style={{ fontSize: 13, color: theme.colors.secondary, fontWeight: '700' }}>Active</Text>
            </View>
          </View>

          {/* Logout Section */}
          <TouchableOpacity
            onPress={handleLogout}
            style={[
              styles.logoutButton,
              {
                backgroundColor: theme.colors.surface,
                borderColor: theme.colors.error,
              },
            ]}
          >
            <Ionicons name="log-out-outline" size={20} color={theme.colors.error} style={{ marginRight: 8 }} />
            <Text style={[styles.logoutText, { color: theme.colors.error }]}>Sign Out</Text>
          </TouchableOpacity>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  profileCard: {
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    marginBottom: 16,
  },
  avatarContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    marginBottom: 12,
  },
  profileBio: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 16,
  },
  sectionCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 16,
  },
  actionRowContainer: {
    marginBottom: 16,
  },
  editBtn: {
    height: 44,
  },
  btnRow: {
    flexDirection: 'row',
    marginTop: 8,
  },
  rowBtn: {
    flex: 1,
    height: 44,
  },
  preferenceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  prefLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  prefIcon: {
    marginRight: 12,
  },
  prefText: {
    fontSize: 15,
    fontWeight: '500',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 16,
    height: 48,
    marginTop: 8,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
