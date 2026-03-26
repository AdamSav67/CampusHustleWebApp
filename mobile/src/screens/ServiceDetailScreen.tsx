import React, { useEffect, useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { useAuth } from '../context/AuthContext';
import { deleteService, getServiceById } from '../services/serviceService';
import { requestBooking } from '../services/bookingService';
import { listProviderReviews } from '../services/reviewService';
import { Review, Service } from '../types/models';
import { StarRating } from '../components/StarRating';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'ServiceDetail'>;

export function ServiceDetailScreen({ route, navigation }: Props) {
  const { user, profile } = useAuth();
  const [service, setService] = useState<Service | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    const next = await getServiceById(route.params.serviceId);
    setService(next);
    if (next) {
      const providerReviews = await listProviderReviews(next.providerId);
      setReviews(providerReviews);
    }
  };

  useEffect(() => {
    load();
  }, [route.params.serviceId]);

  const onBook = async () => {
    if (!service || !user || !profile) {
      return;
    }

    setSubmitting(true);
    try {
      await requestBooking({
        service,
        requesterId: user.uid,
        requesterName: profile.displayName,
        message,
      });
      Alert.alert('Booking requested', 'The provider can now accept or reject your request.');
      setMessage('');
    } catch (error) {
      Alert.alert('Booking failed', (error as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const onDelete = async () => {
    if (!service) {
      return;
    }

    Alert.alert('Delete service?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteService(service.id);
          navigation.goBack();
        },
      },
    ]);
  };

  if (!service) {
    return (
      <View style={styles.centered}>
        <Text style={styles.muted}>Service not found.</Text>
      </View>
    );
  }

  const isProvider = user?.uid === service.providerId;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>{service.title}</Text>
      <Text style={styles.provider}>By {service.providerName}</Text>
      <Text style={styles.price}>${service.price.toFixed(2)}</Text>
      <Text style={styles.category}>{service.category}</Text>
      <Text style={styles.description}>{service.description}</Text>

      <Text style={styles.sectionTitle}>Location</Text>
      <Text style={styles.address}>{service.location.address || 'URI Campus Area'}</Text>

      <MapView
        style={styles.map}
        initialRegion={{
          latitude: service.location.lat,
          longitude: service.location.lng,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        <Marker coordinate={{ latitude: service.location.lat, longitude: service.location.lng }} />
      </MapView>

      <Pressable
        style={styles.secondaryButton}
        onPress={() =>
          Linking.openURL(
            `https://www.google.com/maps/search/?api=1&query=${service.location.lat},${service.location.lng}`,
          )
        }
      >
        <Text style={styles.secondaryText}>Open in Google Maps</Text>
      </Pressable>

      {isProvider ? (
        <View style={styles.providerActions}>
          <Pressable
            style={styles.editButton}
            onPress={() => navigation.navigate('ServiceForm', { serviceId: service.id })}
          >
            <Text style={styles.editText}>Edit service</Text>
          </Pressable>
          <Pressable style={styles.deleteButton} onPress={onDelete}>
            <Text style={styles.deleteText}>Delete service</Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.bookingCard}>
          <Text style={styles.sectionTitle}>Request booking</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            value={message}
            onChangeText={setMessage}
            multiline
            placeholder="Add a quick note to the provider (optional)"
          />
          <Pressable style={styles.primaryButton} onPress={onBook} disabled={submitting}>
            <Text style={styles.primaryText}>{submitting ? 'Requesting...' : 'Send booking request'}</Text>
          </Pressable>
          <Pressable
            style={styles.secondaryButton}
            onPress={() => Linking.openURL(`mailto:${service.providerEmail}`)}
          >
            <Text style={styles.secondaryText}>Contact provider</Text>
          </Pressable>
        </View>
      )}

      <Text style={styles.sectionTitle}>Recent reviews</Text>
      {reviews.length ? (
        reviews.map((review) => (
          <View key={review.id} style={styles.reviewCard}>
            <StarRating value={review.rating} readonly />
            <Text style={styles.reviewText}>{review.comment}</Text>
          </View>
        ))
      ) : (
        <Text style={styles.muted}>No reviews yet.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: 16,
    gap: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: colors.text,
  },
  provider: {
    color: colors.mutedText,
  },
  price: {
    color: colors.primary,
    fontSize: 20,
    fontWeight: '700',
  },
  category: {
    color: colors.secondary,
    fontWeight: '600',
  },
  description: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 6,
  },
  sectionTitle: {
    marginTop: 12,
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  address: {
    color: colors.mutedText,
  },
  map: {
    width: '100%',
    height: 180,
    borderRadius: 12,
    marginTop: 6,
  },
  bookingCard: {
    marginTop: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.surface,
    padding: 12,
    gap: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  multiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 12,
  },
  primaryText: {
    color: '#fff',
    fontWeight: '700',
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 10,
    backgroundColor: '#fff',
  },
  secondaryText: {
    color: colors.text,
    fontWeight: '600',
  },
  providerActions: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 10,
  },
  editButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 12,
  },
  editText: {
    color: '#fff',
    fontWeight: '700',
  },
  deleteButton: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.danger,
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: '#fff',
  },
  deleteText: {
    color: colors.danger,
    fontWeight: '700',
  },
  reviewCard: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: '#fff',
    padding: 10,
    gap: 6,
  },
  reviewText: {
    color: colors.text,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  muted: {
    color: colors.mutedText,
  },
});
