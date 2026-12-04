import { formatTaka, toBanglaDigits } from "./format";
import type { Lang } from "./i18n";
import type {
  AffordabilityInfo,
  AffordabilityLevel,
  BusinessType,
  CompareLoanItem,
  ContactMode,
  CustomerReport,
  DocumentQuestionItem,
  DocumentStatus,
  LeadStatus,
  LeadSummary,
  LoanMatch,
  LoanType,
  MasterDocument,
  ReportCategory,
  ReportStatus,
  SourceCitation,
  UserProfileInput,
} from "./types";

export interface LoanSchemeRecord {
  loan_id: string;
  institution: string;
  institution_bn: string;
  product: string;
  product_bn: string;
  loan_type: LoanType;
  loan_min: number;
  loan_max: number;
  min_monthly_income: number;
  interest_rate: number;
  tenure_months: number[];
  eligible_business_types: BusinessType[];
  required_documents: string[];
  source_url: string;
  last_updated: string;
  summary_bn: string;
  summary_en: string;
  application_steps: string[];
  application_steps_en: string[];
  branch_contact: string;
  branch_contact_en: string;
}

export const DOCUMENTS_MASTER: MasterDocument[] = [
  {
    id: "nid",
    label: "জাতীয় পরিচয়পত্র (NID)",
    label_en: "National ID Card (NID)",
    question: "আপনার কি জাতীয় পরিচয়পত্র (NID) আছে?",
    question_en: "Do you have a valid National ID Card (NID)?",
    how_to_get: "নিকটস্থ নির্বাচন অফিস বা services.nidw.gov.bd থেকে স্মার্ট কার্ড বা অনলাইন কপি সংগ্রহ করুন।",
    how_to_get_en: "Collect your smart NID or online copy via your Upazila Election Office or services.nidw.gov.bd.",
  },
  {
    id: "photo",
    label: "পাসপোর্ট সাইজ ছবি (২ কপি)",
    label_en: "Passport-Size Photos (2 copies)",
    question: "আপনার কি সাম্প্রতিক পাসপোর্ট সাইজ ছবি আছে?",
    question_en: "Do you have 2 recent passport-size photographs?",
    how_to_get: "যেকোনো ফটো স্টুডিও থেকে সাম্প্রতিক ২ কপি রঙিন পাসপোর্ট ছবি তুলুন।",
    how_to_get_en: "Take 2 recent color passport-size photographs from any local photo studio.",
  },
  {
    id: "guarantor_nid",
    label: "জামিনদারের NID ও স্বাক্ষর",
    label_en: "Guarantor NID & Consent",
    question: "আপনার কি একজন জামিনদার (পরিবার বা স্থানীয় সচ্ছল ব্যক্তি) ও তাঁর NID আছে?",
    question_en: "Do you have a guarantor (family or local business person) with their NID copy?",
    how_to_get: "পরিবারের উপার্জনক্ষম সদস্য বা এলাকার বিশ্বাসযোগ্য ব্যবসায়ীর NID কপি ও সম্মতি নিন।",
    how_to_get_en: "Obtain an earning family member's or trusted local merchant's NID copy and consent.",
  },
  {
    id: "trade_license",
    label: "হালনাগাদ ট্রেড লাইসেন্স",
    label_en: "Updated Trade License",
    question: "আপনার ব্যবসার কি হালনাগাদ ট্রেড লাইসেন্স আছে?",
    question_en: "Does your business have an updated Trade License?",
    how_to_get: "ইউনিয়ন পরিষদ, পৌরসভা বা সিটি কর্পোরেশন অফিসে NID ও ভাড়ার চুক্তিপত্র দিয়ে আবেদন করুন।",
    how_to_get_en: "Apply at your Union Parishad, Municipality, or City Corporation office with NID and shop lease.",
  },
  {
    id: "bank_statement",
    label: "৬ মাসের ব্যাংক স্টেটমেন্ট",
    label_en: "6-Month Bank Statement",
    question: "আপনার কি গত ৬ মাসের ব্যাংক লেনদেনের স্টেটমেন্ট আছে?",
    question_en: "Do you have your last 6 months' bank transaction statement?",
    how_to_get: "আপনার ব্যাংক শাখা বা মোবাইল ব্যাংকিং/ইন্টারনেট ব্যাংকিং অ্যাপ থেকে ৬ মাসের স্টেটমেন্ট নিন।",
    how_to_get_en: "Download or request a 6-month statement from your bank branch or mobile banking app.",
  },
  {
    id: "business_proof",
    label: "ব্যবসার স্থান ও হিসাবের প্রমাণ",
    label_en: "Shop Lease / Business Cashbook",
    question: "দোকান ভাড়ার রসিদ/চুক্তিপত্র বা ব্যবসার দৈনিক হিসাবের খাতা আছে?",
    question_en: "Do you have a shop rent receipt/lease or daily business sales ledger?",
    how_to_get: "দোকান বা খামার ভাড়ার চুক্তিপত্র অথবা বিগত ৩ মাসের আয়-ব্যয়ের ক্যাশবুক প্রস্তুত রাখুন।",
    how_to_get_en: "Keep your shop rent agreement or past 3 months' income-expense cashbook ready.",
  },
  {
    id: "land_or_agri_card",
    label: "কৃষি কার্ড বা জমির খতিয়ান/বর্গা চুক্তি",
    label_en: "Krishi Card or Land / Sharecrop Deed",
    question: "আপনার কি কৃষি উপকরণ সহায়তা কার্ড বা জমির কাগজপত্র আছে?",
    question_en: "Do you have a government Krishi Input Card or land/lease documents?",
    how_to_get: "উপজেলা কৃষি অফিস থেকে কৃষি কার্ড অথবা ইউনিয়ন ভূমি অফিস থেকে পর্চা/বর্গা চুক্তিপত্র নিন।",
    how_to_get_en: "Collect a Krishi Card from the Upazila Agriculture Office or land deed from Union Land Office.",
  },
];

export const LOAN_SCHEMES: LoanSchemeRecord[] = [
  {
    loan_id: "brac-dabi",
    institution: "BRAC",
    institution_bn: "ব্র্যাক (BRAC)",
    product: "Dabi",
    product_bn: "দাবি ক্ষুদ্রঋণ",
    loan_type: "microfinance",
    loan_min: 15000,
    loan_max: 500000,
    min_monthly_income: 12000,
    interest_rate: 24,
    tenure_months: [6, 12, 18, 24],
    eligible_business_types: ["grocery", "tailoring", "dairy_poultry", "women_craft", "small_trade"],
    required_documents: ["nid", "photo", "guarantor_nid", "business_proof"],
    source_url: "https://www.brac.net/program/microfinance/",
    last_updated: "2026-11-24",
    summary_bn: "ক্ষুদ্র ব্যবসায়ী ও নারী উদ্যোক্তাদের জন্য জামানতবিহীন সাপ্তাহিক বা মাসিক কিস্তির সহজ ঋণ।",
    summary_en: "Collateral-free microfinance loan with weekly or monthly installments for small traders and women entrepreneurs.",
    application_steps: [
      "নিকটস্থ ব্র্যাক মাইক্রোফাইন্যান্স শাখায় যোগাযোগ করুন অথবা প্রাথমিক ফর্ম পূরণ করুন।",
      "আপনার জাতীয় পরিচয়পত্র (NID), ছবি এবং জামিনদারের তথ্য জমা দিন।",
      "ব্র্যাক মাঠকর্মী আপনার দোকান বা ব্যবসা প্রতিষ্ঠান পরিদর্শন করবেন।",
      "তথ্য যাচাই শেষে সাধারণত ৫–৭ কর্মদিবসের মধ্যে ঋণ বিতরণ করা হয়।",
    ],
    application_steps_en: [
      "Visit your nearest BRAC Microfinance branch or submit the initial inquiry form.",
      "Provide your NID, 2 passport photos, and guarantor details.",
      "A BRAC field officer will verify your shop or business location.",
      "Upon verification, funds are typically disbursed within 5–7 working days.",
    ],
    branch_contact: "ব্র্যাক হেল্পলাইন: ১৬২৪১ | নিকটস্থ ব্র্যাক এলাকা অফিস (সকাল ৯টা – বিকাল ৪টা)",
    branch_contact_en: "BRAC Helpline: 16241 | Nearest BRAC Area Office (9 AM – 4 PM)",
  },
  {
    loan_id: "asa-sme",
    institution: "ASA",
    institution_bn: "আশা (ASA)",
    product: "SME",
    product_bn: "আশা ক্ষুদ্র ও মাঝারি ব্যবসা ঋণ",
    loan_type: "sme",
    loan_min: 50000,
    loan_max: 1000000,
    min_monthly_income: 20000,
    interest_rate: 20,
    tenure_months: [12, 18, 24, 36],
    eligible_business_types: ["grocery", "tailoring", "dairy_poultry", "small_trade"],
    required_documents: ["nid", "photo", "trade_license", "guarantor_nid", "business_proof"],
    source_url: "https://www.asa.org.bd/programs/microfinance/",
    last_updated: "2026-11-20",
    summary_bn: "প্রতিষ্ঠিত মুদি দোকান, দর্জি ও ক্ষুদ্র ব্যবসার মূলধন বাড়ানোর জন্য মাঝারি অঙ্কের ঋণ।",
    summary_en: "Working-capital SME loan for established grocery stores, tailors, and growing micro-enterprises.",
    application_steps: [
      "আশা-র স্থানীয় ব্রাঞ্চ ম্যানেজারের কাছে ব্যবসার তথ্যসহ আবেদন করুন।",
      "হালনাগাদ ট্রেড লাইসেন্স, NID ও ব্যবসার হিসাবের খাতা দেখান।",
      "ফিল্ড অফিসার ব্যবসা ও জামিনদার যাচাই সম্পন্ন করবেন।",
      "অনুমোদনের পর সরাসরি ব্যাংক অ্যাকাউন্ট বা শাখা থেকে ঋণ গ্রহণ করুন।",
    ],
    application_steps_en: [
      "Apply at your local ASA branch office with business details.",
      "Present your updated Trade License, NID, and business ledger.",
      "A field officer completes business and guarantor verification.",
      "Collect disbursement via bank transfer or branch counter upon approval.",
    ],
    branch_contact: "আশা প্রধান কার্যালয় ও শাখা সহায়তা: ০২-৮১৯০৩৯৬ | দেশের সকল উপজেলা শাখা",
    branch_contact_en: "ASA Support: 02-8190396 | Nationwide Upazila Branches",
  },
  {
    loan_id: "smef-gunoboti",
    institution: "SME Foundation",
    institution_bn: "এসএমই ফাউন্ডেশন",
    product: "Women Entrepreneur Gunoboti",
    product_bn: "গুণবতী নারী উদ্যোক্তা ঋণ",
    loan_type: "women_entrepreneur",
    loan_min: 50000,
    loan_max: 1500000,
    min_monthly_income: 18000,
    interest_rate: 6,
    tenure_months: [12, 24, 36],
    eligible_business_types: ["women_craft", "tailoring", "grocery", "dairy_poultry", "small_trade"],
    required_documents: ["nid", "photo", "trade_license", "bank_statement", "business_proof"],
    source_url: "https://www.smef.gov.bd/",
    last_updated: "2026-11-28",
    summary_bn: "বাংলাদেশ ব্যাংকের পুনঃঅর্থায়ন সুবিধায় নারী উদ্যোক্তাদের জন্য স্বল্প সুদে (৬%) বিশেষ ঋণ।",
    summary_en: "Low-interest 6% refinancing loan scheme dedicated to women entrepreneurs through partner banks.",
    application_steps: [
      "এসএমই ফাউন্ডেশনের অংশীদার ব্যাংক (যেমন: ব্যাংক এশিয়া, ব্র্যাক ব্যাংক, সোনালী ব্যাংক) শাখায় যান।",
      "ট্রেড লাইসেন্স ও বিগত ৬ মাসের ব্যাংক স্টেটমেন্টসহ নারী উদ্যোক্তা ঋণের আবেদনপত্র নিন।",
      "ব্যবসা পরিচালনার প্রমাণ এবং এককালীন জামিনদারের তথ্য সংযুক্ত করুন।",
      "ব্যাংক যাচাই শেষে সরাসরি অ্যাকাউন্টে ঋণের অর্থ পাঠানো হয়।",
    ],
    application_steps_en: [
      "Visit an SME Foundation partner bank branch (e.g., Bank Asia, BRAC Bank, Sonali Bank).",
      "Request the Women Entrepreneur Gunoboti form with Trade License & 6-month bank statement.",
      "Attach business proof and guarantor details.",
      "Approved funds are credited directly to your bank account.",
    ],
    branch_contact: "এসএমই ফাউন্ডেশন হেল্পলাইন: ০২-৪১০২৪১০৬ | অংশীদার বাণিজ্যিক ব্যাংকের এসএমই ডেস্ক",
    branch_contact_en: "SME Foundation Helpline: 02-41024106 | Partner Commercial Bank SME Desks",
  },
  {
    loan_id: "bb-refinance-cmsme",
    institution: "Bangladesh Bank",
    institution_bn: "বাংলাদেশ ব্যাংক পুনঃঅর্থায়ন স্কিম",
    product: "CMSME 7% Refinance",
    product_bn: "সিএমএসএমই ৭% স্বল্পসুদ ঋণ",
    loan_type: "sme",
    loan_min: 100000,
    loan_max: 2500000,
    min_monthly_income: 25000,
    interest_rate: 7,
    tenure_months: [12, 24, 36],
    eligible_business_types: ["grocery", "tailoring", "dairy_poultry", "women_craft", "small_trade"],
    required_documents: ["nid", "photo", "trade_license", "bank_statement", "guarantor_nid"],
    source_url: "https://www.bb.org.bd/en/index.php/about/sme",
    last_updated: "2026-11-18",
    summary_bn: "বাংলাদেশ ব্যাংকের ২৫,০০০ কোটি টাকার পুনঃঅর্থায়ন তহবিলের আওতায় মাত্র ৭% সুদে তফসিলি ব্যাংকের মাধ্যমে ঋণ।",
    summary_en: "Central bank 7% annual interest CMSME refinance facility disbursed through all scheduled banks.",
    application_steps: [
      "যেকোনো তফসিলি বাণিজ্যিক বা রাষ্ট্রায়ত্ত ব্যাংকের (সোনালী/জনতা/অগ্রণী/পূবালী) এসএমই শাখায় আবেদন করুন।",
      "কমপক্ষে ১ বছরের চলমান ব্যবসার ট্রেড লাইসেন্স ও ব্যাংক স্টেটমেন্ট জমা দিন।",
      "ক্রেডিট ইনফরমেশন ব্যুরো (CIB) ক্লিয়ারেন্স ও প্রকল্প যাচাই সম্পন্ন হবে।",
      "ব্যাংকের চূান্ত অনুমোদন সাপেক্ষে ৭% বার্ষিক সুদে ঋণ ছাড় হবে।",
    ],
    application_steps_en: [
      "Apply at the SME desk of any scheduled bank (Sonali, Janata, Agrani, Pubali, etc.).",
      "Submit your Trade License (1+ year operation) and 6-month bank statement.",
      "The bank completes CIB clearance and project assessment.",
      "Disbursed at 7% annual rate upon final bank approval.",
    ],
    branch_contact: "বাংলাদেশ ব্যাংক গ্রাহক স্বার্থ সংরক্ষণ কেন্দ্র: ১৬২৩৬ | সকল তফসিলি ব্যাংকের এসএমই শাখা",
    branch_contact_en: "Bangladesh Bank Helpdesk: 16236 | All Scheduled Bank SME Branches",
  },
  {
    loan_id: "krishi-foshol",
    institution: "Bangladesh Krishi Bank",
    institution_bn: "বাংলাদেশ কৃষি ব্যাংক",
    product: "Agri & Livestock 8%",
    product_bn: "শস্য ও প্রাণিসম্পদ কৃষি ঋণ",
    loan_type: "agri",
    loan_min: 10000,
    loan_max: 500000,
    min_monthly_income: 10000,
    interest_rate: 8,
    tenure_months: [6, 12, 18, 24],
    eligible_business_types: ["agriculture", "dairy_poultry"],
    required_documents: ["nid", "photo", "land_or_agri_card", "guarantor_nid"],
    source_url: "https://www.krishibank.org.bd/",
    last_updated: "2026-11-26",
    summary_bn: "কৃষক ও গবাদিপশু/হাঁস-মুরগি খামারিদের জন্য ৮% সরকারি রেয়াতি সুদে কৃষি ঋণ।",
    summary_en: "Subsidized 8% government agricultural & livestock loan for farmers, dairy, and poultry producers.",
    application_steps: [
      "নিকটস্থ বাংলাদেশ কৃষি ব্যাংক শাখায় কৃষি ঋণ আবেদন ফর্ম সংগ্রহ করুন।",
      "কৃষি কার্ড বা জমির খতিয়ান/বর্গা চুক্তি এবং NID-র ফটোকপি জমা দিন।",
      "মাঠ পরিদর্শনের পর সহজ কিস্তি বা ফসল ওঠার সময় পরিশোধের শর্ত নির্ধারিত হবে।",
      "অনুমোদনের ৭–১০ কর্মদিবসের মধ্যে ঋণ বিতরণ করা হয়।",
    ],
    application_steps_en: [
      "Collect the Agri Loan application form from your nearest Bangladesh Krishi Bank branch.",
      "Submit your Krishi Card or land/sharecrop deed along with NID copy.",
      "After field inspection, flexible seasonal or monthly repayment terms are set.",
      "Loans are typically disbursed within 7–10 working days.",
    ],
    branch_contact: "বাংলাদেশ কৃষি ব্যাংক: ০২-২২৩৩৮৬৩১৬ | ইউনিয়ন/উপজেলা কৃষি ব্যাংক শাখা",
    branch_contact_en: "Bangladesh Krishi Bank: 02-223386316 | Union / Upazila Krishi Bank Branches",
  },
];

export interface PolicyChunk {
  institution: string;
  product: string;
  loan_id: string;
  section: string;
  section_en: string;
  source_url: string;
  keywords: string[];
  content: string;
  content_en: string;
}

export const POLICY_CHUNKS: PolicyChunk[] = [
  {
    institution: "BRAC",
    product: "Dabi",
    loan_id: "brac-dabi",
    section: "যোগ্যতা",
    section_en: "Eligibility",
    source_url: "https://www.brac.net/program/microfinance/",
    keywords: ["ব্র্যাক", "দাবি", "brac", "dabi", "যোগ্যতা", "eligibility", "বয়স", "ব্যবসা", "ক্ষুদ্র", "microfinance"],
    content:
      "ব্র্যাক দাবি (Dabi) ঋণের জন্য আবেদনকারীর বয়স ১৮ থেকে ৬৫ বছরের মধ্যে হতে হবে এবং অন্তত ৬ মাসের চলমান ক্ষুদ্র ব্যবসা (যেমন মুদি দোকান, দর্জি বা খামার) থাকতে হবে। ন্যূনতম মাসিক আয় ১২,০০০ টাকা হলে ১৫,০০০ থেকে ৫,০০,০০০ টাকা পর্যন্ত ঋণ নেওয়া যায়।",
    content_en:
      "For BRAC Dabi microfinance, applicants must be aged 18–65 with an active small business (grocery, tailoring, or farm) for at least 6 months. With a minimum monthly income of ৳ 12,000, loans range from ৳ 15,000 to ৳ 5,00,000.",
  },
  {
    institution: "BRAC",
    product: "Dabi",
    loan_id: "brac-dabi",
    section: "প্রয়োজনীয় কাগজপত্র",
    section_en: "Required Documents",
    source_url: "https://www.brac.net/program/microfinance/",
    keywords: ["ব্র্যাক", "দাবি", "brac", "dabi", "কাগজ", "কাগজপত্র", "nid", "ডকুমেন্ট", "জামিনদার", "documents", "required"],
    content:
      "ব্র্যাক দাবি লোনের জন্য মূলত ৪টি কাগজ লাগে: ১) আবেদনকারীর জাতীয় পরিচয়পত্র (NID), ২) ২ কপি পাসপোর্ট সাইজ ছবি, ৩) একজন জামিনদারের NID ও স্বাক্ষর, এবং ৪) ব্যবসার স্থান বা দৈনিক হিসাবের প্রমাণ। বড় অঙ্কের লোনে ট্রেড লাইসেন্স সহায়ক হয়।",
    content_en:
      "BRAC Dabi requires 4 core documents: 1) Applicant's NID, 2) 2 passport-size photos, 3) Guarantor's NID and consent, and 4) Proof of business location or sales ledger. A Trade License helps for higher amounts.",
  },
  {
    institution: "BRAC",
    product: "Dabi",
    loan_id: "brac-dabi",
    section: "সুদের হার ও কিস্তি",
    section_en: "Interest Rate & EMI",
    source_url: "https://www.brac.net/program/microfinance/",
    keywords: ["ব্র্যাক", "দাবি", "brac", "সুদ", "সুদের হার", "কিস্তি", "emi", "interest", "rate"],
    content:
      "ব্র্যাক দাবি লোনে বার্ষিক ক্রমহ্রাসমান (Reducing Balance) পদ্ধতিতে সর্বোচ্চ ২৪% হারে সার্ভিস চার্জ প্রযোজ্য। ৬, ১২, ১৮ বা ২৪ মাসের মেয়াদে সাপ্তাহিক বা মাসিক কিস্তিতে পরিশোধ করা যায়।",
    content_en:
      "BRAC Dabi carries up to 24% annual reducing-balance service charge, repayable in weekly or monthly installments over 6, 12, 18, or 24 months.",
  },
  {
    institution: "ASA",
    product: "SME",
    loan_id: "asa-sme",
    section: "প্রয়োজনীয় কাগজপত্র",
    section_en: "Required Documents",
    source_url: "https://www.asa.org.bd/programs/microfinance/",
    keywords: ["আশা", "asa", "sme", "কাগজ", "ট্রেড লাইসেন্স", "ডকুমেন্ট", "documents"],
    content:
      "আশা (ASA) SME ঋণের জন্য জাতীয় পরিচয়পত্র (NID), পাসপোর্ট সাইজ ছবি, হালনাগাদ ট্রেড লাইসেন্স, একজন জামিনদারের NID এবং দোকান ভাড়ার চুক্তিপত্র বা ব্যবসার হিসাবের খাতা জমা দিতে হয়।",
    content_en:
      "ASA SME loans require your NID, passport photos, updated Trade License, a guarantor's NID, and shop rent agreement or business cashbook.",
  },
  {
    institution: "ASA",
    product: "SME",
    loan_id: "asa-sme",
    section: "সুদের হার ও কিস্তি",
    section_en: "Interest Rate & EMI",
    source_url: "https://www.asa.org.bd/programs/microfinance/",
    keywords: ["আশা", "asa", "সুদ", "সুদের হার", "কিস্তি", "কত টাকা", "interest", "sme"],
    content:
      "আশা SME লোনে ৫০,০০০ থেকে ১০,০০,০০০ টাকা পর্যন্ত ঋণ পাওয়া যায়। বার্ষিক সুদের হার ২০% (ক্রমহ্রাসমান) এবং ১২ থেকে ৩৬ মাসের সহজ মাসিক কিস্তিতে শোধ করা যায়।",
    content_en:
      "ASA SME offers loans between ৳ 50,000 and ৳ 10,00,000 at 20% annual reducing-balance interest over 12 to 36 monthly installments.",
  },
  {
    institution: "SME Foundation",
    product: "Women Entrepreneur Gunoboti",
    loan_id: "smef-gunoboti",
    section: "যোগ্যতা ও সুদের হার",
    section_en: "Eligibility & Interest",
    source_url: "https://www.smef.gov.bd/",
    keywords: ["নারী", "উদ্যোক্তা", "এসএমই", "গুণবতী", "কম সুদ", "৬%", "women", "smef", "6%", "gunoboti"],
    content:
      "এসএমই ফাউন্ডেশনের 'গুণবতী' স্কিমে নারী উদ্যোক্তারা মাত্র ৬% বার্ষিক সুদে ৫০,০০০ থেকে ১৫,০০,০০০ টাকা পর্যন্ত লোন নিতে পারেন। এর জন্য নারী উদ্যোক্তার নামে ট্রেড লাইসেন্স, NID, ৬ মাসের ব্যাংক স্টেটমেন্ট ও ব্যবসার প্রমাণপত্র থাকতে হবে।",
    content_en:
      "Under SME Foundation's Gunoboti scheme, women entrepreneurs can access ৳ 50,000 to ৳ 15,00,000 at just 6% annual interest with a Trade License in their name, NID, 6-month bank statement, and business proof.",
  },
  {
    institution: "Bangladesh Bank",
    product: "CMSME 7% Refinance",
    loan_id: "bb-refinance-cmsme",
    section: "সুদের হার ও আবেদন প্রক্রিয়া",
    section_en: "Rate & Process",
    source_url: "https://www.bb.org.bd/en/index.php/about/sme",
    keywords: ["বাংলাদেশ ব্যাংক", "৭%", "পুনঃঅর্থায়ন", "ব্যাংক", "সরকারি", "কম সুদ", "cmsme", "bangladesh bank", "7%", "refinance"],
    content:
      "বাংলাদেশ ব্যাংকের সিএমএসএমই পুনঃঅর্থায়ন স্কিমের আওতায় তফসিলি বাণিজ্যিক ব্যাংক থেকে মাত্র ৭% বার্ষিক সুদে ১ লাখ থেকে ২৫ লাখ টাকা পর্যন্ত ব্যবসা ঋণ পাওয়া যায়। আবেদন করতে ট্রেড লাইসেন্স, NID, ৬ মাসের ব্যাংক স্টেটমেন্ট এবং ১ বছরের চলমান ব্যবসার প্রমাণ লাগবে।",
    content_en:
      "Bangladesh Bank's CMSME Refinance Scheme provides ৳ 1,00,000 to ৳ 25,00,000 at 7% annual interest via scheduled banks. Applicants need a Trade License, NID, 6-month bank statement, and 1 year of active business history.",
  },
  {
    institution: "Bangladesh Krishi Bank",
    product: "Agri & Livestock 8%",
    loan_id: "krishi-foshol",
    section: "যোগ্যতা ও কাগজপত্র",
    section_en: "Eligibility & Documents",
    source_url: "https://www.krishibank.org.bd/",
    keywords: ["কৃষি", "খামার", "গরু", "মুরগি", "ধান", "কৃষক", "৮%", "krishi", "agri", "farm", "8%"],
    content:
      "বাংলাদেশ কৃষি ব্যাংকের মাধ্যমে শস্য চাষ, মৎস্য ও দুগ্ধ/হাঁস-মুরগির খামারের জন্য ৮% বার্ষিক সুদে ১০,০০০ থেকে ৫,০০,০০০ টাকা পর্যন্ত ঋণ নেওয়া যায়। এর জন্য NID, ছবি, কৃষি কার্ড অথবা জমির খতিয়ান/বর্গা চুক্তি এবং একজন জামিনদারের NID প্রয়োজন।",
    content_en:
      "Bangladesh Krishi Bank offers 8% annual interest loans from ৳ 10,000 to ৳ 5,00,000 for crops, fisheries, dairy, and poultry farms. Required documents: NID, photo, Krishi Card or land/sharecrop deed, and guarantor NID.",
  },
];

// Deterministic reducing-balance EMI: P*r*(1+r)^n / ((1+r)^n - 1)
export function calculateEmi(principal: number, annualRatePct: number, tenureMonths: number): number {
  if (principal <= 0 || tenureMonths <= 0) return 0;
  const r = annualRatePct / 12 / 100;
  if (r === 0) {
    return Math.round((principal / tenureMonths) * 100) / 100;
  }
  const factor = Math.pow(1 + r, tenureMonths);
  const emi = (principal * r * factor) / (factor - 1);
  return Math.round(emi * 100) / 100;
}

export function calculateAffordability(
  scheme: LoanSchemeRecord,
  loanAmount: number,
  tenureMonths: number,
  monthlyIncome: number
): AffordabilityInfo {
  const emi = calculateEmi(loanAmount, scheme.interest_rate, tenureMonths);
  const burdenPct = monthlyIncome > 0 ? Math.round((emi / monthlyIncome) * 1000) / 10 : 100;

  let level: AffordabilityLevel = "safe";
  if (burdenPct > 40) level = "risky";
  else if (burdenPct > 30) level = "caution";

  let suggestion: AffordabilityInfo["suggestion"] = null;
  if (level !== "safe" && monthlyIncome > 0) {
    const targetBurden = level === "risky" ? 0.35 : 0.29;
    const maxSafeEmi = monthlyIncome * targetBurden;
    const sortedTenures = [...scheme.tenure_months].sort((a, b) => b - a);
    const longestTenure = sortedTenures[0] ?? tenureMonths;

    const longerEmi = calculateEmi(loanAmount, scheme.interest_rate, longestTenure);
    if (longerEmi / monthlyIncome <= 0.38) {
      suggestion = {
        loan_amount: loanAmount,
        tenure_months: longestTenure,
        emi: longerEmi,
      };
    } else {
      const r = scheme.interest_rate / 12 / 100;
      const factor = Math.pow(1 + r, longestTenure);
      const rawPrincipal = r === 0 ? maxSafeEmi * longestTenure : (maxSafeEmi * (factor - 1)) / (r * factor);
      const stepped = Math.max(scheme.loan_min, Math.floor(rawPrincipal / 5000) * 5000);
      const suggestedEmi = calculateEmi(stepped, scheme.interest_rate, longestTenure);
      suggestion = {
        loan_amount: stepped,
        tenure_months: longestTenure,
        emi: suggestedEmi,
      };
    }
  }

  return {
    burden_pct: burdenPct,
    level,
    suggestion,
  };
}

export function computeReadiness(requiredDocs: string[], availableDocs: string[]): {
  readiness_pct: number;
  missing_documents: string[];
} {
  if (requiredDocs.length === 0) return { readiness_pct: 100, missing_documents: [] };
  const availSet = new Set(availableDocs);
  const missing = requiredDocs.filter((docId) => !availSet.has(docId));
  const readyCount = requiredDocs.length - missing.length;
  const readiness_pct = Math.round((readyCount / requiredDocs.length) * 100);
  return { readiness_pct, missing_documents: missing };
}

export function matchLoansForProfile(params: {
  business_type: string;
  monthly_income: number;
  loan_amount: number;
  tenure_months: number;
  available_documents: string[];
  lang?: Lang;
}): LoanMatch[] {
  const { business_type, monthly_income, loan_amount, tenure_months, available_documents, lang = "bn" } = params;

  const matches: LoanMatch[] = LOAN_SCHEMES.map((scheme) => {
    const reasons: string[] = [];
    let eligible = true;

    const amountOk = loan_amount >= scheme.loan_min && loan_amount <= scheme.loan_max;
    if (amountOk) {
      reasons.push(
        lang === "en"
          ? `Requested amount (${formatTaka(loan_amount, false, "en")}) is within scheme limits`
          : `কাঙ্ক্ষিত অঙ্ক (${formatTaka(loan_amount)}) এই স্কিমের সীমার মধ্যে আছে`
      );
    } else {
      eligible = false;
      reasons.push(
        lang === "en"
          ? `Loan limit is ${formatTaka(scheme.loan_min, false, "en")} – ${formatTaka(scheme.loan_max, false, "en")}`
          : `ঋণ সীমা ${formatTaka(scheme.loan_min)} – ${formatTaka(scheme.loan_max)} (আপনার চাহিদা বাইরে)`
      );
    }

    const incomeOk = monthly_income >= scheme.min_monthly_income;
    if (incomeOk) {
      reasons.push(
        lang === "en"
          ? "Monthly income meets minimum eligibility"
          : "মাসিক আয় ন্যূনতম যোগ্যতার মধ্যে আছে"
      );
    } else {
      eligible = false;
      reasons.push(
        lang === "en"
          ? `Minimum monthly income required: ${formatTaka(scheme.min_monthly_income, false, "en")}`
          : `ন্যূনতম মাসিক আয় প্রয়োজন ${formatTaka(scheme.min_monthly_income)}`
      );
    }

    const businessOk = scheme.eligible_business_types.includes(business_type as BusinessType);
    if (businessOk) {
      reasons.push(
        lang === "en"
          ? "Your business category is eligible for this loan"
          : "আপনার ব্যবসার ধরন এই লোনের উপযুক্ত"
      );
    } else {
      eligible = false;
      reasons.push(
        lang === "en"
          ? "This scheme targets a different sector"
          : "এই স্কিমটি মূলত ভিন্ন পেশা/খাতের জন্য"
      );
    }

    const effectiveTenure = scheme.tenure_months.includes(tenure_months)
      ? tenure_months
      : scheme.tenure_months.reduce((prev, curr) =>
          Math.abs(curr - tenure_months) < Math.abs(prev - tenure_months) ? curr : prev
        );

    const emi = calculateEmi(loan_amount, scheme.interest_rate, effectiveTenure);
    const total_payable = Math.round(emi * effectiveTenure * 100) / 100;
    const affordability = calculateAffordability(scheme, loan_amount, effectiveTenure, monthly_income);
    const { readiness_pct, missing_documents } = computeReadiness(
      scheme.required_documents,
      available_documents
    );

    const explanation =
      lang === "en"
        ? eligible
          ? `${scheme.institution} ${scheme.product} offers ${scheme.interest_rate}% annual interest with ${formatTaka(emi, false, "en")}/mo over ${effectiveTenure} months. ${missing_documents.length === 0 ? "All required documents are ready." : `${missing_documents.length} document(s) still needed.`}`
          : `${scheme.institution} ${scheme.product} partially matches your profile; check the eligibility criteria above.`
        : eligible
          ? `${scheme.institution_bn}-এর ${scheme.product_bn} স্কিমে বার্ষিক ${toBanglaDigits(scheme.interest_rate)}% সুদে ${toBanglaDigits(effectiveTenure)} মাসে কিস্তি হবে ${formatTaka(emi)}। ${missing_documents.length === 0 ? "প্রয়োজনীয় সব কাগজপত্র প্রস্তুত আছে।" : `আর মাত্র ${toBanglaDigits(missing_documents.length)}টি কাগজ গুছিয়ে নিলেই আবেদন করতে পারবেন।`}`
          : `${scheme.institution_bn}-এর এই স্কিমের শর্ত আপনার বর্তমান তথ্যের সাথে আংশিক মেলে।`;

    return {
      loan_id: scheme.loan_id,
      institution: scheme.institution,
      product: scheme.product,
      loan_type: scheme.loan_type,
      interest_rate: scheme.interest_rate,
      emi,
      total_payable,
      eligible,
      reasons,
      affordability,
      readiness_pct,
      missing_documents,
      explanation,
    };
  });

  const affordOrder: Record<AffordabilityLevel, number> = { safe: 0, caution: 1, risky: 2 };

  return matches.sort((a, b) => {
    if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
    if (affordOrder[a.affordability.level] !== affordOrder[b.affordability.level]) {
      return affordOrder[a.affordability.level] - affordOrder[b.affordability.level];
    }
    if (b.readiness_pct !== a.readiness_pct) return b.readiness_pct - a.readiness_pct;
    return a.total_payable - b.total_payable;
  });
}

export function buildDocumentQuestions(
  loanIds: string[],
  answeredDocs: Record<string, DocumentStatus>,
  lang: Lang = "bn"
): DocumentQuestionItem[] {
  const selectedSchemes =
    loanIds.length > 0
      ? LOAN_SCHEMES.filter((s) => loanIds.includes(s.loan_id))
      : LOAN_SCHEMES;

  const docLoanMap = new Map<string, string[]>();
  for (const scheme of selectedSchemes) {
    for (const docId of scheme.required_documents) {
      const existing = docLoanMap.get(docId) ?? [];
      if (!existing.includes(scheme.loan_id)) {
        existing.push(scheme.loan_id);
      }
      docLoanMap.set(docId, existing);
    }
  }

  const questions: DocumentQuestionItem[] = [];
  for (const [docId, neededBy] of docLoanMap.entries()) {
    if (answeredDocs[docId]) continue;
    const master = DOCUMENTS_MASTER.find((d) => d.id === docId);
    if (!master) continue;
    questions.push({
      id: master.id,
      label: lang === "en" ? (master.label_en ?? master.label) : master.label,
      question: lang === "en" ? (master.question_en ?? master.question) : master.question,
      needed_by: neededBy,
    });
  }

  return questions.sort((a, b) => b.needed_by.length - a.needed_by.length);
}

export function compareLoanSchemes(params: {
  loan_ids: string[];
  loan_amount: number;
  tenure_months: number;
  monthly_income: number;
  available_documents: string[];
  lang?: Lang;
}): { items: CompareLoanItem[]; summary: string } {
  const { loan_ids, loan_amount, tenure_months, monthly_income, available_documents, lang = "bn" } = params;
  const schemes = loan_ids
    .map((id) => LOAN_SCHEMES.find((s) => s.loan_id === id))
    .filter((s): s is LoanSchemeRecord => Boolean(s));

  const items: CompareLoanItem[] = schemes.map((scheme) => {
    const effectiveTenure = scheme.tenure_months.includes(tenure_months)
      ? tenure_months
      : scheme.tenure_months.reduce((prev, curr) =>
          Math.abs(curr - tenure_months) < Math.abs(prev - tenure_months) ? curr : prev
        );
    const emi = calculateEmi(loan_amount, scheme.interest_rate, effectiveTenure);
    const total_payable = Math.round(emi * effectiveTenure * 100) / 100;
    const total_interest = Math.round((total_payable - loan_amount) * 100) / 100;
    const burden_pct =
      monthly_income > 0 ? Math.round((emi / monthly_income) * 1000) / 10 : 100;
    const { readiness_pct, missing_documents } = computeReadiness(
      scheme.required_documents,
      available_documents
    );
    return {
      loan_id: scheme.loan_id,
      institution: scheme.institution,
      product: scheme.product,
      interest_rate: scheme.interest_rate,
      emi,
      total_payable,
      total_interest,
      burden_pct,
      required_documents: scheme.required_documents.length,
      missing_documents,
      readiness_pct,
    };
  });

  if (items.length === 0) {
    return {
      items: [],
      summary: lang === "en" ? "Select at least 2 loans to compare." : "তুলনা করার জন্য অন্তত ২টি লোন নির্বাচন করুন।",
    };
  }

  const cheapest = [...items].sort((a, b) => a.total_payable - b.total_payable)[0];
  const fewestDocs = [...items].sort((a, b) => a.missing_documents.length - b.missing_documents.length)[0];

  const summary =
    lang === "en"
      ? `Lowest total repayment is with ${cheapest.institution} (${cheapest.product}) at ${formatTaka(cheapest.total_payable, false, "en")} total (${formatTaka(cheapest.emi, false, "en")}/mo EMI). In terms of document readiness, ${fewestDocs.institution} (${fewestDocs.product}) requires the fewest remaining papers (${fewestDocs.missing_documents.length} missing). For informational purposes only, not financial advice.`
      : `সবচেয়ে কম মোট খরচ হবে ${cheapest.institution} (${cheapest.product})-এ (মোট পরিশোধ ${formatTaka(cheapest.total_payable)}, মাসিক কিস্তি ${formatTaka(cheapest.emi)})। কাগজপত্রের প্রস্তুতির দিক থেকে ${fewestDocs.institution} (${fewestDocs.product}) সবচেয়ে সহজ (বাকি ${toBanglaDigits(fewestDocs.missing_documents.length)}টি কাগজ)। তথ্যটি শুধু জানার জন্য, আর্থিক পরামর্শ নয়।`;

  return { items, summary };
}

const BANGLA_TO_ASCII: Record<string, string> = {
  "০": "0",
  "১": "1",
  "২": "2",
  "৩": "3",
  "৪": "4",
  "৫": "5",
  "৬": "6",
  "৭": "7",
  "৮": "8",
  "৯": "9",
};

const WORD_NUMBERS: Record<string, number> = {
  এক: 1,
  দুই: 2,
  তিন: 3,
  চার: 4,
  পাঁচ: 5,
  ছয়: 6,
  সাত: 7,
  আট: 8,
  নয়: 9,
  দশ: 10,
  বারো: 12,
  পনেরো: 15,
  বিশ: 20,
  পঁচিশ: 25,
  ত্রিশ: 30,
  চল্লিশ: 40,
  পঞ্চাশ: 50,
  ষাট: 60,
  আশি: 80,
};

function normaliseBanglaText(text: string): string {
  return text.replace(/[০-৯]/g, (d) => BANGLA_TO_ASCII[d] ?? d);
}

function parseScaledNumber(segment: string): number | null {
  const norm = normaliseBanglaText(segment);
  const numMatch = norm.match(/(\d+(?:\.\d+)?)\s*(লাখ|লক্ষ|হাজার|k|lakh|lac|thousand)?/i);
  if (numMatch) {
    const base = parseFloat(numMatch[1]);
    const unit = (numMatch[2] ?? "").toLowerCase();
    if (unit === "লাখ" || unit === "লক্ষ" || unit === "lakh" || unit === "lac") return Math.round(base * 100000);
    if (unit === "হাজার" || unit === "k" || unit === "thousand") return Math.round(base * 1000);
    return Math.round(base);
  }
  for (const [word, val] of Object.entries(WORD_NUMBERS)) {
    if (norm.includes(`${word} লাখ`) || norm.includes(`${word} লক্ষ`)) return val * 100000;
    if (norm.includes(`${word} হাজার`)) return val * 1000;
  }
  return null;
}

export function extractProfileFromBanglaText(message: string): {
  profile: UserProfileInput;
  missing_fields: Array<"business_type" | "monthly_income" | "loan_amount" | "tenure_months">;
  follow_up: string | null;
} {
  const text = normaliseBanglaText(message.toLowerCase());

  let business_type: BusinessType | null = null;
  if (/(মুদি|দোকান|স্টোর|grocery|shop|retail|বিক্রি)/.test(text)) business_type = "grocery";
  else if (/(দর্জি|টেইলার|সেলাই|বুটিক|পোশাক|tailor|boutique)/.test(text)) business_type = "tailoring";
  else if (/(খামার|গরু|ছাগল|মুরগি|হাঁস|মৎস্য|ডেইরি|poultry|dairy|farm)/.test(text)) business_type = "dairy_poultry";
  else if (/(কৃষি|ধান|সবজি|ফসল|চাষ|জমি|agri|crop)/.test(text)) business_type = "agriculture";
  else if (/(নারী|মহিলা|হস্তশিল্প|নকশিকাঁথা|পণ্য|women|craft)/.test(text)) business_type = "women_craft";
  else if (/(ব্যবসা|ট্রেড|কারখানা|ওয়ার্কশপ|সেলুন|trade|business)/.test(text)) business_type = "small_trade";

  let monthly_income: number | null = null;
  const incomePattern =
    /(?:মাসে|মাসিক|আয়|ইনকাম|লাভ|রোজগার|income|earn)[^\d০-৯]*([\d০-৯]+(?:\.[\d০-৯]+)?\s*(?:লাখ|লক্ষ|হাজার|k|lakh|lac|thousand)?|(?:দশ|বিশ|পঁচিশ|ত্রিশ|চল্লিশ|পঞ্চাশ|ষাট)\s*(?:হাজার|লাখ|লক্ষ))|([\d০-৯]+\s*(?:হাজার|লাখ|লক্ষ|k))\s*(?:টাকা\s*)?(?:আয়|ইনকাম|income)/i;
  const incomeMatch = message.match(incomePattern);
  if (incomeMatch) {
    monthly_income = parseScaledNumber(incomeMatch[1] || incomeMatch[2] || "");
  }

  let loan_amount: number | null = null;
  const loanPattern =
    /([\d০-৯]+(?:\.[\d০-৯]+)?\s*(?:লাখ|লক্ষ|হাজার|k|lakh|lac|thousand)?|(?:এক|দুই|তিন|চার|পাঁচ|দশ|বিশ|পঞ্চাশ)\s*(?:লাখ|লক্ষ|হাজার))\s*(?:টাকা|টাকার|bdt)?\s*(?:লোন|ঋণ|লাগবে|দরকার|চাই|নেব|নিতে|loan|need)/i;
  const loanMatch = message.match(loanPattern);
  if (loanMatch) {
    loan_amount = parseScaledNumber(loanMatch[1] || "");
  } else {
    const altLoan = message.match(/(?:লোন|ঋণ|loan)\s*(?:চাই|লাগবে|দরকার|of|need)?[^\d০-৯]*([\d০-৯]+\s*(?:লাখ|লক্ষ|হাজার|k|lakh)?)/i);
    if (altLoan) loan_amount = parseScaledNumber(altLoan[1] || "");
  }

  let tenure_months: number | null = null;
  const yearMatch = text.match(/(\d+|এক|দুই|তিন)\s*(?:বছর|year|years|yr)/);
  const monthMatch = text.match(/(\d+|ছয়|বারো|আঠারো|চব্বিশ|ছত্রিশ)\s*(?:মাস|month|months|mo)/);
  if (yearMatch) {
    const raw = yearMatch[1];
    const yrs = WORD_NUMBERS[raw] ?? parseInt(raw, 10);
    if (!Number.isNaN(yrs)) tenure_months = yrs * 12;
  } else if (monthMatch) {
    const raw = monthMatch[1];
    const wordMap: Record<string, number> = { ছয়: 6, বারো: 12, আঠারো: 18, চব্বিশ: 24, ছত্রিশ: 36 };
    const mos = wordMap[raw] ?? parseInt(raw, 10);
    if (!Number.isNaN(mos)) tenure_months = mos;
  }

  const missing_fields: Array<"business_type" | "monthly_income" | "loan_amount" | "tenure_months"> = [];
  if (!business_type) missing_fields.push("business_type");
  if (!monthly_income) missing_fields.push("monthly_income");
  if (!loan_amount) missing_fields.push("loan_amount");
  if (!tenure_months) missing_fields.push("tenure_months");

  let follow_up: string | null = null;
  if (missing_fields.includes("business_type")) {
    follow_up = "আপনার ব্যবসার ধরন কী (যেমন: মুদি দোকান, দর্জি, খামার বা কৃষি)?";
  } else if (missing_fields.includes("monthly_income")) {
    follow_up = "আপনার মাসে আনুমানিক কত টাকা আয় হয়?";
  } else if (missing_fields.includes("loan_amount")) {
    follow_up = "আপনার কত টাকার লোন প্রয়োজন?";
  } else if (missing_fields.includes("tenure_months")) {
    follow_up = "কত মাসে লোন শোধ করতে চান (যেমন: ১২ বা ২৪ মাস)?";
  }

  return {
    profile: { business_type, monthly_income, loan_amount, tenure_months },
    missing_fields,
    follow_up,
  };
}

interface SessionRecord {
  session_id: string;
  profile: UserProfileInput;
  documents: Record<string, DocumentStatus>;
  selected_loan_id: string | null;
  chat_turns: Array<{ user: string; rewritten: string }>;
}

const globalStores = globalThis as typeof globalThis & {
  __rinbondhuSessions?: Map<string, SessionRecord>;
  __rinbondhuLeads?: StoredLead[];
  __rinbondhuReports?: CustomerReport[];
};

const sessionStore: Map<string, SessionRecord> =
  globalStores.__rinbondhuSessions ?? (globalStores.__rinbondhuSessions = new Map<string, SessionRecord>());

export function getOrCreateSession(sessionId: string): SessionRecord {
  const existing = sessionStore.get(sessionId);
  if (existing) return existing;
  const fresh: SessionRecord = {
    session_id: sessionId,
    profile: {
      business_type: null,
      monthly_income: null,
      loan_amount: null,
      tenure_months: null,
    },
    documents: {},
    selected_loan_id: null,
    chat_turns: [],
  };
  sessionStore.set(sessionId, fresh);
  return fresh;
}

export function computeSessionReadinessMap(availableDocs: string[]): Record<string, number> {
  const map: Record<string, number> = {};
  for (const scheme of LOAN_SCHEMES) {
    map[scheme.loan_id] = computeReadiness(scheme.required_documents, availableDocs).readiness_pct;
  }
  return map;
}

interface StoredLead extends LeadSummary {
  session_id: string;
}

const INITIAL_LEADS: StoredLead[] = [
  {
    id: "ld-1001",
    session_id: "seed-1",
    name: "মোঃ করিম উদ্দিন",
    district: "বগুড়া",
    loan_id: "asa-sme",
    institution: "ASA",
    product: "SME",
    loan_amount: 150000,
    eligibility_score: 94,
    document_readiness: 80,
    contact_mode: "bank_contact",
    status: "new",
    created_at: "2026-12-01T10:15:00Z",
  },
  {
    id: "ld-1002",
    session_id: "seed-2",
    name: "সালমা আক্তার",
    district: "গাজীপুর",
    loan_id: "smef-gunoboti",
    institution: "SME Foundation",
    product: "Women Entrepreneur Gunoboti",
    loan_amount: 200000,
    eligibility_score: 98,
    document_readiness: 100,
    contact_mode: "bank_contact",
    status: "contacted",
    created_at: "2026-12-01T14:40:00Z",
  },
  {
    id: "ld-1003",
    session_id: "seed-3",
    name: "মোসাঃ রহিমা বেগম",
    district: "রংপুর",
    loan_id: "brac-dabi",
    institution: "BRAC",
    product: "Dabi",
    loan_amount: 80000,
    eligibility_score: 91,
    document_readiness: 75,
    contact_mode: "bank_contact",
    status: "approved",
    created_at: "2026-11-30T09:20:00Z",
  },
  {
    id: "ld-1004",
    session_id: "seed-4",
    name: "স্ব-ভিজিট (বেনামী)",
    district: "কুমিল্লা",
    loan_id: "bb-refinance-cmsme",
    institution: "Bangladesh Bank",
    product: "CMSME 7% Refinance",
    loan_amount: 300000,
    eligibility_score: 88,
    document_readiness: 80,
    contact_mode: "self_visit",
    status: "new",
    created_at: "2026-12-02T07:50:00Z",
  },
  {
    id: "ld-1005",
    session_id: "seed-5",
    name: "আব্দুল হাকিম",
    district: "দিনাজপুর",
    loan_id: "krishi-foshol",
    institution: "Bangladesh Krishi Bank",
    product: "Agri & Livestock 8%",
    loan_amount: 120000,
    eligibility_score: 95,
    document_readiness: 100,
    contact_mode: "bank_contact",
    status: "new",
    created_at: "2026-12-02T08:30:00Z",
  },
  {
    id: "ld-1006",
    session_id: "seed-6",
    name: "জহিরুল ইসলাম",
    district: "ঢাকা",
    loan_id: "bb-refinance-cmsme",
    institution: "Bangladesh Bank",
    product: "CMSME 7% Refinance",
    loan_amount: 450000,
    eligibility_score: 92,
    document_readiness: 85,
    contact_mode: "bank_contact",
    status: "contacted",
    created_at: "2026-12-03T11:10:00Z",
  },
  {
    id: "ld-1007",
    session_id: "seed-7",
    name: "নাসরিন সুলতানা",
    district: "চট্টগ্রাম",
    loan_id: "smef-gunoboti",
    institution: "SME Foundation",
    product: "Women Entrepreneur Gunoboti",
    loan_amount: 250000,
    eligibility_score: 96,
    document_readiness: 100,
    contact_mode: "bank_contact",
    status: "approved",
    created_at: "2026-12-03T15:25:00Z",
  },
  {
    id: "ld-1008",
    session_id: "seed-8",
    name: "তানভীর আহমেদ",
    district: "রাজশাহী",
    loan_id: "asa-sme",
    institution: "ASA",
    product: "SME",
    loan_amount: 180000,
    eligibility_score: 89,
    document_readiness: 75,
    contact_mode: "self_visit",
    status: "new",
    created_at: "2026-12-04T06:45:00Z",
  },
  {
    id: "ld-1009",
    session_id: "seed-9",
    name: "ফরিদা ইয়াসমিন",
    district: "সিলেট",
    loan_id: "smef-gunoboti",
    institution: "SME Foundation",
    product: "Women Entrepreneur Gunoboti",
    loan_amount: 300000,
    eligibility_score: 93,
    document_readiness: 90,
    contact_mode: "bank_contact",
    status: "contacted",
    created_at: "2026-12-04T09:15:00Z",
  },
  {
    id: "ld-1010",
    session_id: "seed-10",
    name: "শফিকুল আলম",
    district: "খুলনা",
    loan_id: "brac-dabi",
    institution: "BRAC",
    product: "Dabi",
    loan_amount: 90000,
    eligibility_score: 87,
    document_readiness: 80,
    contact_mode: "self_visit",
    status: "approved",
    created_at: "2026-11-18T10:00:00Z",
  },
  {
    id: "ld-1011",
    session_id: "seed-11",
    name: "রোকসানা পারভীন",
    district: "বগুড়া",
    loan_id: "brac-dabi",
    institution: "BRAC",
    product: "Dabi",
    loan_amount: 100000,
    eligibility_score: 90,
    document_readiness: 100,
    contact_mode: "bank_contact",
    status: "approved",
    created_at: "2026-11-22T12:30:00Z",
  },
  {
    id: "ld-1012",
    session_id: "seed-12",
    name: "মাহবুবুর রহমান",
    district: "ময়মনসিংহ",
    loan_id: "krishi-foshol",
    institution: "Bangladesh Krishi Bank",
    product: "Agri & Livestock 8%",
    loan_amount: 140000,
    eligibility_score: 91,
    document_readiness: 90,
    contact_mode: "bank_contact",
    status: "contacted",
    created_at: "2026-11-26T16:10:00Z",
  },
];

const leadsStore: StoredLead[] =
  globalStores.__rinbondhuLeads ?? (globalStores.__rinbondhuLeads = [...INITIAL_LEADS]);

export function listLeads(filters?: {
  institution?: string;
  status?: string;
  contact_mode?: string;
}): LeadSummary[] {
  return leadsStore
    .filter((lead) => {
      if (filters?.institution && filters.institution !== "all" && lead.institution !== filters.institution) {
        return false;
      }
      if (filters?.status && filters.status !== "all" && lead.status !== filters.status) {
        return false;
      }
      if (
        filters?.contact_mode &&
        filters.contact_mode !== "all" &&
        lead.contact_mode !== filters.contact_mode
      ) {
        return false;
      }
      return true;
    })
    .map(({ session_id: _omit, ...summary }) => {
      void _omit;
      return summary;
    });
}

export function addLead(input: {
  contact_mode: ContactMode;
  session_id: string;
  name?: string;
  district?: string;
  loan_id: string;
  loan_amount?: number;
  documents_ready?: string[];
}): StoredLead {
  const scheme = LOAN_SCHEMES.find((s) => s.loan_id === input.loan_id) ?? LOAN_SCHEMES[0];
  const readyCount = input.documents_ready?.length ?? 0;
  const readiness =
    scheme.required_documents.length > 0
      ? Math.min(100, Math.round((readyCount / scheme.required_documents.length) * 100))
      : 100;

  const newLead: StoredLead = {
    id: `ld-${Math.floor(1006 + Math.random() * 8990)}`,
    session_id: input.session_id,
    name: input.contact_mode === "bank_contact" ? input.name?.trim() || "আবেদনকারী" : "স্ব-ভিজিট (বেনামী)",
    district: input.district?.trim() || "ঢাকা",
    loan_id: scheme.loan_id,
    institution: scheme.institution,
    product: scheme.product,
    loan_amount: input.loan_amount ?? scheme.loan_min,
    eligibility_score: 90,
    document_readiness: readiness,
    contact_mode: input.contact_mode,
    status: "new",
    created_at: new Date().toISOString(),
  };

  leadsStore.unshift(newLead);
  return newLead;
}

export function updateLeadStatus(leadId: string, status: LeadStatus): LeadSummary | null {
  const target = leadsStore.find((l) => l.id === leadId);
  if (!target) return null;
  target.status = status;
  const { session_id: _omit, ...summary } = target;
  void _omit;
  return summary;
}

export function getLeadById(leadId: string): StoredLead | undefined {
  return leadsStore.find((l) => l.id === leadId);
}

const INITIAL_REPORTS: CustomerReport[] = [
  {
    id: "rp-1001",
    session_id: "seed-customer-1",
    reporter_email: "customer@rinbondhu.bd",
    reporter_name: "রহিম স্টোর (গ্রাহক)",
    district: "ঢাকা",
    loan_id: "brac-dabi",
    institution: "BRAC",
    product: "Dabi",
    category: "branch_delay",
    subject: "শাখায় কাগজ জমা দেওয়ার পর এখনো কল পাইনি",
    details:
      "গত সোমবার ট্রেড লাইসেন্স ও NID কপি প্রস্তুত করে আবেদন অনুরোধ পাঠিয়েছিলাম, এখনো শাখা থেকে কেউ যোগাযোগ করেননি।",
    status: "in_review",
    admin_note: "মিরপুর শাখার মাঠকর্মীকে জানানো হয়েছে; আগামী কর্মদিবসে আপনার সাথে যোগাযোগ করা হবে।",
    created_at: "2026-12-01T09:30:00Z",
    updated_at: "2026-12-02T11:15:00Z",
  },
  {
    id: "rp-1002",
    session_id: "seed-customer-1",
    reporter_email: "customer@rinbondhu.bd",
    reporter_name: "রহিম স্টোর (গ্রাহক)",
    district: "ঢাকা",
    loan_id: "bb-refinance-cmsme",
    institution: "Bangladesh Bank",
    product: "CMSME 7% Refinance",
    category: "document_help",
    subject: "৬ মাসের ব্যাংক স্টেটমেন্ট ছাড়া আবেদন করা যাবে কিনা",
    details:
      "আমার দোকানের দৈনিক হিসাবের খাতা আছে কিন্তু ব্যাংক অ্যাকাউন্ট নতুন—কত দিনের স্টেটমেন্ট লাগবে জানতে চাই।",
    status: "resolved",
    admin_note:
      "৭% পুনঃঅর্থায়ন ঋণের জন্য কমপক্ষে ৬ মাসের ব্যাংক স্টেটমেন্ট প্রয়োজন; বিকল্প হিসেবে ব্র্যাক দাবি বা আশা এসএমই স্কিমে দোকান হিসাবের খাতা দিয়ে আবেদন করতে পারেন।",
    created_at: "2026-11-29T13:10:00Z",
    updated_at: "2026-11-30T16:40:00Z",
  },
  {
    id: "rp-1003",
    session_id: "seed-report-3",
    reporter_name: "নাসরিন আক্তার",
    district: "গাজীপুর",
    loan_id: "smef-gunoboti",
    institution: "SME Foundation",
    product: "Women Entrepreneur Gunoboti",
    category: "hidden_fee",
    subject: "বাইরের এক ব্যক্তি ফরম পূরণের জন্য আলাদা টাকা দাবি করেছে",
    details:
      "শাখার বাইরে একজন মধ্যস্থতাকারী নারী উদ্যোক্তা ঋণের ফরম করে দেওয়ার কথা বলে ১,০০০ টাকা চেয়েছেন।",
    status: "new",
    created_at: "2026-12-02T10:05:00Z",
    updated_at: "2026-12-02T10:05:00Z",
  },
  {
    id: "rp-1004",
    session_id: "seed-report-4",
    reporter_name: "মোঃ সোহেল রানা",
    district: "বগুড়া",
    loan_id: "asa-sme",
    institution: "ASA",
    product: "SME",
    category: "wrong_info",
    subject: "২৪ মাস মেয়াদে কিস্তি ও প্রসেসিং ফি সম্পর্কে স্পষ্ট তথ্য চাই",
    details:
      "স্থানীয় শাখায় প্রসেসিং ফি সম্পর্কে ভিন্ন তথ্য দেওয়া হয়েছে; সঠিক নিয়ম জানলে উপকার হয়।",
    status: "in_review",
    admin_note: "বগুড়া আঞ্চলিক অফিস থেকে সর্বশেষ সার্ভিস চার্জ চার্ট যাচাই করা হচ্ছে।",
    created_at: "2026-12-01T15:20:00Z",
    updated_at: "2026-12-02T08:45:00Z",
  },
  {
    id: "rp-1005",
    session_id: "seed-report-5",
    reporter_name: "ফরিদ আহমেদ",
    district: "দিনাজপুর",
    loan_id: "krishi-foshol",
    institution: "Bangladesh Krishi Bank",
    product: "Agri & Livestock 8%",
    category: "document_help",
    subject: "কৃষি উপকরণ কার্ড হারিয়ে গেছে, বিকল্প কী কাগজ লাগবে?",
    details:
      "আমার জমির খতিয়ান ও NID আছে, কিন্তু কৃষি কার্ড খুঁজে পাচ্ছি না। শাখায় গেলে কোন কাগজ নেব?",
    status: "resolved",
    admin_note: "জমির খতিয়ান/বর্গা চুক্তির সাথে ইউনিয়ন কৃষি অফিসারের প্রত্যয়নপত্র নিলেই চলবে।",
    created_at: "2026-11-28T11:00:00Z",
    updated_at: "2026-11-29T10:20:00Z",
  },
];

const reportsStore: CustomerReport[] =
  globalStores.__rinbondhuReports ??
  (globalStores.__rinbondhuReports = [...INITIAL_REPORTS]);

export function listReports(filters?: {
  institution?: string;
  status?: string;
  category?: string;
  session_id?: string;
  reporter_email?: string;
}): CustomerReport[] {
  const emailFilter = filters?.reporter_email?.trim().toLowerCase();
  const sessionFilter = filters?.session_id?.trim();

  return reportsStore.filter((report) => {
    if (filters?.institution && filters.institution !== "all" && report.institution !== filters.institution) {
      return false;
    }
    if (filters?.status && filters.status !== "all" && report.status !== filters.status) {
      return false;
    }
    if (filters?.category && filters.category !== "all" && report.category !== filters.category) {
      return false;
    }
    if (emailFilter && sessionFilter) {
      const matchesEmail = report.reporter_email?.toLowerCase() === emailFilter;
      const matchesSession = report.session_id === sessionFilter;
      if (!matchesEmail && !matchesSession) return false;
    } else if (emailFilter) {
      if (report.reporter_email?.toLowerCase() !== emailFilter) return false;
    } else if (sessionFilter) {
      if (report.session_id !== sessionFilter) return false;
    }
    return true;
  });
}

export function addReport(input: {
  session_id: string;
  reporter_email?: string;
  reporter_name: string;
  district: string;
  loan_id: string;
  category: ReportCategory;
  subject: string;
  details: string;
}): CustomerReport {
  const scheme = LOAN_SCHEMES.find((s) => s.loan_id === input.loan_id) ?? LOAN_SCHEMES[0];
  const now = new Date().toISOString();
  const created: CustomerReport = {
    id: `rp-${Math.floor(1006 + Math.random() * 8990)}`,
    session_id: input.session_id.trim() || "default-session",
    reporter_email: input.reporter_email?.trim().toLowerCase() || undefined,
    reporter_name: input.reporter_name.trim() || "গ্রাহক",
    district: input.district.trim() || "ঢাকা",
    loan_id: scheme.loan_id,
    institution: scheme.institution,
    product: scheme.product,
    category: input.category,
    subject: input.subject.trim(),
    details: input.details.trim(),
    status: "new",
    created_at: now,
    updated_at: now,
  };
  reportsStore.unshift(created);
  return created;
}

export function updateReport(
  reportId: string,
  status: ReportStatus,
  adminNote?: string
): CustomerReport | null {
  const target = reportsStore.find((r) => r.id === reportId);
  if (!target) return null;
  target.status = status;
  if (typeof adminNote === "string") {
    target.admin_note = adminNote.trim() || undefined;
  }
  target.updated_at = new Date().toISOString();
  return target;
}

export function inferLoanIdsFromChat(
  sources: Array<{ institution: string; product: string }> = [],
  text = ""
): string[] {
  const matched = new Set<string>();
  const lowerText = text.toLowerCase();

  for (const src of sources) {
    const inst = src.institution.toLowerCase();
    const prod = src.product.toLowerCase();
    for (const scheme of LOAN_SCHEMES) {
      const schemeInst = scheme.institution.toLowerCase();
      const schemeProd = scheme.product.toLowerCase();
      if (
        (inst && (schemeInst.includes(inst) || inst.includes(schemeInst))) ||
        (prod && (schemeProd.includes(prod) || prod.includes(schemeProd)))
      ) {
        matched.add(scheme.loan_id);
      }
    }
  }

  const keywordRules: Array<{ loanId: string; pattern: RegExp }> = [
    { loanId: "brac-dabi", pattern: /(ব্র্যাক|brac|দাবি|dabi)/i },
    { loanId: "asa-sme", pattern: /(আশা|\basa\b)/i },
    {
      loanId: "smef-gunoboti",
      pattern: /(এসএমই|smef|গুণবতী|gunoboti|নারী উদ্যোক্তা|women entrepreneur)/i,
    },
    {
      loanId: "bb-refinance-cmsme",
      pattern: /(বাংলাদেশ ব্যাংক|bangladesh bank|সিএমএসএমই|cmsme|পুনঃঅর্থায়ন|refinance|7%|৭%)/i,
    },
    {
      loanId: "krishi-foshol",
      pattern: /(কৃষি|krishi|খামার|পোল্ট্রি|হাঁস-মুরগি|livestock|agri|8%|৮%)/i,
    },
  ];

  for (const rule of keywordRules) {
    if (rule.pattern.test(lowerText)) {
      matched.add(rule.loanId);
    }
  }

  return Array.from(matched);
}

export function answerPolicyQuestion(
  rawMessage: string,
  sessionId: string,
  lang: Lang = "bn"
): {
  answer: string;
  sources: SourceCitation[];
  provider: "groq" | "gemini";
  rewritten_query: string | null;
  suggestions: string[];
} {
  const session = getOrCreateSession(sessionId);
  const trimmed = rawMessage.trim();
  let rewritten_query: string | null = null;
  let effectiveQuery = trimmed;

  const hasInstitution = /(ব্র্যাক|brac|আশা|asa|এসএমই|smef|বাংলাদেশ ব্যাংক|bangladesh bank|কৃষি|krishi|গুণবতী|gunoboti)/i.test(trimmed);
  if (!hasInstitution && session.chat_turns.length > 0) {
    const lastTurn = session.chat_turns[session.chat_turns.length - 1];
    const prevInst = lastTurn.rewritten.match(/(ব্র্যাক|আশা|এসএমই ফাউন্ডেশন|বাংলাদেশ ব্যাংক|কৃষি ব্যাংক|BRAC|ASA|SME Foundation|Bangladesh Bank|Krishi Bank)/i);
    if (prevInst) {
      rewritten_query = lang === "en" ? `${prevInst[1]} loan: ${trimmed}` : `${prevInst[1]} লোনের ${trimmed}`;
      effectiveQuery = rewritten_query;
    }
  }

  const queryLower = effectiveQuery.toLowerCase();
  const scored = POLICY_CHUNKS.map((chunk) => {
    let score = 0;
    for (const kw of chunk.keywords) {
      if (queryLower.includes(kw.toLowerCase())) {
        score += kw.length > 3 ? 3 : 1.5;
      }
    }
    return { chunk, score };
  })
    .filter((item) => item.score >= 1.5)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  session.chat_turns.push({ user: trimmed, rewritten: effectiveQuery });
  if (session.chat_turns.length > 3) {
    session.chat_turns.shift();
  }

  if (scored.length === 0) {
    return {
      answer:
        lang === "en"
          ? "I do not have verified policy information on this topic. Please contact the relevant bank or NGO directly.\n\nFor informational purposes only, not financial advice."
          : "এই বিষয়ে আমার কাছে যাচাইকৃত তথ্য নেই। অনুগ্রহ করে সংশ্লিষ্ট প্রতিষ্ঠানে যোগাযোগ করুন।\n\nতথ্যটি শুধু জানার জন্য, আর্থিক পরামর্শ নয়।",
      sources: [],
      provider: "groq",
      rewritten_query,
      suggestions:
        lang === "en"
          ? [
              "What documents are required for BRAC Dabi loan?",
              "How do women entrepreneurs get the 6% SME Foundation loan?",
              "What are the terms for Bangladesh Bank 7% CMSME loan?",
            ]
          : [
              "ব্র্যাক দাবি লোনের জন্য কী কী কাগজ লাগে?",
              "নারী উদ্যোক্তাদের জন্য ৬% সুদের লোন কীভাবে পাব?",
              "বাংলাদেশ ব্যাংকের ৭% সিএমএসএমই লোনের শর্ত কী?",
            ],
    };
  }

  const topChunks = scored.map((s) => s.chunk);
  const bodyLines = topChunks.map((c) =>
    lang === "en"
      ? `${c.content_en} [${c.institution} – ${c.product}]`
      : `${c.content} [${c.institution} – ${c.product}]`
  );
  const disclaimerLine =
    lang === "en"
      ? "For informational purposes only, not financial advice. Banks verify original documents."
      : "তথ্যটি শুধু জানার জন্য, আর্থিক পরামর্শ নয়। মূল কাগজ ব্যাংক যাচাই করবে।";
  const answer = `${bodyLines.join("\n\n")}\n\n${disclaimerLine}`;

  const sources: SourceCitation[] = topChunks.map((c) => ({
    institution: c.institution,
    product: c.product,
    section: lang === "en" ? c.section_en : c.section,
    source_url: c.source_url,
  }));

  const coveredSections = new Set(topChunks.map((c) => c.section));
  const primary = topChunks[0];
  const suggestions: string[] = [];
  if (!coveredSections.has("প্রয়োজনীয় কাগজপত্র")) {
    suggestions.push(
      lang === "en"
        ? `What documents are needed for ${primary.institution} ${primary.product}?`
        : `${primary.institution} ${primary.product} লোনের জন্য কী কাগজ লাগে?`
    );
  }
  if (!coveredSections.has("সুদের হার ও কিস্তি")) {
    suggestions.push(
      lang === "en"
        ? `What is the interest rate and EMI for ${primary.institution} ${primary.product}?`
        : `${primary.institution} ${primary.product} লোনে সুদের হার ও কিস্তি কেমন?`
    );
  }
  suggestions.push(
    lang === "en"
      ? "Which loan is best suited for my business?"
      : "আমার ব্যবসার জন্য কোন লোনটি সবচেয়ে উপযুক্ত হবে?"
  );

  return {
    answer,
    sources,
    provider: "groq",
    rewritten_query,
    suggestions: suggestions.slice(0, 3),
  };
}
