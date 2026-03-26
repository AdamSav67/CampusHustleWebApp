import React, { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { listMyServices } from '../services/serviceService';
import { Service } from '../types/models';
import { ServiceCard } from '../components/ServiceCard';
import { RootStackParamList } from '../navigation/RootNavigator';
import { colors } from '../theme/colors';

export function ProfileScreen() {
  const navigation = useNavigation<NativeStackScreenProps<RootStackParamList>['navigation']>();
  const { user, profile, updateProfile, signOut, refreshProfile } = useAuth();

  const [bioDraft, setBioDraft] = useState('');
  const [photoDraft, setPhotoDraft] = useState('');
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user || !profile) {
      return;
    }

    setLoading(true);
    try {
      await refreshProfile();
      const mine = await listMyServices(user.uid);
      setServices(mine);
      setBioDraft(profile.bio || '');
      setPhotoDraft(profile.photoURL || '');
    } finally {
      setLoading(false);
    }
  }, [user, profile, refreshProfile]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onSaveProfile = async () => {
    try {
      await updateProfile({
        bio: bioDraft.trim(),
        photoURL: photoDraft.trim(),
      });
      Alert.alert('Profile updated', 'Your profile changes were saved.');
    } catch (error) {
      Alert.alert('Update failed', (error as Error).message);
    }
  };

  if (!profile) {
    return (
      <View style={styles.centered}>
        <Text style={styles.muted}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={services}
      keyExtractor={(item) => item.id}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
      contentContainerStyle={styles.content}
      ListHeaderComponent={
        <View style={styles.headerCard}>
          <Text style={styles.name}>{profile.displayName}</Text>
          <Text style={styles.email}>{profile.email}</Text>
          <Text style={styles.rating}>
            Rating: {profile.ratingAverage.toFixed(1)} ({profile.ratingCount} reviews)
          </Text>

          <TextInput
            style={[styles.input, styles.multiline]}
            placeholder="Your bio"
            value={bioDraft}
            onChangeText={setBioDraft}
            multiline
          />
          <TextInput
            style={styles.input}
            placeholder="Profile photo URL"
            value={photoDraft}
            onChangeText={setPhotoDraft}
          />

          <Pressable style={styles.primaryButton} onPress={onSaveProfile}>
            <Text style={styles.primaryText}>Save profile</Text>
          </Pressable>

          <Pressable style={styles.outlineButton} onPress={() => navigation.navigate('ServiceForm')}>
            <Text style={styles.outlineText}>Create service</Text>
          </Pressable>

          <Pressable style={styles.logoutButton} onPress={signOut}>
            <Text style={styles.logoutText}>Sign out</Text>
          </Pressable>

          <Text style={styles.sectionTitle}>My services</Text>
        </View>
      }
      renderItem={({ item }) => (
        <ServiceCard
          service={item}
          onPress={(service) => navigation.navigate('ServiceDetail', { serviceId: service.id })}
        />
      )}
      ListEmptyComponent={!loading ? <Text style={styles.muted}>No services yet.</Text> : null}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 16,
    gap: 10,
    paddingBottom: 24,
  },
  headerCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: '#fff',
    padding: 12,
    gap: 8,
  },
  name: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
  },
  email: {
    color: colors.mutedText,
  },
  rating: {
    color: colors.primary,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  multiline: {
    minHeight: 72,
    textAlignVertical: 'top',
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 10,
  },
  primaryText: {
    color: '#fff',
    fontWeight: '700',
  },
  outlineButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 10,
  },
  outlineText: {
    color: colors.text,
    fontWeight: '600',
  },
  logoutButton: {
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 10,
  },
  logoutText: {
    color: colors.danger,
    fontWeight: '700',
  },
  sectionTitle: {
    marginTop: 8,
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  muted: {
    color: colors.mutedText,
    textAlign: 'center',
  },
});
