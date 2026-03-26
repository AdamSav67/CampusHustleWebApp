"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.onReviewCreated = exports.generateServiceDescription = exports.upsertUserProfile = void 0;
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
const firestore_2 = require("firebase-functions/v2/firestore");
const https_1 = require("firebase-functions/v2/https");
const openai_1 = __importDefault(require("openai"));
(0, app_1.initializeApp)();
const db = (0, firestore_1.getFirestore)();
function assertUriUser(auth) {
    if (!auth) {
        throw new https_1.HttpsError('unauthenticated', 'Authentication is required.');
    }
    const email = auth.token.email?.toLowerCase();
    if (!email || !email.endsWith('@uri.edu')) {
        throw new https_1.HttpsError('permission-denied', 'Only @uri.edu users are allowed.');
    }
    return { uid: auth.uid, email };
}
exports.upsertUserProfile = (0, https_1.onCall)(async (request) => {
    const { uid, email } = assertUriUser(request.auth);
    const displayName = String(request.data?.displayName || '').trim();
    const bio = String(request.data?.bio || '').trim();
    const photoURL = String(request.data?.photoURL || '').trim();
    const current = await db.collection('users').doc(uid).get();
    await db
        .collection('users')
        .doc(uid)
        .set({
        id: uid,
        email,
        displayName: displayName || current.get('displayName') || email.split('@')[0],
        bio,
        photoURL,
        ratingAverage: current.get('ratingAverage') || 0,
        ratingCount: current.get('ratingCount') || 0,
        createdAt: current.exists ? current.get('createdAt') : firestore_1.FieldValue.serverTimestamp(),
        updatedAt: firestore_1.FieldValue.serverTimestamp(),
    }, { merge: true });
    return { success: true };
});
exports.generateServiceDescription = (0, https_1.onCall)(async (request) => {
    assertUriUser(request.auth);
    const title = String(request.data?.title || '').trim();
    const category = String(request.data?.category || '').trim();
    const details = String(request.data?.details || '').trim();
    if (!title || !category) {
        throw new https_1.HttpsError('invalid-argument', 'title and category are required.');
    }
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
        throw new https_1.HttpsError('failed-precondition', 'OPENAI_API_KEY is not configured.');
    }
    const client = new openai_1.default({ apiKey });
    const completion = await client.responses.create({
        model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
        max_output_tokens: 180,
        input: [
            {
                role: 'system',
                content: 'You write concise marketplace descriptions for college student services. Keep tone trustworthy and practical.',
            },
            {
                role: 'user',
                content: `Write a 2-3 sentence service listing description for: title="${title}", category="${category}". Existing notes: "${details}". Avoid hype and include what the buyer receives.`,
            },
        ],
    });
    const description = (completion.output_text || '').trim();
    if (!description) {
        throw new https_1.HttpsError('internal', 'No description returned from AI provider.');
    }
    return { description };
});
exports.onReviewCreated = (0, firestore_2.onDocumentCreated)('reviews/{reviewId}', async (event) => {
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
        await db.collection('users').doc(providerId).set({
            ratingAverage: 0,
            ratingCount: 0,
            updatedAt: firestore_1.FieldValue.serverTimestamp(),
        }, { merge: true });
        return;
    }
    let total = 0;
    reviewsSnap.docs.forEach((docSnap) => {
        total += Number(docSnap.get('rating') || 0);
    });
    const ratingCount = reviewsSnap.size;
    const ratingAverage = Math.round((total / ratingCount) * 10) / 10;
    await db.collection('users').doc(providerId).set({
        ratingAverage,
        ratingCount,
        updatedAt: firestore_1.FieldValue.serverTimestamp(),
    }, { merge: true });
});
