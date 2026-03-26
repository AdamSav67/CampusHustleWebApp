export type BookingStatus = 'pending' | 'accepted' | 'rejected' | 'completed';

export interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  photoURL?: string;
  bio?: string;
  ratingAverage: number;
  ratingCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ServiceLocation {
  lat: number;
  lng: number;
  address?: string;
}

export interface Service {
  id: string;
  providerId: string;
  providerName: string;
  providerEmail: string;
  title: string;
  description: string;
  price: number;
  category: string;
  imageUrls: string[];
  location: ServiceLocation;
  isActive: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Booking {
  id: string;
  serviceId: string;
  serviceTitle: string;
  providerId: string;
  providerName: string;
  requesterId: string;
  requesterName: string;
  message?: string;
  status: BookingStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Review {
  id: string;
  bookingId: string;
  serviceId: string;
  providerId: string;
  reviewerId: string;
  rating: number;
  comment: string;
  createdAt?: unknown;
}
