export type LoanType = "microfinance" | "sme" | "agri" | "women_entrepreneur";

export type BusinessType =
  | "grocery"
  | "tailoring"
  | "dairy_poultry"
  | "agriculture"
  | "women_craft"
  | "small_trade";

export type DocumentStatus = "yes" | "no" | "unknown";

export type AffordabilityLevel = "safe" | "caution" | "risky";

export type ContactMode = "bank_contact" | "self_visit";

export type LeadStatus = "new" | "contacted" | "approved";

export interface SourceCitation {
  institution: string;
  product: string;
  section: string;
  source_url: string;
}

export interface ChatRequest {
  message: string;
  session_id: string;
  tts?: boolean;
  lang?: "bn" | "en";
}

export interface ChatResponse {
  answer: string;
  sources: SourceCitation[];
  provider: "groq" | "gemini";
  rewritten_query: string | null;
  suggestions: string[];
  audio_url: string | null;
}

export interface VoiceQueryResponse extends ChatResponse {
  transcript: string;
}

export interface UserProfileInput {
  business_type: BusinessType | string | null;
  monthly_income: number | null;
  loan_amount: number | null;
  tenure_months: number | null;
}

export interface ExtractProfileRequest {
  message: string;
  session_id: string;
}

export interface ExtractProfileResponse {
  profile: UserProfileInput;
  missing_fields: Array<"business_type" | "monthly_income" | "loan_amount" | "tenure_months">;
  follow_up: string | null;
}

export interface AffordabilitySuggestion {
  loan_amount: number;
  tenure_months: number;
  emi: number;
}

export interface AffordabilityInfo {
  burden_pct: number;
  level: AffordabilityLevel;
  suggestion: AffordabilitySuggestion | null;
}

export interface LoanMatch {
  loan_id: string;
  institution: string;
  product: string;
  loan_type: LoanType;
  interest_rate: number;
  emi: number;
  total_payable: number;
  eligible: boolean;
  reasons: string[];
  affordability: AffordabilityInfo;
  readiness_pct: number;
  missing_documents: string[];
  explanation: string;
}

export interface MatchLoansRequest {
  business_type: string;
  monthly_income: number;
  loan_amount: number;
  tenure_months: number;
  available_documents?: string[];
  session_id: string;
  lang?: "bn" | "en";
}

export interface MatchLoansResponse {
  matches: LoanMatch[];
}

export interface DocumentQuestionsRequest {
  session_id: string;
  loan_ids: string[];
  lang?: "bn" | "en";
}

export interface DocumentQuestionItem {
  id: string;
  label: string;
  question: string;
  needed_by: string[];
}

export interface DocumentQuestionsResponse {
  questions: DocumentQuestionItem[];
}

export interface CompareLoansRequest {
  loan_ids: string[];
  loan_amount: number;
  tenure_months: number;
  monthly_income: number;
  available_documents?: string[];
  lang?: "bn" | "en";
}

export interface CompareLoanItem {
  loan_id: string;
  institution: string;
  product: string;
  interest_rate: number;
  emi: number;
  total_payable: number;
  total_interest: number;
  burden_pct: number;
  required_documents: number;
  missing_documents: string[];
  readiness_pct: number;
}

export interface CompareLoansResponse {
  items: CompareLoanItem[];
  summary: string;
}

export interface ChecklistDocument {
  id: string;
  label: string;
  required: boolean;
}

export interface ChecklistResponse {
  loan_id: string;
  documents: ChecklistDocument[];
}

export interface MasterDocument {
  id: string;
  label: string;
  label_en?: string;
  question: string;
  question_en?: string;
  how_to_get: string;
  how_to_get_en?: string;
}

export interface DocumentsMasterResponse {
  documents: MasterDocument[];
}

export interface ProfileDocumentsRequest {
  session_id: string;
  documents: Record<string, DocumentStatus>;
}

export interface MissingDocumentDetail {
  id: string;
  label: string;
  label_en?: string;
  how_to_get: string;
  how_to_get_en?: string;
  needed_by: string[];
}

export interface ProfileResponse {
  session_id: string;
  profile: UserProfileInput;
  available: string[];
  missing: MissingDocumentDetail[];
  readiness_by_loan: Record<string, number>;
  selected_loan_id: string | null;
}

export interface SelectLoanRequest {
  session_id: string;
  loan_id: string;
}

export interface SelectLoanResponse {
  selected_loan_id: string;
  readiness_pct: number;
}

export interface HighlightOffer {
  loan_type: LoanType;
  loan_id: string;
  institution: string;
  product: string;
  interest_rate: number;
  last_updated: string;
  label: string;
}

export interface OffersHighlightResponse {
  offers: HighlightOffer[];
  disclaimer: string;
}

export interface CreateLeadRequest {
  contact_mode: ContactMode;
  session_id: string;
  name?: string;
  phone?: string;
  district?: string;
  loan_id: string;
  loan_amount?: number;
  documents_ready?: string[];
  consent?: boolean;
}

export interface CreateLeadResponse {
  id: string;
  status: LeadStatus;
}

export interface LeadSummary {
  id: string;
  name: string;
  district: string;
  loan_id: string;
  institution: string;
  product: string;
  loan_amount: number;
  eligibility_score: number;
  document_readiness: number;
  contact_mode: ContactMode;
  status: LeadStatus;
  created_at: string;
}

export interface LeadsListResponse {
  leads: LeadSummary[];
}

export type ReportCategory =
  | "branch_delay"
  | "hidden_fee"
  | "wrong_info"
  | "document_help"
  | "other";

export type ReportStatus = "new" | "in_review" | "resolved";

export interface CustomerReport {
  id: string;
  session_id: string;
  reporter_email?: string;
  reporter_name: string;
  district: string;
  loan_id: string;
  institution: string;
  product: string;
  category: ReportCategory;
  subject: string;
  details: string;
  status: ReportStatus;
  admin_note?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateReportRequest {
  session_id: string;
  reporter_email?: string;
  reporter_name: string;
  district: string;
  loan_id: string;
  category: ReportCategory;
  subject: string;
  details: string;
}

export interface CreateReportResponse {
  report: CustomerReport;
}

export interface ReportsListResponse {
  reports: CustomerReport[];
}

