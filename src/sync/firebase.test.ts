import { beforeEach, describe, expect, it, vi } from "vitest";

const config = vi.hoisted(() => ({ isSyncConfigured: true, firebaseConfig: { projectId: "p" } }));
const sdk = vi.hoisted(() => ({
  initializeApp: vi.fn(() => ({ name: "app" })),
  initializeFirestore: vi.fn(() => ({ name: "db" })),
  signInWithCredential: vi.fn(() => Promise.resolve()),
  signOut: vi.fn(() => Promise.resolve()),
  auth: { currentUser: null as { uid: string } | null },
  onAccount: null as ((user: unknown) => void) | null,
}));
vi.mock("./config", () => config);
vi.mock("firebase/app", () => ({ getApps: () => [], initializeApp: sdk.initializeApp }));
vi.mock("firebase/firestore/lite", () => ({ initializeFirestore: sdk.initializeFirestore }));
vi.mock("firebase/auth/web-extension", () => ({
  getAuth: () => sdk.auth,
  GoogleAuthProvider: { credential: (token: string) => ({ token }) },
  onAuthStateChanged: (_auth: unknown, listener: (user: unknown) => void) => {
    sdk.onAccount = listener;
  },
  signInWithCredential: sdk.signInWithCredential,
  signOut: sdk.signOut,
}));

const load = (isSyncConfigured: boolean) => {
  config.isSyncConfigured = isSyncConfigured;
  vi.resetModules();
  return import("./firebase");
};

beforeEach(() => {
  vi.clearAllMocks();
  sdk.auth.currentUser = null;
  sdk.onAccount = null;
});

describe("firebase, configured", () => {
  it("starts one app and one database, however often they are asked for", async () => {
    const { firestore } = await load(true);
    expect(firestore()).toBe(firestore());
    expect(sdk.initializeApp).toHaveBeenCalledOnce();
    expect(sdk.initializeFirestore).toHaveBeenCalledOnce();
  });

  it("passes on who is signed in, and nothing more about them", async () => {
    const { observeAccount, currentUid } = await load(true);
    const heard = vi.fn();
    observeAccount(heard);
    sdk.onAccount?.({ uid: "me", email: "me@example.com", refreshToken: "secret" });
    sdk.onAccount?.(null);
    expect(heard.mock.calls.flat()).toEqual([
      { uid: "me", displayName: null, email: "me@example.com", photoURL: null },
      null,
    ]);
    expect(currentUid()).toBeNull();
    sdk.auth.currentUser = { uid: "me" };
    expect(currentUid()).toBe("me");
  });

  it("signs in with the token from Google and out again", async () => {
    const { signInWithGoogleIdToken, signOutAccount } = await load(true);
    await signInWithGoogleIdToken("token");
    expect(sdk.signInWithCredential).toHaveBeenCalledWith(sdk.auth, { token: "token" });
    await signOutAccount();
    expect(sdk.signOut).toHaveBeenCalledWith(sdk.auth);
  });
});

describe("firebase, not configured", () => {
  it("never touches the SDK", async () => {
    const firebase = await load(false);
    firebase.observeAccount(vi.fn());
    await firebase.signInWithGoogleIdToken("token");
    await firebase.signOutAccount();
    expect(firebase.firestore()).toBeNull();
    expect(firebase.currentUid()).toBeNull();
    expect(sdk.initializeApp).not.toHaveBeenCalled();
    expect(sdk.signOut).not.toHaveBeenCalled();
  });
});
