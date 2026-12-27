// Quelle von ../firebase.js. Bauen: siehe README.
import { initializeApp } from 'firebase/app';
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut, deleteUser, reauthenticateWithCredential, EmailAuthProvider, connectAuthEmulator } from 'firebase/auth';
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, CACHE_SIZE_UNLIMITED, collection, doc, setDoc, deleteDoc, onSnapshot, getDocsFromServer, writeBatch, waitForPendingWrites, terminate, clearIndexedDbPersistence, connectFirestoreEmulator } from 'firebase/firestore';

export function connect(cfg) {
  const app = initializeApp(cfg);
  const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
  auth.languageCode = 'de';
  const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager(), cacheSizeBytes: CACHE_SIZE_UNLIMITED }) });
  if (cfg.emulator) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }
  const col = uid => collection(db, 'users', uid, 'data');
  const late = ms => new Promise((_, no) => setTimeout(() => no({ code: 'timeout' }), ms));
  let stop = () => {};
  const wipe = async () => { stop(); await terminate(db); await clearIndexedDbPersistence(db).catch(() => {}); };
  return {
    onUser: cb => onAuthStateChanged(auth, u => cb(u && { uid: u.uid, email: u.email })),
    login: (m, p) => signInWithEmailAndPassword(auth, m, p),
    register: (m, p) => createUserWithEmailAndPassword(auth, m, p),
    reset: m => sendPasswordResetEmail(auth, m),
    // Erst abmelden, wenn alles hochgeladen ist, dann die Kopie auf dem Gerät löschen.
    async logout() {
      if (!navigator.onLine) throw { code: 'timeout' };
      await Promise.race([waitForPendingWrites(db), late(10000)]);
      stop(); await signOut(auth); await wipe();
    },
    async remove(password) {
      const u = auth.currentUser;
      await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email, password));
      stop();
      const docs = (await getDocsFromServer(col(u.uid))).docs;
      for (let i = 0; i < docs.length; i += 400) {
        const b = writeBatch(db);
        docs.slice(i, i + 400).forEach(d => b.delete(d.ref));
        await b.commit();
      }
      await deleteUser(u); await wipe();
    },
    // Gleiche Form wie der lokale Speicher. Schreiben gilt sofort, der Upload folgt, sobald Internet da ist.
    store(uid, onFail) {
      const seen = 'gymtagebuch-geladen-' + uid;
      return {
        onSnapshot(next, err) {
          let was;
          stop = onSnapshot(col(uid), { includeMetadataChanges: true }, s => {
            const server = !s.metadata.fromCache;
            try { if (server) localStorage.setItem(seen, '1'); } catch {}
            let known = false; try { known = !!localStorage.getItem(seen); } catch {}
            const cache = !(server || known && !s.empty);
            if (was === cache && !s.docChanges().length) return;
            was = cache;
            next({ docs: s.docs.map(d => ({ id: d.id, data: () => d.data(), metadata: { hasPendingWrites: false } })), metadata: { fromCache: cache } });
          }, err);
        },
        doc: id => ({
          set: async d => { setDoc(doc(col(uid), id), d).catch(onFail); },
          delete: async () => { deleteDoc(doc(col(uid), id)).catch(onFail); }
        })
      };
    }
  };
}
