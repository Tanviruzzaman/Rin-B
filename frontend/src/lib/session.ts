const SESSION_STORAGE_KEY = "rinbondhu_session_id";
const SELECTED_LOAN_STORAGE_KEY = "rinbondhu_selected_loan_id";
const COMPARE_LOANS_STORAGE_KEY = "rinbondhu_compare_loan_ids";

function generateUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (ch) => {
    const r = Math.floor(Math.random() * 16);
    const v = ch === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getSessionId(): string {
  if (typeof window === "undefined") {
    return "server-session";
  }
  try {
    const existing = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (existing) return existing;
    const fresh = generateUuid();
    window.localStorage.setItem(SESSION_STORAGE_KEY, fresh);
    return fresh;
  } catch {
    return generateUuid();
  }
}

export function saveSelectedLoanId(loanId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SELECTED_LOAN_STORAGE_KEY, loanId);
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function getSavedSelectedLoanId(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(SELECTED_LOAN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveCompareLoanIds(loanIds: string[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(COMPARE_LOANS_STORAGE_KEY, JSON.stringify(loanIds.slice(0, 3)));
  } catch {
    // Ignore storage errors
  }
}

export function getSavedCompareLoanIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(COMPARE_LOANS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}
