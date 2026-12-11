// Sincronización con Firebase (Auth con Google + Firestore).
// Expone window.EMCloud con la misma forma que usa la app: collection(..).doc(id).set/delete y collection(..).get().
const cfg = window.EVENTMAP_FIREBASE;
const V = '10.12.2', base = `https://www.gstatic.com/firebasejs/${V}/`;
const fire = () => window.dispatchEvent(new Event('em-auth'));
if (!cfg) {
  window.EMCloud = { enabled: false, user: null, ready: Promise.resolve() };
} else {
  const EM = window.EMCloud = { enabled: true, user: null };
  let resolveReady; EM.ready = new Promise(r => (resolveReady = r));
  try {
    const [{ initializeApp }, A, F] = await Promise.all([
      import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')]);
    const app = initializeApp(cfg), auth = A.getAuth(app);
    const fs = F.initializeFirestore(app, { localCache: F.persistentLocalCache() });
    const col = () => F.collection(fs, 'users', EM.user.uid, 'projects');
    EM.collection = () => ({
      doc: id => ({
        set: data => F.setDoc(F.doc(col(), id), data),
        delete: () => F.deleteDoc(F.doc(col(), id)),
      }),
      get: async () => ({ docs: (await F.getDocs(col())).docs.map(d => ({ data: () => d.data() })) }),
    });
    EM.signIn = async () => {
      const p = new A.GoogleAuthProvider();
      try { await A.signInWithPopup(auth, p); }
      catch (e) { if (e && /popup/.test(e.code || '')) await A.signInWithRedirect(auth, p); else throw e; }
    };
    const mail = u => (u = String(u || '').trim().toLowerCase(), u.includes('@') ? u : u.replace(/[^a-z0-9._-]/g, '') + '@usuarios.eventmap.app');
    EM.toEmail = mail;
    EM.signInPass = (u, p) => A.signInWithEmailAndPassword(auth, mail(u), p);
    EM.signUp = async (u, p, name) => { const r = await A.createUserWithEmailAndPassword(auth, mail(u), p); if (name) await A.updateProfile(r.user, { displayName: name }); EM.user = auth.currentUser; fire(); return r; };
    EM.reset = u => A.sendPasswordResetEmail(auth, mail(u));
    EM.signOut = () => A.signOut(auth);
    A.onAuthStateChanged(auth, u => { EM.user = u; resolveReady(); fire(); });
  } catch (e) {
    console.warn('Firebase no disponible', e);
    EM.enabled = false; resolveReady(); fire();
  }
}
fire();
