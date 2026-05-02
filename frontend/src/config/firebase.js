// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyDjHnrlz_v0seteK0YTvgmTznEg1qO30lw",
  authDomain: "trackease-fbc36.firebaseapp.com",
  projectId: "trackease-fbc36",
  storageBucket: "trackease-fbc36.firebasestorage.app",
  messagingSenderId: "310439184881",
  appId: "1:310439184881:web:f8f116e484793e5fe69c50",
  measurementId: "G-2248XP8B7F"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);

// Configure Google Auth Provider
const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('email');
googleProvider.addScope('profile');
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

export { auth, googleProvider, analytics }; 