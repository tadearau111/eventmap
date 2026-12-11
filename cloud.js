// Sincronización con Firebase: ingreso con usuario y clave + Firestore.
// Hay un usuario madre ("admin") que da de alta a los demás desde la app.
// Expone window.EMCloud con la misma forma que usa la app: collection(..).doc(id).set/delete y collection(..).get().
const cfg = window.EVENTMAP_FIREBASE;
const V = '10.12.2', base = `https://www.gstatic.com/firebasejs/${V}/`;
const DOM = '@usuarios.eventmap.app', ADMIN = 'tadee.01@hotmail.com';
const fire = () => window.dispatchEvent(new Event('em-auth'));
if (!cfg) {
  window.EMCloud = { enabled: false, user: null, ready: Promise.resolve() };
} else {
  const EM = window.EMCloud = { enabled: true, user: null, admin: false, denied: '' };
  let resolveReady; EM.ready = new Promise(r => (resolveReady = r));
  try {
    const [{ initializeApp, deleteApp }, A, F] = await Promise.all([
      import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')]);
    const app = initializeApp(cfg), auth = A.getAuth(app);
    auth.languageCode = 'es';
    const fs = F.initializeFirestore(app, { localCache: F.persistentLocalCache() });
    const col = () => F.collection(fs, 'users', EM.user.uid, 'projects');
    EM.collection = () => ({
      doc: id => ({
        set: data => F.setDoc(F.doc(col(), id), data),
        delete: () => F.deleteDoc(F.doc(col(), id)),
      }),
      get: async () => ({ docs: (await F.getDocs(col())).docs.map(d => ({ data: () => d.data() })) }),
    });
    const mail = u => (u = String(u || '').trim().toLowerCase(), u.includes('@') ? u : u.replace(/[^a-z0-9._-]/g, '') + DOM);
    EM.userName = u => String(u && u.email || '').replace(DOM, '');
    EM.signInPass = (u, p) => A.signInWithEmailAndPassword(auth, mail(u), p);
    EM.reset = u => A.sendPasswordResetEmail(auth, mail(u));
    EM.signOut = () => A.signOut(auth);
    EM.changePass = async (cur, nw) => {
      const u = auth.currentUser;
      await A.reauthenticateWithCredential(u, A.EmailAuthProvider.credential(u.email, cur));
      await A.updatePassword(u, nw);
    };
    // administración (solo el usuario madre; las reglas de Firestore lo exigen)
    EM.members = async () => (await F.getDocs(F.collection(fs, 'members'))).docs.map(d => ({ uid: d.id, ...d.data() }));
    EM.setActive = (uid, active) => F.updateDoc(F.doc(fs, 'members', uid), { active });
    EM.createMember = async (user, pass, name) => {
      // Se crea con una segunda instancia para no cerrar la sesión del administrador.
      const app2 = initializeApp(cfg, 'alta-' + Date.now()), a2 = A.getAuth(app2);
      try {
        const r = await A.createUserWithEmailAndPassword(a2, mail(user), pass);
        if (name) await A.updateProfile(r.user, { displayName: name });
        await F.setDoc(F.doc(fs, 'members', r.user.uid), { user: String(user).trim().toLowerCase(), name: name || '', active: true, createdAt: Date.now() });
        await A.signOut(a2);
        return r.user.uid;
      } finally { deleteApp(app2).catch(() => {}); }
    };
    A.onAuthStateChanged(auth, async u => {
      if (u) EM.denied = ''; EM.admin = !!u && u.email === ADMIN;
      if (u && !EM.admin) {
        let ok = false;
        try { const d = await F.getDoc(F.doc(fs, 'members', u.uid)); ok = d.exists() && d.data().active === true; } catch (e) { ok = false; }
        if (!ok) { EM.denied = 'Tu usuario no está habilitado. Pedile acceso al administrador.'; await A.signOut(auth); return; }
      }
      EM.user = u; resolveReady(); fire();
    });
  } catch (e) {
    console.warn('Firebase no disponible', e);
    EM.enabled = false; resolveReady(); fire();
  }
}
fire();
