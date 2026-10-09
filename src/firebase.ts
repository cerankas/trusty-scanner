import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, signInAnonymously, type Auth } from "firebase/auth";
import { getDatabase, ref, get, Database, set } from "firebase/database";
import { randomName } from "./randomName";


export class Firebase {
  app: FirebaseApp;
  auth: Auth;
  db: Database;
  uid = '';
  lastBroadcastTime = 0;

  firebaseConfig = {
    apiKey: import.meta.env.VITE_API_KEY,
    authDomain: import.meta.env.VITE_AUTH_DOMAIN,
    databaseURL: import.meta.env.VITE_DATABASE_URL,
    projectId: import.meta.env.VITE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_APP_ID
  };

  constructor() {
    this.app = initializeApp(this.firebaseConfig);
    this.auth = getAuth(this.app);
    this.db = getDatabase();

    signInAnonymously(this.auth).then((credential) => this.uid = credential.user.uid);
  }

  getScores = (callback: (data: any) => void) => {
    get(ref(this.db, 'scores')).then((snapshot) => { callback(snapshot.val()) });
  }
  
  sendScore = (score: number) => {
    const record = {
      nick: randomName(this.uid),
      score: score,
      time: new Date().toISOString()
    };

    set(ref(this.db, 'scores/' + this.uid), record);
  }
}
