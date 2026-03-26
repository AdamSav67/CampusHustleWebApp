import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from './firebase';
import { Service } from '../types/models';

export interface ServiceInput {
  providerId: string;
  providerName: string;
  providerEmail: string;
  title: string;
  description: string;
  price: number;
  category: string;
  imageUrls?: string[];
  location: {
    lat: number;
    lng: number;
    address?: string;
  };
}

const servicesCollection = collection(db, 'services');

export async function listServices(filters?: {
  category?: string;
  maxPrice?: number;
  keyword?: string;
}): Promise<Service[]> {
  const clauses = [where('isActive', '==', true), orderBy('createdAt', 'desc')];
  if (filters?.category) {
    clauses.unshift(where('category', '==', filters.category.trim()));
  }

  if (typeof filters?.maxPrice === 'number' && !Number.isNaN(filters.maxPrice)) {
    clauses.unshift(where('price', '<=', filters.maxPrice));
  }

  const serviceQuery = query(servicesCollection, ...clauses);
  const snapshot = await getDocs(serviceQuery);

  let services = snapshot.docs.map(
    (docSnap) => ({ id: docSnap.id, ...docSnap.data() }) as Service,
  );

  if (filters?.keyword?.trim()) {
    const keyword = filters.keyword.trim().toLowerCase();
    services = services.filter(
      (service) =>
        service.title.toLowerCase().includes(keyword) ||
        service.description.toLowerCase().includes(keyword),
    );
  }

  return services;
}

export async function listMyServices(providerId: string): Promise<Service[]> {
  const q = query(
    servicesCollection,
    where('providerId', '==', providerId),
    orderBy('createdAt', 'desc'),
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) => ({ id: docSnap.id, ...docSnap.data() }) as Service);
}

export async function getServiceById(serviceId: string): Promise<Service | null> {
  const snap = await getDoc(doc(db, 'services', serviceId));
  if (!snap.exists()) {
    return null;
  }

  return { id: snap.id, ...snap.data() } as Service;
}

export async function createService(payload: ServiceInput): Promise<string> {
  const docRef = await addDoc(servicesCollection, {
    ...payload,
    imageUrls: payload.imageUrls || [],
    isActive: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return docRef.id;
}

export async function updateService(serviceId: string, updates: Partial<ServiceInput>) {
  await updateDoc(doc(db, 'services', serviceId), {
    ...updates,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteService(serviceId: string) {
  await deleteDoc(doc(db, 'services', serviceId));
}
