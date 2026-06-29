import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBnfPTU83ZZtoAtvuFUGYqFpSlAi_by4Qg",
  authDomain: "madjalla.firebaseapp.com",
  projectId: "madjalla",
  storageBucket: "madjalla.firebasestorage.app",
  messagingSenderId: "85169153833",
  appId: "1:85169153833:web:a4f37bef62f99dbecd3938",
  measurementId: "G-RM0KF7VRB1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

export default app;
