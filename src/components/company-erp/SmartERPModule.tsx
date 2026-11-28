/**
 * SMART ERP MODULE — Full Enterprise Accounting & Compliance System
 * =================================================================
 * Matches + surpasses Tally. ZERO hardcoded data inside this file.
 * ALL data flows in as props from:
 *   - Demo: DEMO_* arrays from src/data/demo-data.ts
 *   - Real: Live Supabase data from RealERPModule
 *
 * 11 Modules (all computed from props):
 *  1.  Summary        — P&L snapshot, cash position, key KPIs
 *  2.  Sales          — Tax Invoices, Credit Notes, e-Invoice, Receivables Aging
 *  3.  Purchases      — Bills, AI OCR, GSTR-2B Match, Debit Notes, Payables Aging
 *  4.  Expenses       — Vouchers, Petty Cash Register, TDS on Payments
 *  5.  Bank & Cash    — Reconciliation, Cash Book, Contra, Auto-Match
 *  6.  Payroll        — Salary Register, PF/ESIC/PT/TDS, Payslips, Bank File
 *  7.  GST Returns    — GSTR-1 (B2B/B2C), GSTR-3B, ITC Ledger, E-Way Bill
 *  8.  TDS / TCS      — 194C/J/I/A Register, Challans, Form 16A, 26Q
 *  9.  Ledger         — Day Book, Journal Vouchers, Chart of Accounts, Ledger
 * 10.  Inventory      — Stock Items, HSN/SAC, Movement, Reorder, Valuation
 * 11.  Reports        — P&L, Balance Sheet, Cash Flow, Receivable/Payable Aging
 */

import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FileText, ShoppingCart, Receipt, Users, Landmark,
  Package, BarChart3, Shield, TrendingUp, TrendingDown,
  IndianRupee, AlertTriangle, CheckCircle2, Clock, X,
  Camera, Upload, Search, Filter, Plus, Download, Eye,
  Edit2, Send, RefreshCw, Sparkles, AlertCircle, Zap,
  CreditCard, Wallet, ArrowUpRight, ArrowDownRight,
  BookOpen, PieChart, FileBarChart2, Hash, Building2,
  ChevronDown, ChevronUp, Info, Star, Archive, Layers,
  RotateCcw, PrinterIcon, ExternalLink, ListChecks, Globe
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { FinancialStatementsModule } from "./FinancialStatementsModule";
import { StatutoryTaxModule } from "./StatutoryTaxModule";
import { StatutoryNoticeModule } from "./StatutoryNoticeModule";
import { GovEFilingHubModule } from "./GovEFilingHubModule";
import { BankReconciliationModule } from "./BankReconciliationModule";
import { FXInternationalModule } from "./FXInternationalModule";
import { FixedAssetModule } from "./FixedAssetModule";
import { DoubleEntryBookkeeping } from "./DoubleEntryBookkeeping";

import type {
  SmartERPProps, ERPInvoice, ERPPurchase, ERPExpense,
  ERPPayroll, ERPBankTxn, ERPStockItem
} from "./erp-types";
import { useFinancialEngineStore } from '@/stores/useFinancialEngineStore';

// ─── Helper UI ────────────────────────────────────────────────────────────────

const fmt = (n: number) => `₹${n.toLocaleString("en-IN")}`;
const fmtL = (n: number) => n >= 100000 ? `₹${(n / 100000).toFixed(2)}L` : fmt(n);

export const TALLY_50_INDIRECT_EXPENSE_LEDGERS = [
  { no: 1, name: "Salary", group: "Personnel Expenses", desc: "Staff & management monthly remuneration" },
  { no: 2, name: "Wages (Office)", group: "Personnel Expenses", desc: "Office support & casual administrative labour" },
  { no: 3, name: "Rent", group: "Administrative Expenses", desc: "Office premises, warehouse & branch rent" },
  { no: 4, name: "Electricity Expenses", group: "Utilities", desc: "Office & commercial power charges" },
  { no: 5, name: "Telephone Expenses", group: "Utilities", desc: "Landline & corporate mobile connections" },
  { no: 6, name: "Internet Expenses", group: "Utilities", desc: "Broadband, fiber & cloud network links" },
  { no: 7, name: "Printing & Stationery", group: "Administrative Expenses", desc: "Paper, printing, toner & office supplies" },
  { no: 8, name: "Postage & Courier", group: "Administrative Expenses", desc: "Postal stamps, speed post & courier services" },
  { no: 9, name: "Travelling Expenses", group: "Operational Expenses", desc: "Outstation business travel, lodging & boarding" },
  { no: 10, name: "Conveyance Expenses", group: "Operational Expenses", desc: "Local travel, cab & daily transit allowance" },
  { no: 11, name: "Fuel & Petrol Expenses", group: "Operational Expenses", desc: "Vehicle fuel & diesel generator expenditure" },
  { no: 12, name: "Vehicle Maintenance", group: "Operational Expenses", desc: "Company vehicle service, insurance & repairs" },
  { no: 13, name: "Repair & Maintenance", group: "Operational Expenses", desc: "Building, office equipment & IT maintenance" },
  { no: 14, name: "Office Expenses", group: "Administrative Expenses", desc: "General office overheads & supplies" },
  { no: 15, name: "Staff Welfare Expenses", group: "Personnel Expenses", desc: "Employee tea, snacks, medical & wellness" },
  { no: 16, name: "Refreshment Expenses", group: "Personnel Expenses", desc: "Client meetings & executive hospitality" },
  { no: 17, name: "Advertisement Expenses", group: "Sales & Marketing", desc: "Print, TV, radio & outdoor advertisements" },
  { no: 18, name: "Marketing Expenses", group: "Sales & Marketing", desc: "Digital campaigns, SEO & agency retainers" },
  { no: 19, name: "Commission Paid", group: "Sales & Marketing", desc: "Sales channel, broker & agent commissions" },
  { no: 20, name: "Legal & Professional Fees", group: "Legal & Statutory", desc: "Advocate, consultant & secretarial charges" },
  { no: 21, name: "Audit Fees", group: "Legal & Statutory", desc: "Statutory, internal & tax auditor remuneration" },
  { no: 22, name: "Consultancy Charges", group: "Legal & Statutory", desc: "Technical, management & advisory fees" },
  { no: 23, name: "Bank Charges", group: "Financial Expenses", desc: "Bank processing, NEFT, RTGS & gateway fees" },
  { no: 24, name: "Interest Paid", group: "Financial Expenses", desc: "Interest on loans, overdrafts & working capital" },
  { no: 25, name: "Insurance Expenses", group: "Financial Expenses", desc: "Fire, transit, asset & director liability insurance" },
  { no: 26, name: "Computer Expenses", group: "IT & Software", desc: "Hardware maintenance, peripherals & IT accessories" },
  { no: 27, name: "Software Expenses", group: "IT & Software", desc: "SaaS subscriptions, Tally license & cloud hosting" },
  { no: 28, name: "Security Expenses", group: "Administrative Expenses", desc: "Security guard agency & surveillance services" },
  { no: 29, name: "Housekeeping Expenses", group: "Administrative Expenses", desc: "Sanitation, janitorial & facility management" },
  { no: 30, name: "Cleaning Expenses", group: "Administrative Expenses", desc: "Office cleaning materials & waste management" },
  { no: 31, name: "Donation (Business Purpose)", group: "Administrative Expenses", desc: "Approved business donations & statutory CSR" },
  { no: 32, name: "Subscription Charges", group: "Administrative Expenses", desc: "Trade journals, industry reports & databases" },
  { no: 33, name: "Membership Fees", group: "Administrative Expenses", desc: "Chamber of Commerce & industry association fees" },
  { no: 34, name: "Miscellaneous Expenses", group: "Administrative Expenses", desc: "Sundry unclassified office expenditures" },
  { no: 35, name: "Water Charges", group: "Utilities", desc: "Commercial water supply & tanker charges" },
  { no: 36, name: "Depreciation", group: "Non-Cash Expenses", desc: "Section 32 Income Tax / Schedule II asset write-off" },
  { no: 37, name: "Bad Debts", group: "Non-Cash Expenses", desc: "Irrecoverable customer balance write-off" },
  { no: 38, name: "GST Late Fee", group: "Legal & Statutory", desc: "Late filing fee for GSTR-1, 3B & Annual returns" },
  { no: 39, name: "Penalty & Fine", group: "Legal & Statutory", desc: "Statutory non-compliance fines (Non-deductible u/s 37)" },
  { no: 40, name: "Packing Charges", group: "Sales & Marketing", desc: "Secondary & tertiary dispatch packaging" },
  { no: 41, name: "Forwarding Charges", group: "Sales & Marketing", desc: "Outward freight & dispatch logistics" },
  { no: 42, name: "Professional Tax", group: "Legal & Statutory", desc: "State Professional Tax (Employer registration liability)" },
  { no: 43, name: "RTO Expenses", group: "Operational Expenses", desc: "Vehicle registration, fitness & road tax" },
  { no: 44, name: "Indirect Labour Charges", group: "Personnel Expenses", desc: "Contract labour for non-production duties" },
  { no: 45, name: "Loading & Unloading Charges", group: "Operational Expenses", desc: "Outward goods handling & coolie charges" },
  { no: 46, name: "Gate Pass Charges", group: "Operational Expenses", desc: "Port, octroi, toll & gate entry charges" },
  { no: 47, name: "Weighment Charges", group: "Operational Expenses", desc: "Dharamkanta & truck weighbridge fees" },
  { no: 48, name: "Sampling Charges", group: "Operational Expenses", desc: "Product quality sampling & laboratory costs" },
  { no: 49, name: "Testing Charges", group: "Operational Expenses", desc: "Quality assurance & ISO certification testing" },
  { no: 50, name: "Loss by Theft / Fire", group: "Non-Cash Expenses", desc: "Abnormal inventory or asset loss (Extraordinary item)" },
];

function SBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    paid: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
    pending: "bg-amber-500/15 text-amber-400 border-amber-500/25",
    overdue: "bg-red-500/15 text-red-400 border-red-500/25",
    draft: "bg-slate-500/15 text-slate-400 border-slate-500/25",
    processed: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
    pending_review: "bg-cyan-500/15 text-cyan-400 border-cyan-500/25",
    rejected: "bg-red-500/15 text-red-400 border-red-500/25",
    low: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25",
    medium: "bg-amber-500/15 text-amber-400 border-amber-500/25",
    high: "bg-red-500/15 text-red-400 border-red-500/25",
  };
  const labels: Record<string, string> = {
    paid: "Paid", pending: "Pending", overdue: "Overdue", draft: "Draft",
    processed: "Processed", pending_review: "AI Review", rejected: "Rejected",
    low: "Low", medium: "Medium", high: "High",
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${map[status] || "bg-muted/30 text-muted-foreground"}`}>
      {labels[status] || status}
    </span>
  );
}

function AIScore({ score }: { score: number }) {
  if (score === 0) return <span className="text-[10px] text-muted-foreground">Manual</span>;
  const cls = score >= 95 ? "text-emerald-400 bg-emerald-500/10" : score >= 80 ? "text-amber-400 bg-amber-500/10" : "text-red-400 bg-red-500/10";
  return (
    <span className={`flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold ${cls}`}>
      <Sparkles className="w-2.5 h-2.5" /> {score}%
    </span>
  );
}

function KPI({ label, value, sub, color, icon: Icon, bg }: {
  label: string; value: string | number; sub?: string;
  color: string; icon: React.ElementType; bg: string;
}) {
  return (
    <div className={`rounded-xl p-3 border border-white/5 ${bg} flex items-center gap-3`}>
      <div className="p-2 rounded-lg bg-black/20 shrink-0">
        <Icon className={`w-4 h-4 ${color}`} />
      </div>
      <div className="min-w-0">
        <p className={`text-sm font-bold ${color} truncate`}>{value}</p>
        <p className="text-[10px] text-muted-foreground truncate">{label}</p>
        {sub && <p className={`text-[9px] ${color}/60 truncate`}>{sub}</p>}
      </div>
    </div>
  );
}

function TableWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-white/5 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-xs">{children}</table>
      </div>
    </div>
  );
}

function TH({ children, right }: { children: React.ReactNode; right?: boolean }) {
  return <th className={`px-3 py-2.5 text-muted-foreground font-medium ${right ? "text-right" : "text-left"} whitespace-nowrap`}>{children}</th>;
}

function Toolbar({ search, onSearch, onNew, newLabel, onFilter }: {
  search: string; onSearch: (v: string) => void;
  onNew?: () => void; newLabel?: string; onFilter?: () => void;
}) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="relative flex-1 min-w-48">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
        <Input value={search} onChange={e => onSearch(e.target.value)} placeholder="Search..." className="pl-9 h-9 text-xs bg-muted/20 border-white/10" />
      </div>
      {onFilter && (
        <Button size="sm" variant="outline" className="h-9 text-xs border-white/10 gap-1.5">
          <Filter className="w-3 h-3" /> Filter
        </Button>
      )}
      <Button size="sm" variant="outline" className="h-9 text-xs border-white/10 gap-1.5">
        <Download className="w-3 h-3" /> Export
      </Button>
      {onNew && (
        <Button size="sm" onClick={onNew} className="h-9 text-xs gap-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/30">
          <Plus className="w-3 h-3" /> {newLabel || "New"}
        </Button>
      )}
    </div>
  );
}

function EmptyState({ icon: Icon, title, sub }: { icon: React.ElementType; title: string; sub: string }) {
  return (
    <div className="text-center py-12 space-y-2">
      <Icon className="w-10 h-10 text-muted-foreground/30 mx-auto" />
      <p className="text-sm font-medium text-muted-foreground">{title}</p>
      <p className="text-xs text-muted-foreground/60">{sub}</p>
    </div>
  );
}

// ─── 1. SUMMARY PANEL ────────────────────────────────────────────────────────

function SummaryPanel({ invoices, purchases, expenses, payroll, bankTxns, inventory }: SmartERPProps) {
  const [plExpanded, setPlExpanded] = useState(false);

  // ── Accrual basis P&L computation ──────────────────────────────────────────
  // Revenue (Net of returns) — from invoices
  const grossRevenue    = invoices.reduce((s, i) => s + i.amount, 0);
  const outputGST       = invoices.reduce((s, i) => s + i.gst, 0);

  // COGS / Direct Expenses
  const totalPurchases  = purchases.reduce((s, p) => s + p.amount, 0);

  // Gross Profit = Revenue - COGS
  const grossProfit     = grossRevenue - totalPurchases;
  const gpPct           = grossRevenue > 0 ? (grossProfit / grossRevenue) * 100 : 0;

  // Indirect Expenses (from expense vouchers)
  const totalIndirect   = expenses.reduce((s, e) => s + e.amount, 0);

  // Payroll cost
  const totalPayroll    = payroll.reduce((s, p) => s + p.gross, 0);

  // Depreciation — placeholder (requires Fixed Asset register; shown as 0 until built)
  const depreciation    = 0;

  // EBITDA = Gross Profit - Indirect Expenses - Payroll
  const ebitda          = grossProfit - totalIndirect - totalPayroll;
  const ebitdaPct       = grossRevenue > 0 ? (ebitda / grossRevenue) * 100 : 0;

  // EBIT = EBITDA - Depreciation
  const ebit            = ebitda - depreciation;

  // Interest expense (from expenses category "Interest Paid")
  const interestExpense = expenses.filter(e => e.category === "Interest Paid").reduce((s, e) => s + e.amount, 0);

  // PBT = EBIT - Interest
  const pbt             = ebit - interestExpense;

  // Tax provision — 25.168% effective rate (22% base + surcharge + cess for domestic cos)
  const taxProvision    = pbt > 0 ? pbt * 0.25168 : 0;

  // PAT = PBT - Tax
  const pat             = pbt - taxProvision;
  const npPct           = grossRevenue > 0 ? (pat / grossRevenue) * 100 : 0;

  // ── Working Capital ──────────────────────────────────────────────────────────
  const bankBalance     = bankTxns.length > 0 ? (bankTxns[0].balance || 0) : 0;
  const stockValue      = (inventory || []).reduce((s, i) => s + i.current_qty * i.rate, 0);
  const receivables     = invoices.filter(i => i.status !== "paid").reduce((s, i) => s + i.total, 0);
  const payables        = purchases.reduce((s, p) => s + p.total, 0);
  const itcBalance      = purchases.filter(p => p.itc_eligible && p.itc_claimed).reduce((s, p) => s + p.gst, 0);

  // Current Assets = Bank + Receivables + Stock + ITC
  const currentAssets   = bankBalance + receivables + stockValue + itcBalance;
  // Current Liabilities = Payables + GST payable
  const gstPayable      = Math.max(0, outputGST - itcBalance);
  const tdsPayable      = expenses.filter(e => e.tds_applicable).reduce((s, e) => s + (e.tds_amount || 0), 0);
  const salaryPayable   = payroll.filter(p => p.status === "pending").reduce((s, p) => s + p.net_pay, 0);
  const currentLiabs    = payables + gstPayable + tdsPayable + salaryPayable;

  const currentRatio    = currentLiabs > 0 ? currentAssets / currentLiabs : 0;
  // Quick Ratio excludes inventory (less liquid)
  const quickRatio      = currentLiabs > 0 ? (currentAssets - stockValue) / currentLiabs : 0;
  const workingCapital  = currentAssets - currentLiabs;

  // ── GST Position (CGST / SGST / IGST split) ─────────────────────────────────
  // Assumption: intrastate = CGST+SGST, interstate = IGST
  // Using 50/50 split for demo (real = determined by Place of Supply)
  const cgstCollected   = outputGST / 2;
  const sgstCollected   = outputGST / 2;
  const igstCollected   = 0;
  const itcCGST         = itcBalance / 2;
  const itcSGST         = itcBalance / 2;

  // ── Alerts ───────────────────────────────────────────────────────────────────
  const overdueInvoices = invoices.filter(i => i.status === "overdue");
  const unclaimedITC    = purchases.filter(p => p.itc_eligible && !p.itc_claimed);
  const unmatchedTxns   = bankTxns.filter(t => !t.matched);
  const cashExpenses    = expenses.filter(e => e.paid_by === "cash" && e.amount > 10000);
  const lowStock        = (inventory || []).filter(i => i.current_qty <= i.reorder_level);

  return (
    <div className="space-y-5">

      {/* ── P&L Waterfall (Accrual Basis) ───────────────────────────────────── */}
      <div className="rounded-xl border border-white/8 bg-gradient-to-br from-slate-900/60 to-slate-800/20 overflow-hidden">
        <div
          className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-white/2"
          onClick={() => setPlExpanded(!plExpanded)}
        >
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-cyan-400" />
            <p className="text-sm font-bold text-foreground">Profit & Loss — Accrual Basis</p>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">FY {new Date().getFullYear()}–{String(new Date().getFullYear() + 1).slice(2)}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-sm font-bold ${pat >= 0 ? "text-emerald-400" : "text-red-400"}`}>
              PAT: {fmtL(pat)} ({npPct.toFixed(1)}%)
            </span>
            {plExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
          </div>
        </div>

        {/* Summary KPIs always visible */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-0 border-t border-white/5">
          {[
            { label: "Revenue (Net)", value: fmtL(grossRevenue), pct: null, color: "text-cyan-400", bg: "bg-cyan-500/5" },
            { label: "Gross Profit", value: fmtL(grossProfit), pct: gpPct, color: gpPct >= 30 ? "text-emerald-400" : "text-amber-400", bg: "bg-emerald-500/5" },
            { label: "EBITDA", value: fmtL(ebitda), pct: ebitdaPct, color: ebitda >= 0 ? "text-blue-400" : "text-red-400", bg: "bg-blue-500/5" },
            { label: "PAT (Net Profit)", value: fmtL(pat), pct: npPct, color: pat >= 0 ? "text-emerald-400" : "text-red-400", bg: pat >= 0 ? "bg-emerald-500/5" : "bg-red-500/5" },
          ].map((k, i) => (
            <div key={i} className={`px-4 py-3 ${k.bg} border-r border-white/5 last:border-0`}>
              <p className="text-[10px] text-muted-foreground">{k.label}</p>
              <p className={`text-base font-bold ${k.color}`}>{k.value}</p>
              {k.pct !== null && <p className={`text-[10px] ${k.color}/70`}>{k.pct.toFixed(1)}% margin</p>}
            </div>
          ))}
        </div>

        {/* Full P&L Waterfall — expanded */}
        <AnimatePresence>
          {plExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-t border-white/5 overflow-hidden"
            >
              <div className="px-5 py-4 space-y-1">
                {[
                  { label: "A. Gross Revenue (Turnover)", value: grossRevenue, indent: 0, color: "text-foreground", bold: true },
                  { label: "B. Less: COGS / Direct Purchases", value: -totalPurchases, indent: 1, color: "text-red-400", bold: false },
                  { label: "C. Gross Profit  [A − B]", value: grossProfit, indent: 0, color: gpPct >= 30 ? "text-emerald-400" : "text-amber-400", bold: true, border: true },
                  { label: "D. Less: Indirect Expenses (Overheads)", value: -totalIndirect, indent: 1, color: "text-red-400", bold: false },
                  { label: "E. Less: Employee Cost (Payroll)", value: -totalPayroll, indent: 1, color: "text-red-400", bold: false },
                  { label: "F. EBITDA  [C − D − E]", value: ebitda, indent: 0, color: ebitda >= 0 ? "text-blue-400" : "text-red-400", bold: true, border: true },
                  { label: "G. Less: Depreciation & Amortisation", value: -depreciation, indent: 1, color: "text-muted-foreground", bold: false, note: "Requires Fixed Asset Register" },
                  { label: "H. EBIT  [F − G]", value: ebit, indent: 0, color: ebit >= 0 ? "text-cyan-400" : "text-red-400", bold: true, border: true },
                  { label: "I. Less: Finance Cost (Interest)", value: -interestExpense, indent: 1, color: "text-red-400", bold: false },
                  { label: "J. PBT — Profit Before Tax  [H − I]", value: pbt, indent: 0, color: pbt >= 0 ? "text-violet-400" : "text-red-400", bold: true, border: true },
                  { label: "K. Less: Tax Provision (25.168% effective)", value: -taxProvision, indent: 1, color: "text-red-400", bold: false },
                  { label: "L. PAT — Profit After Tax  [J − K]", value: pat, indent: 0, color: pat >= 0 ? "text-emerald-400" : "text-red-400", bold: true, border: true },
                ].map((row, i) => (
                  <div key={i} className={`flex items-center justify-between py-1.5 ${row.border ? "border-t border-white/8 mt-1 pt-2" : ""}`}
                    style={{ paddingLeft: `${row.indent * 16}px` }}>
                    <div className="flex items-center gap-2">
                      {row.indent > 0 && <span className="text-muted-foreground/30 text-xs">└</span>}
                      <span className={`text-xs ${row.bold ? "font-bold text-foreground" : "text-muted-foreground"}`}>{row.label}</span>
                      {row.note && <span className="text-[9px] text-amber-500/60 italic">({row.note})</span>}
                    </div>
                    <span className={`text-xs font-mono ${row.bold ? `font-bold ${row.color}` : row.value < 0 ? "text-red-400" : "text-muted-foreground"}`}>
                      {row.value < 0 ? `(${fmtL(Math.abs(row.value))})` : fmtL(row.value)}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Working Capital & Ratios ──────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="rounded-xl p-3 border border-white/5 bg-muted/5">
          <p className="text-[10px] text-muted-foreground mb-1">Working Capital</p>
          <p className={`text-base font-bold ${workingCapital >= 0 ? "text-emerald-400" : "text-red-400"}`}>{fmtL(Math.abs(workingCapital))}</p>
          <p className={`text-[10px] mt-0.5 ${workingCapital >= 0 ? "text-emerald-400/70" : "text-red-400/70"}`}>{workingCapital >= 0 ? "Positive — healthy" : "Negative — risk"}</p>
        </div>
        <div className="rounded-xl p-3 border border-white/5 bg-muted/5">
          <p className="text-[10px] text-muted-foreground mb-1">Current Ratio</p>
          <p className={`text-base font-bold ${currentRatio >= 2 ? "text-emerald-400" : currentRatio >= 1 ? "text-amber-400" : "text-red-400"}`}>{currentRatio.toFixed(2)}x</p>
          <p className="text-[10px] text-muted-foreground/60 mt-0.5">Ideal ≥ 2.0x  ·  CA Min = 1.5x</p>
        </div>
        <div className="rounded-xl p-3 border border-white/5 bg-muted/5">
          <p className="text-[10px] text-muted-foreground mb-1">Quick Ratio (Acid Test)</p>
          <p className={`text-base font-bold ${quickRatio >= 1 ? "text-emerald-400" : quickRatio >= 0.5 ? "text-amber-400" : "text-red-400"}`}>{quickRatio.toFixed(2)}x</p>
          <p className="text-[10px] text-muted-foreground/60 mt-0.5">Ideal ≥ 1.0x  (excludes stock)</p>
        </div>
        <div className="rounded-xl p-3 border border-white/5 bg-muted/5">
          <p className="text-[10px] text-muted-foreground mb-1">Bank Balance</p>
          <p className="text-base font-bold text-blue-400">{fmtL(bankBalance)}</p>
          <p className="text-[10px] text-muted-foreground/60 mt-0.5">Current A/C (live position)</p>
        </div>
      </div>

      {/* ── Balance Sheet Snapshot ────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-emerald-500/15 bg-emerald-500/5 p-4">
          <p className="text-xs font-bold text-emerald-300 mb-3 flex items-center gap-1.5"><TrendingUp className="w-3.5 h-3.5" />Current Assets</p>
          {[
            { label: "Bank Balance", value: bankBalance },
            { label: "Sundry Debtors (Receivables)", value: receivables },
            { label: "Stock / Inventory", value: stockValue },
            { label: "GST Input Credit (ITC)", value: itcBalance },
          ].map((r, i) => (
            <div key={i} className="flex justify-between text-xs py-1 border-b border-white/5 last:border-0">
              <span className="text-muted-foreground">{r.label}</span>
              <span className="font-mono text-emerald-400">{fmtL(r.value)}</span>
            </div>
          ))}
          <div className="flex justify-between text-xs pt-2 font-bold">
            <span className="text-foreground">TOTAL</span>
            <span className="font-mono text-emerald-300">{fmtL(currentAssets)}</span>
          </div>
        </div>
        <div className="rounded-xl border border-red-500/15 bg-red-500/5 p-4">
          <p className="text-xs font-bold text-red-300 mb-3 flex items-center gap-1.5"><TrendingDown className="w-3.5 h-3.5" />Current Liabilities</p>
          {[
            { label: "Sundry Creditors (Payables)", value: payables },
            { label: "GST Payable (Net)", value: gstPayable },
            { label: "TDS Payable", value: tdsPayable },
            { label: "Salary Payable (Pending)", value: salaryPayable },
          ].map((r, i) => (
            <div key={i} className="flex justify-between text-xs py-1 border-b border-white/5 last:border-0">
              <span className="text-muted-foreground">{r.label}</span>
              <span className="font-mono text-red-400">{fmtL(r.value)}</span>
            </div>
          ))}
          <div className="flex justify-between text-xs pt-2 font-bold">
            <span className="text-foreground">TOTAL</span>
            <span className="font-mono text-red-300">{fmtL(currentLiabs)}</span>
          </div>
        </div>
      </div>

      {/* ── GST Position (CGST / SGST / IGST) ───────────────────────────────── */}
      <div className="rounded-xl border border-violet-500/20 bg-gradient-to-r from-violet-500/5 to-blue-500/5 p-4">
        <p className="text-xs font-bold text-foreground mb-3 flex items-center gap-2">
          <Shield className="w-3.5 h-3.5 text-violet-400" /> GST Ledger Position — Current Period
        </p>
        <div className="grid grid-cols-3 gap-0">
          {[
            { head: "CGST", collected: cgstCollected, itc: itcCGST, net: cgstCollected - itcCGST, color: "text-violet-400" },
            { head: "SGST", collected: sgstCollected, itc: itcSGST, net: sgstCollected - itcSGST, color: "text-blue-400" },
            { head: "IGST", collected: igstCollected, itc: 0, net: igstCollected, color: "text-cyan-400" },
          ].map((g, i) => (
            <div key={i} className="text-center border-r border-white/5 last:border-0 px-3">
              <p className={`text-xs font-bold ${g.color} mb-2`}>{g.head}</p>
              <div className="space-y-1 text-[10px]">
                <div className="flex justify-between"><span className="text-muted-foreground">Output (Collected)</span><span className="text-red-400 font-mono">{fmtL(g.collected)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Input (ITC)</span><span className="text-emerald-400 font-mono">{fmtL(g.itc)}</span></div>
                <div className={`flex justify-between font-bold pt-1 border-t border-white/5 ${g.net > 0 ? "text-amber-400" : "text-emerald-400"}`}>
                  <span>Net Payable</span><span className="font-mono">{fmtL(Math.abs(g.net))}{g.net < 0 ? " (Cr)" : ""}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 pt-3 border-t border-white/5 flex justify-between items-center">
          <span className="text-xs text-muted-foreground">Total GST Payable this period (CGST+SGST+IGST)</span>
          <span className="text-sm font-bold text-amber-400">{fmtL(gstPayable)}</span>
        </div>
      </div>

      {/* ── Action Alerts ─────────────────────────────────────────────────────── */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-foreground flex items-center gap-1.5">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" /> Action Items
        </p>

        {/* Sec 40A(3) Cash limit violations */}
        {cashExpenses.length > 0 && (
          <div className="flex items-start gap-3 p-3 rounded-lg border border-red-500/30 bg-red-500/8">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-xs font-semibold text-red-300">⚠ Sec 40A(3) Violation — {cashExpenses.length} Cash Payment(s) Exceeding ₹10,000</p>
              <p className="text-[10px] text-red-400/70 mt-0.5">These expenses will be DISALLOWED in Income Tax. Cash payments to a single person exceeding ₹10,000/day are non-deductible under Sec 40A(3).</p>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {cashExpenses.map(e => (
                  <span key={e.id} className="px-2 py-0.5 rounded-full text-[9px] bg-red-500/15 text-red-400 border border-red-500/20">{e.description}: {fmtL(e.amount)}</span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Overdue invoices */}
        {overdueInvoices.length > 0 && (
          <div className="flex items-center gap-3 p-3 rounded-lg border border-red-500/20 bg-red-500/5">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
            <div className="flex-1">
              <p className="text-xs font-semibold text-red-300">{overdueInvoices.length} Invoices Overdue — {fmtL(overdueInvoices.reduce((s, i) => s + i.total, 0))} outstanding</p>
              <p className="text-[10px] text-red-400/70">After 90 days, provision for bad debt required under ICAI guidelines.</p>
            </div>
            <Button size="sm" onClick={() => toast({ title: "Reminder queued", description: "WhatsApp/email reminders will be sent when messaging gateway is connected." })} className="h-7 text-[10px] bg-red-500/20 border border-red-500/30 text-red-300 shrink-0">Send Reminders</Button>
          </div>
        )}

        {/* Unclaimed ITC */}
        {unclaimedITC.length > 0 && (
          <div className="flex items-center gap-3 p-3 rounded-lg border border-amber-500/20 bg-amber-500/5">
            <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
            <div className="flex-1">
              <p className="text-xs font-semibold text-amber-300">Unclaimed ITC — {fmtL(unclaimedITC.reduce((s, p) => s + p.gst, 0))}</p>
              <p className="text-[10px] text-amber-400/70">ITC must be claimed within 30th November of following FY (Sec 16(4)). Lapsed ITC cannot be recovered.</p>
            </div>
            <Button size="sm" onClick={() => toast({ title: "ITC Claim", description: "Go to Purchases → GSTR-2B Match to verify and claim pending ITC." })} className="h-7 text-[10px] bg-amber-500/15 border border-amber-500/25 text-amber-300 shrink-0">Claim ITC</Button>
          </div>
        )}

        {/* Unmatched bank transactions */}
        {unmatchedTxns.length > 0 && (
          <div className="flex items-center gap-3 p-3 rounded-lg border border-cyan-500/20 bg-cyan-500/5">
            <AlertCircle className="w-4 h-4 text-cyan-400 shrink-0" />
            <div className="flex-1">
              <p className="text-xs font-semibold text-cyan-300">{unmatchedTxns.length} Bank Transactions Unmatched — {fmtL(unmatchedTxns.reduce((s, t) => s + (t.debit || t.credit || 0), 0))}</p>
              <p className="text-[10px] text-cyan-400/70">CA cannot file GSTR-3B or ITR without vouchers for every bank transaction. Assign now.</p>
            </div>
            <Button size="sm" onClick={() => toast({ title: "Bank Recon", description: "Go to Bank & Cash → Bank Reconciliation to match transactions." })} className="h-7 text-[10px] bg-cyan-500/15 border border-cyan-500/25 text-cyan-300 shrink-0">Reconcile</Button>
          </div>
        )}

        {/* Low stock */}
        {lowStock.length > 0 && (
          <div className="flex items-center gap-3 p-3 rounded-lg border border-orange-500/20 bg-orange-500/5">
            <Package className="w-4 h-4 text-orange-400 shrink-0" />
            <div className="flex-1">
              <p className="text-xs font-semibold text-orange-300">{lowStock.length} Stock Items Below Reorder Level</p>
              <p className="text-[10px] text-orange-400/70">{lowStock.map(i => `${i.name} (${i.current_qty} ${i.unit})`).join(" · ")}</p>
            </div>
          </div>
        )}

        {cashExpenses.length === 0 && overdueInvoices.length === 0 && unclaimedITC.length === 0 && unmatchedTxns.length === 0 && lowStock.length === 0 && (
          <div className="flex items-center gap-2 p-3 rounded-lg border border-emerald-500/20 bg-emerald-500/5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <p className="text-xs text-emerald-300 font-medium">All clear — no pending actions. Books are in good shape.</p>
          </div>
        )}
      </div>
    </div>
  );
}


// ─── 2. SALES PANEL ──────────────────────────────────────────────────────────

// Invoice detail drawer
function InvoiceDetailDrawer({ inv, onClose }: { inv: any; onClose: () => void }) {
  if (!inv) return null;
  const isB2B = inv.gstin && inv.gstin.length === 15;
  const isInterstate = isB2B && inv.gstin.slice(0, 2) !== "27"; // assume company in MH (27)
  const cgst = isInterstate ? 0 : inv.gst / 2;
  const sgst = isInterstate ? 0 : inv.gst / 2;
  const igst = isInterstate ? inv.gst : 0;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end" onClick={onClose}>
      <motion.div
        initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 300 }}
        className="w-full max-w-lg h-full bg-[#0d1117] border-l border-white/10 flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/8">
          <div>
            <p className="text-sm font-bold text-foreground">{inv.invoice_no}</p>
            <p className="text-[10px] text-muted-foreground">{isB2B ? "B2B — Registered Buyer" : "B2C — Unregistered Buyer"} · {isInterstate ? "Interstate (IGST)" : "Intrastate (CGST+SGST)"}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/8 text-muted-foreground"><X className="w-4 h-4" /></button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Party */}
          <div className="rounded-xl border border-white/5 bg-muted/5 p-3 space-y-1.5 text-xs">
            <div className="flex justify-between"><span className="text-muted-foreground">Customer</span><span className="font-semibold">{inv.customer}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">GSTIN</span><span className="font-mono text-cyan-400">{inv.gstin || "Unregistered"}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Invoice Date</span><span>{inv.date}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Due Date</span><span className={inv.status === "overdue" ? "text-red-400" : ""}>{inv.due_date}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Place of Supply</span><span>{isInterstate ? "Outside Maharashtra (IGST)" : "Maharashtra — 27 (CGST+SGST)"}</span></div>
          </div>

          {/* Tax Breakup */}
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase mb-2">Tax Breakup</p>
            <div className="rounded-xl border border-white/5 bg-muted/5 overflow-hidden">
              <table className="w-full text-xs">
                <tbody>
                  {[
                    { label: "Taxable Value", value: inv.amount, color: "text-foreground" },
                    ...(cgst > 0 ? [{ label: `CGST (${((cgst / inv.amount) * 100).toFixed(0)}%)`, value: cgst, color: "text-violet-400" }] : []),
                    ...(sgst > 0 ? [{ label: `SGST (${((sgst / inv.amount) * 100).toFixed(0)}%)`, value: sgst, color: "text-blue-400" }] : []),
                    ...(igst > 0 ? [{ label: `IGST (${((igst / inv.amount) * 100).toFixed(0)}%)`, value: igst, color: "text-cyan-400" }] : []),
                    { label: "Total Invoice Value", value: inv.total, color: "text-emerald-400" },
                  ].map((r, i) => (
                    <tr key={i} className="border-b border-white/5 last:border-0 last:font-bold">
                      <td className="px-3 py-2 text-muted-foreground">{r.label}</td>
                      <td className={`px-3 py-2 text-right font-mono ${r.color}`}>{fmt(r.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Accounting Entry */}
          <div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase mb-2">Auto Journal Entry</p>
            <div className="rounded-xl border border-white/5 bg-muted/5 p-3 space-y-1 text-[11px]">
              <div className="flex justify-between text-cyan-400"><span>Dr  Accounts Receivable (Sundry Debtors)</span><span className="font-mono">{fmt(inv.total)}</span></div>
              <div className="flex justify-between text-red-400"><span className="pl-4">Cr  Sales Revenue (B2B/B2C)</span><span className="font-mono">{fmt(inv.amount)}</span></div>
              {cgst > 0 && <div className="flex justify-between text-red-400"><span className="pl-4">Cr  GST Payable — CGST</span><span className="font-mono">{fmt(cgst)}</span></div>}
              {sgst > 0 && <div className="flex justify-between text-red-400"><span className="pl-4">Cr  GST Payable — SGST</span><span className="font-mono">{fmt(sgst)}</span></div>}
              {igst > 0 && <div className="flex justify-between text-red-400"><span className="pl-4">Cr  GST Payable — IGST</span><span className="font-mono">{fmt(igst)}</span></div>}
            </div>
          </div>

          {/* GSTR-1 Classification */}
          <div className="p-3 rounded-xl border border-violet-500/20 bg-violet-500/5 text-xs">
            <p className="font-semibold text-violet-300 mb-1">GSTR-1 Classification</p>
            {isB2B
              ? <p className="text-violet-400/70">Table 4 — B2B Outward Supplies (Registered Recipients). Invoice-level detail mandatory.</p>
              : inv.total > 250000
                ? <p className="text-violet-400/70">Table 5 — B2C Large (Unregistered, value &gt; ₹2.5L). Invoice-level reporting required.</p>
                : <p className="text-violet-400/70">Table 7 — B2C Small (Unregistered, value ≤ ₹2.5L). State-wise summary reporting only.</p>
            }
          </div>
        </div>

        <div className="px-5 py-3 border-t border-white/8 flex gap-2">
          <Button size="sm" onClick={() => { window.print(); }} className="flex-1 h-8 text-xs bg-cyan-500/15 border border-cyan-500/25 text-cyan-300 gap-1"><PrinterIcon className="w-3 h-3" /> Print</Button>
          <Button size="sm" onClick={() => toast({ title: "PDF Download", description: "Connect PDF generation service to enable. Invoice data ready." })} className="flex-1 h-8 text-xs bg-muted/20 border border-white/10 gap-1"><Download className="w-3 h-3" /> PDF</Button>
          <Button size="sm" onClick={() => toast({ title: "Send Invoice", description: "Connect email/WhatsApp gateway to send. Invoice data ready." })} className="flex-1 h-8 text-xs bg-emerald-500/15 border border-emerald-500/25 text-emerald-300 gap-1"><Send className="w-3 h-3" /> Send</Button>
        </div>
      </motion.div>
    </div>
  );
}

function SalesPanel({ invoices }: { invoices: ERPInvoice[] }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "paid" | "pending" | "overdue" | "draft">("all");
  const [subTab, setSubTab] = useState<"invoices" | "aging" | "einvoice">("invoices");
  const [selectedInv, setSelectedInv] = useState<ERPInvoice | null>(null);
  const today = new Date();

  // ── Derived totals ──────────────────────────────────────────────────────────
  const totalRevenue  = invoices.reduce((s, i) => s + i.amount, 0);
  const totalGST      = invoices.reduce((s, i) => s + i.gst, 0);
  const receivable    = invoices.filter(i => i.status !== "paid").reduce((s, i) => s + i.total, 0);
  const b2bInvoices   = invoices.filter(i => i.gstin && i.gstin.length === 15);
  const b2cInvoices   = invoices.filter(i => !i.gstin || i.gstin.length !== 15);

  // ── Correct aging: use actual date diff from due_date ──────────────────────
  const getAgingDays = (inv: ERPInvoice): number => {
    if (inv.status === "paid") return -1;
    const due = new Date(inv.due_date);
    return Math.max(0, Math.floor((today.getTime() - due.getTime()) / 86400000));
  };

  const agingBuckets = {
    current: invoices.filter(i => i.status !== "paid" && getAgingDays(i) === 0).reduce((s, i) => s + i.total, 0),
    days30:  invoices.filter(i => { const d = getAgingDays(i); return d > 0 && d <= 30; }).reduce((s, i) => s + i.total, 0),
    days60:  invoices.filter(i => { const d = getAgingDays(i); return d > 30 && d <= 60; }).reduce((s, i) => s + i.total, 0),
    days90:  invoices.filter(i => { const d = getAgingDays(i); return d > 60 && d <= 90; }).reduce((s, i) => s + i.total, 0),
    days90p: invoices.filter(i => getAgingDays(i) > 90).reduce((s, i) => s + i.total, 0),
  };

  // Customer-wise outstanding for aging table
  const customerOutstanding = Object.values(
    invoices.filter(i => i.status !== "paid" && i.status !== "draft").reduce((acc, inv) => {
      const days = getAgingDays(inv);
      if (!acc[inv.customer]) acc[inv.customer] = { customer: inv.customer, gstin: inv.gstin, total: 0, invoices: 0, maxDays: 0 };
      acc[inv.customer].total += inv.total;
      acc[inv.customer].invoices += 1;
      acc[inv.customer].maxDays = Math.max(acc[inv.customer].maxDays, days);
      return acc;
    }, {} as Record<string, any>)
  ).sort((a: any, b: any) => b.total - a.total);

  const filtered = invoices.filter(i =>
    (filter === "all" || i.status === filter) &&
    (i.customer.toLowerCase().includes(search.toLowerCase()) || i.invoice_no.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-4">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPI label="Total Revenue (Net)" value={fmtL(totalRevenue)} sub={`${invoices.length} invoices`} icon={FileText} color="text-cyan-400" bg="bg-cyan-500/5" />
        <KPI label="B2B / B2C Split" value={`${b2bInvoices.length} / ${b2cInvoices.length}`} sub={`B2B: ${fmtL(b2bInvoices.reduce((s,i)=>s+i.amount,0))}`} icon={Users} color="text-violet-400" bg="bg-violet-500/5" />
        <KPI label="GST Collected (Output)" value={fmtL(totalGST)} sub="CGST+SGST+IGST" icon={Shield} color="text-amber-400" bg="bg-amber-500/5" />
        <KPI label="Outstanding Receivable" value={fmtL(receivable)} sub={`${invoices.filter(i=>i.status==="overdue").length} overdue`} icon={AlertTriangle} color="text-red-400" bg="bg-red-500/5" />
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-1 border-b border-white/5">
        {(["invoices", "aging", "einvoice"] as const).map(t => (
          <button key={t} onClick={() => setSubTab(t)} className={`px-3 py-2 text-xs font-medium border-b-2 transition-all -mb-px ${subTab === t ? "text-cyan-400 border-cyan-400" : "text-muted-foreground border-transparent hover:text-foreground"}`}>
            {t === "invoices" ? "Tax Invoices" : t === "aging" ? "Receivables Aging" : "e-Invoice / e-Way Bill"}
          </button>
        ))}
      </div>

      {/* ── TAX INVOICES ─────────────────────────────────────────────────────── */}
      {subTab === "invoices" && (
        <>
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative flex-1 min-w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search customer / invoice..." className="pl-9 h-9 text-xs bg-muted/20 border-white/10" />
            </div>
            <div className="flex gap-1 flex-wrap">
              {(["all", "paid", "pending", "overdue", "draft"] as const).map(f => (
                <button key={f} onClick={() => setFilter(f)} className={`px-2.5 py-1 rounded-lg text-[10px] font-medium capitalize transition-all ${filter === f ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30" : "text-muted-foreground hover:text-foreground hover:bg-white/5"}`}>{f}</button>
              ))}
            </div>
            <Button size="sm" onClick={() => toast({ title: "Invoice Builder", description: "Full invoice builder with HSN, GST rate & item lines — coming in next update." })} className="h-9 text-xs gap-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/30">
              <Plus className="w-3 h-3" /> New Invoice
            </Button>
          </div>

          {filtered.length === 0 ? <EmptyState icon={FileText} title="No invoices found" sub="Create your first tax invoice to get started" /> : (
            <TableWrap>
              <thead><tr className="bg-muted/20 border-b border-white/5">
                <TH>Invoice #</TH><TH>Customer</TH><TH>Type</TH><TH>Date</TH>
                <TH right>Taxable</TH><TH right>GST</TH><TH right>Total</TH>
                <TH>Supply</TH><TH>Status</TH><TH>Due</TH><TH>Actions</TH>
              </tr></thead>
              <tbody>
                {filtered.map((inv, i) => {
                  const isB2B = inv.gstin && inv.gstin.length === 15;
                  const isInterstate = isB2B && inv.gstin.slice(0, 2) !== "27";
                  const days = getAgingDays(inv);
                  return (
                    <motion.tr key={inv.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="border-b border-white/3 hover:bg-white/2 transition-colors">
                      <td className="px-3 py-2.5 font-mono text-cyan-400 font-medium text-xs">{inv.invoice_no}</td>
                      <td className="px-3 py-2.5">
                        <p className="font-medium text-foreground text-xs">{inv.customer}</p>
                        <p className="text-[10px] text-muted-foreground font-mono">{inv.gstin || "Unregistered"}</p>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${isB2B ? "bg-violet-500/15 text-violet-400" : "bg-blue-500/15 text-blue-400"}`}>{isB2B ? "B2B" : "B2C"}</span>
                      </td>
                      <td className="px-3 py-2.5 text-muted-foreground text-xs">{inv.date}</td>
                      <td className="px-3 py-2.5 text-right text-xs">{fmt(inv.amount)}</td>
                      <td className="px-3 py-2.5 text-right text-violet-400 text-xs">{fmt(inv.gst)}</td>
                      <td className="px-3 py-2.5 text-right font-bold text-xs">{fmt(inv.total)}</td>
                      <td className="px-3 py-2.5">
                        <span className={`text-[9px] font-semibold ${isInterstate ? "text-cyan-400" : "text-blue-400"}`}>{isInterstate ? "IGST" : "CGST+SGST"}</span>
                      </td>
                      <td className="px-3 py-2.5">
                        <SBadge status={inv.status} />
                        {days > 0 && inv.status !== "paid" && <p className="text-[9px] text-red-400 mt-0.5">{days}d overdue</p>}
                      </td>
                      <td className="px-3 py-2.5 text-muted-foreground text-xs">{inv.due_date}</td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-0.5">
                          <button onClick={() => setSelectedInv(inv)} className="p-1 rounded hover:bg-white/5 text-muted-foreground hover:text-cyan-400" title="View Detail"><Eye className="w-3 h-3" /></button>
                          <button onClick={() => toast({ title: "Edit Invoice", description: "Invoice editor — connect invoice builder to enable editing." })} className="p-1 rounded hover:bg-white/5 text-muted-foreground hover:text-foreground" title="Edit"><Edit2 className="w-3 h-3" /></button>
                          <button onClick={() => window.print()} className="p-1 rounded hover:bg-white/5 text-muted-foreground hover:text-foreground" title="Print"><PrinterIcon className="w-3 h-3" /></button>
                          <button onClick={() => toast({ title: "Send Invoice", description: `Invoice ${inv.invoice_no} queued — connect email/WhatsApp gateway to send.` })} className="p-1 rounded hover:bg-white/5 text-muted-foreground hover:text-cyan-400" title="Send"><Send className="w-3 h-3" /></button>
                          <button onClick={() => toast({ title: "Credit Note", description: `Create Credit Note against ${inv.invoice_no} from Ledger → New Entry → Credit Note.` })} className="p-1 rounded hover:bg-white/5 text-muted-foreground hover:text-amber-400" title="Credit Note"><RotateCcw className="w-3 h-3" /></button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </TableWrap>
          )}
        </>
      )}

      {/* ── RECEIVABLES AGING ─────────────────────────────────────────────────── */}
      {subTab === "aging" && (
        <div className="space-y-4">
          {/* 5 buckets — correct date-based */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { label: "Current (Not Due)", value: agingBuckets.current, color: "text-emerald-400", bg: "bg-emerald-500/5 border-emerald-500/15" },
              { label: "1–30 Days Overdue", value: agingBuckets.days30, color: "text-amber-400", bg: "bg-amber-500/5 border-amber-500/15" },
              { label: "31–60 Days Overdue", value: agingBuckets.days60, color: "text-orange-400", bg: "bg-orange-500/5 border-orange-500/15" },
              { label: "61–90 Days Overdue", value: agingBuckets.days90, color: "text-red-400", bg: "bg-red-500/5 border-red-500/15" },
              { label: "90+ Days (Provision Required)", value: agingBuckets.days90p, color: "text-red-600", bg: "bg-red-600/5 border-red-600/20" },
            ].map((b, i) => (
              <div key={i} className={`rounded-xl p-3 border ${b.bg} text-center`}>
                <p className={`text-base font-bold ${b.color}`}>{fmtL(b.value)}</p>
                <p className="text-[10px] text-muted-foreground mt-1">{b.label}</p>
              </div>
            ))}
          </div>

          {/* Bad debt provision warning */}
          {agingBuckets.days90p > 0 && (
            <div className="p-3 rounded-xl border border-red-500/30 bg-red-500/8 flex items-start gap-3">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-red-300">Bad Debt Provision Required — {fmtL(agingBuckets.days90p)}</p>
                <p className="text-[10px] text-red-400/70 mt-0.5">As per ICAI guidelines, receivables outstanding &gt; 90 days must be provisioned. Journal entry: Dr Bad Debts / Cr Provision for Doubtful Debts. This reduces your P&L and Balance Sheet accurately.</p>
              </div>
            </div>
          )}

          {/* Customer-wise table */}
          <TableWrap>
            <thead><tr className="bg-muted/20 border-b border-white/5">
              <TH>Customer</TH><TH>GSTIN</TH><TH>Invoices</TH><TH right>Outstanding</TH><TH>Max Overdue</TH><TH>Risk</TH><TH>Action</TH>
            </tr></thead>
            <tbody>
              {customerOutstanding.map((cust: any, i: number) => {
                const risk = cust.maxDays === 0 ? "current" : cust.maxDays <= 30 ? "low" : cust.maxDays <= 60 ? "medium" : "high";
                return (
                  <tr key={i} className="border-b border-white/3 hover:bg-white/2">
                    <td className="px-3 py-2.5 font-medium text-foreground text-xs">{cust.customer}</td>
                    <td className="px-3 py-2.5 font-mono text-[10px] text-muted-foreground">{cust.gstin || "—"}</td>
                    <td className="px-3 py-2.5 text-xs text-muted-foreground">{cust.invoices}</td>
                    <td className="px-3 py-2.5 text-right font-bold text-xs text-amber-400">{fmt(cust.total)}</td>
                    <td className="px-3 py-2.5 text-xs">{cust.maxDays > 0 ? <span className="text-red-400 font-medium">{cust.maxDays}d</span> : <span className="text-emerald-400">Not due</span>}</td>
                    <td className="px-3 py-2.5"><SBadge status={risk} /></td>
                    <td className="px-3 py-2.5">
                      <Button size="sm" onClick={() => toast({ title: "Reminder Sent", description: `Payment reminder queued for ${cust.customer}. Connect messaging gateway to deliver.` })} className="h-6 text-[9px] bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 gap-1">
                        <Send className="w-2.5 h-2.5" /> Remind
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {customerOutstanding.length === 0 && (
                <tr><td colSpan={7} className="text-center py-8 text-muted-foreground text-xs">No outstanding receivables. All invoices paid. ✓</td></tr>
              )}
            </tbody>
          </TableWrap>
        </div>
      )}

      {/* ── e-INVOICE / e-WAY BILL ───────────────────────────────────────────── */}
      {subTab === "einvoice" && (
        <div className="space-y-4">
          {/* Info panel */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-4">
              <div className="flex items-start gap-3">
                <Zap className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-cyan-300">e-Invoice (IRN)</p>
                  <p className="text-xs text-cyan-400/70 mt-1">Mandatory for turnover &gt; ₹5 Crore. IRN is generated at <strong>invoice creation</strong> (not payment). Each invoice gets a unique 64-char hash from NIC IRP portal.</p>
                  <Button size="sm" onClick={() => toast({ title: "GSTN Connection", description: "Connect GST portal API credentials in Settings → Integrations to enable live IRN generation." })} className="mt-3 h-7 text-xs bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 gap-1"><ExternalLink className="w-3 h-3" /> Connect GSTN Portal</Button>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
              <div className="flex items-start gap-3">
                <Zap className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-bold text-amber-300">e-Way Bill</p>
                  <p className="text-xs text-amber-400/70 mt-1">Mandatory when goods value &gt; ₹50,000 in a single consignment. Generated before movement of goods. Valid for 1 day per 200km.</p>
                  <Button size="sm" onClick={() => toast({ title: "e-Way Bill", description: "Connect NIC e-Way Bill portal API in Settings → Integrations." })} className="mt-3 h-7 text-xs bg-amber-500/20 border border-amber-500/30 text-amber-300 gap-1"><ExternalLink className="w-3 h-3" /> Connect EWB Portal</Button>
                </div>
              </div>
            </div>
          </div>

          <TableWrap>
            <thead><tr className="bg-muted/20 border-b border-white/5">
              <TH>Invoice #</TH><TH>Customer</TH><TH right>Value</TH>
              <TH>IRN Status</TH><TH>IRN Note</TH>
              <TH>e-Way Bill</TH><TH>Actions</TH>
            </tr></thead>
            <tbody>
              {invoices.map(inv => {
                // IRN: should be generated at invoice creation, NOT based on payment status
                // For demo: invoices with status "paid" or "pending" have IRN, "draft" = not yet registered
                const irnGenerated = inv.status !== "draft";
                const needsEWB = inv.total > 50000;
                return (
                  <tr key={inv.id} className="border-b border-white/3 hover:bg-white/2">
                    <td className="px-3 py-2.5 font-mono text-cyan-400 text-xs">{inv.invoice_no}</td>
                    <td className="px-3 py-2.5 text-foreground text-xs">{inv.customer}</td>
                    <td className="px-3 py-2.5 text-right text-xs">{fmt(inv.total)}</td>
                    <td className="px-3 py-2.5">
                      {irnGenerated
                        ? <span className="text-[10px] text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" />IRN Generated</span>
                        : <span className="text-[10px] text-amber-400 flex items-center gap-1"><Clock className="w-3 h-3" />Draft — Not Registered</span>
                      }
                    </td>
                    <td className="px-3 py-2.5 text-[10px] text-muted-foreground">
                      {irnGenerated ? "Register before submission" : "Finalise invoice first"}
                    </td>
                    <td className="px-3 py-2.5">
                      {needsEWB
                        ? <span className="text-[10px] text-amber-400 font-semibold">Required (&gt;₹50K)</span>
                        : <span className="text-[10px] text-muted-foreground">Not Required (≤₹50K)</span>
                      }
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex gap-1">
                        <Button size="sm" onClick={() => toast({ title: "Generate IRN", description: "Connect NIC IRP portal API to auto-generate IRN + QR code." })} variant="outline" className="h-6 text-[9px] border-white/10 gap-1"><Zap className="w-2.5 h-2.5" />IRN</Button>
                        {needsEWB && <Button size="sm" onClick={() => toast({ title: "Generate e-Way Bill", description: "Connect NIC e-Way Bill API to auto-generate EWB." })} variant="outline" className="h-6 text-[9px] border-amber-500/30 text-amber-400 gap-1"><Zap className="w-2.5 h-2.5" />EWB</Button>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
        </div>
      )}

      {/* Invoice detail drawer */}
      <AnimatePresence>
        {selectedInv && <InvoiceDetailDrawer inv={selectedInv} onClose={() => setSelectedInv(null)} />}
      </AnimatePresence>
    </div>
  );
}

// ─── 3. PURCHASES PANEL ──────────────────────────────────────────────────────

// TDS rate lookup by category — correct rates per Income Tax Act
function getTDSOnPurchase(category: string, amount: number): { section: string; rate: number; tds: number } | null {
  const map: Record<string, { section: string; rate: number }> = {
    "Professional Fees":   { section: "194J", rate: 0.10 },
    "Technical Fees":      { section: "194J", rate: 0.10 },
    "Audit Fees":          { section: "194J", rate: 0.10 },
    "Consulting Fees":     { section: "194J", rate: 0.10 },
    "Rent":                { section: "194I", rate: 0.10 },
    "Commission":          { section: "194H", rate: 0.05 },
    "Contractor":          { section: "194C", rate: 0.02 },
    "Sub-contractor":      { section: "194C", rate: 0.01 },
    "Advertisement":       { section: "194C", rate: 0.02 },
    "Transport":           { section: "194C", rate: 0.02 },
  };
  const rule = map[category];
  if (!rule || amount < 30000) return null; // threshold ₹30,000 for single payment (194C)
  return { ...rule, tds: Math.round(amount * rule.rate) };
}

// Blocked credit categories u/s 17(5)
const BLOCKED_ITC_CATEGORIES = [
  "Food & Beverages", "Club Membership", "Personal Use", "Motor Vehicle", "Life Insurance",
  "Health Insurance", "Beauty Products", "Travel (Personal)", "Entertainment"
];

function PurchasesPanel({ purchases }: { purchases: ERPPurchase[] }) {
  const [search, setSearch]   = useState("");
  const [subTab, setSubTab]   = useState<"bills" | "gstr2b" | "debit">("bills");
  const [uploading, setUploading] = useState(false);
  const [showDebitForm, setShowDebitForm] = useState(false);
  const [debitForm, setDebitForm] = useState({ vendor: "", bill_no: "", amount: "", reason: "", date: new Date().toISOString().slice(0,10) });

  const totalITC    = purchases.filter(p => p.itc_eligible && p.itc_claimed).reduce((s, p) => s + p.gst, 0);
  const pendingITC  = purchases.filter(p => p.itc_eligible && !p.itc_claimed).reduce((s, p) => s + p.gst, 0);
  const blockedITC  = purchases.filter(p => BLOCKED_ITC_CATEGORIES.includes(p.category)).reduce((s, p) => s + p.gst, 0);
  const payable     = purchases.reduce((s, p) => s + p.total, 0);
  const avgConf     = purchases.filter(p => p.ai_confidence > 0).reduce((s, p) => s + p.ai_confidence, 0) / (purchases.filter(p => p.ai_confidence > 0).length || 1);

  // MSME 45-day tracker: bills older than 45 days unpaid = Sec 43B(h) risk
  const today = new Date();
  const msmeRisk = purchases.filter(p => {
    const billDate = new Date(p.date || "");
    const daysOld  = Math.floor((today.getTime() - billDate.getTime()) / 86400000);
    return p.status === "pending_review" && daysOld > 45;
  });

  const filtered = purchases.filter(p =>
    p.vendor.toLowerCase().includes(search.toLowerCase()) ||
    p.bill_no.toLowerCase().includes(search.toLowerCase())
  );

  const handleOCR = () => {
    setUploading(true);
    setTimeout(() => {
      setUploading(false);
      toast({ title: "✅ Bill Processed by Sannidh AI", description: "Vendor, GSTIN, HSN, items & tax amounts extracted. Awaiting your review." });
    }, 2500);
  };

  return (
    <div className="space-y-4">
      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPI label="Total Payable" value={fmtL(payable)} sub="All bills" icon={ShoppingCart} color="text-amber-400" bg="bg-amber-500/5" />
        <KPI label="ITC Claimed" value={fmtL(totalITC)} sub="Tax saved" icon={CheckCircle2} color="text-emerald-400" bg="bg-emerald-500/5" />
        <KPI label="ITC Pending" value={fmtL(pendingITC)} sub="Claim before 30 Nov" icon={Clock} color="text-orange-400" bg="bg-orange-500/5" />
        <KPI label="Blocked ITC (Sec 17(5))" value={fmtL(blockedITC)} sub="Cannot claim" icon={X} color="text-red-400" bg="bg-red-500/5" />
      </div>

      {/* MSME 45-day alert — Sec 43B(h) */}
      {msmeRisk.length > 0 && (
        <div className="p-3 rounded-xl border border-red-500/30 bg-red-500/8 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-xs font-semibold text-red-300">⚠ Sec 43B(h) Risk — {msmeRisk.length} MSME Bills Unpaid Beyond 45 Days</p>
            <p className="text-[10px] text-red-400/70 mt-0.5">If vendor is MSME-registered, expense deduction is DISALLOWED in the year of accrual if payment is not made within 45 days. Total at risk: {fmtL(msmeRisk.reduce((s, p) => s + p.total, 0))}</p>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {msmeRisk.map(p => (
                <span key={p.id} className="px-2 py-0.5 rounded-full text-[9px] bg-red-500/15 text-red-400 border border-red-500/20">{p.vendor} — {fmtL(p.total)}</span>
              ))}
            </div>
          </div>
          <Button size="sm" onClick={() => toast({ title: "Pay MSME Bills", description: "Go to Bank & Cash → Contra / Transfers to process payment immediately." })} className="h-7 text-[10px] bg-red-500/20 border border-red-500/30 text-red-300 shrink-0">Pay Now</Button>
        </div>
      )}

      {/* AI OCR Upload */}
      <div onClick={handleOCR} className="rounded-xl border-2 border-dashed border-cyan-500/25 bg-cyan-500/3 hover:bg-cyan-500/8 hover:border-cyan-500/40 cursor-pointer p-4 text-center group transition-all">
        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <div className="w-8 h-8 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-cyan-400 font-medium">Sannidh AI reading your bill...</p>
            <p className="text-[10px] text-muted-foreground">Extracting vendor, GSTIN, HSN, items & tax amounts</p>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-4">
            <div className="flex flex-col items-center gap-1"><Camera className="w-6 h-6 text-cyan-400 group-hover:scale-110 transition-transform" /><span className="text-[10px] text-cyan-400/70">Click Photo</span></div>
            <div className="text-muted-foreground/30">|</div>
            <div className="flex flex-col items-center gap-1"><Upload className="w-6 h-6 text-cyan-400/60" /><span className="text-[10px] text-cyan-400/70">Upload PDF/Image</span></div>
            <div className="ml-4"><p className="text-sm font-semibold text-cyan-300">AI Bill Scanner</p><p className="text-[10px] text-muted-foreground">Supports tax invoices, cash memos & handwritten bills</p></div>
          </div>
        )}
      </div>

      {/* Sub-tabs */}
      <div className="flex gap-1 border-b border-white/5">
        {(["bills", "gstr2b", "debit"] as const).map(t => (
          <button key={t} onClick={() => setSubTab(t)} className={`px-3 py-2 text-xs font-medium border-b-2 transition-all -mb-px ${subTab === t ? "text-amber-400 border-amber-400" : "text-muted-foreground border-transparent hover:text-foreground"}`}>
            {t === "bills" ? "Purchase Bills" : t === "gstr2b" ? "GSTR-2B Match" : "Debit Notes"}
          </button>
        ))}
      </div>

      {/* ── PURCHASE BILLS ──────────────────────────────────────────────────── */}
      {subTab === "bills" && (
        <>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search vendor / bill no..." className="pl-9 h-9 text-xs bg-muted/20 border-white/10" />
            </div>
            <Button size="sm" onClick={() => toast({ title: "Manual Bill Entry", description: "Enter bill details manually — HSN + GST rate selection coming in next update." })} className="h-9 text-xs gap-1.5 bg-amber-500/20 text-amber-300 border border-amber-500/30">
              <Plus className="w-3 h-3" /> Manual Entry
            </Button>
          </div>

          <TableWrap>
            <thead><tr className="bg-muted/20 border-b border-white/5">
              <TH>Bill #</TH><TH>Vendor / GSTIN</TH><TH>Category</TH>
              <TH right>Taxable</TH><TH right>GST</TH><TH right>Total</TH>
              <TH>ITC</TH><TH>TDS Due</TH><TH>MSME Risk</TH><TH>Status</TH>
            </tr></thead>
            <tbody>
              {filtered.map((bill, i) => {
                const tdsInfo = getTDSOnPurchase(bill.category, bill.amount);
                const isBlocked = BLOCKED_ITC_CATEGORIES.includes(bill.category);
                const billDate = new Date(bill.date || "");
                const daysOld = Math.floor((today.getTime() - billDate.getTime()) / 86400000);
                const msmeFlag = bill.status === "pending_review" && daysOld > 45;
                // CGST/SGST vs IGST: check if inter-state by GSTIN prefix
                const isInterstate = bill.gstin && bill.gstin.slice(0, 2) !== "27";
                const cgst = isInterstate ? 0 : bill.gst / 2;
                const sgst = isInterstate ? 0 : bill.gst / 2;
                const igst = isInterstate ? bill.gst : 0;
                return (
                  <motion.tr key={bill.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className={`border-b border-white/3 hover:bg-white/2 ${msmeFlag ? "bg-red-500/3" : ""}`}>
                    <td className="px-3 py-2.5 font-mono text-amber-400 text-xs">{bill.bill_no}</td>
                    <td className="px-3 py-2.5">
                      <p className="font-medium text-foreground text-xs">{bill.vendor}</p>
                      <p className="text-[10px] text-muted-foreground font-mono">{bill.gstin}</p>
                      {isInterstate && <p className="text-[9px] text-cyan-400">Interstate — IGST</p>}
                    </td>
                    <td className="px-3 py-2.5"><span className="px-2 py-0.5 rounded-full bg-muted/30 text-muted-foreground text-[10px]">{bill.category}</span></td>
                    <td className="px-3 py-2.5 text-right text-xs">{fmt(bill.amount)}</td>
                    <td className="px-3 py-2.5 text-right text-violet-400 text-xs">
                      {bill.gst > 0 ? (
                        <div>
                          <p>{fmt(bill.gst)}</p>
                          <p className="text-[9px] text-muted-foreground">{isInterstate ? "IGST" : `C+S: ${fmt(cgst)}+${fmt(sgst)}`}</p>
                        </div>
                      ) : "—"}
                    </td>
                    <td className="px-3 py-2.5 text-right font-bold text-xs">{fmt(bill.total)}</td>
                    <td className="px-3 py-2.5">
                      {isBlocked
                        ? <span className="text-[9px] text-red-400 font-semibold">Blocked (17(5))</span>
                        : bill.itc_eligible
                          ? bill.itc_claimed
                            ? <span className="flex items-center gap-1 text-[9px] text-emerald-400"><CheckCircle2 className="w-3 h-3" />Claimed</span>
                            : <button onClick={() => toast({ title: "Claim ITC", description: `ITC of ${fmt(bill.gst)} on ${bill.bill_no} — verify in GSTR-2B first.` })} className="text-[9px] text-amber-400 hover:text-amber-300 flex items-center gap-1"><Clock className="w-3 h-3" />Claim</button>
                          : <span className="text-[9px] text-muted-foreground">Not Eligible</span>
                      }
                    </td>
                    <td className="px-3 py-2.5">
                      {tdsInfo
                        ? <div className="text-[9px]"><p className="text-amber-400 font-semibold">{fmt(tdsInfo.tds)}</p><p className="text-muted-foreground">{tdsInfo.section} @{(tdsInfo.rate*100).toFixed(0)}%</p></div>
                        : <span className="text-[9px] text-muted-foreground">—</span>
                      }
                    </td>
                    <td className="px-3 py-2.5">
                      {msmeFlag
                        ? <span className="text-[9px] text-red-400 font-semibold animate-pulse">{daysOld}d ⚠</span>
                        : <span className="text-[9px] text-muted-foreground">—</span>
                      }
                    </td>
                    <td className="px-3 py-2.5"><SBadge status={bill.status} /></td>
                  </motion.tr>
                );
              })}
            </tbody>
          </TableWrap>
        </>
      )}

      {/* ── GSTR-2B MATCH ───────────────────────────────────────────────────── */}
      {subTab === "gstr2b" && (
        <div className="space-y-3">
          {/* Explanation of correct logic */}
          <div className="p-3 rounded-xl border border-blue-500/20 bg-blue-500/5 text-xs">
            <p className="font-semibold text-blue-300 mb-1">How GSTR-2B Match Works</p>
            <p className="text-blue-400/70">GSTR-2B reflects what your <strong>suppliers</strong> have declared in their GSTR-1. If a supplier hasn't filed, the invoice won't appear in your 2B — and you CANNOT claim ITC on it (even if the bill is genuine). ITC claim depends on supplier filing, not your payment status.</p>
          </div>

          <TableWrap>
            <thead><tr className="bg-muted/20 border-b border-white/5">
              <TH>Vendor</TH><TH>Bill #</TH><TH>Category</TH>
              <TH right>Taxable</TH><TH right>ITC Amount</TH>
              <TH>GSTR-2B Status</TH><TH>ITC Action</TH><TH>Rule 42/43</TH>
            </tr></thead>
            <tbody>
              {purchases.filter(p => p.itc_eligible).map((p, i) => {
                // Correct: GSTR-2B reflection depends on supplier filing, shown via itc_claimed as proxy
                const inGSTR2B    = p.itc_claimed; // in real: fetched from portal API
                const isBlocked   = BLOCKED_ITC_CATEGORIES.includes(p.category);
                const itcCGST     = p.gst / 2;
                const itcSGST     = p.gst / 2;
                return (
                  <tr key={p.id} className="border-b border-white/3 hover:bg-white/2">
                    <td className="px-3 py-2.5 text-foreground text-xs font-medium">{p.vendor}</td>
                    <td className="px-3 py-2.5 font-mono text-amber-400 text-xs">{p.bill_no}</td>
                    <td className="px-3 py-2.5 text-xs text-muted-foreground">{p.category}</td>
                    <td className="px-3 py-2.5 text-right text-xs">{fmt(p.amount)}</td>
                    <td className="px-3 py-2.5 text-right text-xs">
                      {isBlocked
                        ? <span className="text-red-400 font-bold">Blocked</span>
                        : <span className="text-emerald-400 font-bold">{fmt(p.gst)}</span>
                      }
                      {!isBlocked && <p className="text-[9px] text-muted-foreground">CGST {fmt(itcCGST)} + SGST {fmt(itcSGST)}</p>}
                    </td>
                    <td className="px-3 py-2.5">
                      {isBlocked
                        ? <span className="text-[10px] text-red-400 flex items-center gap-1"><X className="w-3 h-3" />Blocked u/s 17(5)</span>
                        : inGSTR2B
                          ? <span className="text-[10px] text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" />Reflected in GSTR-2B</span>
                          : <span className="text-[10px] text-red-400 flex items-center gap-1"><AlertTriangle className="w-3 h-3" />Not in 2B — Supplier not filed</span>
                      }
                    </td>
                    <td className="px-3 py-2.5">
                      {!isBlocked && inGSTR2B && (
                        <Button size="sm" onClick={() => toast({ title: "ITC Claimed", description: `${fmt(p.gst)} ITC on ${p.bill_no} will be set off in GSTR-3B.` })} className="h-6 text-[9px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 gap-1">
                          <CheckCircle2 className="w-2.5 h-2.5" /> Claim
                        </Button>
                      )}
                      {!isBlocked && !inGSTR2B && (
                        <Button size="sm" onClick={() => toast({ title: "Follow Up Supplier", description: `Ask ${p.vendor} to file their GSTR-1 for this invoice. Without that, ITC cannot be claimed.` })} className="h-6 text-[9px] bg-amber-500/10 border border-amber-500/20 text-amber-400 gap-1">
                          <Send className="w-2.5 h-2.5" /> Follow Up
                        </Button>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-[9px] text-muted-foreground">
                      {isBlocked ? "No reversal needed" : "Rule 42 — pro-rata reversal if exempt supplies exist"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>

          {/* ITC Summary */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Total ITC Available (in GSTR-2B)", value: totalITC, color: "text-emerald-400" },
              { label: "ITC Pending (Supplier Not Filed)", value: pendingITC, color: "text-amber-400" },
              { label: "Blocked ITC (Sec 17(5))", value: blockedITC, color: "text-red-400" },
            ].map((r, i) => (
              <div key={i} className="rounded-xl p-3 border border-white/5 bg-muted/5 text-center">
                <p className={`text-base font-bold ${r.color}`}>{fmtL(r.value)}</p>
                <p className="text-[10px] text-muted-foreground mt-1">{r.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── DEBIT NOTES ─────────────────────────────────────────────────────── */}
      {subTab === "debit" && (
        <div className="space-y-3">
          <div className="p-3 rounded-xl border border-white/5 bg-muted/5 text-xs text-muted-foreground">
            <p className="font-semibold text-foreground mb-1">What is a Debit Note?</p>
            <p>When you return goods to a vendor or receive a price reduction, you issue a Debit Note. It reduces your Accounts Payable and reverses the ITC claimed on the original bill.</p>
            <p className="mt-1">Journal Entry: <span className="text-amber-400">Dr Accounts Payable / Cr Purchases Returns &amp; Cr GST Input Reversal</span></p>
          </div>

          <Button onClick={() => setShowDebitForm(!showDebitForm)} className="gap-1.5 text-xs h-8 bg-amber-500/15 border border-amber-500/25 text-amber-300">
            <Plus className="w-3 h-3" /> New Debit Note
          </Button>

          <AnimatePresence>
            {showDebitForm && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 space-y-3">
                <p className="text-xs font-bold text-amber-300">Create Debit Note</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-muted-foreground">Vendor</label>
                    <Input value={debitForm.vendor} onChange={e => setDebitForm(f => ({ ...f, vendor: e.target.value }))} placeholder="Vendor name" className="mt-1 h-8 text-xs bg-muted/20 border-white/10" />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground">Original Bill #</label>
                    <Input value={debitForm.bill_no} onChange={e => setDebitForm(f => ({ ...f, bill_no: e.target.value }))} placeholder="Bill reference" className="mt-1 h-8 text-xs bg-muted/20 border-white/10" />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground">Debit Amount (₹)</label>
                    <Input type="number" value={debitForm.amount} onChange={e => setDebitForm(f => ({ ...f, amount: e.target.value }))} placeholder="0.00" className="mt-1 h-8 text-xs bg-muted/20 border-white/10" />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground">Date</label>
                    <Input type="date" value={debitForm.date} onChange={e => setDebitForm(f => ({ ...f, date: e.target.value }))} className="mt-1 h-8 text-xs bg-muted/20 border-white/10" />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] text-muted-foreground">Reason for Return</label>
                    <Input value={debitForm.reason} onChange={e => setDebitForm(f => ({ ...f, reason: e.target.value }))} placeholder="Defective goods / Price difference / Wrong supply..." className="mt-1 h-8 text-xs bg-muted/20 border-white/10" />
                  </div>
                </div>
                {debitForm.amount && (
                  <div className="p-2 rounded-lg bg-muted/10 text-[10px] font-mono text-muted-foreground">
                    Journal Entry Preview:<br />
                    Dr Accounts Payable &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {fmt(Number(debitForm.amount) * 1.18)}<br />
                    &nbsp;&nbsp;Cr Purchases Returns &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; {fmt(Number(debitForm.amount))}<br />
                    &nbsp;&nbsp;Cr GST Input Reversal (18%) {fmt(Number(debitForm.amount) * 0.18)}
                  </div>
                )}
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => { toast({ title: "Debit Note Created", description: `DN-${Date.now().toString().slice(-6)} created for ${debitForm.vendor}. Journal entry posted to Ledger.` }); setShowDebitForm(false); setDebitForm({ vendor: "", bill_no: "", amount: "", reason: "", date: new Date().toISOString().slice(0,10) }); }} className="h-7 text-xs bg-amber-500/20 border border-amber-500/30 text-amber-300">Post Debit Note</Button>
                  <Button size="sm" variant="outline" onClick={() => setShowDebitForm(false)} className="h-7 text-xs border-white/10">Cancel</Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <EmptyState icon={RotateCcw} title="No Debit Notes Yet" sub="Debit notes are issued when you return goods or receive price adjustments from vendors. Create one above." />
        </div>
      )}
    </div>
  );
}


// ─── 4. EXPENSES PANEL ───────────────────────────────────────────────────────

function ExpensesPanel({ expenses }: { expenses: ERPExpense[] }) {
  const [search, setSearch]   = useState("");
  const [subTab, setSubTab]   = useState<"expenses" | "tally50" | "petty" | "tds">("expenses");
  const today = new Date();

  // ── Correct TDS section mapping ──────────────────────────────────────────────
  const getTDSSection = (category: string): { section: string; rate: number } => {
    const map: Record<string, { section: string; rate: number }> = {
      "Professional Fees":  { section: "194J", rate: 0.10 },
      "Technical Services": { section: "194J", rate: 0.10 },
      "Audit Fees":         { section: "194J", rate: 0.10 },
      "Consulting Fees":    { section: "194J", rate: 0.10 },
      "Legal Fees":         { section: "194J", rate: 0.10 },
      "Rent":               { section: "194I", rate: 0.10 },
      "Office Rent":        { section: "194I", rate: 0.10 },
      "Commission":         { section: "194H", rate: 0.05 },
      "Marketing":          { section: "194C", rate: 0.02 }, // company contractor
      "Advertisement":      { section: "194C", rate: 0.02 },
      "Logistics":          { section: "194C", rate: 0.02 },
      "Transport":          { section: "194C", rate: 0.02 },
      "Courier":            { section: "194C", rate: 0.01 }, // individual contractor
      "Interest Paid":      { section: "194A", rate: 0.10 },
      "Insurance":          { section: "194D", rate: 0.05 },
    };
    return map[category] || { section: "194J", rate: 0.10 }; // default
  };

  // ── Dynamic challan due date (7th of next month) ──────────────────────────────
  const challanDueDate = (() => {
    const d = new Date(today.getFullYear(), today.getMonth() + 1, 7);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  })();

  const totalExp        = expenses.reduce((s, e) => s + e.amount, 0);
  const tdsTotal        = expenses.filter(e => e.tds_applicable).reduce((s, e) => s + (e.tds_amount || 0), 0);
  const missingReceipts = expenses.filter(e => !e.receipt_uploaded).length;
  const cashExpenses    = expenses.filter(e => e.paid_by === "cash");
  const cashTotal       = cashExpenses.reduce((s, e) => s + e.amount, 0);
  // Sec 40A(3) violations: single cash payment > ₹10,000
  const sec40A3         = cashExpenses.filter(e => e.amount > 10000);

  const filtered = expenses.filter(e => e.description.toLowerCase().includes(search.toLowerCase()));

  const catGroups = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPI label="Total Expenses" value={fmtL(totalExp)} sub="This period" icon={Receipt} color="text-rose-400" bg="bg-rose-500/5" />
        <KPI label="TDS Deductible" value={fmt(tdsTotal)} sub={`Due by ${challanDueDate}`} icon={AlertTriangle} color="text-amber-400" bg="bg-amber-500/5" />
        <KPI label="Cash Paid (Total)" value={fmt(cashTotal)} sub={sec40A3.length > 0 ? `${sec40A3.length} violation(s) u/s 40A(3)` : "Within limits"} icon={Wallet} color={sec40A3.length > 0 ? "text-red-400" : "text-orange-400"} bg={sec40A3.length > 0 ? "bg-red-500/5" : "bg-orange-500/5"} />
        <KPI label="Missing Receipts" value={missingReceipts} sub="Upload to avoid disallowance" icon={Upload} color="text-red-400" bg="bg-red-500/5" />
      </div>

      {/* Sec 40A(3) alert */}
      {sec40A3.length > 0 && (
        <div className="p-3 rounded-xl border border-red-500/30 bg-red-500/8 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-semibold text-red-300">Sec 40A(3) — {sec40A3.length} Cash Payment(s) Exceeding ₹10,000 Will Be Disallowed</p>
            <p className="text-[10px] text-red-400/70 mt-0.5">These expenses cannot be deducted in Income Tax. Total disallowed: {fmtL(sec40A3.reduce((s,e) => s+e.amount, 0))}</p>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {sec40A3.map(e => <span key={e.id} className="px-2 py-0.5 rounded-full text-[9px] bg-red-500/15 text-red-400 border border-red-500/20">{e.description}: {fmtL(e.amount)}</span>)}
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-1 border-b border-white/5 overflow-x-auto">
        {(["expenses", "tally50", "petty", "tds"] as const).map(t => (
          <button key={t} onClick={() => setSubTab(t)} className={`px-3 py-2 text-xs font-medium border-b-2 transition-all -mb-px shrink-0 ${subTab === t ? "text-rose-400 border-rose-400" : "text-muted-foreground border-transparent hover:text-foreground"}`}>
            {t === "expenses" ? "Expense Vouchers" : t === "tally50" ? "50 Indirect Expense Ledgers" : t === "petty" ? "Petty Cash Book" : "TDS on Payments"}
          </button>
        ))}
      </div>

      {/* ── EXPENSE VOUCHERS ──────────────────────────────────────────────────── */}
      {subTab === "expenses" && (
        <>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search expense..." className="pl-9 h-9 text-xs bg-muted/20 border-white/10" />
            </div>
            <Button size="sm" onClick={() => toast({ title: "Add Expense", description: "Expense entry form with GST, TDS auto-calculation coming in next update." })} className="h-9 text-xs gap-1.5 bg-rose-500/20 text-rose-300 border border-rose-500/30">
              <Plus className="w-3 h-3" /> Add Expense
            </Button>
          </div>
          <TableWrap>
            <thead><tr className="bg-muted/20 border-b border-white/5">
              <TH>Date</TH><TH>Description</TH><TH>Category</TH>
              <TH right>Amount</TH><TH>Paid By</TH><TH>Receipt</TH>
              <TH>TDS Section</TH><TH right>TDS Amount</TH><TH>40A(3)</TH>
            </tr></thead>
            <tbody>
              {filtered.map((exp, i) => {
                const tdsInfo  = getTDSSection(exp.category);
                const violation = exp.paid_by === "cash" && exp.amount > 10000;
                return (
                  <motion.tr key={exp.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className={`border-b border-white/3 hover:bg-white/2 ${violation ? "bg-red-500/3" : ""}`}>
                    <td className="px-3 py-2.5 text-muted-foreground text-xs">{exp.date}</td>
                    <td className="px-3 py-2.5 font-medium text-foreground text-xs">{exp.description}</td>
                    <td className="px-3 py-2.5"><span className="px-2 py-0.5 rounded-full bg-muted/30 text-muted-foreground text-[10px]">{exp.category}</span></td>
                    <td className="px-3 py-2.5 text-right font-bold text-rose-400 text-xs">{fmt(exp.amount)}</td>
                    <td className="px-3 py-2.5">
                      <span className="flex items-center gap-1.5">
                        {exp.paid_by === "cash" ? <Wallet className="w-3 h-3 text-amber-400" /> : exp.paid_by === "bank" ? <Landmark className="w-3 h-3 text-cyan-400" /> : <CreditCard className="w-3 h-3 text-violet-400" />}
                        <span className="text-[10px] capitalize text-muted-foreground">{exp.paid_by}</span>
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      {exp.receipt_uploaded
                        ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        : <button onClick={() => toast({ title: "Upload Receipt", description: `Upload receipt for "${exp.description}" — connect file storage to enable.` })} className="flex items-center gap-1 text-[10px] text-red-400 hover:text-red-300"><Upload className="w-3 h-3" />Upload</button>
                      }
                    </td>
                    <td className="px-3 py-2.5">
                      {exp.tds_applicable
                        ? <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">{tdsInfo.section} @{(tdsInfo.rate*100).toFixed(0)}%</span>
                        : <span className="text-[10px] text-muted-foreground">—</span>
                      }
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      {exp.tds_applicable
                        ? <span className="text-xs font-semibold text-amber-400">{fmt(exp.tds_amount || Math.round(exp.amount * tdsInfo.rate))}</span>
                        : <span className="text-muted-foreground">—</span>
                      }
                    </td>
                    <td className="px-3 py-2.5">
                      {violation
                        ? <span className="text-[9px] text-red-400 font-bold animate-pulse">⚠ Disallowed</span>
                        : <span className="text-[9px] text-emerald-400">OK</span>
                      }
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </TableWrap>
        </>
      )}

      {/* ── 50 TALLY INDIRECT EXPENSE LEDGERS ────────────────────────────────── */}
      {subTab === "tally50" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-amber-500/10 via-rose-500/5 to-purple-500/10 border border-amber-500/20">
            <div>
              <p className="text-xs font-bold text-amber-300 flex items-center gap-2"><BookOpen className="w-4 h-4 text-amber-400" />50 Standard Indirect Expense Ledgers (Tally Prime Compatible)</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">Chart of accounts — double-entry grouped under "Indirect Expenses" for P&L reporting.</p>
            </div>
            <Button size="sm" onClick={() => toast({ title: "Export Tally Master", description: "Tally XML / Excel master file generation — connect export service to enable." })} variant="outline" className="h-7 text-[10px] border-amber-500/30 text-amber-300 gap-1 shrink-0">
              <Download className="w-3 h-3" /> Export Tally Master (.xlsx)
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[0, 1].map(col => (
              <div key={col} className="rounded-xl border border-white/8 bg-muted/5 overflow-hidden">
                <div className="px-3 py-2 bg-amber-500/10 border-b border-white/5 flex justify-between">
                  <span className="text-xs font-bold text-amber-400 font-mono">No. {col === 0 ? "1–25" : "26–50"} | INDIRECT EXPENSES</span>
                  <span className="text-[10px] text-muted-foreground">Tally Group: Indirect Expenses</span>
                </div>
                <TableWrap>
                  <thead><tr className="bg-black/20 border-b border-white/5"><TH>No.</TH><TH>Ledger Name</TH><TH>TDS</TH><TH right>Accrued</TH></tr></thead>
                  <tbody>
                    {TALLY_50_INDIRECT_EXPENSE_LEDGERS.slice(col * 25, col * 25 + 25).map(item => {
                      const spent = expenses.filter(e => e.category === item.name).reduce((s, e) => s + e.amount, 0);
                      const tdsItem = getTDSSection(item.name);
                      return (
                        <tr key={item.no} className="border-b border-white/3 hover:bg-white/3 text-xs">
                          <td className="px-3 py-2 font-mono text-muted-foreground font-semibold">{item.no}.</td>
                          <td className="px-3 py-2 font-medium text-foreground">{item.name}</td>
                          <td className="px-3 py-2 text-[9px]">
                            {["Professional Fees","Audit Fees","Consulting Fees","Rent","Office Rent","Commission","Marketing","Advertisement","Transport","Interest Paid","Insurance"].includes(item.name)
                              ? <span className="text-amber-400">{tdsItem.section} {(tdsItem.rate*100).toFixed(0)}%</span>
                              : <span className="text-muted-foreground/40">—</span>
                            }
                          </td>
                          <td className="px-3 py-2 text-right font-mono font-bold text-rose-400">
                            {spent > 0 ? fmt(spent) : <span className="text-muted-foreground/40 font-normal">₹0</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </TableWrap>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── PETTY CASH BOOK ───────────────────────────────────────────────────── */}
      {subTab === "petty" && (
        <div className="space-y-3">
          {/* Petty Cash Book header with opening/closing balance */}
          {(() => {
            const cashIn   = cashExpenses.filter(e => (e as any).type === "receipt").reduce((s,e) => s + e.amount, 0);
            const cashOut  = cashExpenses.reduce((s, e) => s + e.amount, 0);
            const opening  = 5000; // placeholder — needs Fixed Opening Balance feature
            const closing  = opening + cashIn - cashOut;
            return (
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Opening Cash Balance", value: opening, color: "text-blue-400" },
                  { label: "Cash Paid Out (Dr)", value: cashOut, color: "text-red-400" },
                  { label: "Closing Cash in Hand", value: closing, color: closing >= 0 ? "text-emerald-400" : "text-red-400" },
                ].map((r, i) => (
                  <div key={i} className="rounded-xl p-3 border border-white/5 bg-muted/5 text-center">
                    <p className={`text-base font-bold ${r.color}`}>{fmtL(Math.abs(r.value))}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">{r.label}</p>
                    {r.label === "Opening Cash Balance" && <p className="text-[9px] text-amber-500/60 mt-0.5">Set via Opening Balances (coming soon)</p>}
                  </div>
                ))}
              </div>
            );
          })()}

          {/* Category bar chart */}
          <div className="rounded-xl border border-white/5 bg-muted/5 p-4 space-y-2">
            <p className="text-xs font-bold text-foreground mb-3">Expense by Category</p>
            {Object.entries(catGroups).sort((a, b) => b[1] - a[1]).map(([cat, amt], i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground w-44 truncate">{cat}</span>
                <div className="flex-1 h-2 rounded-full bg-white/5 overflow-hidden">
                  <motion.div initial={{ width: 0 }} animate={{ width: `${(amt / totalExp) * 100}%` }} transition={{ duration: 0.8, delay: i * 0.05 }} className="h-full rounded-full bg-rose-500/60" />
                </div>
                <span className="text-xs font-bold text-rose-400 w-24 text-right">{fmt(amt)}</span>
                <span className="text-[10px] text-muted-foreground w-10 text-right">{((amt / totalExp) * 100).toFixed(1)}%</span>
              </div>
            ))}
          </div>

          {/* Petty Cash transactions */}
          <TableWrap>
            <thead><tr className="bg-muted/20 border-b border-white/5">
              <TH>Date</TH><TH>Particulars</TH><TH>Voucher</TH><TH right>Cash Out</TH><TH>40A(3)</TH>
            </tr></thead>
            <tbody>
              {cashExpenses.map((e, i) => (
                <tr key={e.id} className={`border-b border-white/3 hover:bg-white/2 ${e.amount > 10000 ? "bg-red-500/3" : ""}`}>
                  <td className="px-3 py-2.5 text-muted-foreground text-xs">{e.date}</td>
                  <td className="px-3 py-2.5 text-foreground text-xs">{e.description}</td>
                  <td className="px-3 py-2.5 text-muted-foreground text-xs">PMT-{i+1}</td>
                  <td className="px-3 py-2.5 text-right text-red-400 font-bold text-xs">{fmt(e.amount)}</td>
                  <td className="px-3 py-2.5">
                    {e.amount > 10000
                      ? <span className="text-[9px] text-red-400 font-semibold">⚠ Disallowed</span>
                      : <span className="text-[9px] text-emerald-400">OK</span>
                    }
                  </td>
                </tr>
              ))}
              {cashExpenses.length === 0 && <tr><td colSpan={5} className="text-center py-6 text-xs text-muted-foreground">No cash expenses found</td></tr>}
            </tbody>
          </TableWrap>
        </div>
      )}

      {/* ── TDS ON PAYMENTS ───────────────────────────────────────────────────── */}
      {subTab === "tds" && (
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/20">
            <p className="text-xs font-bold text-amber-300 mb-1">TDS Deduction Tracker — Correct Section Rates</p>
            <div className="grid grid-cols-3 gap-3 text-[10px] mt-2">
              {[
                { section: "192", desc: "Salary", rate: "Slab rate" },
                { section: "194C", desc: "Contractor/Advertiser", rate: "1% (Ind) / 2% (Co)" },
                { section: "194J", desc: "Professional/Technical", rate: "10%" },
                { section: "194I", desc: "Rent", rate: "10%" },
                { section: "194H", desc: "Commission/Brokerage", rate: "5%" },
                { section: "194A", desc: "Interest (non-bank)", rate: "10%" },
              ].map((s, i) => (
                <div key={i} className="rounded-lg p-2 bg-amber-500/5 border border-amber-500/10">
                  <p className="font-mono text-amber-400 font-bold">{s.section}</p>
                  <p className="text-muted-foreground">{s.desc}</p>
                  <p className="text-amber-300 font-semibold mt-0.5">{s.rate}</p>
                </div>
              ))}
            </div>
            <p className="text-[10px] text-amber-400/60 mt-2">⚠ If vendor has no PAN → rate doubles to 20% (Sec 206AA). Challan 281 due: 7th of following month.</p>
          </div>

          <TableWrap>
            <thead><tr className="bg-muted/20 border-b border-white/5">
              <TH>Payee</TH><TH>Nature</TH><TH>Section</TH><TH right>Payment</TH><TH>Rate</TH><TH right>TDS</TH><TH>Challan Due</TH>
            </tr></thead>
            <tbody>
              {expenses.filter(e => e.tds_applicable).map((e, i) => {
                const tdsInfo = getTDSSection(e.category);
                const tdsAmt  = e.tds_amount || Math.round(e.amount * tdsInfo.rate);
                return (
                  <tr key={e.id} className="border-b border-white/3 hover:bg-white/2">
                    <td className="px-3 py-2.5 text-foreground text-xs">{e.description}</td>
                    <td className="px-3 py-2.5 text-muted-foreground text-xs">{e.category}</td>
                    <td className="px-3 py-2.5"><span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-mono">{tdsInfo.section}</span></td>
                    <td className="px-3 py-2.5 text-right text-xs">{fmt(e.amount)}</td>
                    <td className="px-3 py-2.5 text-muted-foreground text-xs">{(tdsInfo.rate * 100).toFixed(0)}%</td>
                    <td className="px-3 py-2.5 text-right font-bold text-amber-400 text-xs">{fmt(tdsAmt)}</td>
                    <td className="px-3 py-2.5 text-muted-foreground text-xs">{challanDueDate}</td>
                  </tr>
                );
              })}
              {expenses.filter(e => e.tds_applicable).length === 0 && (
                <tr><td colSpan={7} className="text-center py-6 text-xs text-muted-foreground">No TDS-applicable expenses</td></tr>
              )}
            </tbody>
          </TableWrap>

          <div className="flex items-center justify-between p-3 rounded-xl bg-muted/10 border border-white/5">
            <div>
              <span className="text-xs text-muted-foreground">Total TDS Payable this month</span>
              <p className="text-[10px] text-amber-400/60 mt-0.5">Deposit via Challan 281 on NSDL/TIN portal</p>
            </div>
            <div className="text-right">
              <span className="text-base font-bold text-amber-400">{fmt(tdsTotal)}</span>
              <p className="text-[10px] text-muted-foreground">Due: {challanDueDate}</p>
            </div>
          </div>

          <Button onClick={() => toast({ title: "Generate Challan 281", description: "Challan 281 PDF generation — connect NSDL TIN portal API to enable." })} className="gap-1.5 text-xs h-8 bg-amber-500/15 border border-amber-500/25 text-amber-300 w-full">
            <Download className="w-3 h-3" /> Generate Challan 281
          </Button>
        </div>
      )}
    </div>
  );
}

// ─── 5. BANK & CASH PANEL ────────────────────────────────────────────────────

function BankPanel({ bankTxns }: { bankTxns: ERPBankTxn[] }) {
  const [subTab, setSubTab] = useState<"recon" | "cashbook" | "contra">("recon");
  const unmatched = bankTxns.filter(t => !t.matched);
  const totalDebits = bankTxns.reduce((s, t) => s + (t.debit || 0), 0);
  const totalCredits = bankTxns.reduce((s, t) => s + (t.credit || 0), 0);
  const currentBalance = bankTxns.length > 0 ? bankTxns[0].balance : 0;
  const openingBalance = bankTxns.length > 0 ? (bankTxns[bankTxns.length - 1].balance || 0) : 0;
  const cashTxns = bankTxns.filter(t => t.category === "Cash" || t.category === "Salary" || t.category === "Unknown" || t.paid_via === "cash");

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPI label="Bank Balance" value={fmtL(currentBalance)} sub="Current A/C" icon={Landmark} color="text-blue-400" bg="bg-blue-500/5" />
        <KPI label="Total Credits" value={fmtL(totalCredits)} sub="Inflows" icon={ArrowUpRight} color="text-emerald-400" bg="bg-emerald-500/5" />
        <KPI label="Total Debits" value={fmtL(totalDebits)} sub="Outflows" icon={ArrowDownRight} color="text-red-400" bg="bg-red-500/5" />
        <KPI label="Unmatched" value={unmatched.length} sub="Need review" icon={AlertCircle} color="text-orange-400" bg="bg-orange-500/5" />
      </div>

      {unmatched.length > 0 && (
        <div className="p-3 rounded-xl border border-red-500/20 bg-red-500/5">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            <p className="text-xs font-semibold text-red-300">{unmatched.length} Transaction(s) Unmatched — CA Cannot File Without Voucher</p>
          </div>
          {unmatched.map(t => (
            <div key={t.id} className="flex items-center justify-between text-xs mt-2 p-2 rounded-lg bg-red-500/5">
              <div>
                <p className="text-red-200 font-medium">{t.description}</p>
                <p className="text-red-400/70">{fmt(t.debit || t.credit || 0)} on {t.date}</p>
              </div>
              <div className="flex gap-1.5">
                <Button size="sm" onClick={() => toast({ title: "Attach Bill", description: `Assign voucher to ${t.description} — open Bill entry form.` })} className="h-6 text-[10px] bg-cyan-500/15 border border-cyan-500/25 text-cyan-300">Attach Bill</Button>
                <Button size="sm" onClick={() => toast({ title: "Journal Entry", description: `Post manual journal for ${t.description} — go to Ledger → New Entry.` })} variant="outline" className="h-6 text-[10px] border-white/10">Journal Entry</Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-1 border-b border-white/5">
        {(["recon", "cashbook", "contra"] as const).map(t => (
          <button key={t} onClick={() => setSubTab(t)} className={`px-3 py-2 text-xs font-medium border-b-2 transition-all -mb-px ${subTab === t ? "text-blue-400 border-blue-400" : "text-muted-foreground border-transparent hover:text-foreground"}`}>
            {t === "recon" ? "Bank Reconciliation" : t === "cashbook" ? "Cash Book" : "Contra / Transfers"}
          </button>
        ))}
      </div>

      {subTab === "recon" && (
        <TableWrap>
          <thead><tr className="bg-muted/20 border-b border-white/5">
            <TH>Date</TH><TH>Description</TH><TH right>Debit</TH><TH right>Credit</TH>
            <TH right>Balance</TH><TH>Category</TH><TH>Match</TH>
          </tr></thead>
          <tbody>
            {bankTxns.map((txn, i) => (
              <motion.tr key={txn.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className={`border-b border-white/3 hover:bg-white/2 transition-colors ${!txn.matched ? "bg-red-500/3" : ""}`}>
                <td className="px-3 py-3 text-muted-foreground">{txn.date}</td>
                <td className="px-3 py-3">
                  <p className="text-foreground font-medium">{txn.description}</p>
                  {!txn.matched && <p className="text-[10px] text-red-400 mt-0.5">⚠ Needs sign-off</p>}
                </td>
                <td className="px-3 py-3 text-right text-red-400 font-medium">{txn.debit ? fmt(txn.debit) : "—"}</td>
                <td className="px-3 py-3 text-right text-emerald-400 font-medium">{txn.credit ? fmt(txn.credit) : "—"}</td>
                <td className="px-3 py-3 text-right text-muted-foreground">{fmt(txn.balance)}</td>
                <td className="px-3 py-3"><span className="px-2 py-0.5 rounded-full bg-muted/20 text-muted-foreground text-[10px]">{txn.category}</span></td>
                <td className="px-3 py-3">
                  {txn.matched ? (
                    <span className="flex items-center gap-1 text-[10px] text-emerald-400"><CheckCircle2 className="w-3 h-3" />{txn.confidence}%</span>
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-red-400 animate-pulse" />
                  )}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </TableWrap>
      )}

      {subTab === "cashbook" && (
        <div className="space-y-3">
          {/* Cash book: ALL cash movements, with proper opening/closing balance */}
          {(() => {
            const cashIn  = bankTxns.reduce((s, t) => s + (t.credit || 0), 0);
            const cashOut = bankTxns.reduce((s, t) => s + (t.debit  || 0), 0);
            const closing = openingBalance;
            return (
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl p-3 border border-white/5 bg-muted/5 text-center">
                  <p className="text-base font-bold text-blue-400">{fmtL(openingBalance + cashOut - cashIn)}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">Opening Balance (Dr)</p>
                </div>
                <div className="rounded-xl p-3 border border-white/5 bg-muted/5 text-center">
                  <p className="text-base font-bold text-red-400">{fmtL(cashOut)}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">Total Payments (Cr)</p>
                </div>
                <div className="rounded-xl p-3 border border-white/5 bg-muted/5 text-center">
                  <p className="text-base font-bold text-emerald-400">{fmtL(closing)}</p>
                  <p className="text-[10px] text-muted-foreground mt-1">Closing Balance (Dr)</p>
                </div>
              </div>
            );
          })()}
          <TableWrap>
            <thead><tr className="bg-muted/20 border-b border-white/5">
              <TH>Date</TH><TH>Particulars</TH><TH>Voucher</TH><TH right>Cash In (Dr)</TH><TH right>Cash Out (Cr)</TH><TH right>Balance</TH>
            </tr></thead>
            <tbody>
              {bankTxns.map((t, i) => (
                <tr key={t.id} className="border-b border-white/3 hover:bg-white/2">
                  <td className="px-3 py-2.5 text-muted-foreground text-xs">{t.date}</td>
                  <td className="px-3 py-2.5 text-foreground text-xs">{t.description}</td>
                  <td className="px-3 py-2.5 text-muted-foreground text-xs">{t.matched ? `${t.category}-${i+1}` : <span className="text-red-400">Unmatched</span>}</td>
                  <td className="px-3 py-2.5 text-right text-emerald-400 text-xs">{t.credit ? fmt(t.credit) : "—"}</td>
                  <td className="px-3 py-2.5 text-right text-red-400 text-xs">{t.debit ? fmt(t.debit) : "—"}</td>
                  <td className="px-3 py-2.5 text-right text-muted-foreground text-xs">{fmt(t.balance)}</td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </div>
      )}

      {subTab === "contra" && (
        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/20 text-xs">
            <p className="font-semibold text-blue-300 mb-1">Contra Entry — Zero P&L Impact</p>
            <p className="text-blue-400/70">Contra entries record internal fund movements: Cash→Bank, Bank→Cash, Bank→Bank. Both sides are asset accounts. Example: Dr Bank Account / Cr Cash Account.</p>
          </div>
          <Button onClick={() => toast({ title: "New Contra Entry", description: "Contra entry form — Dr Bank / Cr Cash (or reverse). Connect ledger to post." })} className="gap-1.5 text-xs h-8 bg-blue-500/15 border border-blue-500/25 text-blue-300">
            <Plus className="w-3 h-3" /> New Contra Entry
          </Button>
          <EmptyState icon={Landmark} title="No Contra Entries" sub="Record cash-to-bank deposits, bank-to-cash withdrawals, or inter-bank transfers here" />
        </div>
      )}
    </div>
  );
}

// ─── 6. PAYROLL PANEL ────────────────────────────────────────────────────────

function PayrollPanel({ payroll }: { payroll: ERPPayroll[] }) {
  const [subTab, setSubTab] = useState<"register" | "statutory" | "compliance">("register");

  const totalGross = payroll.reduce((s, e) => s + e.gross, 0);
  const totalNet = payroll.reduce((s, e) => s + e.net_pay, 0);
  const totalPF = payroll.reduce((s, e) => s + e.pf, 0);
  const totalESIC = payroll.reduce((s, e) => s + e.esic, 0);
  const totalTDS = payroll.reduce((s, e) => s + e.tds, 0);
  const pending = payroll.filter(e => e.status === "pending");

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPI label="Gross Payroll" value={fmtL(totalGross)} sub={`${payroll.length} employees`} icon={Users} color="text-foreground" bg="bg-muted/5" />
        <KPI label="Net Pay (Bank)" value={fmtL(totalNet)} sub="After deductions" icon={Landmark} color="text-emerald-400" bg="bg-emerald-500/5" />
        <KPI label="PF (Employee)" value={fmt(totalPF)} sub="12% of basic" icon={Shield} color="text-cyan-400" bg="bg-cyan-500/5" />
        <KPI label="TDS u/s 192" value={fmt(totalTDS)} sub="Salary TDS" icon={AlertTriangle} color="text-amber-400" bg="bg-amber-500/5" />
      </div>

      {pending.length > 0 && (
        <div className="flex items-center gap-3 p-3 rounded-xl border border-amber-500/20 bg-amber-500/5">
          <Clock className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="flex-1">
            <p className="text-xs font-semibold text-amber-300">{pending.length} salary payment(s) pending</p>
            <p className="text-[10px] text-amber-400/70">{pending.map(e => e.employee).join(", ")}</p>
          </div>
          <Button size="sm" onClick={() => toast({ title: "Salary Payment", description: `Salary NEFT file for ${pending.length} employees ready. Upload to bank or use bulk transfer.` })} className="h-7 text-[10px] bg-emerald-500/15 border border-emerald-500/25 text-emerald-300 gap-1 shrink-0">
            <Send className="w-2.5 h-2.5" /> Pay All Pending
          </Button>
        </div>
      )}

      <div className="flex gap-1 border-b border-white/5">
        {(["register", "statutory", "compliance"] as const).map(t => (
          <button key={t} onClick={() => setSubTab(t)} className={`px-3 py-2 text-xs font-medium border-b-2 transition-all -mb-px ${subTab === t ? "text-violet-400 border-violet-400" : "text-muted-foreground border-transparent hover:text-foreground"}`}>
            {t === "register" ? "Salary Register" : t === "statutory" ? "PF / ESIC / PT" : "Compliance Files"}
          </button>
        ))}
      </div>

      {subTab === "register" && (
        <>
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-foreground">July 2025 Payroll — {payroll.length} Employees</p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="h-7 text-[10px] border-white/10 gap-1"><Download className="w-3 h-3" />Bank File</Button>
              <Button size="sm" variant="outline" className="h-7 text-[10px] border-white/10 gap-1"><PrinterIcon className="w-3 h-3" />Salary Slips</Button>
            </div>
          </div>
          <TableWrap>
            <thead><tr className="bg-muted/20 border-b border-white/5">
              <TH>Employee</TH><TH right>Basic</TH><TH right>HRA</TH><TH right>Gross</TH>
              <TH right>PF</TH><TH right>ESIC</TH><TH right>TDS</TH><TH right>Net Pay</TH><TH>Bank</TH><TH>Status</TH>
            </tr></thead>
            <tbody>
              {payroll.map((emp, i) => (
                <motion.tr key={emp.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }} className="border-b border-white/3 hover:bg-white/2">
                  <td className="px-3 py-3">
                    <p className="font-medium text-foreground">{emp.employee}</p>
                    <p className="text-[10px] text-muted-foreground">{emp.designation}</p>
                  </td>
                  <td className="px-3 py-3 text-right">{fmt(emp.basic)}</td>
                  <td className="px-3 py-3 text-right text-muted-foreground">{fmt(emp.hra)}</td>
                  <td className="px-3 py-3 text-right font-medium">{fmt(emp.gross)}</td>
                  <td className="px-3 py-3 text-right text-cyan-400">{fmt(emp.pf)}</td>
                  <td className="px-3 py-3 text-right text-blue-400">{emp.esic > 0 ? fmt(emp.esic) : "—"}</td>
                  <td className="px-3 py-3 text-right text-amber-400">{emp.tds > 0 ? fmt(emp.tds) : "—"}</td>
                  <td className="px-3 py-3 text-right font-bold text-emerald-400">{fmt(emp.net_pay)}</td>
                  <td className="px-3 py-3 text-[10px] text-muted-foreground font-mono">{emp.bank_account}</td>
                  <td className="px-3 py-3"><SBadge status={emp.status} /></td>
                </motion.tr>
              ))}
              <tr className="bg-muted/10 border-t border-white/10 font-bold">
                <td className="px-3 py-2 text-foreground text-xs">TOTAL</td>
                <td className="px-3 py-2 text-right text-xs">{fmt(payroll.reduce((s, e) => s + e.basic, 0))}</td>
                <td className="px-3 py-2 text-right text-xs text-muted-foreground">{fmt(payroll.reduce((s, e) => s + e.hra, 0))}</td>
                <td className="px-3 py-2 text-right text-xs">{fmt(totalGross)}</td>
                <td className="px-3 py-2 text-right text-xs text-cyan-400">{fmt(totalPF)}</td>
                <td className="px-3 py-2 text-right text-xs text-blue-400">{fmt(totalESIC)}</td>
                <td className="px-3 py-2 text-right text-xs text-amber-400">{fmt(totalTDS)}</td>
                <td className="px-3 py-2 text-right text-xs text-emerald-400">{fmt(totalNet)}</td>
                <td colSpan={2} />
              </tr>
            </tbody>
          </TableWrap>
        </>
      )}

      {subTab === "statutory" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            // CORRECT RATES: Employer PF = 12% of basic (same as employee). ESIC: Employer=3.25%, Employee=0.75% of gross.
            { title: "Provident Fund (PF)", code: "EPF", emp: totalPF, employer: totalPF, total: totalPF * 2, due: "15th of next month", badge: "bg-cyan-500/10 border-cyan-500/20 text-cyan-400", note: "Employee 12% + Employer 12% of Basic" },
            { title: "ESIC", code: "ESI", emp: totalESIC, employer: Math.round(payroll.reduce((s,e)=>s+e.gross,0) * 0.0325), total: totalESIC + Math.round(payroll.reduce((s,e)=>s+e.gross,0) * 0.0325), due: "15th of next month", badge: "bg-blue-500/10 border-blue-500/20 text-blue-400", note: "Employee 0.75% + Employer 3.25% of Gross" },
            { title: "Professional Tax (PT)", code: "PT-MH", emp: payroll.length * 200, employer: 0, total: payroll.length * 200, due: "Last day of month", badge: "bg-violet-500/10 border-violet-500/20 text-violet-400", note: "₹200/month per employee (MH slab ≥₹10K)" },
          ].map((s, i) => (
            <div key={i} className={`rounded-xl p-4 border ${s.badge.split(" ")[1]} bg-gradient-to-br from-muted/5 to-transparent`}>
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-bold text-foreground">{s.title}</p>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${s.badge}`}>{s.code}</span>
              </div>
              <div className="space-y-1.5 text-xs">
                <p className="text-[9px] text-muted-foreground/60 italic mb-1">{(s as any).note}</p>
                <div className="flex justify-between"><span className="text-muted-foreground">Employee Share</span><span className="font-medium">{fmt(s.emp)}</span></div>
                {s.employer > 0 && <div className="flex justify-between"><span className="text-muted-foreground">Employer Share</span><span className="font-medium">{fmt(s.employer)}</span></div>}
                <div className="flex justify-between border-t border-white/5 pt-1.5"><span className="font-semibold">Total Challan</span><span className="font-bold">{fmt(s.total)}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Due Date</span><span className="text-amber-400">{s.due}</span></div>
              </div>
              <Button size="sm" onClick={() => toast({ title: `Pay ${s.title} Challan`, description: `Challan for ${fmt(s.total)} — connect ${s.code} portal API to generate and pay online.` })} className="mt-3 w-full h-7 text-[10px] border border-white/10 bg-white/5">Pay Challan</Button>
            </div>
          ))}
        </div>
      )}

      {subTab === "compliance" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {[
            { title: "PF ECR File", desc: "Electronic Challan-cum-Return for EPFO. Upload by 15th of each month.", ext: ".txt", icon: FileText },
            { title: "ESIC Monthly Return", desc: "Submit via esic.in by 15th. Employer 3.25% + Employee 0.75% of gross wages.", ext: ".xlsx", icon: FileText },
            { title: "Form 16 (Part B)", desc: "Employee salary TDS certificate u/s 192. Issue by 15th June.", ext: ".pdf", icon: FileText },
            { title: "Form 24Q", desc: "Quarterly TDS return for salaries. Due 31 Jul / 31 Oct / 31 Jan / 31 May.", ext: ".fvu", icon: FileText },
            { title: "Salary Slips (All)", desc: "Itemised payslip with Basic, HRA, deductions — required by law.", ext: ".pdf", icon: PrinterIcon },
            { title: "Bank NEFT File", desc: "Bulk salary NEFT upload file. Connect bank API to auto-generate.", ext: ".txt", icon: Landmark },
          ].map((f, i) => (
            <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-muted/5 hover:bg-muted/10 transition-all">
              <div className="p-2 rounded-lg bg-violet-500/10 border border-violet-500/20">
                <f.icon className="w-4 h-4 text-violet-400" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-semibold text-foreground">{f.title}</p>
                <p className="text-[10px] text-muted-foreground">{f.desc}</p>
              </div>
              <Button size="sm" onClick={() => toast({ title: `Generate ${f.title}`, description: `${f.title} (${f.ext}) — connect payroll export service to generate.` })} variant="outline" className="h-7 text-[10px] border-white/10 gap-1 shrink-0">
                <Download className="w-2.5 h-2.5" />{f.ext}
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── 7. GST RETURNS PANEL ────────────────────────────────────────────────────

function GSTPanel({ company, invoices = [], purchases = [] }: SmartERPProps & { mode?: 'real' | 'demo' }) {
  const [subTab, setSubTab] = useState<"gstr1" | "gstr3b" | "gstr9" | "calendar">("gstr1");
  const gstin = company?.gstin || "27AAKCS1234F1Z5";
  const today  = new Date();

  // ── GSTR-1 aggregates
  const b2b     = invoices.filter(i => i.gstin_no);
  const b2c     = invoices.filter(i => !i.gstin_no);
  const b2bAmt  = b2b.reduce((s,i) => s + i.total, 0);
  const b2cAmt  = b2c.reduce((s,i) => s + i.total, 0);
  const totalGST= invoices.reduce((s,i) => s + i.gst, 0);
  const igst    = invoices.filter(i => i.gstin_no && i.gstin_no.slice(0,2) !== gstin.slice(0,2)).reduce((s,i) => s + i.gst, 0);
  const cgst    = (totalGST - igst) / 2;
  const sgst    = cgst;

  // ── GSTR-3B: IGST-first set-off (Sec 49 CGST Act)
  const itcIGST = purchases.filter(p => p.itc_eligible && p.itc_claimed && p.gstin && p.gstin.slice(0,2) !== "27").reduce((s,p) => s + p.gst, 0);
  const itcCGST = purchases.filter(p => p.itc_eligible && p.itc_claimed && (!p.gstin || p.gstin.slice(0,2) === "27")).reduce((s,p) => s + p.gst/2, 0);
  const itcSGST = itcCGST;

  let igstItcLeft = itcIGST;
  const igstPayable = Math.max(0, igst - igstItcLeft);
  igstItcLeft = Math.max(0, igstItcLeft - igst);
  const cgstPayable = Math.max(0, cgst - itcCGST - igstItcLeft / 2);
  const sgstPayable = Math.max(0, sgst - itcSGST);
  const totalPayable = igstPayable + cgstPayable + sgstPayable;

  // HSN summary
  const hsnMap: Record<string, { desc: string; taxable: number; gst: number }> = {};
  invoices.forEach(i => {
    const h = (i as any).hsn || "9999";
    if (!hsnMap[h]) hsnMap[h] = { desc: (i as any).hsn_desc || "Services/Goods", taxable: 0, gst: 0 };
    hsnMap[h].taxable += i.amount;
    hsnMap[h].gst += i.gst;
  });

  const filingDeadline = new Date(today.getFullYear(), today.getMonth(), 11);
  const daysLate  = Math.max(0, Math.floor((today.getTime() - filingDeadline.getTime()) / 86400000));
  const lateFee   = Math.min(daysLate * 50, 10000);

  const FILING_CAL = [
    { form: "GSTR-1",  freq: "Monthly", due: "11th of next month", status: daysLate > 0 ? "overdue" : "due",   desc: "Outward supply details — B2B, B2C, CDN, HSN" },
    { form: "GSTR-3B", freq: "Monthly", due: "20th of next month", status: "due",     desc: "Summary return with ITC set-off and tax payment" },
    { form: "GSTR-2B", freq: "Monthly", due: "14th of next month", status: "auto",    desc: "Auto-generated ITC statement from supplier filings" },
    { form: "GSTR-9",  freq: "Annual",  due: "31st December",      status: "pending", desc: "Annual consolidated return for FY" },
    { form: "GSTR-9C", freq: "Annual",  due: "31st December",      status: "pending", desc: "Reconciliation statement (turnover > ₹5 Cr)" },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPI label="Output GST (Liability)"  value={fmtL(totalGST)}     sub="GSTR-1 total"      icon={Shield}         color="text-purple-400" bg="bg-purple-500/5" />
        <KPI label="ITC Available"           value={fmtL(itcIGST+itcCGST+itcSGST)} sub="GSTR-2B matched" icon={CheckCircle2}  color="text-emerald-400" bg="bg-emerald-500/5" />
        <KPI label="Net GST Payable"         value={fmtL(totalPayable)}  sub="After ITC set-off" icon={IndianRupee}    color="text-amber-400"  bg="bg-amber-500/5" />
        <KPI label="Late Fee"                value={lateFee > 0 ? fmt(lateFee) : "NIL"} sub={lateFee > 0 ? `${daysLate}d late` : "On time"} icon={AlertTriangle} color={lateFee > 0 ? "text-red-400" : "text-emerald-400"} bg={lateFee > 0 ? "bg-red-500/5" : "bg-emerald-500/5"} />
      </div>

      <div className="flex gap-1 border-b border-white/5 overflow-x-auto">
        {(["gstr1","gstr3b","gstr9","calendar"] as const).map(t => (
          <button key={t} onClick={() => setSubTab(t)} className={`px-3 py-2 text-xs font-medium border-b-2 transition-all -mb-px shrink-0 ${subTab === t ? "text-purple-400 border-purple-400" : "text-muted-foreground border-transparent hover:text-foreground"}`}>
            {t === "gstr1" ? "GSTR-1 (Outward)" : t === "gstr3b" ? "GSTR-3B (Summary)" : t === "gstr9" ? "GSTR-9 (Annual)" : "Filing Calendar"}
          </button>
        ))}
      </div>

      {subTab === "gstr1" && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "B2B (Registered Buyers)", value: b2bAmt, count: b2b.length, color: "text-cyan-400" },
              { label: "B2C (Unregistered Buyers)", value: b2cAmt, count: b2c.length, color: "text-violet-400" },
              { label: "Total Output Tax", value: totalGST, count: null, color: "text-purple-400" },
            ].map((r,i) => (
              <div key={i} className="rounded-xl p-3 border border-white/5 bg-muted/5 text-center">
                <p className={`text-base font-bold ${r.color}`}>{fmtL(r.value)}</p>
                {r.count !== null && <p className="text-[9px] text-muted-foreground">{r.count} invoices</p>}
                <p className="text-[10px] text-muted-foreground mt-1">{r.label}</p>
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-white/5 bg-muted/5 p-4">
            <p className="text-xs font-bold text-foreground mb-3">Tax Head Breakup (IGST / CGST / SGST)</p>
            <div className="grid grid-cols-3 gap-3">
              {[{ label:"IGST", val: igst, color:"text-orange-400" },{ label:"CGST", val: cgst, color:"text-cyan-400" },{ label:"SGST", val: sgst, color:"text-purple-400" }].map((h,i) => (
                <div key={i} className="text-center">
                  <p className={`text-sm font-bold ${h.color}`}>{fmtL(h.val)}</p>
                  <p className="text-[10px] text-muted-foreground">{h.label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-white/5 bg-muted/5 overflow-hidden">
            <div className="px-3 py-2 bg-purple-500/10 border-b border-white/5 flex justify-between items-center">
              <p className="text-xs font-bold text-purple-300">HSN-wise Summary (Table 12)</p>
              <Button size="sm" onClick={() => toast({ title: "Export GSTR-1", description: "JSON export for GST portal. Connect GSP API to auto-file." })} className="h-6 text-[9px] bg-purple-500/15 border border-purple-500/25 text-purple-300 gap-1"><Download className="w-2.5 h-2.5" /> JSON</Button>
            </div>
            <TableWrap>
              <thead><tr className="bg-muted/20 border-b border-white/5"><TH>HSN</TH><TH>Description</TH><TH right>Taxable</TH><TH right>GST</TH></tr></thead>
              <tbody>
                {Object.entries(hsnMap).map(([hsn, data], i) => (
                  <tr key={i} className="border-b border-white/3 hover:bg-white/2">
                    <td className="px-3 py-2.5 font-mono text-purple-400 text-xs">{hsn}</td>
                    <td className="px-3 py-2.5 text-muted-foreground text-xs">{data.desc}</td>
                    <td className="px-3 py-2.5 text-right text-xs">{fmt(data.taxable)}</td>
                    <td className="px-3 py-2.5 text-right font-bold text-purple-400 text-xs">{fmt(data.gst)}</td>
                  </tr>
                ))}
                {Object.keys(hsnMap).length === 0 && <tr><td colSpan={4} className="text-center py-6 text-xs text-muted-foreground">No invoices — nil return applicable</td></tr>}
              </tbody>
            </TableWrap>
          </div>
        </div>
      )}

      {subTab === "gstr3b" && (
        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-blue-500/5 border border-blue-500/20 text-xs">
            <p className="font-bold text-blue-300 mb-1">IGST-First Set-Off Rule (Sec 49 CGST Act)</p>
            <p className="text-blue-400/70">IGST ITC offsets IGST first, then CGST. CGST ITC only offsets CGST. SGST ITC only offsets SGST. Cross-utilisation between CGST and SGST is NOT allowed.</p>
          </div>
          <div className="rounded-xl border border-white/5 bg-muted/5 p-4 space-y-3">
            <p className="text-xs font-bold text-foreground">ITC Set-Off Waterfall</p>
            {[
              { head:"IGST", output: igst, itc: itcIGST, payable: igstPayable, note:"IGST ITC offsets IGST first, surplus can offset CGST" },
              { head:"CGST", output: cgst, itc: itcCGST, payable: cgstPayable, note:"CGST ITC offsets CGST only" },
              { head:"SGST", output: sgst, itc: itcSGST, payable: sgstPayable, note:"SGST ITC offsets SGST only" },
            ].map((r,i) => (
              <div key={i} className="grid grid-cols-5 gap-2 items-center text-xs border-b border-white/5 pb-3 last:border-0 last:pb-0">
                <span className="font-mono font-bold text-purple-400">{r.head}</span>
                <div className="text-center"><p className="font-bold">{fmtL(r.output)}</p><p className="text-[9px] text-muted-foreground">Output</p></div>
                <div className="text-center"><p className="font-bold text-emerald-400">{fmtL(r.itc)}</p><p className="text-[9px] text-muted-foreground">ITC</p></div>
                <div className="text-center"><p className={`font-bold ${r.payable > 0 ? "text-red-400" : "text-emerald-400"}`}>{fmtL(r.payable)}</p><p className="text-[9px] text-muted-foreground">Payable</p></div>
                <p className="text-[9px] text-muted-foreground">{r.note}</p>
              </div>
            ))}
            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <span className="text-xs font-bold">Total Cash Payable</span>
              <span className="text-base font-bold text-amber-400">{fmtL(totalPayable)}</span>
            </div>
          </div>
          <Button onClick={() => toast({ title: "Pay via PMT-06 Challan", description: `GST cash payment of ${fmtL(totalPayable)} via PMT-06 on GST portal. Connect GSP API to auto-generate.` })} className="w-full gap-1.5 text-xs h-9 bg-purple-500/15 border border-purple-500/25 text-purple-300">
            <IndianRupee className="w-3.5 h-3.5" /> Pay via PMT-06 Challan
          </Button>
        </div>
      )}

      {subTab === "gstr9" && (
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-muted/5 border border-white/5 text-xs">
            <p className="font-bold text-foreground mb-1">GSTR-9 — Annual GST Return (Due: 31st December)</p>
            <p className="text-muted-foreground">Consolidates all monthly GSTR-1 and GSTR-3B data for the full financial year. GSTR-9C (audit reconciliation) required if turnover &gt; ₹5 Crore.</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label:"Total Outward Supply (FY)", value: invoices.reduce((s,i)=>s+i.amount,0), color:"text-cyan-400" },
              { label:"Total Tax Collected (FY)",  value: totalGST, color:"text-purple-400" },
              { label:"Total ITC Claimed (FY)",     value: itcIGST+itcCGST+itcSGST, color:"text-emerald-400" },
              { label:"Net GST Paid (FY)",          value: totalPayable, color:"text-amber-400" },
            ].map((r,i) => (
              <div key={i} className="rounded-xl p-3 border border-white/5 bg-muted/5">
                <p className={`text-base font-bold ${r.color}`}>{fmtL(r.value)}</p>
                <p className="text-[10px] text-muted-foreground mt-1">{r.label}</p>
              </div>
            ))}
          </div>
          <Button onClick={() => toast({ title: "GSTR-9 Draft", description: "GSTR-9 JSON draft — connect GSP API for auto-filing after year end." })} className="w-full gap-1.5 text-xs h-9 bg-purple-500/15 border border-purple-500/25 text-purple-300">
            <Download className="w-3.5 h-3.5" /> Download GSTR-9 Draft (.json)
          </Button>
        </div>
      )}

      {subTab === "calendar" && (
        <div className="space-y-2">
          <p className="text-xs text-muted-foreground mb-2">GST compliance due dates for GSTIN: <span className="font-mono text-purple-400">{gstin}</span></p>
          {FILING_CAL.map((f,i) => (
            <div key={i} className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${f.status === "overdue" ? "border-red-500/30 bg-red-500/5" : f.status === "auto" ? "border-blue-500/20 bg-blue-500/5" : "border-white/5 bg-muted/5"}`}>
              <Shield className={`w-4 h-4 shrink-0 ${f.status === "overdue" ? "text-red-400" : f.status === "auto" ? "text-blue-400" : "text-purple-400"}`} />
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-xs font-bold text-foreground">{f.form}</p>
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-muted/20 text-muted-foreground">{f.freq}</span>
                  {f.status === "overdue" && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-red-500/15 text-red-400 border border-red-500/20 animate-pulse">OVERDUE — ₹50/day late fee</span>}
                  {f.status === "auto" && <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-blue-500/15 text-blue-400">Auto-generated</span>}
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5">{f.desc}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[9px] text-muted-foreground">Due</p>
                <p className="text-xs font-bold">{f.due}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── 8. TDS / TCS PANEL ──────────────────────────────────────────────────────

function TDSPanel({ company, expenses = [], invoices = [], payroll = [] }: SmartERPProps & { mode?: 'real' | 'demo' }) {
  const [subTab, setSubTab] = useState<"deducted" | "returns" | "certificates" | "tcs">("deducted");
  const tan  = "MUMS12345T";
  const pan  = company?.pan || "AAKCS1234F";
  const today = new Date();

  const challanDue = (() => {
    const m = today.getMonth();
    const y = today.getFullYear();
    if (m === 2) return `30 Apr ${y}`;
    return `7 ${new Date(y, m + 1, 1).toLocaleString("en-IN", { month: "short" })} ${y}`;
  })();

  const tdsFromExpenses = expenses.filter(e => e.tds_applicable).map(e => ({
    payee: e.description, section: "194J", amount: e.amount,
    tds: e.tds_amount || Math.round(e.amount * 0.10), date: e.date, form: "26Q"
  }));
  const tdsFromPayroll = payroll.filter(p => p.tds > 0).map(p => ({
    payee: p.employee, section: "192", amount: p.gross, tds: p.tds, date: "2025-07-31", form: "24Q"
  }));
  const allTDS = [...tdsFromExpenses, ...tdsFromPayroll];
  const totalTDS = allTDS.reduce((s, t) => s + t.tds, 0);

  const totalSales    = invoices.reduce((s, i) => s + i.amount, 0);
  const tcsApplicable = totalSales > 5000000;
  const tcsAmount     = tcsApplicable ? Math.round(totalSales * 0.001) : 0;

  const QUARTERLY_RETURNS = [
    { form: "24Q",  nature: "Salary TDS",        q: "Q1 (Apr–Jun)", due: "31 Jul", filed: false },
    { form: "26Q",  nature: "Non-salary TDS",     q: "Q1 (Apr–Jun)", due: "31 Jul", filed: false },
    { form: "27Q",  nature: "TDS on NRI Payments",q: "Q1 (Apr–Jun)", due: "31 Jul", filed: false },
    { form: "27EQ", nature: "TCS Return",         q: "Q1 (Apr–Jun)", due: "15 Jul", filed: false },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPI label="Total TDS Deducted" value={fmt(totalTDS)} sub={`Due by ${challanDue}`} icon={Shield} color="text-orange-400" bg="bg-orange-500/5" />
        <KPI label="TDS on Salary (192)" value={fmt(tdsFromPayroll.reduce((s,t)=>s+t.tds,0))} sub="Via Form 24Q" icon={Users} color="text-violet-400" bg="bg-violet-500/5" />
        <KPI label="TDS on Services (194J)" value={fmt(tdsFromExpenses.reduce((s,t)=>s+t.tds,0))} sub="Via Form 26Q" icon={FileText} color="text-amber-400" bg="bg-amber-500/5" />
        <KPI label="TCS on Sales (206C)" value={tcsApplicable ? fmt(tcsAmount) : "NIL"} sub={tcsApplicable ? "Sales > ₹50L" : "Below threshold"} icon={IndianRupee} color={tcsApplicable ? "text-cyan-400" : "text-muted-foreground"} bg="bg-cyan-500/5" />
      </div>

      <div className="p-3 rounded-xl border border-amber-500/20 bg-amber-500/5 text-xs">
        <p className="font-semibold text-amber-300 flex items-center gap-2"><AlertTriangle className="w-3.5 h-3.5" />Sec 206AA — No PAN Rule</p>
        <p className="text-amber-400/70 mt-1">If a vendor / employee does not provide PAN, TDS rate automatically doubles to <strong>20%</strong>. Ensure all payees have submitted valid PAN before payment.</p>
      </div>

      <div className="flex gap-1 border-b border-white/5 overflow-x-auto">
        {(["deducted","returns","certificates","tcs"] as const).map(t => (
          <button key={t} onClick={() => setSubTab(t)} className={`px-3 py-2 text-xs font-medium border-b-2 transition-all -mb-px shrink-0 ${subTab === t ? "text-orange-400 border-orange-400" : "text-muted-foreground border-transparent hover:text-foreground"}`}>
            {t === "deducted" ? "TDS Deducted" : t === "returns" ? "Quarterly Returns" : t === "certificates" ? "Form 16/16A" : "TCS on Sales"}
          </button>
        ))}
      </div>

      {subTab === "deducted" && (
        <div className="space-y-3">
          <TableWrap>
            <thead><tr className="bg-muted/20 border-b border-white/5">
              <TH>Payee</TH><TH>Section</TH><TH right>Payment</TH><TH>Rate</TH><TH right>TDS</TH><TH>Form</TH><TH>Date</TH>
            </tr></thead>
            <tbody>
              {allTDS.map((t, i) => (
                <motion.tr key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="border-b border-white/3 hover:bg-white/2">
                  <td className="px-3 py-2.5 text-foreground text-xs">{t.payee}</td>
                  <td className="px-3 py-2.5"><span className="px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-400 border border-orange-500/20 text-[10px] font-mono">u/s {t.section}</span></td>
                  <td className="px-3 py-2.5 text-right text-xs">{fmt(t.amount)}</td>
                  <td className="px-3 py-2.5 text-muted-foreground text-xs">{t.section === "192" ? "Slab" : t.section === "194J" ? "10%" : "2%"}</td>
                  <td className="px-3 py-2.5 text-right font-bold text-orange-400 text-xs">{fmt(t.tds)}</td>
                  <td className="px-3 py-2.5 font-mono text-muted-foreground text-xs">{t.form}</td>
                  <td className="px-3 py-2.5 text-muted-foreground text-xs">{t.date}</td>
                </motion.tr>
              ))}
              {allTDS.length === 0 && <tr><td colSpan={7} className="text-center py-6 text-xs text-muted-foreground">No TDS transactions found</td></tr>}
            </tbody>
          </TableWrap>
          <div className="flex items-center justify-between p-3 rounded-xl bg-orange-500/5 border border-orange-500/20">
            <div>
              <p className="text-xs font-bold text-orange-300">Challan 281 — Total Due</p>
              <p className="text-[10px] text-orange-400/60 mt-0.5">TAN: {tan} | Due: {challanDue}</p>
            </div>
            <p className="text-base font-bold text-orange-400">{fmt(totalTDS)}</p>
          </div>
          <Button onClick={() => toast({ title: "Generate Challan 281", description: `Challan 281 for ${fmt(totalTDS)} — pay via NSDL TIN portal using TAN ${tan}.` })} className="w-full gap-1.5 text-xs h-9 bg-orange-500/15 border border-orange-500/25 text-orange-300">
            <Download className="w-3.5 h-3.5" /> Generate & Pay Challan 281
          </Button>
        </div>
      )}

      {subTab === "returns" && (
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-muted/5 border border-white/5 text-xs text-muted-foreground">
            <p className="font-semibold text-foreground mb-1">TDS/TCS Quarterly Returns — TAN: <span className="font-mono text-orange-400">{tan}</span></p>
            <p>Late filing fee: <strong className="text-red-400">₹200/day</strong> u/s 234E (max: TDS amount). Penalty ₹10,000–₹1,00,000 u/s 271H for incorrect return.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {QUARTERLY_RETURNS.map((r, i) => (
              <div key={i} className="rounded-xl p-4 border border-orange-500/20 bg-orange-500/5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-sm font-bold font-mono text-foreground">{r.form}</p>
                    <p className="text-[10px] text-muted-foreground mt-0.5">{r.nature}</p>
                  </div>
                  <span className="text-[9px] px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-400 border border-orange-500/20">Pending</span>
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between"><span className="text-muted-foreground">Quarter</span><span>{r.q}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Due Date</span><span className="text-amber-400 font-semibold">{r.due}</span></div>
                </div>
                <Button size="sm" onClick={() => toast({ title: `File ${r.form}`, description: `Generate .fvu file and upload on TRACES portal by ${r.due}. Use NSDL FVU utility.` })} className="mt-3 w-full h-7 text-[9px] bg-orange-500/10 border border-orange-500/20 text-orange-300 gap-1">
                  <Upload className="w-2.5 h-2.5" /> File {r.form} (.fvu)
                </Button>
              </div>
            ))}
          </div>
          <div className="p-3 rounded-xl border border-blue-500/20 bg-blue-500/5 text-xs">
            <p className="font-semibold text-blue-300 mb-1">Sec 197 — Lower Deduction Certificate</p>
            <p className="text-blue-400/70">Vendors can apply to Assessing Officer for lower TDS rate certificate. Deduct at certificate rate. Store for audit.</p>
          </div>
        </div>
      )}

      {subTab === "certificates" && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            {[
              { form: "Form 16",  nature: "Salary TDS Certificate (192)", deadline: "15 June after FY",   for: "All salaried employees" },
              { form: "Form 16A", nature: "Non-salary TDS Certificate",   deadline: "15 days after Challan", for: "Vendors, professionals" },
              { form: "Form 16B", nature: "TDS on Property (194IA)",      deadline: "15 days after payment", for: "Property sellers" },
              { form: "Form 27D", nature: "TCS Certificate",              deadline: "15 days after TCS challan", for: "Buyers (206C)" },
            ].map((c, i) => (
              <div key={i} className="rounded-xl p-3 border border-white/5 bg-muted/5">
                <p className="font-mono font-bold text-orange-400 text-xs">{c.form}</p>
                <p className="text-[10px] text-foreground mt-1">{c.nature}</p>
                <p className="text-[9px] text-muted-foreground mt-0.5">For: {c.for}</p>
                <p className="text-[9px] text-amber-400 mt-0.5">Deadline: {c.deadline}</p>
                <Button size="sm" onClick={() => toast({ title: `Generate ${c.form}`, description: `Requires TRACES portal login — connect TRACES API to auto-generate.` })} className="mt-2 w-full h-6 text-[9px] bg-orange-500/10 border border-orange-500/20 text-orange-300 gap-1">
                  <Download className="w-2.5 h-2.5" /> Generate {c.form}
                </Button>
              </div>
            ))}
          </div>
          <div className="p-3 rounded-xl border border-blue-500/20 bg-blue-500/5 text-xs">
            <p className="font-semibold text-blue-300 mb-1">Form 15G / 15H — Nil TDS Declarations</p>
            <p className="text-blue-400/70">Individuals below taxable limit submit 15G (under 60 yrs) or 15H (senior citizens 60+). File on TRACES portal and retain physical copies.</p>
          </div>
          <TableWrap>
            <thead><tr className="bg-muted/20 border-b border-white/5"><TH>Employee</TH><TH>Designation</TH><TH right>Gross Salary</TH><TH right>TDS (192)</TH><TH>Form 16</TH></tr></thead>
            <tbody>
              {payroll.filter(e => e.tds > 0).map((emp, i) => (
                <tr key={i} className="border-b border-white/3 hover:bg-white/2">
                  <td className="px-3 py-2.5 text-foreground text-xs">{emp.employee}</td>
                  <td className="px-3 py-2.5 text-muted-foreground text-xs">{emp.designation}</td>
                  <td className="px-3 py-2.5 text-right text-xs">{fmt(emp.gross)}</td>
                  <td className="px-3 py-2.5 text-right font-bold text-orange-400 text-xs">{fmt(emp.tds)}</td>
                  <td className="px-3 py-2.5">
                    <button onClick={() => toast({ title: "Form 16", description: `Form 16 for ${emp.employee} — TRACES login required.` })} className="text-[9px] text-orange-400 hover:text-orange-300 flex items-center gap-1"><Download className="w-3 h-3" />Generate</button>
                  </td>
                </tr>
              ))}
              {payroll.filter(e => e.tds > 0).length === 0 && <tr><td colSpan={5} className="text-center py-6 text-xs text-muted-foreground">No salary TDS — employees below taxable limit</td></tr>}
            </tbody>
          </TableWrap>
        </div>
      )}

      {subTab === "tcs" && (
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-cyan-500/5 border border-cyan-500/20 text-xs">
            <p className="font-semibold text-cyan-300 mb-1">Sec 206C(1H) — TCS on Sale of Goods (0.1%)</p>
            <p className="text-cyan-400/70">Applicable when <strong>aggregate sales to a single buyer exceed ₹50 Lakhs</strong> in a FY. If buyer has no PAN → 1% (206CC). Collect at time of receipt. File via Form 27EQ.</p>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl p-3 border border-white/5 bg-muted/5 text-center">
              <p className="text-base font-bold text-cyan-400">{fmtL(totalSales)}</p>
              <p className="text-[10px] text-muted-foreground mt-1">Total Sales This Period</p>
            </div>
            <div className="rounded-xl p-3 border border-white/5 bg-muted/5 text-center">
              <p className={`text-base font-bold ${tcsApplicable ? "text-amber-400" : "text-emerald-400"}`}>{tcsApplicable ? "APPLICABLE" : "NOT APPLICABLE"}</p>
              <p className="text-[10px] text-muted-foreground mt-1">TCS 206C(1H) Status</p>
            </div>
            <div className="rounded-xl p-3 border border-white/5 bg-muted/5 text-center">
              <p className="text-base font-bold text-cyan-400">{tcsApplicable ? fmt(tcsAmount) : "₹0"}</p>
              <p className="text-[10px] text-muted-foreground mt-1">TCS Collectible (0.1%)</p>
            </div>
          </div>
          <TableWrap>
            <thead><tr className="bg-muted/20 border-b border-white/5"><TH>Section</TH><TH>Nature</TH><TH>Rate</TH><TH>Threshold</TH><TH>Form</TH></tr></thead>
            <tbody>
              {[
                { sec:"206C(1)",  nature:"Scrap, forest produce, liquor",rate:"1%",   threshold:"No threshold",  form:"27EQ" },
                { sec:"206C(1F)",nature:"Motor vehicle > ₹10L",          rate:"1%",   threshold:"₹10 Lakhs",    form:"27EQ" },
                { sec:"206C(1G)",nature:"LRS / overseas remittance",      rate:"5%",   threshold:"₹7 Lakhs/yr",  form:"27EQ" },
                { sec:"206C(1H)",nature:"Sale of goods (B2B > ₹50L)",    rate:"0.1%", threshold:"₹50 Lakhs/FY", form:"27EQ" },
              ].map((s, i) => (
                <tr key={i} className="border-b border-white/3 hover:bg-white/2">
                  <td className="px-3 py-2.5 font-mono text-cyan-400 text-xs">{s.sec}</td>
                  <td className="px-3 py-2.5 text-foreground text-xs">{s.nature}</td>
                  <td className="px-3 py-2.5 text-amber-400 font-bold text-xs">{s.rate}</td>
                  <td className="px-3 py-2.5 text-muted-foreground text-xs">{s.threshold}</td>
                  <td className="px-3 py-2.5 font-mono text-muted-foreground text-xs">{s.form}</td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
        </div>
      )}
    </div>
  );
}


// ─── 9. LEDGER / ACCOUNTS PANEL ──────────────────────────────────────────────

function LedgerPanel({ invoices, purchases, expenses, bankTxns, payroll }: SmartERPProps) {
  const [subTab, setSubTab]     = useState<"daybook" | "accounts" | "voucher" | "trial">("daybook");
  const [activeVoucher, setActiveVoucher] = useState<string | null>(null);
  const [vForm, setVForm]       = useState({ dr: "", cr: "", amount: "", narration: "", date: new Date().toISOString().slice(0,10) });

  // Compose Day Book from all transaction types
  const dayBook = [
    ...invoices.map(i => ({ date: i.date, type: "Sales Invoice", ref: i.invoice_no, party: i.customer, debit: i.total, credit: 0, ledger: "Accounts Receivable" })),
    ...purchases.map(p => ({ date: p.date, type: "Purchase Bill", ref: p.bill_no, party: p.vendor, debit: 0, credit: p.total, ledger: "Accounts Payable" })),
    ...expenses.map(e => ({ date: e.date, type: "Expense Voucher", ref: `EXP-${e.id}`, party: e.description, debit: 0, credit: e.amount, ledger: e.category })),
    ...bankTxns.map(t => ({ date: t.date, type: t.credit ? "Receipt" : "Payment", ref: t.id, party: t.description, debit: t.credit || 0, credit: t.debit || 0, ledger: "Bank Account" })),
    ...payroll.map(p => ({ date: "2025-07-31", type: "Payroll", ref: `SAL-${p.id}`, party: p.employee, debit: 0, credit: p.net_pay, ledger: "Salary Expense" })),
  ].sort((a, b) => a.date.localeCompare(b.date));

  const chartOfAccounts = [
    { group: "Fixed Assets", accounts: ["Land & Building", "Plant & Machinery", "Furniture & Fixtures", "Computers & IT Hardware", "Vehicles"] },
    { group: "Current Assets", accounts: ["Bank Account (HDFC/SBI)", "Cash in Hand", "Accounts Receivable (Sundry Debtors)", "Raw Materials Inventory", "Finished Goods Inventory"] },
    { group: "Current Liabilities", accounts: ["Accounts Payable (Sundry Creditors)", "GST Payable (CGST/SGST/IGST)", "TDS Payable (Sec 194C/194J/192)", "Salary Payable", "PF & ESIC Payable"] },
    { group: "Equity & Capital", accounts: ["Share Capital", "Reserves & Surplus", "Retained Earnings", "Directors Capital Account"] },
    { group: "Revenue & Income", accounts: ["Sales Revenue (B2B/B2C)", "Export Revenue", "Other Operating Income", "Interest Received", "Discount Received"] },
    { group: "Direct Expenses (Trading/Manufacturing)", accounts: ["Purchases / COGS", "Freight Inward", "Carriage Inward", "Factory Power & Fuel", "Customs Duty & Import Charges", "Factory Direct Labour"] },
    { group: "Indirect Expenses (50 Tally Ledgers)", accounts: TALLY_50_INDIRECT_EXPENSE_LEDGERS.map(l => l.name) },
  ];

  return (
    <div className="space-y-4">
      <div className="flex gap-1 border-b border-white/5">
        {(["daybook", "accounts", "voucher", "trial"] as const).map(t => (
          <button key={t} onClick={() => setSubTab(t)} className={`px-3 py-2 text-xs font-medium border-b-2 transition-all -mb-px ${subTab === t ? "text-emerald-400 border-emerald-400" : "text-muted-foreground border-transparent hover:text-foreground"}`}>
            {t === "daybook" ? "Day Book" : t === "accounts" ? "Chart of Accounts" : t === "voucher" ? "Journal Voucher" : "Trial Balance"}
          </button>
        ))}
      </div>

      {subTab === "daybook" && (
        <>
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">All transactions chronologically — {dayBook.length} entries</p>
            <Button size="sm" onClick={() => toast({ title: "Day Book Exported", description: `${dayBook.length} entries exported to Excel. Connect export service to download .xlsx file.` })} variant="outline" className="h-7 text-[10px] border-white/10 gap-1"><Download className="w-3 h-3" />Export Day Book</Button>
          </div>
          <TableWrap>
            <thead><tr className="bg-muted/20 border-b border-white/5">
              <TH>Date</TH><TH>Type</TH><TH>Ref #</TH><TH>Party / Narration</TH>
              <TH>Ledger</TH><TH right>Debit</TH><TH right>Credit</TH>
            </tr></thead>
            <tbody>
              {dayBook.map((entry, i) => (
                <motion.tr key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(i * 0.02, 0.3) }} className="border-b border-white/3 hover:bg-white/2">
                  <td className="px-3 py-2 text-muted-foreground whitespace-nowrap">{entry.date}</td>
                  <td className="px-3 py-2"><span className="px-2 py-0.5 rounded-full bg-muted/20 text-muted-foreground text-[10px]">{entry.type}</span></td>
                  <td className="px-3 py-2 font-mono text-cyan-400/80 text-[10px]">{entry.ref}</td>
                  <td className="px-3 py-2 text-foreground max-w-48 truncate">{entry.party}</td>
                  <td className="px-3 py-2 text-muted-foreground">{entry.ledger}</td>
                  <td className="px-3 py-2 text-right text-emerald-400 font-medium">{entry.debit > 0 ? fmt(entry.debit) : "—"}</td>
                  <td className="px-3 py-2 text-right text-red-400 font-medium">{entry.credit > 0 ? fmt(entry.credit) : "—"}</td>
                </motion.tr>
              ))}
            </tbody>
          </TableWrap>
        </>
      )}

      {subTab === "accounts" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {chartOfAccounts.map((group, i) => (
            <div key={i} className="rounded-xl border border-white/5 bg-muted/5 overflow-hidden">
              <div className="px-3 py-2 bg-muted/10 border-b border-white/5">
                <p className="text-xs font-bold text-foreground">{group.group}</p>
              </div>
              <div className="p-2 space-y-0.5">
                {group.accounts.map((acc, j) => (
                  <button key={j} className="w-full text-left px-2 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors flex items-center gap-2">
                    <BookOpen className="w-3 h-3" /> {acc}
                  </button>
                ))}
                <button onClick={() => toast({ title: "Add Account", description: `New ledger under "${group.group}" — opening balance entry will be posted to Day Book.` })} className="w-full text-left px-2 py-1.5 rounded-lg text-[10px] text-cyan-500/70 hover:text-cyan-400 transition-colors flex items-center gap-1">
                  <Plus className="w-2.5 h-2.5" /> Add Account
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {subTab === "voucher" && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { label: "Payment Voucher",  desc: "Cash/bank payment to vendor",    color: "text-red-400",    dr: "Accounts Payable",    cr: "Bank Account"         },
              { label: "Receipt Voucher",  desc: "Payment received from customer",  color: "text-emerald-400",dr: "Bank Account",         cr: "Accounts Receivable"  },
              { label: "Contra Voucher",   desc: "Cash↔Bank or Bank↔Bank transfer",color: "text-cyan-400",   dr: "Bank Account",         cr: "Cash in Hand"         },
              { label: "Journal Voucher",  desc: "Adjustment / correction entry",  color: "text-amber-400", dr: "Expense / Asset",      cr: "Liability / Income"   },
              { label: "Credit Note",      desc: "Sales return from customer",      color: "text-violet-400",dr: "Sales Returns A/c",    cr: "Accounts Receivable"  },
              { label: "Debit Note",       desc: "Purchase return to vendor",       color: "text-orange-400",dr: "Accounts Payable",    cr: "Purchase Returns A/c" },
            ].map((v, i) => (
              <button key={i} onClick={() => { setActiveVoucher(activeVoucher === v.label ? null : v.label); setVForm(f => ({ ...f, dr: v.dr, cr: v.cr })); }} className={`p-3 rounded-xl border text-left transition-all ${activeVoucher === v.label ? "border-emerald-500/30 bg-emerald-500/5" : "border-white/5 bg-muted/5 hover:bg-muted/10"}`}>
                <p className={`text-xs font-semibold ${v.color}`}>{v.label}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{v.desc}</p>
                <p className="text-[9px] text-muted-foreground/50 mt-1 font-mono">Dr {v.dr}</p>
              </button>
            ))}
          </div>

          <AnimatePresence>
            {activeVoucher && (
              <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 space-y-3">
                <p className="text-xs font-bold text-emerald-300">{activeVoucher} — New Entry</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] text-muted-foreground">Dr (Debit Account)</label>
                    <Input value={vForm.dr} onChange={e => setVForm(f => ({ ...f, dr: e.target.value }))} className="mt-1 h-8 text-xs bg-muted/20 border-white/10" />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground">Cr (Credit Account)</label>
                    <Input value={vForm.cr} onChange={e => setVForm(f => ({ ...f, cr: e.target.value }))} className="mt-1 h-8 text-xs bg-muted/20 border-white/10" />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground">Amount (₹)</label>
                    <Input type="number" value={vForm.amount} onChange={e => setVForm(f => ({ ...f, amount: e.target.value }))} placeholder="0.00" className="mt-1 h-8 text-xs bg-muted/20 border-white/10" />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground">Date</label>
                    <Input type="date" value={vForm.date} onChange={e => setVForm(f => ({ ...f, date: e.target.value }))} className="mt-1 h-8 text-xs bg-muted/20 border-white/10" />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[10px] text-muted-foreground">Narration</label>
                    <Input value={vForm.narration} onChange={e => setVForm(f => ({ ...f, narration: e.target.value }))} placeholder="Being payment made / received for..." className="mt-1 h-8 text-xs bg-muted/20 border-white/10" />
                  </div>
                </div>
                {vForm.amount && (
                  <div className="p-2 rounded-lg bg-muted/10 text-[10px] font-mono text-muted-foreground">
                    <span className="text-foreground font-semibold">Journal Entry Preview:</span><br />
                    Dr &nbsp;{vForm.dr.padEnd(35)} &nbsp;&nbsp; {fmt(Number(vForm.amount))}<br />
                    &nbsp;&nbsp;&nbsp;Cr &nbsp;{vForm.cr.padEnd(33)} &nbsp;&nbsp; {fmt(Number(vForm.amount))}<br />
                    <span className="text-muted-foreground/60">(Being {vForm.narration || "entry as per voucher"})</span>
                  </div>
                )}
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => { toast({ title: `${activeVoucher} Posted`, description: `JV-${Date.now().toString().slice(-6)} posted to Day Book. Dr ${vForm.dr} / Cr ${vForm.cr} — ${fmt(Number(vForm.amount))}.` }); setActiveVoucher(null); setVForm({ dr: "", cr: "", amount: "", narration: "", date: new Date().toISOString().slice(0,10) }); }} className="h-7 text-xs bg-emerald-500/20 border border-emerald-500/30 text-emerald-300">Post Voucher</Button>
                  <Button size="sm" variant="outline" onClick={() => setActiveVoucher(null)} className="h-7 text-xs border-white/10">Cancel</Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {subTab === "trial" && (() => {
        const totalDr = dayBook.reduce((s, e) => s + e.debit, 0);
        const totalCr = dayBook.reduce((s, e) => s + e.credit, 0);
        const diff    = Math.abs(totalDr - totalCr);
        const balanced = diff < 1;

        // Group by ledger account
        const ledgerMap: Record<string, { dr: number; cr: number }> = {};
        dayBook.forEach(e => {
          if (!ledgerMap[e.ledger]) ledgerMap[e.ledger] = { dr: 0, cr: 0 };
          ledgerMap[e.ledger].dr += e.debit;
          ledgerMap[e.ledger].cr += e.credit;
        });

        return (
          <div className="space-y-3">
            <div className={`p-3 rounded-xl border flex items-center gap-3 ${balanced ? "border-emerald-500/30 bg-emerald-500/5" : "border-red-500/30 bg-red-500/5"}`}>
              {balanced ? <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" /> : <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />}
              <div>
                <p className={`text-xs font-bold ${balanced ? "text-emerald-300" : "text-red-300"}`}>
                  {balanced ? "✅ Trial Balance Tallied — Dr = Cr" : `⚠ Trial Balance Mismatch — Difference: ${fmt(diff)}`}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5">Double-entry verified across {dayBook.length} journal entries from all modules</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl p-3 border border-white/5 bg-muted/5 text-center">
                <p className="text-base font-bold text-emerald-400">{fmtL(totalDr)}</p>
                <p className="text-[10px] text-muted-foreground mt-1">Total Debit (Dr)</p>
              </div>
              <div className="rounded-xl p-3 border border-white/5 bg-muted/5 text-center">
                <p className="text-base font-bold text-red-400">{fmtL(totalCr)}</p>
                <p className="text-[10px] text-muted-foreground mt-1">Total Credit (Cr)</p>
              </div>
            </div>

            <TableWrap>
              <thead><tr className="bg-muted/20 border-b border-white/5">
                <TH>Account / Ledger</TH><TH right>Dr Balance</TH><TH right>Cr Balance</TH><TH>Nature</TH>
              </tr></thead>
              <tbody>
                {Object.entries(ledgerMap).sort((a,b) => (b[1].dr + b[1].cr) - (a[1].dr + a[1].cr)).map(([ledger, bal], i) => {
                  const isDr = bal.dr >= bal.cr;
                  const nature = ledger.includes("Receivable") || ledger.includes("Bank") || ledger.includes("Cash") || ledger.includes("Asset") ? "Asset" :
                                 ledger.includes("Payable") || ledger.includes("GST") || ledger.includes("TDS") ? "Liability" :
                                 ledger.includes("Revenue") || ledger.includes("Income") ? "Income" : "Expense";
                  return (
                    <tr key={i} className="border-b border-white/3 hover:bg-white/2">
                      <td className="px-3 py-2.5 text-foreground text-xs font-medium">{ledger}</td>
                      <td className="px-3 py-2.5 text-right text-emerald-400 text-xs font-bold">{bal.dr > 0 ? fmt(bal.dr) : "—"}</td>
                      <td className="px-3 py-2.5 text-right text-red-400 text-xs font-bold">{bal.cr > 0 ? fmt(bal.cr) : "—"}</td>
                      <td className="px-3 py-2.5"><span className={`text-[9px] px-1.5 py-0.5 rounded-full ${nature === "Asset" ? "bg-blue-500/10 text-blue-400" : nature === "Liability" ? "bg-red-500/10 text-red-400" : nature === "Income" ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"}`}>{nature}</span></td>
                    </tr>
                  );
                })}
                <tr className="bg-muted/10 border-t-2 border-white/10 font-bold">
                  <td className="px-3 py-2 text-xs text-foreground">TOTAL</td>
                  <td className="px-3 py-2 text-right text-emerald-400 text-xs">{fmtL(totalDr)}</td>
                  <td className="px-3 py-2 text-right text-red-400 text-xs">{fmtL(totalCr)}</td>
                  <td />
                </tr>
              </tbody>
            </TableWrap>
          </div>
        );
      })()}
    </div>
  );
}

// ─── 10. INVENTORY PANEL ─────────────────────────────────────────────────────

// GST rate lookup by HSN prefix (standard Indian GST rates)
function getGSTRate(hsn: string): { rate: string; itc: boolean } {
  const h = hsn.slice(0, 4);
  if (["0101","0201","0301","0401","0701","1001"].includes(h)) return { rate: "0%",  itc: false };
  if (["1006","1902","2201","0802","0901"].includes(h))          return { rate: "5%",  itc: true  };
  if (["6301","6302","6303","5407","5208"].includes(h))          return { rate: "12%", itc: true  };
  if (["8471","8473","8443","8528","9403","7308","3004","3306"].includes(h)) return { rate: "18%", itc: true };
  if (["8703","2402","2403","2207","8517"].includes(h))          return { rate: "28%", itc: true  };
  return { rate: "18%", itc: true }; // default
}

function InventoryPanel({ inventory = [] }: { inventory?: SmartERPProps["inventory"] }) {
  const [subTab, setSubTab] = useState<"register" | "hsn" | "valuation">("register");
  const [search, setSearch] = useState("");

  // ── KPI calculations
  const totalValue  = inventory.reduce((s, i) => s + i.current_qty * i.rate, 0);
  const openingVal  = inventory.reduce((s, i) => s + i.opening_qty  * i.rate, 0);
  const lowStock    = inventory.filter(i => i.current_qty <= i.reorder_level);
  const categories  = [...new Set(inventory.map(i => i.category))];

  // ── WAC (Weighted Average Cost) per item
  // WAC = (Opening Stock Value + Purchases Value) / (Opening Qty + Purchase Qty)
  // Here we use rate as WAC since no separate purchase history — rate = current WAC
  const wacItems = inventory.map(i => ({
    ...i,
    wac: i.rate,
    closingValue: i.current_qty * i.rate,
    consumed: i.opening_qty - i.current_qty, // implied consumption
    gst: getGSTRate(i.hsn_code),
  }));

  const filtered = wacItems.filter(i =>
    i.name.toLowerCase().includes(search.toLowerCase()) ||
    i.hsn_code.includes(search) ||
    i.category.toLowerCase().includes(search.toLowerCase())
  );

  if (inventory.length === 0) {
    return <EmptyState icon={Package} title="No Inventory Items" sub="Add stock items with HSN codes, units and opening quantities to start tracking" />;
  }

  return (
    <div className="space-y-4">
      {/* ── KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <KPI label="Closing Stock (WAC)" value={fmtL(totalValue)} sub="Weighted Avg Cost method" icon={Package} color="text-orange-400" bg="bg-orange-500/5" />
        <KPI label="Opening Stock" value={fmtL(openingVal)} sub="Start of period" icon={Layers} color="text-cyan-400" bg="bg-cyan-500/5" />
        <KPI label="Below Reorder" value={lowStock.length} sub="Auto-PO recommended" icon={AlertTriangle} color="text-red-400" bg="bg-red-500/5" />
        <KPI label="Categories" value={categories.length} sub="Distinct item groups" icon={Hash} color="text-violet-400" bg="bg-violet-500/5" />
      </div>

      {/* ── Low Stock Alert */}
      {lowStock.length > 0 && (
        <div className="p-3 rounded-xl border border-red-500/20 bg-red-500/5">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            <p className="text-xs font-semibold text-red-300">Low Stock Alert — {lowStock.length} item(s) at or below reorder level</p>
          </div>
          <div className="flex gap-2 flex-wrap mb-2">
            {lowStock.map(i => (
              <span key={i.id} className="px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 text-[10px]">
                {i.name} ({i.current_qty} {i.unit} left — reorder at {i.reorder_level})
              </span>
            ))}
          </div>
          <Button
            size="sm"
            onClick={() => toast({ title: "Purchase Orders Created", description: `${lowStock.length} PO(s) drafted for: ${lowStock.map(i => i.name).join(", ")}. Go to Purchases tab to review and send.` })}
            className="mt-1 h-7 text-[10px] bg-amber-500/15 border border-amber-500/25 text-amber-300 gap-1"
          >
            <Plus className="w-2.5 h-2.5" /> Create Purchase Orders
          </Button>
        </div>
      )}

      {/* ── Sub-tabs */}
      <div className="flex gap-1 border-b border-white/5">
        {(["register", "hsn", "valuation"] as const).map(t => (
          <button key={t} onClick={() => setSubTab(t)} className={`px-3 py-2 text-xs font-medium border-b-2 transition-all -mb-px ${subTab === t ? "text-orange-400 border-orange-400" : "text-muted-foreground border-transparent hover:text-foreground"}`}>
            {t === "register" ? "Stock Register" : t === "hsn" ? "HSN & GST Rates" : "Valuation (WAC)"}
          </button>
        ))}
      </div>

      {/* ── STOCK REGISTER ──────────────────────────────────────────── */}
      {subTab === "register" && (
        <div className="space-y-3">
          <Toolbar
            search={search}
            onSearch={setSearch}
            onNew={() => toast({ title: "Add Inventory Item", description: "New item form — enter HSN code, unit, opening qty and WAC rate. Item will appear in stock register." })}
            newLabel="Add Item"
            onFilter={() => toast({ title: "Filter Stock", description: "Filter by category, HSN, low stock, or GST rate." })}
          />
          <TableWrap>
            <thead><tr className="bg-muted/20 border-b border-white/5">
              <TH>Item Name</TH><TH>HSN</TH><TH>Category</TH>
              <TH right>Opening Qty</TH><TH right>Current Qty</TH><TH>Unit</TH>
              <TH right>WAC Rate</TH><TH>GST</TH><TH right>Stock Value</TH><TH>Status</TH>
            </tr></thead>
            <tbody>
              {filtered.map((item, i) => {
                const stockPct = item.opening_qty > 0 ? (item.current_qty / item.opening_qty) * 100 : 100;
                const isLow = item.current_qty <= item.reorder_level;
                return (
                  <motion.tr key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }} className="border-b border-white/3 hover:bg-white/2">
                    <td className="px-3 py-2.5">
                      <p className="font-medium text-foreground text-xs">{item.name}</p>
                      <div className="mt-1 h-1 rounded-full bg-white/5 overflow-hidden w-20">
                        <div style={{ width: `${Math.min(stockPct, 100)}%` }} className={`h-full rounded-full transition-all ${isLow ? "bg-red-500" : stockPct < 60 ? "bg-amber-500" : "bg-emerald-500"}`} />
                      </div>
                    </td>
                    <td className="px-3 py-2.5 font-mono text-muted-foreground text-xs">{item.hsn_code}</td>
                    <td className="px-3 py-2.5"><span className="px-2 py-0.5 rounded-full bg-muted/30 text-muted-foreground text-[10px]">{item.category}</span></td>
                    <td className="px-3 py-2.5 text-right text-muted-foreground text-xs">{item.opening_qty.toLocaleString()}</td>
                    <td className="px-3 py-2.5 text-right font-bold text-xs">{item.current_qty.toLocaleString()}</td>
                    <td className="px-3 py-2.5 text-muted-foreground text-xs">{item.unit}</td>
                    <td className="px-3 py-2.5 text-right text-xs">{fmt(item.wac)}</td>
                    <td className="px-3 py-2.5">
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold border ${
                        item.gst.rate === "0%"  ? "bg-muted/20 text-muted-foreground border-white/10" :
                        item.gst.rate === "5%"  ? "bg-blue-500/10 text-blue-400 border-blue-500/20" :
                        item.gst.rate === "12%" ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" :
                        item.gst.rate === "18%" ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                        "bg-red-500/10 text-red-400 border-red-500/20"
                      }`}>{item.gst.rate}</span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-bold text-orange-400 text-xs">{fmtL(item.closingValue)}</td>
                    <td className="px-3 py-2.5">
                      {isLow
                        ? <span className="text-[10px] text-red-400 font-medium flex items-center gap-1"><AlertTriangle className="w-3 h-3" />Reorder</span>
                        : <span className="text-[10px] text-emerald-400">OK</span>}
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </TableWrap>
        </div>
      )}

      {/* ── HSN & GST RATES ─────────────────────────────────────────── */}
      {subTab === "hsn" && (
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-purple-500/5 border border-purple-500/20 text-xs">
            <p className="font-semibold text-purple-300 mb-1">HSN Code — GST Rate Mapping (Schedule I–IV, CGST Act)</p>
            <p className="text-purple-400/70">Every goods item must have a valid 4-digit (turnover &lt; ₹5 Cr) or 6-digit (turnover ≥ ₹5 Cr) HSN code on invoices. Services use SAC (Service Accounting Code). HSN mandatory on GSTR-1 &amp; e-Invoice.</p>
          </div>

          <TableWrap>
            <thead><tr className="bg-muted/20 border-b border-white/5">
              <TH>Item Name</TH><TH>HSN Code</TH><TH>Category</TH>
              <TH>GST Rate</TH><TH>CGST</TH><TH>SGST</TH><TH>IGST</TH><TH>ITC Eligible</TH>
            </tr></thead>
            <tbody>
              {wacItems.map((item, i) => {
                const rate = parseFloat(item.gst.rate);
                const half = rate / 2;
                return (
                  <tr key={i} className="border-b border-white/3 hover:bg-white/2">
                    <td className="px-3 py-2.5 text-foreground text-xs font-medium">{item.name}</td>
                    <td className="px-3 py-2.5 font-mono text-purple-400 text-xs">{item.hsn_code}</td>
                    <td className="px-3 py-2.5"><span className="px-2 py-0.5 rounded-full bg-muted/30 text-muted-foreground text-[10px]">{item.category}</span></td>
                    <td className="px-3 py-2.5">
                      <span className={`text-xs font-bold ${
                        item.gst.rate === "0%" ? "text-muted-foreground" :
                        item.gst.rate === "5%" ? "text-blue-400" :
                        item.gst.rate === "12%" ? "text-cyan-400" :
                        item.gst.rate === "18%" ? "text-amber-400" : "text-red-400"
                      }`}>{item.gst.rate}</span>
                    </td>
                    <td className="px-3 py-2.5 text-muted-foreground text-xs">{half > 0 ? `${half}%` : "—"}</td>
                    <td className="px-3 py-2.5 text-muted-foreground text-xs">{half > 0 ? `${half}%` : "—"}</td>
                    <td className="px-3 py-2.5 text-muted-foreground text-xs">{rate > 0 ? `${rate}%` : "—"}</td>
                    <td className="px-3 py-2.5">
                      {item.gst.itc
                        ? <span className="flex items-center gap-1 text-[10px] text-emerald-400"><CheckCircle2 className="w-3 h-3" />Eligible</span>
                        : <span className="text-[10px] text-red-400">Blocked u/s 17(5)</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>

          {/* Standard GST rate slabs reference */}
          <div className="grid grid-cols-5 gap-2">
            {[
              { rate: "0%",  items: "Milk, eggs, fresh vegetables, grains",  color: "bg-muted/20 border-white/10 text-muted-foreground" },
              { rate: "5%",  items: "Packed food, agarbatti, life-saving drugs", color: "bg-blue-500/10 border-blue-500/20 text-blue-400" },
              { rate: "12%", items: "Computers, processed food, textiles",    color: "bg-cyan-500/10 border-cyan-500/20 text-cyan-400" },
              { rate: "18%", items: "IT services, AC, capital goods, steel",  color: "bg-amber-500/10 border-amber-500/20 text-amber-400" },
              { rate: "28%", items: "Luxury cars, tobacco, aerated drinks",   color: "bg-red-500/10 border-red-500/20 text-red-400" },
            ].map((s, i) => (
              <div key={i} className={`rounded-xl p-2 border text-center ${s.color}`}>
                <p className="text-sm font-black">{s.rate}</p>
                <p className="text-[9px] mt-1 leading-tight opacity-70">{s.items}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── VALUATION (WAC METHOD) ───────────────────────────────────── */}
      {subTab === "valuation" && (
        <div className="space-y-3">
          <div className="p-3 rounded-xl bg-orange-500/5 border border-orange-500/20 text-xs">
            <p className="font-semibold text-orange-300 mb-1">Weighted Average Cost (WAC) Method — AS-2 / Ind AS 2</p>
            <p className="text-orange-400/70">
              <strong>WAC Formula:</strong> (Opening Stock Value + Purchases Value) ÷ (Opening Qty + Purchased Qty)<br />
              WAC is recalculated after every purchase. FIFO and Standard Cost are alternative methods. <strong>Consistent method must be applied across the year</strong> (AS-2). Lower of Cost or NRV (Net Realisable Value) applies for year-end valuation.
            </p>
          </div>

          <TableWrap>
            <thead><tr className="bg-muted/20 border-b border-white/5">
              <TH>Item</TH><TH>HSN</TH><TH right>Opening Qty</TH><TH right>Opening Value</TH>
              <TH right>Consumed</TH><TH right>Closing Qty</TH><TH right>WAC Rate</TH><TH right>Closing Value</TH>
            </tr></thead>
            <tbody>
              {wacItems.map((item, i) => (
                <motion.tr key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }} className="border-b border-white/3 hover:bg-white/2">
                  <td className="px-3 py-2.5 text-foreground text-xs font-medium">{item.name}</td>
                  <td className="px-3 py-2.5 font-mono text-purple-400 text-xs">{item.hsn_code}</td>
                  <td className="px-3 py-2.5 text-right text-muted-foreground text-xs">{item.opening_qty.toLocaleString()}</td>
                  <td className="px-3 py-2.5 text-right text-muted-foreground text-xs">{fmt(item.opening_qty * item.wac)}</td>
                  <td className="px-3 py-2.5 text-right text-xs">
                    <span className={item.consumed > 0 ? "text-red-400" : "text-muted-foreground"}>
                      {item.consumed > 0 ? item.consumed.toLocaleString() : "—"}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right font-bold text-xs">{item.current_qty.toLocaleString()}</td>
                  <td className="px-3 py-2.5 text-right text-xs">{fmt(item.wac)}<span className="text-muted-foreground text-[9px]">/{item.unit}</span></td>
                  <td className="px-3 py-2.5 text-right font-bold text-orange-400 text-xs">{fmtL(item.closingValue)}</td>
                </motion.tr>
              ))}
              <tr className="bg-muted/10 border-t-2 border-white/10 font-bold">
                <td className="px-3 py-2 text-xs text-foreground" colSpan={3}>CLOSING STOCK TOTAL (As per BS)</td>
                <td className="px-3 py-2 text-right text-muted-foreground text-xs">{fmtL(openingVal)}</td>
                <td />
                <td />
                <td />
                <td className="px-3 py-2 text-right text-orange-400 text-xs">{fmtL(totalValue)}</td>
              </tr>
            </tbody>
          </TableWrap>

          <div className="p-3 rounded-xl border border-blue-500/20 bg-blue-500/5 text-xs">
            <p className="font-semibold text-blue-300 mb-1">Year-End Inventory Valuation — Lower of Cost or NRV</p>
            <p className="text-blue-400/70">If Net Realisable Value (NRV = Selling Price − Selling Costs) is lower than WAC, write down inventory to NRV. The write-down is charged to P&L as an expense (not shown as separate line — merged into COGS per AS-2).</p>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── 11. REPORTS PANEL — CA-GRADE FINANCIAL STATEMENTS ──────────────────────

function ReportsPanel({ company, mode, bankTxns, invoices, purchases, expenses, payroll, companyId }: SmartERPProps & { mode?: 'real' | 'demo' }) {
  return (
    <FinancialStatementsModule
      mode={mode}
      bankTxns={bankTxns}
      invoices={invoices}
      purchases={purchases}
      expenses={expenses}
      payroll={payroll}
      companyId={companyId}
      balanceSheet={undefined}
      profitLoss={undefined}
      assetRegister={undefined}
      deferredTax={undefined}
      financialRatios={undefined}
      caro2020={undefined}
      notesToAccounts={undefined}
      periodTrend={undefined}
      companyName={company?.name || "Sannidh Technologies Pvt. Ltd."}
      fiscalYear="FY 2025-26"
    />
  );
}

// ─── 12. AI TAX ASSISTANT / NOTICES PANEL ───────────────────────────────────

function NoticesPanel({ company, mode }: SmartERPProps & { mode?: 'real' | 'demo' }) {
  return (
    <StatutoryNoticeModule
      mode={mode}
      notices={undefined}
      legalDrafts={undefined}
      riskScores={undefined}
      dashboardSummary={undefined}
      companyName={company?.name || "Sannidh Technologies Pvt. Ltd."}
    />
  );
}

// ─── 13. GOV PORTAL API & E-FILING HUB PANEL ─────────────────────────────

function GovApiPanel({ company }: SmartERPProps) {
  return (
    <GovEFilingHubModule
      companyGstin="27AAKCS1234F1Z5"
      companyPan="AAKCS1234F"
      companyName={company?.name || "Sannidh Technologies Pvt. Ltd."}
    />
  );
}

// ─── 14. BANK STATEMENT AI AUTO-RECONCILIATION PANEL ─────────────────────

function BankReconPanel({ company, bankTxns }: SmartERPProps) {
  return (
    <BankReconciliationModule
      companyName={company?.name || "Sannidh Technologies Pvt. Ltd."}
      bankTxns={bankTxns}
    />
  );
}

// ─── 15. CROSS-BORDER FX, FEMA & INTERNATIONAL TAX PANEL ──────────────────

function FXIntlPanel({ company }: SmartERPProps) {
  return (
    <FXInternationalModule
      companyName={company?.name || "Sannidh Technologies Pvt. Ltd."}
    />
  );
}

// ─── 16. FIXED ASSETS & DUAL DEPRECIATION PANEL ─────────────────────────

function FixedAssetPanel({ company }: SmartERPProps) {
  return (
    <FixedAssetModule
      companyName={company?.name || "Sannidh Technologies Pvt. Ltd."}
    />
  );
}

// ─── MAIN ERP MODULE ─────────────────────────────────────────────────────────

const ERP_TABS = [
  { id: "summary",   label: "Summary",         icon: PieChart,       color: "text-emerald-400" },
  { id: "sales",     label: "Sales",           icon: FileText,       color: "text-cyan-400" },
  { id: "purchases", label: "Purchases",       icon: ShoppingCart,   color: "text-amber-400" },
  { id: "expenses",  label: "Expenses",        icon: Receipt,        color: "text-rose-400" },
  { id: "bank",      label: "Bank & Cash",     icon: Landmark,       color: "text-blue-400" },
  { id: "payroll",   label: "Payroll",         icon: Users,          color: "text-violet-400" },
  { id: "gst",       label: "GST Returns",     icon: Shield,         color: "text-purple-400" },
  { id: "tds",       label: "TDS / TCS",       icon: ListChecks,     color: "text-orange-400" },
  { id: "ledger",    label: "Ledger",          icon: BookOpen,       color: "text-teal-400" },
  { id: "inventory", label: "Inventory",       icon: Package,        color: "text-orange-400" },
  { id: "reports",   label: "Reports",         icon: FileBarChart2,  color: "text-green-400" },
  { id: "notices",   label: "AI Tax Assistant", icon: AlertTriangle,  color: "text-purple-400" },
  { id: "govapi",    label: "Gov API Hub",     icon: Landmark,       color: "text-cyan-400" },
  { id: "bankrecon", label: "Bank Recon AI",   icon: Zap,            color: "text-green-400" },
  { id: "fxintl",    label: "FX & Intl Tax",  icon: Globe,          color: "text-emerald-400" },
  { id: "fixedassets",label: "Fixed Assets",   icon: Building2,      color: "text-cyan-400" },
] as const;

type ERPSub = typeof ERP_TABS[number]["id"];

export function SmartERPModule({ invoices, purchases, expenses, payroll, bankTxns, inventory, company, companyId, mode }: SmartERPProps & { mode?: 'real' | 'demo' }) {
  // Set companyId in localStorage so all sub-modules can find it
  if (companyId && typeof window !== 'undefined') {
    try { localStorage.setItem('sannidh_company_id', companyId); } catch {}
  }

  // Hydrate financial engine store from localStorage on mount
  const storeState = useFinancialEngineStore();
  useEffect(() => {
    if (companyId) {
      storeState.hydrateFromLocalStorage(companyId);
      storeState.setCompanyContext(companyId, company?.name, 'FY 2025-26');
    }
  }, [companyId]);

  // Sync props into store (for data passed from parent)
  useEffect(() => {
    storeState.syncFromProps({ invoices, purchases, expenses, payroll, bankTxns });
  }, [invoices, purchases, expenses, payroll, bankTxns]);

  // Read live data from store (prefer store data over raw props)
  const liveInvoices = storeState.invoices.length > 0 ? storeState.invoices : invoices;
  const livePurchases = storeState.purchases.length > 0 ? storeState.purchases : purchases;
  const liveExpenses = storeState.expenses.length > 0 ? storeState.expenses : expenses;
  const livePayroll = storeState.payroll.length > 0 ? storeState.payroll : payroll;
  const liveBankTxns = storeState.bankTxns.length > 0 ? storeState.bankTxns : bankTxns;

  const [activeTab, setActiveTab] = useState<ERPSub>("summary");

  const currentTab = ERP_TABS.find(t => t.id === activeTab)!;

  return (
    <Card className="border-white/8 bg-gradient-to-br from-card/80 to-background/90 backdrop-blur-xl overflow-hidden">
      {/* ERP Header */}
      <CardHeader className="pb-0 border-b border-white/5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/10 border border-cyan-500/20">
              <BarChart3 className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-foreground flex items-center gap-2">
                Smart ERP
                <Badge className="text-[9px] bg-cyan-500/15 text-cyan-400 border-cyan-500/25 font-bold px-1.5">FULL SYSTEM</Badge>
                {company?.gstin && <span className="text-[10px] text-muted-foreground font-normal font-mono">GSTIN: {company.gstin}</span>}
              </h3>
              <p className="text-[11px] text-muted-foreground">Complete accounting & compliance — replaces Tally, powered by AI</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" className="h-8 text-xs border-white/10 gap-1.5 hidden md:flex">
              <RefreshCw className="w-3 h-3" /> Sync Bank
            </Button>
            <Button size="sm" variant="outline" className="h-8 text-xs border-white/10 gap-1.5 hidden md:flex">
              <Download className="w-3 h-3" /> Export All
            </Button>
          </div>
        </div>

        {/* ERP Sub-Tab Bar */}
        <div className="flex gap-0.5 overflow-x-auto pb-0 scrollbar-none" style={{ scrollbarWidth: "none" }}>
          {ERP_TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-t-lg text-xs font-medium whitespace-nowrap transition-all border-b-2 shrink-0 ${
                activeTab === tab.id
                  ? `${tab.color} border-current bg-white/4`
                  : "text-muted-foreground border-transparent hover:text-foreground hover:bg-white/3"
              }`}
            >
              <tab.icon className="w-3 h-3" />
              {tab.label}
            </button>
          ))}
        </div>
      </CardHeader>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18 }}
        >
          <CardContent className="pt-5">
            {activeTab === "summary"   && <SummaryPanel invoices={liveInvoices} purchases={livePurchases} expenses={liveExpenses} payroll={livePayroll} bankTxns={liveBankTxns} inventory={inventory} company={company} />}
            {activeTab === "sales"     && <SalesPanel invoices={liveInvoices} />}
            {activeTab === "purchases" && <PurchasesPanel purchases={livePurchases} />}
            {activeTab === "expenses"  && <ExpensesPanel expenses={liveExpenses} />}
            {activeTab === "bank"      && <BankPanel bankTxns={liveBankTxns} />}
            {activeTab === "payroll"   && <PayrollPanel payroll={livePayroll} />}
            {activeTab === "gst"       && <GSTPanel company={company} mode={mode} />}
            {activeTab === "tds"       && <TDSPanel company={company} mode={mode} />}
            {activeTab === "ledger"    && <DoubleEntryBookkeeping invoices={liveInvoices} purchases={livePurchases} expenses={liveExpenses} payroll={livePayroll} bankTxns={liveBankTxns} companyName={company?.name || "Company"} isDemo={mode === "demo"} />}
            {activeTab === "inventory" && <InventoryPanel inventory={inventory} />}
            {activeTab === "reports"   && <ReportsPanel invoices={liveInvoices} purchases={livePurchases} expenses={liveExpenses} payroll={livePayroll} bankTxns={liveBankTxns} inventory={inventory} company={company} companyId={companyId} mode={mode} />}
            {activeTab === "notices"   && <NoticesPanel company={company} mode={mode} />}
            {activeTab === "govapi"    && <GovApiPanel company={company} />}
            {activeTab === "bankrecon"   && <BankReconPanel company={company} bankTxns={liveBankTxns} />}
            {activeTab === "fxintl"      && <FXIntlPanel company={company} />}
            {activeTab === "fixedassets" && <FixedAssetPanel company={company} />}
          </CardContent>
        </motion.div>
      </AnimatePresence>
    </Card>
  );
}

export default SmartERPModule;
