"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, RefreshCw, Search, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { api } from "@/lib/api";
import {
  BD_DISTRICTS,
  formatBanglaDate,
  formatDigits,
  formatPercent,
  formatTaka,
  getContactModeLabel,
  getLeadStatusLabel,
} from "@/lib/format";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/i18n";
import { listLeads, LOAN_SCHEMES } from "@/lib/policy-store";
import {
  loadLeadStatusOverrides,
  loadSubmittedLeads,
  saveLeadStatusOverride,
} from "@/lib/session";
import type { LeadStatus, LeadSummary } from "@/lib/types";

const INSTITUTIONS = [
  "all",
  "BRAC",
  "ASA",
  "SME Foundation",
  "Bangladesh Bank",
  "Bangladesh Krishi Bank",
];

function mergeLeadsWithLocal(
  baseLeads: LeadSummary[],
  filters: { institution: string; status: string; contact_mode: string }
): LeadSummary[] {
  const overrides = loadLeadStatusOverrides();
  const localSubmitted = loadSubmittedLeads();
  const byId = new Map<string, LeadSummary>();

  for (const item of [...localSubmitted, ...baseLeads]) {
    if (!byId.has(item.id)) {
      byId.set(item.id, {
        ...item,
        status: overrides[item.id] ?? item.status,
      });
    }
  }

  return Array.from(byId.values()).filter((lead) => {
    if (filters.institution !== "all" && lead.institution !== filters.institution) {
      return false;
    }
    if (filters.status !== "all" && lead.status !== filters.status) {
      return false;
    }
    if (filters.contact_mode !== "all" && lead.contact_mode !== filters.contact_mode) {
      return false;
    }
    return true;
  });
}

export default function LenderDashboardPage() {
  const { lang, t } = useLanguage();
  const { isAdmin } = useAuth();
  const [institution, setInstitution] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [contactModeFilter, setContactModeFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [leads, setLeads] = useState<LeadSummary[]>(() => listLeads());
  const [refreshing, setRefreshing] = useState(false);

  const fetchLeads = useCallback(
    async (manual = false) => {
      if (!isAdmin) return;
      if (manual) setRefreshing(true);
      const filters = {
        institution,
        status: statusFilter,
        contact_mode: contactModeFilter,
      };
      try {
        const res = await api.listLeads(filters);
        setLeads(mergeLeadsWithLocal(res.leads, filters));
      } catch {
        setLeads(mergeLeadsWithLocal(listLeads(filters), filters));
        if (manual) {
          toast.error(t("সার্ভার থেকে হালনাগাদ আনা যায়নি, স্থানীয় তালিকা দেখানো হচ্ছে।", "Could not reach server; showing local records."));
        }
      } finally {
        if (manual) setRefreshing(false);
      }
    },
    [isAdmin, institution, statusFilter, contactModeFilter, t]
  );

  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    const filters = {
      institution,
      status: statusFilter,
      contact_mode: contactModeFilter,
    };
    api
      .listLeads(filters)
      .then((res) => {
        if (!active) return;
        setLeads(mergeLeadsWithLocal(res.leads, filters));
      })
      .catch(() => {
        if (!active) return;
        setLeads(mergeLeadsWithLocal(listLeads(filters), filters));
      });
    return () => {
      active = false;
    };
  }, [isAdmin, institution, statusFilter, contactModeFilter]);

  const localizeDistrict = useCallback(
    (district: string) => {
      const match = BD_DISTRICTS.find(
        (d) => d.bn === district || d.en.toLowerCase() === district.toLowerCase()
      );
      if (!match) return district;
      return lang === "en" ? match.en : match.bn;
    },
    [lang]
  );

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter(
      (l) =>
        l.name.toLowerCase().includes(q) ||
        l.district.toLowerCase().includes(q) ||
        localizeDistrict(l.district).toLowerCase().includes(q) ||
        l.product.toLowerCase().includes(q) ||
        l.institution.toLowerCase().includes(q)
    );
  }, [leads, searchQuery, localizeDistrict]);

  const metrics = useMemo(() => {
    const total = leads.length;
    const bankContacts = leads.filter((l) => l.contact_mode === "bank_contact").length;
    const selfVisits = leads.filter((l) => l.contact_mode === "self_visit").length;
    const avgReadiness =
      total > 0
        ? Math.round(leads.reduce((acc, l) => acc + l.document_readiness, 0) / total)
        : 0;
    return { total, bankContacts, selfVisits, avgReadiness };
  }, [leads]);

  const handleStatusChange = async (leadId: string, newStatus: LeadStatus) => {
    saveLeadStatusOverride(leadId, newStatus);
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status: newStatus } : l))
    );
    const label = getLeadStatusLabel(newStatus, lang);
    try {
      const res = await api.updateLeadStatus(leadId, newStatus);
      setLeads((prev) => prev.map((l) => (l.id === leadId ? res.lead : l)));
    } catch {
      // Local override already persisted for serverless cold-start cases
    }
    toast.success(
      t(`স্ট্যাটাস "${label}" হিসেবে আপডেট হয়েছে।`, `Status updated to "${label}".`)
    );
  };

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 space-y-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-primary">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-medium text-slate-500">
                {t("সুরক্ষিত পোর্টাল · শুধুমাত্র অ্যাডমিন", "Restricted Portal · Admin Only")}
              </p>
              <h1 className="text-xl font-bold text-slate-900">
                {t("ফিল্ড পোর্টালে প্রবেশের জন্য অ্যাডমিন সাইন ইন প্রয়োজন", "Admin Sign-In Required for Field Portal")}
              </h1>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-600">
            {t(
              "যাচাইকৃত ঋণগ্রহীতা লিড ড্যাশবোর্ড শুধুমাত্র ব্যাংক ও এনজিও অ্যাডমিনদের জন্য নির্ধারিত। সাধারণ গ্রাহকরা এই অংশ দেখতে পারবেন না।",
              "The Verified Borrower Lead Dashboard is restricted to authorized bank/NGO Admin accounts. Regular customer accounts cannot view lead queues."
            )}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/signin?next=/lender"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-5 text-xs font-semibold text-white hover:bg-emerald-800 transition-colors"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>{t("অ্যাডমিন সাইন ইন পাতায় যান", "Sign In as Admin")}</span>
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("কিস্তি ও যোগ্যতা ড্যাশবোর্ডে ফিরুন", "Back to EMI & Eligibility")}</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-6">
      {/* Top Bar Contract: Context & single action */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1">
          <p className="text-xs font-medium text-slate-500">
            {t(
              "এনজিও ও ব্যাংক ফিল্ড অফিসার পোর্টাল · সম্মতি ভিত্তিক যাচাইকৃত তালিকা",
              "NGO & Bank Field Officer Portal · Consent-Verified Lead Queue"
            )}
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {t("যাচাইকৃত ঋণগ্রহীতা লিড ড্যাশবোর্ড", "Verified Borrower Lead Dashboard")}
          </h1>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={() => void fetchLeads(true)}
          disabled={refreshing}
          className="h-10 px-4 text-xs font-semibold"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>{t("তালিকা রিফ্রেশ", "Refresh Leads")}</span>
        </Button>
      </div>

      {/* 4-column KPI strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">{t("মোট রেকর্ড", "Total Records")}</p>
          <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {formatDigits(metrics.total, lang)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">
            {t("ব্যাংক যোগাযোগ অনুরোধ", "Bank Contact Requests")}
          </p>
          <p className="mt-1 text-2xl font-bold text-primary tabular-nums">
            {formatDigits(metrics.bankContacts, lang)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">
            {t("স্ব-ভিজিট (বেনামী)", "Self-Visits (Anonymous)")}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {formatDigits(metrics.selfVisits, lang)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">
            {t("গড় কাগজপত্র প্রস্তুতি", "Avg. Doc Readiness")}
          </p>
          <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
            {formatPercent(metrics.avgReadiness, lang)}
          </p>
        </div>
      </div>

      {/* Filters toolbar */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t("নাম, জেলা বা স্কিম খুঁজুন...", "Search name, district, or scheme...")}
            aria-label={t("লিড অনুসন্ধান", "Search leads")}
            className="h-10 pl-9"
          />
        </div>

        <select
          aria-label={t("প্রতিষ্ঠান ফিল্টার", "Filter by institution")}
          value={institution}
          onChange={(e) => {
            const next = e.target.value;
            setInstitution(next);
            const filters = { institution: next, status: statusFilter, contact_mode: contactModeFilter };
            setLeads(mergeLeadsWithLocal(listLeads(filters), filters));
          }}
          className="h-10 rounded-lg border border-input bg-white px-3 text-xs font-medium text-slate-800"
        >
          {INSTITUTIONS.map((inst) => (
            <option key={inst} value={inst}>
              {inst === "all" ? t("সব প্রতিষ্ঠান", "All Institutions") : inst}
            </option>
          ))}
        </select>

        <select
          aria-label={t("যোগাযোগ মাধ্যম ফিল্টার", "Filter by contact mode")}
          value={contactModeFilter}
          onChange={(e) => {
            const next = e.target.value;
            setContactModeFilter(next);
            const filters = { institution, status: statusFilter, contact_mode: next };
            setLeads(mergeLeadsWithLocal(listLeads(filters), filters));
          }}
          className="h-10 rounded-lg border border-input bg-white px-3 text-xs font-medium text-slate-800"
        >
          <option value="all">{t("সব মাধ্যম", "All Modes")}</option>
          <option value="bank_contact">{getContactModeLabel("bank_contact", lang)}</option>
          <option value="self_visit">{getContactModeLabel("self_visit", lang)}</option>
        </select>

        <select
          aria-label={t("স্ট্যাটাস ফিল্টার", "Filter by status")}
          value={statusFilter}
          onChange={(e) => {
            const next = e.target.value;
            setStatusFilter(next);
            const filters = { institution, status: next, contact_mode: contactModeFilter };
            setLeads(mergeLeadsWithLocal(listLeads(filters), filters));
          }}
          className="h-10 rounded-lg border border-input bg-white px-3 text-xs font-medium text-slate-800"
        >
          <option value="all">{t("সব স্ট্যাটাস", "All Statuses")}</option>
          <option value="new">{getLeadStatusLabel("new", lang)}</option>
          <option value="contacted">{getLeadStatusLabel("contacted", lang)}</option>
          <option value="approved">{getLeadStatusLabel("approved", lang)}</option>
        </select>
      </div>

      {/* High-density Data Table (No phone/NID in list views) */}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        {filteredLeads.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm font-medium text-slate-800">
              {t(
                "নির্বাচিত ফিল্টারে কোনো রেকর্ড পাওয়া যায়নি",
                "No records match the selected filters"
              )}
            </p>
            <p className="text-xs text-slate-500">
              {t(
                "ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।",
                "Try adjusting the search or filter criteria."
              )}
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 hover:bg-slate-50">
                <TableHead className="px-4 py-3 text-xs font-semibold text-slate-600">
                  {t("আবেদনকারী", "Applicant")}
                </TableHead>
                <TableHead className="px-4 py-3 text-xs font-semibold text-slate-600">
                  {t("জেলা", "District")}
                </TableHead>
                <TableHead className="px-4 py-3 text-xs font-semibold text-slate-600">
                  {t("প্রতিষ্ঠান ও স্কিম", "Institution & Scheme")}
                </TableHead>
                <TableHead className="px-4 py-3 text-right text-xs font-semibold text-slate-600">
                  {t("লোনের পরিমাণ", "Loan Amount")}
                </TableHead>
                <TableHead className="px-4 py-3 text-right text-xs font-semibold text-slate-600">
                  {t("কাগজ প্রস্তুতি", "Doc Readiness")}
                </TableHead>
                <TableHead className="px-4 py-3 text-xs font-semibold text-slate-600">
                  {t("মাধ্যম", "Mode")}
                </TableHead>
                <TableHead className="px-4 py-3 text-xs font-semibold text-slate-600">
                  {t("তারিখ", "Date")}
                </TableHead>
                <TableHead className="px-4 py-3 text-xs font-semibold text-slate-600">
                  {t("অবস্থা", "Status")}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLeads.map((lead) => {
                const scheme = LOAN_SCHEMES.find((s) => s.loan_id === lead.loan_id);
                return (
                  <TableRow key={lead.id} className="h-11">
                    <TableCell className="px-4 py-2.5 text-sm font-medium text-slate-900">
                      {lead.name === "স্ব-ভিজিট (বেনামী)" && lang === "en"
                        ? "Self-Visit (Anonymous)"
                        : lead.name}
                    </TableCell>
                    <TableCell className="px-4 py-2.5 text-xs text-slate-700">
                      {localizeDistrict(lead.district)}
                    </TableCell>
                    <TableCell className="px-4 py-2.5 text-xs text-slate-800">
                      <span className="font-semibold">
                        {lang === "en" || !scheme ? lead.institution : scheme.institution_bn}
                      </span>{" "}
                      · {lang === "en" || !scheme ? lead.product : scheme.product_bn}
                    </TableCell>
                    <TableCell className="px-4 py-2.5 text-right text-xs font-semibold text-slate-900 tabular-nums">
                      {formatTaka(lead.loan_amount, false, lang)}
                    </TableCell>
                    <TableCell className="px-4 py-2.5 text-right text-xs text-slate-800 tabular-nums">
                      {formatPercent(lead.document_readiness, lang)}
                    </TableCell>
                    <TableCell className="px-4 py-2.5 text-xs text-slate-600">
                      {getContactModeLabel(lead.contact_mode, lang)}
                    </TableCell>
                    <TableCell className="px-4 py-2.5 text-xs text-slate-500 tabular-nums">
                      {formatBanglaDate(lead.created_at, lang)}
                    </TableCell>
                    <TableCell className="px-4 py-2.5">
                      <select
                        aria-label={`${lead.name} ${t("স্ট্যাটাস", "status")}`}
                        value={lead.status}
                        onChange={(e) =>
                          handleStatusChange(lead.id, e.target.value as LeadStatus)
                        }
                        className="h-8 rounded-md border border-slate-200 bg-white px-2 text-xs font-medium text-slate-800"
                      >
                        <option value="new">{getLeadStatusLabel("new", lang)}</option>
                        <option value="contacted">{getLeadStatusLabel("contacted", lang)}</option>
                        <option value="approved">{getLeadStatusLabel("approved", lang)}</option>
                      </select>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>

      <p className="text-xs text-slate-500">
        {t(
          "গোপনীয়তা সুরক্ষা: তালিকা ভিউতে আবেদনকারীর মোবাইল নম্বর বা এনআইডি নম্বর প্রদর্শন করা হয় না। কেবলমাত্র সম্মতি দেওয়া লিডের ক্ষেত্রে অনুমোদিত শাখা যোগাযোগ করতে পারে।",
          "Privacy Notice: Applicant mobile numbers and NID numbers are never displayed in list views. Only consented inquiries may be contacted by authorized branch staff."
        )}
      </p>
    </div>
  );
}
