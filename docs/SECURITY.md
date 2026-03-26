# Security Rules Summary

Security is implemented in `firestore.rules` and designed around URI-only access.

## Key protections

1. **URI-only users**
   - All reads/writes require `request.auth.token.email` matching `@uri.edu`.

2. **User profile ownership**
   - Users can create/update only their own `users/{uid}` document.
   - Email/ID are immutable after create.
   - Rating fields are protected from client edits.

3. **Service ownership**
   - Only provider can create/update/delete their own services.
   - Provider ID/email must match auth token.

4. **Booking access boundaries**
   - Only requester and provider can read a booking.
   - Only requester can create pending bookings.
   - Only provider can accept/reject/complete bookings through allowed transitions.

5. **Review integrity**
   - Review creation allowed only by requester from completed booking.
   - Rating constrained to 1..5.
   - Updates/deletes disabled.

6. **No destructive client deletes on core identity data**
   - `users` cannot be deleted by clients.

## Additional server-side controls

Cloud Functions also enforce URI-domain authentication for callable functions (`upsertUserProfile`, `generateServiceDescription`).
