// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCVxME9xL8F07wlyzpkOaApkivKLo08_UQ",
  authDomain: "string-472e4.firebaseapp.com",
  projectId: "string-472e4",
  storageBucket: "string-472e4.firebasestorage.app",
  messagingSenderId: "369059515109",
  appId: "1:369059515109:web:d7fa774a13880f7225a20c",
  measurementId: "G-VRVXLHHRK9"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
// const analytics = getAnalytics(app);