// Firebase web configuration for College Anna Guide.
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCJDzkWa6wHeXVvSP4iI2Gjvwrt8s0nAqE",
  authDomain: "college-anna-guide-56e88.firebaseapp.com",
  projectId: "college-anna-guide-56e88",
  storageBucket: "college-anna-guide-56e88.firebasestorage.app",
  messagingSenderId: "346159224729",
  appId: "1:346159224729:web:7217569ba2478eb0da2508"
};
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
