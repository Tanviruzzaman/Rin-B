"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import type { Lang } from "./i18n";

export type UserRole = "customer" | "admin";

export interface AuthUser {
  id: string;
  name: string;
  name_en?: string;
  identifier: string;
  role: UserRole;
}

interface StoredAccount extends AuthUser {
  password: string;
}

export const STATIC_ADMIN_CREDENTIALS = {
  email: "admin@rinbondhu.bd",
  password: "RinBondhu@2026",
} as const;

export const STATIC_CUSTOMER_CREDENTIALS = {
  email: "customer@rinbondhu.bd",
  password: "User@2026",
} as const;

const BUILTIN_ACCOUNTS: StoredAccount[] = [
  {
    id: "admin-1",
    name: "ফিল্ড কোঅর্ডিনেটর (অ্যাডমিন)",
    name_en: "Field Coordinator (Admin)",
    identifier: STATIC_ADMIN_CREDENTIALS.email,
    password: STATIC_ADMIN_CREDENTIALS.password,
    role: "admin",
  },
  {
    id: "customer-demo-1",
    name: "রহিম স্টোর (গ্রাহক)",
    name_en: "Rahim Store (Customer)",
    identifier: STATIC_CUSTOMER_CREDENTIALS.email,
    password: STATIC_CUSTOMER_CREDENTIALS.password,
    role: "customer",
  },
];

const SESSION_KEY = "rinbondhu_auth_session_v1";
const USERS_KEY = "rinbondhu_registered_users_v1";

let memorySessionRaw: string | null | undefined = undefined;
const authListeners = new Set<() => void>();

function notifyAuthListeners() {
  authListeners.forEach((cb) => cb());
}

function subscribeAuth(callback: () => void) {
  authListeners.add(callback);
  if (typeof window === "undefined") {
    return () => {
      authListeners.delete(callback);
    };
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === SESSION_KEY) {
      memorySessionRaw = event.newValue;
      notifyAuthListeners();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    authListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getAuthSnapshot(): string | null {
  if (memorySessionRaw !== undefined) return memorySessionRaw;
  if (typeof window === "undefined") return null;
  try {
    memorySessionRaw = window.localStorage.getItem(SESSION_KEY);
    return memorySessionRaw;
  } catch {
    memorySessionRaw = null;
    return null;
  }
}

function getAuthServerSnapshot(): string | null {
  return null;
}

function loadRegisteredUsers(): StoredAccount[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as StoredAccount[]) : [];
  } catch {
    return [];
  }
}

function saveRegisteredUsers(users: StoredAccount[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota or iframe restrictions
  }
}

function persistSession(user: AuthUser | null): void {
  const serialized = user ? JSON.stringify(user) : null;
  memorySessionRaw = serialized;
  if (typeof window !== "undefined") {
    try {
      if (serialized) {
        window.localStorage.setItem(SESSION_KEY, serialized);
      } else {
        window.localStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // Ignore storage restrictions
    }
  }
  notifyAuthListeners();
}

function normalizeIdentifier(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, "");
}

interface AuthResult {
  ok: boolean;
  user?: AuthUser;
  error?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAdmin: boolean;
  signIn: (identifier: string, password: string, lang?: Lang) => AuthResult;
  signUp: (params: {
    name: string;
    identifier: string;
    password: string;
    lang?: Lang;
  }) => AuthResult;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isAdmin: false,
  signIn: () => ({ ok: false }),
  signUp: () => ({ ok: false }),
  signOut: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const rawSession = useSyncExternalStore(
    subscribeAuth,
    getAuthSnapshot,
    getAuthServerSnapshot
  );

  const user = useMemo<AuthUser | null>(() => {
    if (!rawSession) return null;
    try {
      const parsed = JSON.parse(rawSession) as AuthUser;
      if (parsed && typeof parsed.id === "string" && typeof parsed.role === "string") {
        return parsed;
      }
    } catch {
      // Ignore malformed session
    }
    return null;
  }, [rawSession]);

  const signIn = useCallback(
    (identifier: string, password: string, lang: Lang = "bn"): AuthResult => {
      const normId = normalizeIdentifier(identifier);
      const trimmedPass = password.trim();

      if (!normId || !trimmedPass) {
        return {
          ok: false,
          error:
            lang === "en"
              ? "Please enter both email address and password."
              : "অনুগ্রহ করে ইমেইল এবং পাসওয়ার্ড দিন।",
        };
      }

      const allAccounts = [...BUILTIN_ACCOUNTS, ...loadRegisteredUsers()];
      const matched = allAccounts.find(
        (acc) => normalizeIdentifier(acc.identifier) === normId && acc.password === trimmedPass
      );

      if (!matched) {
        return {
          ok: false,
          error:
            lang === "en"
              ? "Invalid email or password. Check your details, or use the quick reviewer login."
              : "ইমেইল বা পাসওয়ার্ড সঠিক নয়। সঠিক তথ্য দিন অথবা পাশের ডেমো লগইন ব্যবহার করুন।",
        };
      }

      const sessionUser: AuthUser = {
        id: matched.id,
        name: matched.name,
        name_en: matched.name_en,
        identifier: matched.identifier,
        role: matched.role,
      };
      persistSession(sessionUser);
      return { ok: true, user: sessionUser };
    },
    []
  );

  const signUp = useCallback(
    ({
      name,
      identifier,
      password,
      lang = "bn",
    }: {
      name: string;
      identifier: string;
      password: string;
      lang?: Lang;
    }): AuthResult => {
      const cleanName = name.trim();
      const normId = normalizeIdentifier(identifier);
      const trimmedPass = password.trim();

      if (!cleanName || !normId || trimmedPass.length < 6) {
        return {
          ok: false,
          error:
            lang === "en"
              ? "Enter your full name, a valid email address, and a password of at least 6 characters."
              : "পূর্ণ নাম, সঠিক ইমেইল এবং কমপক্ষে ৬ অক্ষরের পাসওয়ার্ড দিন।",
        };
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normId)) {
        return {
          ok: false,
          error:
            lang === "en"
              ? "Please enter a valid email address (e.g. name@example.com)."
              : "অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা দিন (যেমন: name@example.com)।",
        };
      }

      const existingUsers = loadRegisteredUsers();
      const conflict = [...BUILTIN_ACCOUNTS, ...existingUsers].some(
        (acc) => normalizeIdentifier(acc.identifier) === normId
      );

      if (conflict) {
        return {
          ok: false,
          error:
            lang === "en"
              ? "An account already exists with this email. Please sign in instead."
              : "এই ইমেইল দিয়ে আগেই অ্যাকাউন্ট তৈরি করা আছে। অনুগ্রহ করে সাইন ইন করুন।",
        };
      }

      const newAccount: StoredAccount = {
        id: `user-${Date.now()}`,
        name: cleanName,
        name_en: cleanName,
        identifier: identifier.trim(),
        password: trimmedPass,
        role: "customer",
      };

      saveRegisteredUsers([newAccount, ...existingUsers]);

      const sessionUser: AuthUser = {
        id: newAccount.id,
        name: newAccount.name,
        name_en: newAccount.name_en,
        identifier: newAccount.identifier,
        role: "customer",
      };
      persistSession(sessionUser);
      return { ok: true, user: sessionUser };
    },
    []
  );

  const signOut = useCallback(() => {
    persistSession(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAdmin: user?.role === "admin",
      signIn,
      signUp,
      signOut,
    }),
    [user, signIn, signUp, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
