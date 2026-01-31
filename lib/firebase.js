import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
    apiKey: "AIzaSyDpPxqrCZQYI45Cqw6x2OJ3wP5QrFh1Vw4",
    authDomain: "halal-sathi-matrimony.firebaseapp.com",
    databaseURL: "https://halal-sathi-matrimony-default-rtdb.firebaseio.com",
    projectId: "halal-sathi-matrimony",
    storageBucket: "halal-sathi-matrimony.firebasestorage.app",
    messagingSenderId: "919525425852",
    appId: "1:919525425852:web:d210853bd63939a39dc6b9",
    measurementId: "G-11G25YY7NJ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

export { app, database };