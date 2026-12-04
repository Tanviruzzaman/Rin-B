import type {
  AffordabilityLevel,
  BusinessType,
  ContactMode,
  LeadStatus,
  LoanType,
  ReportCategory,
  ReportStatus,
} from "./types";
import type { Lang } from "./i18n";

const BANGLA_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"] as const;

export function toBanglaDigits(input: number | string): string {
  return String(input).replace(/\d/g, (digit) => BANGLA_DIGITS[Number(digit)] ?? digit);
}

export function formatDigits(input: number | string, lang: Lang = "bn"): string {
  return lang === "en" ? String(input) : toBanglaDigits(input);
}

export function formatTaka(amount: number, showDecimals = false, lang: Lang = "bn"): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  const formatted = new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(showDecimals ? safe : Math.round(safe));
  return lang === "en" ? `৳ ${formatted}` : `৳ ${toBanglaDigits(formatted)}`;
}

export function formatPercent(value: number, lang: Lang = "bn"): string {
  const rounded = Number.isInteger(value) ? String(value) : value.toFixed(1);
  return lang === "en" ? `${rounded}%` : `${toBanglaDigits(rounded)}%`;
}

const BANGLA_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];

const EN_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatBanglaDate(isoDate: string, lang: Lang = "bn"): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return formatDigits(isoDate, lang);
  }
  if (lang === "en") {
    return `${parsed.getDate()} ${EN_MONTHS[parsed.getMonth()] ?? ""} ${parsed.getFullYear()}`;
  }
  const day = toBanglaDigits(parsed.getDate());
  const month = BANGLA_MONTHS[parsed.getMonth()] ?? "";
  const year = toBanglaDigits(parsed.getFullYear());
  return `${day} ${month} ${year}`;
}

export const BUSINESS_TYPE_OPTIONS: Array<{
  value: BusinessType;
  label: string;
  labelEn: string;
}> = [
  { value: "grocery", label: "মুদি দোকান / রিটেইল", labelEn: "Grocery Shop / Retail" },
  { value: "tailoring", label: "দর্জি / বুটিক ও পোশাক", labelEn: "Tailoring / Boutique" },
  { value: "dairy_poultry", label: "দুগ্ধ / হাঁস-মুরগি খামার", labelEn: "Dairy / Poultry Farm" },
  { value: "agriculture", label: "কৃষি / ফসল উৎপাদন", labelEn: "Agriculture / Crops" },
  { value: "women_craft", label: "নারী উদ্যোক্তা / হস্তশিল্প", labelEn: "Women Entrepreneur / Crafts" },
  { value: "small_trade", label: "অন্যান্য ক্ষুদ্র ব্যবসা", labelEn: "Other Small Trade" },
];

export function getBusinessTypeLabel(
  type: string | null | undefined,
  lang: Lang = "bn"
): string {
  if (!type) return lang === "en" ? "Not specified" : "নির্ধারিত নয়";
  const match = BUSINESS_TYPE_OPTIONS.find((item) => item.value === type);
  if (!match) return type;
  return lang === "en" ? match.labelEn : match.label;
}

export function getLoanTypeLabel(type: LoanType, lang: Lang = "bn"): string {
  if (lang === "en") {
    switch (type) {
      case "microfinance":
        return "Microfinance";
      case "sme":
        return "SME Loan";
      case "agri":
        return "Agri Loan";
      case "women_entrepreneur":
        return "Women Entrepreneur";
    }
  }
  switch (type) {
    case "microfinance":
      return "ক্ষুদ্রঋণ";
    case "sme":
      return "এসএমই ঋণ";
    case "agri":
      return "কৃষি ঋণ";
    case "women_entrepreneur":
      return "নারী উদ্যোক্তা ঋণ";
  }
}

export function getAffordabilityLabel(level: AffordabilityLevel, lang: Lang = "bn"): string {
  if (lang === "en") {
    switch (level) {
      case "safe":
        return "Safe EMI";
      case "caution":
        return "Caution";
      case "risky":
        return "High Burden";
    }
  }
  switch (level) {
    case "safe":
      return "নিরাপদ কিস্তি";
    case "caution":
      return "সতর্কতা প্রয়োজন";
    case "risky":
      return "ঝুঁকিপূর্ণ চাপ";
  }
}

export function getContactModeLabel(mode: ContactMode, lang: Lang = "bn"): string {
  if (lang === "en") {
    return mode === "bank_contact" ? "Bank Contact" : "Self-Visit";
  }
  return mode === "bank_contact" ? "ব্যাংক যোগাযোগ" : "নিজে ব্যাংকে ভিজিট";
}

export function getLeadStatusLabel(status: LeadStatus, lang: Lang = "bn"): string {
  if (lang === "en") {
    switch (status) {
      case "new":
        return "New";
      case "contacted":
        return "Contacted";
      case "approved":
        return "Approved";
    }
  }
  switch (status) {
    case "new":
      return "নতুন";
    case "contacted":
      return "যোগাযোগ হয়েছে";
    case "approved":
      return "অনুমোদিত";
  }
}

export const BD_DISTRICTS: Array<{ bn: string; en: string }> = [
  { bn: "ঢাকা", en: "Dhaka" },
  { bn: "চট্টগ্রাম", en: "Chattogram" },
  { bn: "রাজশাহী", en: "Rajshahi" },
  { bn: "খুলনা", en: "Khulna" },
  { bn: "সিলেট", en: "Sylhet" },
  { bn: "বরিশাল", en: "Barishal" },
  { bn: "রংপুর", en: "Rangpur" },
  { bn: "ময়মনসিংহ", en: "Mymensingh" },
  { bn: "গাজীপুর", en: "Gazipur" },
  { bn: "নারায়ণগঞ্জ", en: "Narayanganj" },
  { bn: "কুমিল্লা", en: "Cumilla" },
  { bn: "বগুড়া", en: "Bogura" },
  { bn: "যশোর", en: "Jashore" },
  { bn: "দিনাজপুর", en: "Dinajpur" },
  { bn: "টাঙ্গাইল", en: "Tangail" },
  { bn: "নরসিংদী", en: "Narsingdi" },
  { bn: "ফরিদপুর", en: "Faridpur" },
  { bn: "পাবনা", en: "Pabna" },
];

export const REPORT_CATEGORY_OPTIONS: Array<{
  value: ReportCategory;
  bn: string;
  en: string;
}> = [
  {
    value: "branch_delay",
    bn: "শাখায় দেরি বা অসহযোগিতা",
    en: "Branch Delay / Support Issue",
  },
  {
    value: "hidden_fee",
    bn: "অতিরিক্ত ফি বা দালাল সমস্যা",
    en: "Hidden Fee / Middleman Issue",
  },
  {
    value: "document_help",
    bn: "কাগজপত্র নিয়ে সহায়তা প্রয়োজন",
    en: "Document Guidance Needed",
  },
  {
    value: "wrong_info",
    bn: "ভুল তথ্য বা শর্তের অমিল",
    en: "Incorrect Scheme Info / Mismatch",
  },
  {
    value: "other",
    bn: "অন্যান্য মতামত বা অভিযোগ",
    en: "Other Feedback or Issue",
  },
];

export function getReportCategoryLabel(category: ReportCategory, lang: Lang = "bn"): string {
  const match = REPORT_CATEGORY_OPTIONS.find((item) => item.value === category);
  if (!match) return category;
  return lang === "en" ? match.en : match.bn;
}

export function getReportStatusLabel(status: ReportStatus, lang: Lang = "bn"): string {
  if (lang === "en") {
    switch (status) {
      case "new":
        return "New";
      case "in_review":
        return "In Review";
      case "resolved":
        return "Resolved";
    }
  }
  switch (status) {
    case "new":
      return "নতুন";
    case "in_review":
      return "যাচাই চলছে";
    case "resolved":
      return "সমাধান হয়েছে";
  }
}

