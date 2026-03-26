# Firestore Schema (Campus Hustle MVP)

Collections are flat and ID-linked to keep reads/writes predictable for MVP scale.

## `users/{userId}`
- `id: string` (same as Firebase Auth UID)
- `email: string` (`@uri.edu` required)
- `displayName: string`
- `photoURL: string` (optional)
- `bio: string` (optional)
- `ratingAverage: number`
- `ratingCount: number`
- `createdAt: Timestamp`
- `updatedAt: Timestamp`

## `services/{serviceId}`
- `providerId: string` (FK -> `users.id`)
- `providerName: string`
- `providerEmail: string`
- `title: string`
- `description: string`
- `price: number`
- `category: string`
- `imageUrls: string[]`
- `location: { lat: number, lng: number, address?: string }`
- `isActive: boolean`
- `createdAt: Timestamp`
- `updatedAt: Timestamp`

## `bookings/{bookingId}`
- `serviceId: string` (FK -> `services`)
- `serviceTitle: string` (denormalized for quick list rendering)
- `providerId: string` (FK -> `users`)
- `providerName: string`
- `requesterId: string` (FK -> `users`)
- `requesterName: string`
- `message: string`
- `status: 'pending' | 'accepted' | 'rejected' | 'completed'`
- `createdAt: Timestamp`
- `updatedAt: Timestamp`

## `reviews/{reviewId}`
- `bookingId: string` (FK -> `bookings`)
- `serviceId: string` (FK -> `services`)
- `providerId: string` (FK -> `users`)
- `reviewerId: string` (FK -> `users`)
- `rating: number` (1-5)
- `comment: string`
- `createdAt: Timestamp`

## `userCategoryClicks/{clickId}` (optional analytics)
- `userId: string`
- `category: string`
- `clickCount: number`
- `updatedAt: Timestamp`

---

## Relationship Notes
- No deep nesting.
- High-frequency UI screens use denormalized names/titles (`providerName`, `serviceTitle`).
- Source-of-truth identity remains Firebase Auth + `users` doc.
