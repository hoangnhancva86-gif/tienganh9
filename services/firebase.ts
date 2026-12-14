import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCAnhP9Wyq-d1_tj1XWWc1GrrLyrfKpcRM",
  authDomain: "english-tutor-grade9-app.firebaseapp.com",
  databaseURL: "https://english-tutor-grade9-app-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "english-tutor-grade9-app",
  storageBucket: "english-tutor-grade9-app.firebasestorage.app",
  messagingSenderId: "825809021899",
  appId: "1:825809021899:web:22dfd2ed2bc61c5f19e44e"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const database = getDatabase(app);
export default app;
