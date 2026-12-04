import type {
  ChatRequest,
  ChatResponse,
  ChecklistResponse,
  CompareLoansRequest,
  CompareLoansResponse,
  CreateLeadRequest,
  CreateLeadResponse,
  CreateReportRequest,
  CreateReportResponse,
  DocumentQuestionsRequest,
  DocumentQuestionsResponse,
  DocumentsMasterResponse,
  ExtractProfileRequest,
  ExtractProfileResponse,
  LeadsListResponse,
  LeadStatus,
  LeadSummary,
  MatchLoansRequest,
  MatchLoansResponse,
  OffersHighlightResponse,
  ProfileDocumentsRequest,
  ProfileResponse,
  CustomerReport,
  ReportStatus,
  ReportsListResponse,
  SelectLoanRequest,
  SelectLoanResponse,
  VoiceQueryResponse,
} from "./types";

function getBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (!configured) return "";
  return configured.replace(/\/+$/, "");
}

async function fetchWithRetry<T>(path: string, init?: RequestInit): Promise<T> {
  const baseUrl = getBaseUrl();
  const targetUrl = `${baseUrl}${path}`;

  const execute = async (url: string): Promise<Response> => {
    return fetch(url, {
      ...init,
      headers: {
        ...(init?.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
        ...(init?.headers ?? {}),
      },
    });
  };

  let res: Response;
  try {
    res = await execute(targetUrl);
  } catch {
    // Handle cold-start / transient network drop by retrying once
    await new Promise((r) => setTimeout(r, 700));
    try {
      res = await execute(targetUrl);
    } catch {
      // If external NEXT_PUBLIC_API_URL is offline, fall back to same-origin Next.js API route
      if (baseUrl) {
        res = await execute(path);
      } else {
        throw new Error("সার্ভারের সাথে সংযোগ করা যাচ্ছে না। অনুগ্রহ করে আবার চেষ্টা করুন।");
      }
    }
  }

  if (!res.ok) {
    let detail = "অনুরোধ সম্পন্ন করা যায়নি।";
    try {
      const errBody = (await res.json()) as { detail?: string };
      if (errBody?.detail) detail = errBody.detail;
    } catch {
      // ignore non-json error
    }
    throw new Error(detail);
  }

  return (await res.json()) as T;
}

export const api = {
  chat(payload: ChatRequest): Promise<ChatResponse> {
    return fetchWithRetry<ChatResponse>("/api/chat", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  voiceQuery(
    audioBlob: Blob,
    sessionId: string,
    tts = false,
    browserTranscript?: string,
    lang: "bn" | "en" = "bn"
  ): Promise<VoiceQueryResponse> {
    const formData = new FormData();
    formData.append("audio", audioBlob, "voice.webm");
    formData.append("session_id", sessionId);
    formData.append("tts", String(tts));
    formData.append("lang", lang);
    if (browserTranscript) {
      formData.append("transcript", browserTranscript);
    }
    return fetchWithRetry<VoiceQueryResponse>("/api/voice-query", {
      method: "POST",
      body: formData,
    });
  },

  extractProfile(payload: ExtractProfileRequest): Promise<ExtractProfileResponse> {
    return fetchWithRetry<ExtractProfileResponse>("/api/extract-profile", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  matchLoans(payload: MatchLoansRequest): Promise<MatchLoansResponse> {
    return fetchWithRetry<MatchLoansResponse>("/api/match-loans", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getDocumentQuestions(payload: DocumentQuestionsRequest): Promise<DocumentQuestionsResponse> {
    return fetchWithRetry<DocumentQuestionsResponse>("/api/documents/questions", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getMasterDocuments(): Promise<DocumentsMasterResponse> {
    return fetchWithRetry<DocumentsMasterResponse>("/api/documents/master", {
      method: "GET",
    });
  },

  getChecklist(loanId: string): Promise<ChecklistResponse> {
    return fetchWithRetry<ChecklistResponse>(`/api/checklist/${encodeURIComponent(loanId)}`, {
      method: "GET",
    });
  },

  saveProfileDocuments(payload: ProfileDocumentsRequest): Promise<ProfileResponse> {
    return fetchWithRetry<ProfileResponse>("/api/profile/documents", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getProfile(sessionId: string): Promise<ProfileResponse> {
    return fetchWithRetry<ProfileResponse>(`/api/profile/${encodeURIComponent(sessionId)}`, {
      method: "GET",
    });
  },

  selectLoan(payload: SelectLoanRequest): Promise<SelectLoanResponse> {
    return fetchWithRetry<SelectLoanResponse>("/api/profile/select-loan", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  compareLoans(payload: CompareLoansRequest): Promise<CompareLoansResponse> {
    return fetchWithRetry<CompareLoansResponse>("/api/compare-loans", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  getHighlightOffers(): Promise<OffersHighlightResponse> {
    return fetchWithRetry<OffersHighlightResponse>("/api/offers/highlight", {
      method: "GET",
    });
  },

  createLead(payload: CreateLeadRequest): Promise<CreateLeadResponse> {
    return fetchWithRetry<CreateLeadResponse>("/api/leads", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  listLeads(filters?: {
    institution?: string;
    status?: string;
    contact_mode?: string;
  }): Promise<LeadsListResponse> {
    const params = new URLSearchParams();
    if (filters?.institution && filters.institution !== "all") {
      params.set("institution", filters.institution);
    }
    if (filters?.status && filters.status !== "all") {
      params.set("status", filters.status);
    }
    if (filters?.contact_mode && filters.contact_mode !== "all") {
      params.set("contact_mode", filters.contact_mode);
    }
    const qs = params.toString();
    return fetchWithRetry<LeadsListResponse>(`/api/leads${qs ? `?${qs}` : ""}`, {
      method: "GET",
    });
  },

  updateLeadStatus(leadId: string, status: LeadStatus): Promise<{ lead: LeadSummary }> {
    return fetchWithRetry<{ lead: LeadSummary }>("/api/leads", {
      method: "PATCH",
      body: JSON.stringify({ id: leadId, status }),
    });
  },

  getSummaryPdfUrl(leadId: string): string {
    const baseUrl = getBaseUrl();
    return `${baseUrl}/api/leads/${encodeURIComponent(leadId)}/summary-pdf`;
  },

  listReports(filters?: {
    institution?: string;
    status?: string;
    category?: string;
    session_id?: string;
    reporter_email?: string;
  }): Promise<ReportsListResponse> {
    const params = new URLSearchParams();
    if (filters?.institution && filters.institution !== "all") {
      params.set("institution", filters.institution);
    }
    if (filters?.status && filters.status !== "all") {
      params.set("status", filters.status);
    }
    if (filters?.category && filters.category !== "all") {
      params.set("category", filters.category);
    }
    if (filters?.session_id) {
      params.set("session_id", filters.session_id);
    }
    if (filters?.reporter_email) {
      params.set("reporter_email", filters.reporter_email);
    }
    const qs = params.toString();
    return fetchWithRetry<ReportsListResponse>(`/api/reports${qs ? `?${qs}` : ""}`, {
      method: "GET",
    });
  },

  createReport(payload: CreateReportRequest): Promise<CreateReportResponse> {
    return fetchWithRetry<CreateReportResponse>("/api/reports", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  updateReport(
    id: string,
    status: ReportStatus,
    admin_note?: string
  ): Promise<{ report: CustomerReport }> {
    return fetchWithRetry<{ report: CustomerReport }>("/api/reports", {
      method: "PATCH",
      body: JSON.stringify({ id, status, admin_note }),
    });
  },
};

