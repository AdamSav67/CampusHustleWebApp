import { initializeApp } from 'firebase-admin/app';
import { FieldValue, getFirestore } from 'firebase-admin/firestore';
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import OpenAI from 'openai';

initializeApp();
const db = getFirestore();

function assertUriUser(auth: { uid: string; token: { email?: string } } | null | undefined) {
  if (!auth) {
    throw new HttpsError('unauthenticated', 'Authentication is required.');
  }

  const email = auth.token.email?.toLowerCase();
  if (!email || !email.endsWith('@uri.edu')) {
    throw new HttpsError('permission-denied', 'Only @uri.edu users are allowed.');
  }

  return { uid: auth.uid, email };
}

export const upsertUserProfile = onCall(async (request) => {
  const { uid, email } = assertUriUser(request.auth);

  const displayName = String(request.data?.displayName || '').trim();
  const bio = String(request.data?.bio || '').trim();
  const photoURL = String(request.data?.photoURL || '').trim();

  const current = await db.collection('users').doc(uid).get();

  await db
    .collection('users')
    .doc(uid)
    .set(
      {
        id: uid,
        email,
        displayName: displayName || current.get('displayName') || email.split('@')[0],
        bio,
        photoURL,
        ratingAverage: current.get('ratingAverage') || 0,
        ratingCount: current.get('ratingCount') || 0,
        createdAt: current.exists ? current.get('createdAt') : FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );

  return { success: true };
});

export const generateServiceDescription = onCall(async (request) => {
  assertUriUser(request.auth);

  const title = String(request.data?.title || '').trim();
  const category = String(request.data?.category || '').trim();
  const details = String(request.data?.details || '').trim();

  if (!title || !category) {
    throw new HttpsError('invalid-argument', 'title and category are required.');
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new HttpsError('failed-precondition', 'OPENAI_API_KEY is not configured.');
  }

  const client = new OpenAI({ apiKey });

  const completion = await client.responses.create({
    model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
    max_output_tokens: 180,
    input: [
      {
        role: 'system',
        content:
          'You write concise marketplace descriptions for college student services. Keep tone trustworthy and practical.',
      },
      {
        role: 'user',
        content: `Write a 2-3 sentence service listing description for: title="${title}", category="${category}". Existing notes: "${details}". Avoid hype and include what the buyer receives.`,
      },
    ],
  });

  const description = (completion.output_text || '').trim();
  if (!description) {
    throw new HttpsError('internal', 'No description returned from AI provider.');
  }

  return { description };
});

export const onReviewCreated = onDocumentCreated('reviews/{reviewId}', async (event) => {
  const data = event.data?.data();
  if (!data) {
    return;
  }

  const providerId = String(data.providerId || '');
  if (!providerId) {
    return;
  }

  const reviewsSnap = await db.collection('reviews').where('providerId', '==', providerId).get();

  if (reviewsSnap.empty) {
    await db.collection('users').doc(providerId).set(
      {
        ratingAverage: 0,
        ratingCount: 0,
        updatedAt: FieldValue.serverTimestamp(),
      },
      { merge: true },
    );
    return;
  }

  let total = 0;
  reviewsSnap.docs.forEach((docSnap) => {
    total += Number(docSnap.get('rating') || 0);
  });

  const ratingCount = reviewsSnap.size;
  const ratingAverage = Math.round((total / ratingCount) * 10) / 10;

  await db.collection('users').doc(providerId).set(
    {
      ratingAverage,
      ratingCount,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
});
