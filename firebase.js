/**
 * firebase.js — Safar
 * Real Firebase: Anonymous Auth + Firestore (JS SDK, Expo Go compatible).
 * Data model (all top-level collections):
 *   groups/{id}        { name, ownerUid, memberUids:[], orgId, createdAt }
 *   milestones/{id}    { groupId, uid, author, text, ameen:[], createdAt }
 *   inviteCodes/{CODE} { groupId, createdAt }
 *   users/{uid}        { displayName, journeyType, updatedAt }
 * Note: the web apiKey is a public project identifier, not a secret — it is
 * meant to ship in the client. Firestore security rules protect the data.
 */
import { initializeApp, getApps, getApp } from "firebase/app";
import {
  initializeAuth, getAuth, getReactNativePersistence,
  onAuthStateChanged, signInAnonymously, signOut,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile,
} from "firebase/auth";
import {
  initializeFirestore, getFirestore, collection, doc, addDoc, setDoc,
  getDoc, updateDoc, onSnapshot, query, where, arrayUnion, serverTimestamp,
} from "firebase/firestore";
import { getStorage, ref, uploadBytes, getDownloadURL } from "firebase/storage";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyA_ohFdwFeFC_Pdz22Df5dh6qOpucACgt0",
  authDomain: "safar-app-54b17.firebaseapp.com",
  projectId: "safar-app-54b17",
  storageBucket: "safar-app-54b17.firebasestorage.app",
  messagingSenderId: "355099639759",
  appId: "1:355099639759:web:19dce53a498ce290c6dcba",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

let _auth;
try {
  _auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
} catch (_e) {
  _auth = getAuth(app);
}
export const auth = _auth;

let _db;
try {
  _db = initializeFirestore(app, { experimentalForceLongPolling: true });
} catch (_e) {
  _db = getFirestore(app);
}
export const db = _db;
export const storage = getStorage(app);

// ── Identity ──────────────────────────────────────────────────────────────────
// Anonymous auth gives every device a stable uid with no login screen.
let _displayNameCache = null;

async function _loadName() {
  try { _displayNameCache = await AsyncStorage.getItem("safar_user_name_v1"); } catch (_) {}
  return _displayNameCache;
}

async function _syncDisplayName(user) {
  const name = (await _loadName()) || "Pilgrim";
  if (user && user.displayName !== name) {
    try { await updateProfile(user, { displayName: name }); } catch (_) {}
  }
}

// Module-level bootstrap: always ensure an identity exists at launch.
onAuthStateChanged(auth, (user) => {
  if (!user) {
    signInAnonymously(auth).catch((e) => console.warn("Anonymous sign-in failed:", e?.message));
  } else {
    _syncDisplayName(user);
  }
});

export function onAuthChange(callback) {
  return onAuthStateChanged(auth, (user) => callback(user));
}

export function getCurrentUser() {
  const u = auth.currentUser;
  if (!u) return null;
  return {
    uid: u.uid,
    email: u.email ?? null,
    displayName: u.displayName ?? _displayNameCache ?? "Pilgrim",
  };
}

// Optional email/password (not the primary path — app runs anonymous).
export async function registerUser(email, password, displayName) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (displayName) { try { await updateProfile(cred.user, { displayName }); } catch (_) {} }
  return { uid: cred.user.uid, email: cred.user.email, displayName };
}
export async function loginUser(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return { uid: cred.user.uid, email: cred.user.email, displayName: cred.user.displayName };
}
export async function logoutUser() { await signOut(auth); }

export async function setUserJourney(journeyType) {
  const u = auth.currentUser;
  if (!u) return;
  try {
    await setDoc(doc(db, "users", u.uid), { journeyType, updatedAt: serverTimestamp() }, { merge: true });
  } catch (_) {}
}

// ── Groups ────────────────────────────────────────────────────────────────────
export async function createGroup(uid, name) {
  const ref = await addDoc(collection(db, "groups"), {
    name, ownerUid: uid, memberUids: [uid], createdAt: serverTimestamp(),
    orgId: null, // reserved for a future org tier; explicit null because queries can't match a missing field
  });
  return { id: ref.id, name, ownerUid: uid, memberUids: [uid] };
}

export async function addGroupMember(groupId, uid) {
  await updateDoc(doc(db, "groups", groupId), { memberUids: arrayUnion(uid) });
}

export function subscribeToUserGroups(uid, callback) {
  if (!uid) { callback([]); return () => {}; }
  const q = query(collection(db, "groups"), where("memberUids", "array-contains", uid));
  return onSnapshot(
    q,
    (snap) => callback(snap.docs.map(d => ({ id: d.id, ...d.data() }))),
    (err) => { console.warn("groups listener error:", err?.message); callback([]); }
  );
}

// ── Milestones ────────────────────────────────────────────────────────────────
export async function postMilestoneWithPhoto(uid, name, groupId, text, photoUri) {
  let photoUrl = null;
  if (photoUri) {
    try {
      // XHR blob read is the reliable way to upload a local file URI from Expo.
      const blob = await new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.onload = () => resolve(xhr.response);
        xhr.onerror = () => reject(new Error("Could not read image file"));
        xhr.responseType = "blob";
        xhr.open("GET", photoUri, true);
        xhr.send(null);
      });
      const sRef = ref(storage, `milestones/${groupId}/${Date.now()}.jpg`);
      await uploadBytes(sRef, blob);
      photoUrl = await getDownloadURL(sRef);
      if (blob.close) blob.close();
    } catch (e) {
      console.warn("milestone photo upload failed:", e?.message);
    }
  }
  const data = { groupId, uid, author: name || "Pilgrim", text, ameen: [], createdAt: serverTimestamp() };
  if (photoUrl) data.photoUri = photoUrl;
  const docRef = await addDoc(collection(db, "milestones"), data);
  return docRef.id;
}
export async function postMilestone(uid, name, groupId, text) {
  return postMilestoneWithPhoto(uid, name, groupId, text, null);
}

export function subscribeToGroupMilestones(groupId, callback) {
  if (!groupId) { callback([]); return () => {}; }
  // No orderBy here on purpose — avoids needing a composite index. Sorted client-side.
  const q = query(collection(db, "milestones"), where("groupId", "==", groupId));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (b.createdAt?.toMillis?.() ?? Infinity) - (a.createdAt?.toMillis?.() ?? Infinity));
      callback(list);
    },
    (err) => { console.warn("milestones listener error:", err?.message); callback([]); }
  );
}

export async function addAmeen(milestoneId, uid) {
  await updateDoc(doc(db, "milestones", milestoneId), { ameen: arrayUnion(uid) });
}

// ── Invite codes ──────────────────────────────────────────────────────────────
export async function generateInviteCode(groupId) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I/L
  let code = "";
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  await setDoc(doc(db, "inviteCodes", code), { groupId, createdAt: serverTimestamp() });
  return code;
}

export async function joinGroupByCode(code, uid, displayName) {
  const clean = (code || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!clean) throw new Error("Enter a valid code.");
  const codeSnap = await getDoc(doc(db, "inviteCodes", clean));
  if (!codeSnap.exists()) throw new Error("Code not found. Check the code and try again.");
  const { groupId } = codeSnap.data();
  await updateDoc(doc(db, "groups", groupId), { memberUids: arrayUnion(uid) });
  const groupSnap = await getDoc(doc(db, "groups", groupId));
  const data = groupSnap.exists() ? groupSnap.data() : {};
  return { id: groupId, name: data.name ?? "Group", memberCount: (data.memberUids ?? []).length };
}

// ── Connections (deprioritised — safe empty stubs, wire later) ──────────────────
export async function findUserByEmail() { return null; }
export async function sendConnectionRequest() {}
export async function acceptConnection() {}
export function subscribeToConnections(uid, callback) { callback([]); return () => {}; }

// ── Dua lists (not wired yet — safe empty stubs) ────────────────────────────────
export async function createDuaList() { return null; }
export async function addDuaToList() {}
export async function removeDuaFromList() {}
export async function shareDuaList() {}
export function subscribeToUserDuaLists(uid, callback) { callback({ own: [], shared: [] }); return () => {}; }
