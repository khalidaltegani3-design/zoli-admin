import { initializeApp, getApps, getApp, cert, type ServiceAccount } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";
import { getAuth } from "firebase-admin/auth";

function getServiceAccount(): ServiceAccount {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      `Missing Firebase env vars: ${[
        !projectId && "FIREBASE_PROJECT_ID",
        !clientEmail && "FIREBASE_CLIENT_EMAIL",
        !privateKey && "FIREBASE_PRIVATE_KEY",
      ]
        .filter(Boolean)
        .join(", ")}`
    );
  }

  return { projectId, clientEmail, privateKey };
}

function getAdminApp() {
  if (getApps().length > 0) return getApp();
  return initializeApp({ credential: cert(getServiceAccount()) });
}

export const db = {
  get instance() { return getFirestore(getAdminApp()); },
  collection: (name: string) => getFirestore(getAdminApp()).collection(name),
};

export const messaging = {
  get instance() { return getMessaging(getAdminApp()); },
  sendEachForMulticast: (msg: Parameters<ReturnType<typeof getMessaging>["sendEachForMulticast"]>[0]) =>
    getMessaging(getAdminApp()).sendEachForMulticast(msg),
};

export const adminAuth = {
  listUsers: (maxResults?: number) => getAuth(getAdminApp()).listUsers(maxResults),
};
