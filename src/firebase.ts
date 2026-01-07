// Initialize Firebase - Replace with your actual Firebase config
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';

const firebaseConfig = {
  apiKey: "AIzaSyB28-18K64qjAnCILWSbo-H6yZRzfkGz80",
  authDomain: "studio-5413784792-bbde8.firebaseapp.com",
  projectId: "studio-5413784792-bbde8",
  storageBucket: "studio-5413784792-bbde8.firebasestorage.app",
  messagingSenderId: "419699346556",
  appId: "1:419699346556:web:79e250518e8008df6acdf9"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app);

export default app;
