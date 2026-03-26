import React, { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { listBookingsForUser, updateBookingStatus } from '../services/bookingService';
import { createReview } from '../services/reviewService';
import { Booking } from '../types/models';
import { StarRating } from '../components/StarRating';
import { colors } from '../theme/colors';

export function BookingsScreen() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewTarget, setReviewTarget] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const load = useCallback(async () => {
    if (!user) {
      return;
    }

    setLoading(true);
    try {
      const next = await listBookingsForUser(user.uid);
      setBookings(next);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onStatusChange = async (bookingId: string, status: Booking['status']) => {
    try {
      await updateBookingStatus(bookingId, status);
      await load();
    } catch (error) {
      Alert.alert('Update failed', (error as Error).message);
    }
  };

  const onSubmitReview = async (booking: Booking) => {
    if (!user) {
      return;
    }

    try {
      await createReview({
        bookingId: booking.id,
        serviceId: booking.serviceId,
        providerId: booking.providerId,
        reviewerId: user.uid,
        rating,
        comment: comment.trim(),
      });
      setReviewTarget(null);
      setComment('');
      setRating(5);
      Alert.alert('Review added', 'Thanks for sharing your feedback.');
    } catch (error) {
      Alert.alert('Could not submit review', (error as Error).message);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bookings</Text>

      <FlatList
        data={bookings}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const isProvider = user?.uid === item.providerId;
          const canReview = !isProvider && item.status === 'completed';

          return (
            <View style={styles.card}>
              <Text style={styles.serviceTitle}>{item.serviceTitle}</Text>
              <Text style={styles.meta}>Requester: {item.requesterName}</Text>
              <Text style={styles.meta}>Provider: {item.providerName}</Text>
              <Text style={styles.status}>Status: {item.status.toUpperCase()}</Text>
              {item.message ? <Text style={styles.message}>"{item.message}"</Text> : null}

              {isProvider && item.status === 'pending' ? (
                <View style={styles.row}>
                  <Pressable
                    style={[styles.actionBtn, styles.accept]}
                    onPress={() => onStatusChange(item.id, 'accepted')}
                  >
                    <Text style={styles.actionText}>Accept</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.actionBtn, styles.reject]}
                    onPress={() => onStatusChange(item.id, 'rejected')}
                  >
                    <Text style={styles.actionText}>Reject</Text>
                  </Pressable>
                </View>
              ) : null}

              {isProvider && item.status === 'accepted' ? (
                <Pressable
                  style={[styles.actionBtn, styles.complete]}
                  onPress={() => onStatusChange(item.id, 'completed')}
                >
                  <Text style={styles.actionText}>Mark completed</Text>
                </Pressable>
              ) : null}

              {canReview ? (
                <View style={styles.reviewBox}>
                  <Pressable
                    style={styles.reviewToggle}
                    onPress={() => setReviewTarget((prev) => (prev === item.id ? null : item.id))}
                  >
                    <Text style={styles.reviewToggleText}>
                      {reviewTarget === item.id ? 'Cancel review' : 'Leave a review'}
                    </Text>
                  </Pressable>

                  {reviewTarget === item.id ? (
                    <View style={styles.reviewForm}>
                      <StarRating value={rating} onChange={setRating} />
                      <TextInput
                        style={styles.input}
                        placeholder="Share your experience"
                        value={comment}
                        onChangeText={setComment}
                        multiline
                      />
                      <Pressable style={styles.submitReview} onPress={() => onSubmitReview(item)}>
                        <Text style={styles.submitReviewText}>Submit review</Text>
                      </Pressable>
                    </View>
                  ) : null}
                </View>
              ) : null}
            </View>
          );
        }}
        ListEmptyComponent={!loading ? <Text style={styles.empty}>No bookings yet.</Text> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    paddingTop: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.text,
    paddingHorizontal: 16,
    marginBottom: 8,
  },
  list: {
    padding: 16,
    gap: 10,
  },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: '#fff',
    padding: 12,
    gap: 6,
  },
  serviceTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.text,
  },
  meta: {
    color: colors.mutedText,
  },
  status: {
    fontWeight: '700',
    color: colors.primary,
  },
  message: {
    color: colors.text,
    fontStyle: 'italic',
  },
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 10,
  },
  accept: {
    backgroundColor: colors.success,
  },
  reject: {
    backgroundColor: colors.danger,
  },
  complete: {
    marginTop: 4,
    backgroundColor: colors.primary,
  },
  actionText: {
    color: '#fff',
    fontWeight: '700',
  },
  reviewBox: {
    marginTop: 8,
  },
  reviewToggle: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 10,
  },
  reviewToggleText: {
    color: colors.text,
    fontWeight: '600',
  },
  reviewForm: {
    marginTop: 8,
    gap: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    minHeight: 72,
    textAlignVertical: 'top',
  },
  submitReview: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    alignItems: 'center',
    paddingVertical: 10,
  },
  submitReviewText: {
    color: '#fff',
    fontWeight: '700',
  },
  empty: {
    marginTop: 24,
    textAlign: 'center',
    color: colors.mutedText,
  },
});
