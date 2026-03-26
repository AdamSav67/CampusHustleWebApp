import {
  addDoc,
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { db } from './firebase';
import { Review } from '../types/models';

const reviewsCollection = collection(db, 'reviews');

export async function createReview(payload: {
  bookingId: string;
  serviceId: string;
  providerId: string;
  reviewerId: string;
  rating: number;
  comment: string;
}) {
  const existingQ = query(reviewsCollection, where('bookingId', '==', payload.bookingId), limit(1));
  const existingSnap = await getDocs(existingQ);
  if (!existingSnap.empty) {
    throw new Error('You already reviewed this booking.');
  }

  await addDoc(reviewsCollection, {
    ...payload,
    createdAt: serverTimestamp(),
  });
}

export async function listProviderReviews(providerId: string): Promise<Review[]> {
  const q = query(
    reviewsCollection,
    where('providerId', '==', providerId),
    orderBy('createdAt', 'desc'),
    limit(20),
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }) as Review);
}
