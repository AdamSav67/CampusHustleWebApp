import {
  addDoc,
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Booking, BookingStatus, Service } from '../types/models';
import { db } from './firebase';

const bookingsCollection = collection(db, 'bookings');

export async function requestBooking(params: {
  service: Service;
  requesterId: string;
  requesterName: string;
  message?: string;
}): Promise<string> {
  const { service, requesterId, requesterName, message } = params;

  const ref = await addDoc(bookingsCollection, {
    serviceId: service.id,
    serviceTitle: service.title,
    providerId: service.providerId,
    providerName: service.providerName,
    requesterId,
    requesterName,
    message: message?.trim() || '',
    status: 'pending' as BookingStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return ref.id;
}

export async function listBookingsForUser(userId: string): Promise<Booking[]> {
  const requesterQ = query(
    bookingsCollection,
    where('requesterId', '==', userId),
    orderBy('createdAt', 'desc'),
  );

  const providerQ = query(
    bookingsCollection,
    where('providerId', '==', userId),
    orderBy('createdAt', 'desc'),
  );

  const [requesterSnap, providerSnap] = await Promise.all([getDocs(requesterQ), getDocs(providerQ)]);
  const merged = [...requesterSnap.docs, ...providerSnap.docs];

  const deduped = Array.from(new Map(merged.map((d) => [d.id, d])).values());
  return deduped
    .map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }) as Booking)
    .sort((a, b) => {
      const aSec = (a.createdAt as { seconds?: number } | undefined)?.seconds || 0;
      const bSec = (b.createdAt as { seconds?: number } | undefined)?.seconds || 0;
      return bSec - aSec;
    });
}

export async function updateBookingStatus(bookingId: string, status: BookingStatus) {
  await updateDoc(doc(db, 'bookings', bookingId), {
    status,
    updatedAt: serverTimestamp(),
  });
}
