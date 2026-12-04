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

export interface ChatHistoryMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  transcript?: string;
  rewritten_query?: string | null;
  sources?: Array<{
    institution: string;
    product: string;
    section: string;
    source_url: string;
  }>;
  suggestions?: string[];
}

export interface ChatHistoryProfile {
  business_type: string | null;
  monthly_income: number | null;
  loan_amount: number | null;
  tenure_months: number | null;
}

export interface ChatHistoryThread {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatHistoryMessage[];
  profile: ChatHistoryProfile;
}

import type {
  CustomerReport,
  LeadStatus,
  LeadSummary,
  ReportStatus,
} from "./types";

const CHAT_HISTORY_STORAGE_KEY = "rinbondhu_chat_history_v1";
const SUBMITTED_LEADS_STORAGE_KEY = "rinbondhu_submitted_leads_v1";
const LEAD_STATUS_OVERRIDES_KEY = "rinbondhu_lead_status_overrides_v1";
const SUBMITTED_REPORTS_STORAGE_KEY = "rinbondhu_submitted_reports_v1";
const REPORT_OVERRIDES_KEY = "rinbondhu_report_overrides_v1";

export function createChatThreadId(): string {
  return `chat-${generateUuid()}`;
}

export function loadChatHistory(): ChatHistoryThread[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(CHAT_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ChatHistoryThread[]) : [];
  } catch {
    return [];
  }
}

export function saveChatHistory(threads: ChatHistoryThread[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CHAT_HISTORY_STORAGE_KEY, JSON.stringify(threads.slice(0, 20)));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function loadSubmittedLeads(): LeadSummary[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SUBMITTED_LEADS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LeadSummary[]) : [];
  } catch {
    return [];
  }
}

export function saveSubmittedLead(lead: LeadSummary): void {
  if (typeof window === "undefined") return;
  try {
    const existing = loadSubmittedLeads().filter((item) => item.id !== lead.id);
    window.localStorage.setItem(
      SUBMITTED_LEADS_STORAGE_KEY,
      JSON.stringify([lead, ...existing].slice(0, 50))
    );
  } catch {
    // Ignore storage errors
  }
}

export function loadLeadStatusOverrides(): Record<string, LeadStatus> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(LEAD_STATUS_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, LeadStatus>) : {};
  } catch {
    return {};
  }
}

export function saveLeadStatusOverride(leadId: string, status: LeadStatus): void {
  if (typeof window === "undefined") return;
  try {
    const existing = loadLeadStatusOverrides();
    window.localStorage.setItem(
      LEAD_STATUS_OVERRIDES_KEY,
      JSON.stringify({ ...existing, [leadId]: status })
    );
  } catch {
    // Ignore storage errors
  }
}

export interface ReportAdminOverride {
  status: ReportStatus;
  admin_note?: string;
  updated_at: string;
}

export function loadSubmittedReports(): CustomerReport[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SUBMITTED_REPORTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CustomerReport[]) : [];
  } catch {
    return [];
  }
}

export function saveSubmittedReport(report: CustomerReport): void {
  if (typeof window === "undefined") return;
  try {
    const existing = loadSubmittedReports().filter((item) => item.id !== report.id);
    window.localStorage.setItem(
      SUBMITTED_REPORTS_STORAGE_KEY,
      JSON.stringify([report, ...existing].slice(0, 50))
    );
  } catch {
    // Ignore storage errors
  }
}

export function loadReportOverrides(): Record<string, ReportAdminOverride> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(REPORT_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, ReportAdminOverride>)
      : {};
  } catch {
    return {};
  }
}

export function saveReportOverride(
  reportId: string,
  override: Omit<ReportAdminOverride, "updated_at">
): void {
  if (typeof window === "undefined") return;
  try {
    const existing = loadReportOverrides();
    window.localStorage.setItem(
      REPORT_OVERRIDES_KEY,
      JSON.stringify({
        ...existing,
        [reportId]: {
          ...override,
          updated_at: new Date().toISOString(),
        },
      })
    );
  } catch {
    // Ignore storage errors
  }
}

export interface ChatLoanContext {
  profile: ChatHistoryProfile;
  suggestedLoanIds: string[];
  llmAnswer: string;
  lastQuestion: string;
  sources: Array<{
    institution: string;
    product: string;
    section: string;
    source_url: string;
  }>;
  updatedAt: string;
}

const CHAT_LOAN_CONTEXT_KEY = "rinbondhu_chat_loan_context_v1";

export function saveChatLoanContext(ctx: ChatLoanContext): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CHAT_LOAN_CONTEXT_KEY, JSON.stringify(ctx));
  } catch {
    // Ignore storage errors
  }
}

export function loadChatLoanContext(): ChatLoanContext | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(CHAT_LOAN_CONTEXT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ChatLoanContext;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}

export function clearChatLoanContext(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(CHAT_LOAN_CONTEXT_KEY);
  } catch {
    // Ignore storage errors
  }
}


