// Firebase-Konfiguration für den Login. null = ohne Login, Daten bleiben auf dem Gerät.
// Diese Werte sind öffentlich und kein Passwort. Den Zugriff regelt firestore.rules.
window.GYM_FIREBASE = {
  apiKey: 'AIzaSyBoONuLLJV_LWlWrXI8SplDhoqCUPcSnW8',
  authDomain: 'gym-tagebuch-7f063.firebaseapp.com',
  projectId: 'gym-tagebuch-7f063',
  storageBucket: 'gym-tagebuch-7f063.firebasestorage.app',
  messagingSenderId: '936027586314',
  appId: '1:936027586314:web:976875133c3127c89544f3'
};

// Prüfwert des Einladungscodes für neue Konten (PBKDF2, der Code selbst steht hier nicht). '' = jeder darf sich registrieren.
window.GYM_INVITE = 'f66259b9f294966d29152add33be74d8f26f24e67fd403b0cbae1f39f93abf2a';

// Neue Adresse, z. B. '365log.web.app'. Zeigt auf der alten github.io-Adresse einen Umzugshinweis. '' = kein Hinweis.
window.GYM_MOVED = '365log.web.app';
