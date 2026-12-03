import { createContext, useContext, useState, useEffect, ReactNode, useRef } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile as updateFirebaseProfile,
  User as FirebaseUser,
} from "firebase/auth";
import { auth, googleProvider, analyticsPromise } from "@/lib/firebase";
import { api } from "@/lib/api";

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  emailVerified?: boolean;
  phone?: string;
  addresses: Address[];
  createdAt: string;
}

export interface Address {
  id: string;
  label: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  isDefault?: boolean;
}

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  sendPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  addAddress: (address: Omit<Address, "id">) => Promise<void>;
  removeAddress: (id: string) => void;
  updateAddress: (id: string, updates: Partial<Address>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const SESSION_KEY = "cbraqua_session";
const LEGACY_SESSION_KEY = "danywens_session";

function normalizeUser(profile: any): UserProfile {
  return { ...profile, addresses: Array.isArray(profile?.addresses) ? profile.addresses : [] };
}

function persistUser(profile: any): UserProfile {
  const normalized = normalizeUser(profile);
  localStorage.setItem(SESSION_KEY, JSON.stringify(normalized));
  localStorage.removeItem(LEGACY_SESSION_KEY);
  return normalized;
}

function formatFirebaseError(err: any): string {
  const code: string = err?.code || "";
  switch (code) {
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/user-disabled":
      return "This account has been disabled.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Invalid email or password.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Please sign in instead.";
    case "auth/weak-password":
      return "Password should be at least 6 characters.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled in Firebase Authentication yet.";
    case "auth/popup-closed-by-user":
      return "Sign-in popup was closed before completing.";
    case "auth/unauthorized-domain":
      return "This domain is not authorized in Firebase Authentication settings.";
    case "auth/network-request-failed":
      return "Network error while contacting Firebase. Please check your connection.";
    default:
      return err?.message || "Authentication failed. Please try again.";
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const pendingNamesRef = useRef<{ firstName?: string; lastName?: string } | null>(null);
  const suppressNextAuthEventRef = useRef(false);

  const syncFirebaseUser = async (
    fbUser: FirebaseUser,
    event: "signup" | "login" | "session",
    names?: { firstName?: string; lastName?: string }
  ): Promise<UserProfile> => {
    const idToken = await fbUser.getIdToken();
    const profile = await api.auth.firebaseSync({
      idToken,
      event,
      firstName: names?.firstName,
      lastName: names?.lastName,
    });
    const normalized = persistUser(profile);
    setUser(normalized);
    return normalized;
  };

  useEffect(() => {
    analyticsPromise.catch(() => {});

    // Hydrate optimistically from local cache while Firebase checks session
    const cached = localStorage.getItem(SESSION_KEY) || localStorage.getItem(LEGACY_SESSION_KEY);
    if (cached) {
      try {
        setUser(normalizeUser(JSON.parse(cached)));
      } catch {
        localStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(LEGACY_SESSION_KEY);
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null);
        localStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(LEGACY_SESSION_KEY);
        setIsLoading(false);
        return;
      }

      if (suppressNextAuthEventRef.current) {
        suppressNextAuthEventRef.current = false;
        setIsLoading(false);
        return;
      }

      try {
        const names = pendingNamesRef.current || undefined;
        pendingNamesRef.current = null;
        await syncFirebaseUser(fbUser, "session", names);
      } catch (err) {
        console.error("Failed to sync Firebase session:", err);
      } finally {
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    try {
      suppressNextAuthEventRef.current = true;
      const cred = await signInWithEmailAndPassword(auth, normalizedEmail, password);
      await syncFirebaseUser(cred.user, "login");
      return { success: true };
    } catch (err: any) {
      suppressNextAuthEventRef.current = false;
      // Seamless migration for pre-Firebase SQLite users if their legacy password matches
      if (
        err?.code === "auth/user-not-found" ||
        err?.code === "auth/invalid-credential"
      ) {
        try {
          const legacyProfile = await api.auth.login({ email: normalizedEmail, password });
          const displayName = `${legacyProfile.firstName || ""} ${legacyProfile.lastName || ""}`.trim();
          pendingNamesRef.current = {
            firstName: legacyProfile.firstName,
            lastName: legacyProfile.lastName,
          };
          suppressNextAuthEventRef.current = true;
          const migrated = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
          if (displayName) {
            await updateFirebaseProfile(migrated.user, { displayName }).catch(() => {});
          }
          await syncFirebaseUser(migrated.user, "login", pendingNamesRef.current);
          return { success: true };
        } catch {
          suppressNextAuthEventRef.current = false;
          // Legacy check failed too — fall through to Firebase error
        }
      }
      return { success: false, error: formatFirebaseError(err) };
    }
  };

  const signup = async (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  }) => {
    const normalizedEmail = data.email.trim().toLowerCase();
    const firstName = data.firstName.trim();
    const lastName = data.lastName.trim();
    try {
      pendingNamesRef.current = { firstName, lastName };
      suppressNextAuthEventRef.current = true;
      const cred = await createUserWithEmailAndPassword(auth, normalizedEmail, data.password);
      const displayName = `${firstName} ${lastName}`.trim();
      if (displayName) {
        await updateFirebaseProfile(cred.user, { displayName }).catch(() => {});
      }
      sendEmailVerification(cred.user).catch(() => {});
      await syncFirebaseUser(cred.user, "signup", { firstName, lastName });
      return { success: true };
    } catch (err: any) {
      suppressNextAuthEventRef.current = false;
      pendingNamesRef.current = null;
      return { success: false, error: formatFirebaseError(err) };
    }
  };

  const loginWithGoogle = async () => {
    try {
      suppressNextAuthEventRef.current = true;
      const cred = await signInWithPopup(auth, googleProvider);
      await syncFirebaseUser(cred.user, "login");
      return { success: true };
    } catch (err: any) {
      suppressNextAuthEventRef.current = false;
      return { success: false, error: formatFirebaseError(err) };
    }
  };

  const sendPasswordReset = async (email: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      return { success: false, error: "Please enter your email address first." };
    }
    try {
      await sendPasswordResetEmail(auth, normalizedEmail);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: formatFirebaseError(err) };
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } finally {
      setUser(null);
      localStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(LEGACY_SESSION_KEY);
    }
  };

  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    try {
      const profile = await api.auth.updateProfile({ ...updates, email: user.email });
      setUser(persistUser(profile));
    } catch (err) {
      console.error("Profile update failed:", err);
    }
  };

  const addAddress = async (address: Omit<Address, "id">) => {
    if (!user) return;
    try {
      const profile = await api.auth.addAddress(user.id, address);
      setUser(persistUser(profile));
    } catch (err) {
      console.error("Failed to add address:", err);
    }
  };

  const removeAddress = (id: string) => {
    if (!user) return;
    updateProfile({ addresses: user.addresses.filter((a) => a.id !== id) });
  };

  const updateAddress = (id: string, updates: Partial<Address>) => {
    if (!user) return;
    updateProfile({
      addresses: user.addresses.map((a) => (a.id === id ? { ...a, ...updates } : a)),
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        signup,
        loginWithGoogle,
        sendPasswordReset,
        logout,
        updateProfile,
        addAddress,
        removeAddress,
        updateAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
