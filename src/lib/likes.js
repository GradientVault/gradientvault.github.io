const config = {
  apiKey: import.meta.env.PUBLIC_FIREBASE_API_KEY,
  authDomain: import.meta.env.PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.PUBLIC_FIREBASE_PROJECT_ID,
  databaseURL: import.meta.env.PUBLIC_FIREBASE_DATABASE_URL,
  appId: import.meta.env.PUBLIC_FIREBASE_APP_ID,
};
const remote = Object.values(config).every(Boolean);
const storageKey = 'gv-likes';
const listeners = new Set();
let votes = {};
let uid;
let ready;
let signIn;

function localLikes() {
  try {
    return new Set(JSON.parse(localStorage.getItem(storageKey) ?? '[]'));
  } catch {
    return new Set();
  }
}

function notify() {
  for (const listener of listeners) listener();
}

function connect() {
  ready ??= Promise.all([
    import('firebase/app'),
    import('firebase/auth'),
    import('firebase/database'),
  ]).then(async ([appSdk, authSdk, dbSdk]) => {
    const app = appSdk.initializeApp(config);
    const auth = authSdk.getAuth(app);
    const db = dbSdk.getDatabase(app);
    await auth.authStateReady();
    uid = auth.currentUser?.uid;
    dbSdk.onValue(dbSdk.ref(db, 'gradientLikes'), snapshot => {
      votes = snapshot.val() ?? {};
      notify();
    }, error => console.warn('Could not read gradient likes', error));
    return { auth, db, authSdk, dbSdk };
  });
  return ready;
}

export function isLiked(id) {
  return remote ? Boolean(uid && votes[id]?.[uid] === true) : localLikes().has(id);
}

export function likeCount(id) {
  return remote ? Object.keys(votes[id] ?? {}).length : Number(isLiked(id));
}

export function savedCount() {
  return remote ? Object.keys(votes).filter(isLiked).length : localLikes().size;
}

export function observeLikes(listener) {
  listeners.add(listener);
  if (remote) connect().catch(error => console.warn('Could not connect to Firebase', error));
}

export async function toggleLike(id) {
  if (!remote) {
    const liked = localLikes();
    if (liked.has(id)) liked.delete(id);
    else liked.add(id);
    localStorage.setItem(storageKey, JSON.stringify([...liked]));
    notify();
    return;
  }
  const { auth, db, authSdk, dbSdk } = await connect();
  if (!auth.currentUser) {
    signIn ??= authSdk.signInAnonymously(auth).finally(() => { signIn = undefined; });
    await signIn;
  }
  uid = auth.currentUser.uid;
  const vote = dbSdk.ref(db, `gradientLikes/${id}/${uid}`);
  await dbSdk.runTransaction(vote, previous => previous === true ? null : true);
  notify();
}
