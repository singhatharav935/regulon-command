/**
 * DOUBLE ENTRY BOOKKEEPING MODULE
 * ================================
 * Complete Tally-equivalent double entry system.
 * Every transaction has TWO legs: Debit Account + Credit Account.
 *
 * Features:
 *  1. Journal Entry form — 6 voucher types (Payment, Receipt, Contra,
 *     Journal, Credit Note, Debit Note) with multi-line entry support
 *  2. Day Book — ALL entries sorted by date, both Dr/Cr legs shown
 *  3. Account Ledger — click any account → see all entries + running balance
 *  4. Chart of Accounts — full Tally-style grouped chart
 *  5. Trial Balance summary — Dr/Cr totals per account
 *
 * Data is stored in localStorage (demo) and optionally synced to Supabase
 * (real mode) via the `onSaveEntry` prop.
 *
 * Used by:
 *  - SmartERPModule (demo) — passes isDemo=true
 *  - RealERPModule (real) — passes isDemo=false + onSaveEntry
 */

import { useState, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Plus, X, Download, Search, BookOpen, FileText,
  ArrowRightLeft, IndianRupee, CheckCircle2, AlertCircle,
  ChevronRight, Trash2, Edit2, Filter, RefreshCw,
  Receipt, CreditCard, Wallet, ArrowUpRight, ArrowDownRight,
  ArrowLeftRight, RotateCcw, BarChart3, Eye
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

// ─── Types ───────────────────────────────────────────────────────────────────

export type VoucherType =
  | "Payment"
  | "Receipt"
  | "Contra"
  | "Journal"
  | "Credit Note"
  | "Debit Note"
  | "Sales"
  | "Purchase";

export interface JournalLeg {
  account: string;        // Account name from Chart of Accounts
  accountGroup: string;   // e.g. "Current Assets"
  type: "Dr" | "Cr";
  amount: number;
  narration: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  voucher_type: VoucherType;
  voucher_no: string;
  reference?: string;      // Invoice no / bill no / cheque no
  party?: string;          // Customer / Vendor name
  narration: string;       // Overall entry narration
  legs: JournalLeg[];      // ≥2 legs, Dr total = Cr total
  total_amount: number;    // Dr total (= Cr total)
  created_by?: string;
  is_auto?: boolean;       // Auto-generated from invoice/purchase/bank
}

// ─── Full Chart of Accounts ───────────────────────────────────────────────────

export const CHART_OF_ACCOUNTS: { group: string; type: "Asset" | "Liability" | "Equity" | "Income" | "Expense"; accounts: string[] }[] = [
  {
    group: "Fixed Assets", type: "Asset",
    accounts: ["Land & Building", "Plant & Machinery", "Furniture & Fixtures", "Computers & IT Hardware", "Vehicles", "Office Equipment", "Intangible Assets (Goodwill/Patents)"]
  },
  {
    group: "Current Assets", type: "Asset",
    accounts: ["Bank Account (HDFC)", "Bank Account (SBI)", "Bank Account (ICICI)", "Cash in Hand", "Petty Cash", "Accounts Receivable (Sundry Debtors)", "Raw Materials Inventory", "WIP Inventory", "Finished Goods Inventory", "Advance to Suppliers", "Prepaid Expenses", "TDS Receivable", "GST Input Credit (ITC)", "Security Deposits"]
  },
  {
    group: "Long-Term Liabilities", type: "Liability",
    accounts: ["Term Loan (Bank)", "Vehicle Loan", "Deferred Tax Liability", "Directors Loan"]
  },
  {
    group: "Current Liabilities", type: "Liability",
    accounts: ["Accounts Payable (Sundry Creditors)", "GST Payable — CGST", "GST Payable — SGST", "GST Payable — IGST", "TDS Payable (194C)", "TDS Payable (194J)", "TDS Payable (192 Salary)", "Salary Payable", "PF Payable (Employer)", "ESI Payable (Employer)", "Professional Tax Payable", "Advance from Customers", "Outstanding Expenses", "Bank Overdraft"]
  },
  {
    group: "Share Capital & Reserves", type: "Equity",
    accounts: ["Share Capital (Equity)", "Share Capital (Preference)", "Securities Premium Reserve", "General Reserve", "Retained Earnings / P&L Appropriation", "Directors Capital Account"]
  },
  {
    group: "Revenue & Income", type: "Income",
    accounts: ["Sales Revenue (B2B)", "Sales Revenue (B2C)", "Export Revenue", "Service Revenue", "Commission Received", "Interest Received", "Discount Received", "Rent Received", "Other Operating Income", "Miscellaneous Income"]
  },
  {
    group: "Direct Expenses (COGS)", type: "Expense",
    accounts: ["Purchases / COGS", "Freight Inward", "Carriage Inward", "Factory Power & Fuel", "Customs Duty & Import Charges", "Factory Direct Labour", "Packing Material"]
  },
  {
    group: "Indirect Expenses", type: "Expense",
    accounts: [
      "Salary", "Wages (Office)", "Rent", "Electricity Expenses", "Telephone Expenses",
      "Internet Expenses", "Printing & Stationery", "Postage & Courier", "Travelling Expenses",
      "Conveyance Expenses", "Fuel & Petrol Expenses", "Vehicle Maintenance", "Repair & Maintenance",
      "Office Expenses", "Staff Welfare Expenses", "Refreshment Expenses", "Advertisement Expenses",
      "Marketing Expenses", "Commission Paid", "Legal & Professional Fees", "Audit Fees",
      "Consultancy Charges", "Bank Charges", "Interest Paid", "Insurance Expenses",
      "Computer Expenses", "Software Expenses", "Security Expenses", "Housekeeping Expenses",
      "Depreciation", "Bad Debts", "GST Late Fee", "Penalty & Fine", "Professional Tax",
      "Miscellaneous Expenses", "Loading & Unloading Charges", "Sampling & Testing Charges"
    ]
  }
];

const ALL_ACCOUNTS = CHART_OF_ACCOUNTS.flatMap(g => g.accounts.map(a => ({ account: a, group: g.group, type: g.type })));

function getAccountMeta(name: string) {
  return ALL_ACCOUNTS.find(a => a.account === name) || { account: name, group: "Others", type: "Expense" as const };
}

// ─── Voucher Type Config ──────────────────────────────────────────────────────

const VOUCHER_CONFIG: Record<VoucherType, { icon: any; color: string; bg: string; border: string; defaultDr: string; defaultCr: string; hint: string }> = {
  "Payment": {
    icon: ArrowUpRight, color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/30",
    defaultDr: "Accounts Payable (Sundry Creditors)", defaultCr: "Bank Account (HDFC)",
    hint: "Dr: Expense/Creditor A/c | Cr: Bank/Cash A/c"
  },
  "Receipt": {
    icon: ArrowDownRight, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/30",
    defaultDr: "Bank Account (HDFC)", defaultCr: "Accounts Receivable (Sundry Debtors)",
    hint: "Dr: Bank/Cash A/c | Cr: Debtor/Income A/c"
  },
  "Contra": {
    icon: ArrowLeftRight, color: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/30",
    defaultDr: "Cash in Hand", defaultCr: "Bank Account (HDFC)",
    hint: "Dr: Cash/Bank A/c | Cr: Bank/Cash A/c (transfer between cash & bank)"
  },
  "Journal": {
    icon: FileText, color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/30",
    defaultDr: "", defaultCr: "",
    hint: "Adjustment, depreciation, provisions, TDS entries, year-end closing entries"
  },
  "Credit Note": {
    icon: RotateCcw, color: "text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/30",
    defaultDr: "Sales Revenue (B2B)", defaultCr: "Accounts Receivable (Sundry Debtors)",
    hint: "Dr: Sales Return A/c | Cr: Debtor A/c (goods returned by customer)"
  },
  "Debit Note": {
    icon: RotateCcw, color: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/30",
    defaultDr: "Accounts Payable (Sundry Creditors)", defaultCr: "Purchases / COGS",
    hint: "Dr: Creditor A/c | Cr: Purchase Return A/c (goods returned to vendor)"
  },
  "Sales": {
    icon: Receipt, color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/30",
    defaultDr: "Accounts Receivable (Sundry Debtors)", defaultCr: "Sales Revenue (B2B)",
    hint: "Dr: Debtor A/c | Cr: Sales A/c + GST Payable"
  },
  "Purchase": {
    icon: CreditCard, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/30",
    defaultDr: "Purchases / COGS", defaultCr: "Accounts Payable (Sundry Creditors)",
    hint: "Dr: Purchase A/c + ITC A/c | Cr: Creditor A/c"
  },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmt = (n: number) => `₹${Math.abs(n).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
const fmtL = (n: number) => n >= 100000 ? `₹${(n / 100000).toFixed(2)}L` : fmt(n);

let voucherSeq = { Payment: 1, Receipt: 1, Contra: 1, Journal: 1, "Credit Note": 1, "Debit Note": 1, Sales: 1, Purchase: 1 };
function nextVoucherNo(type: VoucherType): string {
  const prefix: Record<VoucherType, string> = {
    Payment: "PAY", Receipt: "REC", Contra: "CON", Journal: "JNL",
    "Credit Note": "CN", "Debit Note": "DN", Sales: "SAL", Purchase: "PUR"
  };
  const no = String(voucherSeq[type]++).padStart(4, "0");
  return `${prefix[type]}-${new Date().getFullYear()}-${no}`;
}

const STORAGE_KEY = "sannidh_journal_entries";

function loadEntries(): JournalEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function saveEntries(entries: JournalEntry[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(entries)); } catch {}
}

// ─── Auto-generate journal entries from ERP data ─────────────────────────────

function autoGenerateEntries(
  invoices: any[], purchases: any[], expenses: any[], bankTxns: any[], payroll: any[]
): JournalEntry[] {
  const auto: JournalEntry[] = [];

  invoices.forEach(inv => {
    const taxable = inv.amount || 0;
    const gst = inv.gst || 0;
    const total = inv.total || taxable + gst;
    const cgst = gst / 2;
    const sgst = gst / 2;
    auto.push({
      id: `auto-inv-${inv.id}`,
      date: inv.date,
      voucher_type: "Sales",
      voucher_no: inv.invoice_no,
      party: inv.customer,
      narration: `Sales Invoice ${inv.invoice_no} — ${inv.customer}`,
      is_auto: true,
      total_amount: total,
      legs: [
        { account: "Accounts Receivable (Sundry Debtors)", accountGroup: "Current Assets", type: "Dr", amount: total, narration: inv.customer },
        { account: "Sales Revenue (B2B)", accountGroup: "Revenue & Income", type: "Cr", amount: taxable, narration: `Sales — ${inv.invoice_no}` },
        ...(cgst > 0 ? [{ account: "GST Payable — CGST", accountGroup: "Current Liabilities", type: "Cr" as const, amount: cgst, narration: "CGST on Sales" }] : []),
        ...(sgst > 0 ? [{ account: "GST Payable — SGST", accountGroup: "Current Liabilities", type: "Cr" as const, amount: sgst, narration: "SGST on Sales" }] : []),
      ]
    });
  });

  purchases.forEach(pur => {
    const taxable = pur.amount || 0;
    const gst = pur.gst || 0;
    const total = pur.total || taxable + gst;
    const cgst = gst / 2;
    const sgst = gst / 2;
    auto.push({
      id: `auto-pur-${pur.id}`,
      date: pur.date,
      voucher_type: "Purchase",
      voucher_no: pur.bill_no,
      party: pur.vendor,
      narration: `Purchase Bill ${pur.bill_no} — ${pur.vendor}`,
      is_auto: true,
      total_amount: total,
      legs: [
        { account: "Purchases / COGS", accountGroup: "Direct Expenses (COGS)", type: "Dr", amount: taxable, narration: pur.vendor },
        ...(pur.itc_eligible && cgst > 0 ? [{ account: "GST Input Credit (ITC)", accountGroup: "Current Assets", type: "Dr" as const, amount: gst, narration: "ITC on Purchase" }] : []),
        { account: "Accounts Payable (Sundry Creditors)", accountGroup: "Current Liabilities", type: "Cr", amount: total, narration: pur.vendor },
      ]
    });
  });

  expenses.forEach(exp => {
    const crAccount = exp.paid_by === "cash" ? "Cash in Hand" : "Bank Account (HDFC)";
    auto.push({
      id: `auto-exp-${exp.id}`,
      date: exp.date,
      voucher_type: "Payment",
      voucher_no: `EXP-${exp.id}`,
      narration: exp.description,
      is_auto: true,
      total_amount: exp.amount,
      legs: [
        { account: exp.category || "Miscellaneous Expenses", accountGroup: "Indirect Expenses", type: "Dr", amount: exp.amount, narration: exp.description },
        { account: crAccount, accountGroup: "Current Assets", type: "Cr", amount: exp.amount, narration: exp.description },
      ]
    });
  });

  bankTxns.forEach(txn => {
    if (txn.credit > 0) {
      auto.push({
        id: `auto-bank-cr-${txn.id}`,
        date: txn.date,
        voucher_type: "Receipt",
        voucher_no: txn.id,
        party: txn.description,
        narration: txn.description,
        is_auto: true,
        total_amount: txn.credit,
        legs: [
          { account: "Bank Account (HDFC)", accountGroup: "Current Assets", type: "Dr", amount: txn.credit, narration: txn.description },
          { account: "Accounts Receivable (Sundry Debtors)", accountGroup: "Current Assets", type: "Cr", amount: txn.credit, narration: txn.description },
        ]
      });
    } else if (txn.debit > 0) {
      auto.push({
        id: `auto-bank-dr-${txn.id}`,
        date: txn.date,
        voucher_type: "Payment",
        voucher_no: txn.id,
        party: txn.description,
        narration: txn.description,
        is_auto: true,
        total_amount: txn.debit,
        legs: [
          { account: "Accounts Payable (Sundry Creditors)", accountGroup: "Current Liabilities", type: "Dr", amount: txn.debit, narration: txn.description },
          { account: "Bank Account (HDFC)", accountGroup: "Current Assets", type: "Cr", amount: txn.debit, narration: txn.description },
        ]
      });
    }
  });

  if (payroll.length > 0) {
    const totalGross = payroll.reduce((s: number, p: any) => s + (p.gross || 0), 0);
    const totalPF = payroll.reduce((s: number, p: any) => s + (p.pf || 0), 0);
    const totalESI = payroll.reduce((s: number, p: any) => s + (p.esic || 0), 0);
    const totalTDS = payroll.reduce((s: number, p: any) => s + (p.tds || 0), 0);
    const totalNetPay = payroll.reduce((s: number, p: any) => s + (p.net_pay || 0), 0);
    auto.push({
      id: `auto-payroll-${Date.now()}`,
      date: new Date().toISOString().split("T")[0],
      voucher_type: "Journal",
      voucher_no: `SAL-${new Date().getMonth() + 1}-${new Date().getFullYear()}`,
      narration: `Payroll Journal — ${new Date().toLocaleString("en-IN", { month: "long", year: "numeric" })} (${payroll.length} employees)`,
      is_auto: true,
      total_amount: totalGross,
      legs: [
        { account: "Salary", accountGroup: "Indirect Expenses", type: "Dr", amount: totalGross, narration: "Gross Salary" },
        { account: "PF Payable (Employer)", accountGroup: "Current Liabilities", type: "Cr", amount: totalPF, narration: "Employee PF Deduction" },
        { account: "ESI Payable (Employer)", accountGroup: "Current Liabilities", type: "Cr", amount: totalESI, narration: "ESI Deduction" },
        { account: "TDS Payable (192 Salary)", accountGroup: "Current Liabilities", type: "Cr", amount: totalTDS, narration: "TDS on Salary" },
        { account: "Bank Account (HDFC)", accountGroup: "Current Assets", type: "Cr", amount: totalNetPay, narration: "Net Salary Transferred" },
      ]
    });
  }

  return auto;
}

// ─── Account Ledger Drawer ────────────────────────────────────────────────────

function AccountLedgerDrawer({
  account, entries, onClose
}: { account: string; entries: JournalEntry[]; onClose: () => void }) {
  const relevantLegs = useMemo(() => {
    const rows: { date: string; voucher_no: string; voucher_type: string; narration: string; party?: string; dr: number; cr: number; balance: number }[] = [];
    let runningBalance = 0;

    const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
    sorted.forEach(entry => {
      entry.legs.forEach(leg => {
        if (leg.account === account) {
          const dr = leg.type === "Dr" ? leg.amount : 0;
          const cr = leg.type === "Cr" ? leg.amount : 0;
          runningBalance += dr - cr;
          rows.push({
            date: entry.date,
            voucher_no: entry.voucher_no,
            voucher_type: entry.voucher_type,
            narration: leg.narration || entry.narration,
            party: entry.party,
            dr, cr,
            balance: runningBalance
          });
        }
      });
    });
    return rows;
  }, [account, entries]);

  const totalDr = relevantLegs.reduce((s, r) => s + r.dr, 0);
  const totalCr = relevantLegs.reduce((s, r) => s + r.cr, 0);
  const closingBalance = totalDr - totalCr;
  const meta = getAccountMeta(account);

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end" onClick={onClose}>
      <motion.div
        initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 300 }}
        className="w-full max-w-2xl h-full bg-[#0d1117] border-l border-white/10 flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between px-5 py-4 border-b border-white/8 bg-white/2">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <p className="text-sm font-bold text-foreground">{account}</p>
              <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold ${
                meta.type === "Asset" ? "bg-emerald-500/15 text-emerald-400" :
                meta.type === "Liability" ? "bg-red-500/15 text-red-400" :
                meta.type === "Income" ? "bg-blue-500/15 text-blue-400" :
                meta.type === "Expense" ? "bg-orange-500/15 text-orange-400" :
                "bg-purple-500/15 text-purple-400"
              }`}>{meta.type}</span>
            </div>
            <p className="text-[10px] text-muted-foreground">{meta.group} · {relevantLegs.length} transactions</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/8 text-muted-foreground hover:text-foreground transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-0 border-b border-white/5">
          <div className="px-4 py-3 bg-cyan-500/5">
            <p className="text-[9px] text-muted-foreground uppercase">Total Debit</p>
            <p className="text-sm font-bold text-cyan-300">{fmt(totalDr)}</p>
          </div>
          <div className="px-4 py-3 bg-red-500/5">
            <p className="text-[9px] text-muted-foreground uppercase">Total Credit</p>
            <p className="text-sm font-bold text-red-300">{fmt(totalCr)}</p>
          </div>
          <div className={`px-4 py-3 ${closingBalance >= 0 ? "bg-emerald-500/5" : "bg-red-500/5"}`}>
            <p className="text-[9px] text-muted-foreground uppercase">Closing Balance</p>
            <p className={`text-sm font-bold ${closingBalance >= 0 ? "text-emerald-300" : "text-red-300"}`}>
              {fmt(Math.abs(closingBalance))} {closingBalance >= 0 ? "Dr" : "Cr"}
            </p>
          </div>
        </div>

        {/* Transactions */}
        <div className="flex-1 overflow-y-auto">
          {relevantLegs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-center gap-2">
              <BookOpen className="w-8 h-8 text-muted-foreground/30" />
              <p className="text-xs text-muted-foreground">No entries for this account yet.</p>
            </div>
          ) : (
            <table className="w-full text-[11px]">
              <thead className="sticky top-0 bg-[#0d1117] border-b border-white/8">
                <tr className="text-muted-foreground">
                  <th className="text-left px-3 py-2.5 font-medium">Date</th>
                  <th className="text-left px-3 py-2.5 font-medium">Voucher</th>
                  <th className="text-left px-3 py-2.5 font-medium">Particulars</th>
                  <th className="text-right px-3 py-2.5 font-medium text-cyan-400/80">Debit</th>
                  <th className="text-right px-3 py-2.5 font-medium text-red-400/80">Credit</th>
                  <th className="text-right px-3 py-2.5 font-medium">Balance</th>
                </tr>
              </thead>
              <tbody>
                {relevantLegs.map((row, i) => (
                  <tr key={i} className="border-b border-white/3 hover:bg-white/2">
                    <td className="px-3 py-2 text-muted-foreground whitespace-nowrap">{row.date}</td>
                    <td className="px-3 py-2">
                      <span className="font-mono text-cyan-400/80 text-[10px]">{row.voucher_no}</span>
                      <span className="ml-1 px-1.5 py-0.5 rounded bg-muted/20 text-[9px] text-muted-foreground">{row.voucher_type}</span>
                    </td>
                    <td className="px-3 py-2 max-w-[180px]">
                      <p className="truncate">{row.party || row.narration}</p>
                      {row.party && <p className="text-muted-foreground/60 truncate text-[9px]">{row.narration}</p>}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-cyan-400">{row.dr > 0 ? fmt(row.dr) : "—"}</td>
                    <td className="px-3 py-2 text-right font-mono text-red-400">{row.cr > 0 ? fmt(row.cr) : "—"}</td>
                    <td className={`px-3 py-2 text-right font-mono font-semibold ${row.balance >= 0 ? "text-emerald-400" : "text-red-400"}`}>
                      {fmt(Math.abs(row.balance))} {row.balance >= 0 ? "Dr" : "Cr"}
                    </td>
                  </tr>
                ))}
                {/* Totals */}
                <tr className="bg-muted/10 border-t border-white/10 font-bold">
                  <td colSpan={3} className="px-3 py-2.5 text-xs font-bold text-foreground">Total</td>
                  <td className="px-3 py-2.5 text-right font-mono text-cyan-300">{fmt(totalDr)}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-red-300">{fmt(totalCr)}</td>
                  <td className={`px-3 py-2.5 text-right font-mono ${closingBalance >= 0 ? "text-emerald-300" : "text-red-300"}`}>
                    {fmt(Math.abs(closingBalance))} {closingBalance >= 0 ? "Dr" : "Cr"}
                  </td>
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </motion.div>
    </div>
  );
}

// ─── Journal Entry Form ───────────────────────────────────────────────────────

function JournalEntryForm({
  onSave, onCancel
}: { onSave: (entry: JournalEntry) => void; onCancel: () => void }) {
  const [voucherType, setVoucherType] = useState<VoucherType>("Payment");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [reference, setReference] = useState("");
  const [party, setParty] = useState("");
  const [narration, setNarration] = useState("");
  const [legs, setLegs] = useState<{ account: string; type: "Dr" | "Cr"; amount: string; narration: string }[]>([
    { account: "", type: "Dr", amount: "", narration: "" },
    { account: "", type: "Cr", amount: "", narration: "" },
  ]);
  const [accountSearch, setAccountSearch] = useState<Record<number, string>>({});
  const [showDropdown, setShowDropdown] = useState<number | null>(null);

  const cfg = VOUCHER_CONFIG[voucherType];

  // Auto-fill default accounts when voucher type changes
  useEffect(() => {
    if (cfg.defaultDr || cfg.defaultCr) {
      setLegs([
        { account: cfg.defaultDr, type: "Dr", amount: "", narration: "" },
        { account: cfg.defaultCr, type: "Cr", amount: "", narration: "" },
      ]);
    }
  }, [voucherType]);

  const totalDr = legs.filter(l => l.type === "Dr").reduce((s, l) => s + (parseFloat(l.amount) || 0), 0);
  const totalCr = legs.filter(l => l.type === "Cr").reduce((s, l) => s + (parseFloat(l.amount) || 0), 0);
  const isBalanced = Math.abs(totalDr - totalCr) < 0.01 && totalDr > 0;

  const addLeg = () => setLegs(prev => [...prev, { account: "", type: "Dr", amount: "", narration: "" }]);
  const removeLeg = (i: number) => setLegs(prev => prev.filter((_, idx) => idx !== i));
  const updateLeg = (i: number, field: string, value: string) =>
    setLegs(prev => prev.map((l, idx) => idx === i ? { ...l, [field]: value } : l));

  const filteredAccounts = (search: string) =>
    ALL_ACCOUNTS.filter(a => a.account.toLowerCase().includes((search || "").toLowerCase())).slice(0, 8);

  const handleSave = () => {
    if (!isBalanced) { toast.error("Entry is not balanced. Dr total must equal Cr total."); return; }
    if (!date) { toast.error("Please select a date."); return; }
    if (legs.some(l => !l.account)) { toast.error("All legs must have an account selected."); return; }

    const entry: JournalEntry = {
      id: `jnl-${Date.now()}`,
      date,
      voucher_type: voucherType,
      voucher_no: nextVoucherNo(voucherType),
      reference: reference || undefined,
      party: party || undefined,
      narration: narration || `${voucherType} entry`,
      total_amount: totalDr,
      legs: legs.map(l => ({
        account: l.account,
        accountGroup: getAccountMeta(l.account).group,
        type: l.type,
        amount: parseFloat(l.amount) || 0,
        narration: l.narration || narration,
      }))
    };
    onSave(entry);
    toast.success(`${voucherType} voucher saved — ${entry.voucher_no}`);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      {/* Voucher Type Selection */}
      <div>
        <p className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Voucher Type</p>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(VOUCHER_CONFIG) as VoucherType[]).map(type => {
            const c = VOUCHER_CONFIG[type];
            const Icon = c.icon;
            return (
              <button
                key={type}
                onClick={() => setVoucherType(type)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                  voucherType === type ? `${c.bg} ${c.color} ${c.border}` : "bg-muted/10 text-muted-foreground border-white/5 hover:border-white/15"
                }`}
              >
                <Icon className="w-3 h-3" /> {type}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground/70 italic">{cfg.hint}</p>
      </div>

      {/* Basic Fields */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div>
          <label className="text-[10px] text-muted-foreground">Date *</label>
          <Input type="date" value={date} onChange={e => setDate(e.target.value)} className="mt-1 h-8 text-xs bg-muted/20 border-white/10" />
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground">Reference / Cheque No.</label>
          <Input value={reference} onChange={e => setReference(e.target.value)} placeholder="CHQ-001" className="mt-1 h-8 text-xs bg-muted/20 border-white/10" />
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground">Party Name</label>
          <Input value={party} onChange={e => setParty(e.target.value)} placeholder="Vendor / Customer" className="mt-1 h-8 text-xs bg-muted/20 border-white/10" />
        </div>
        <div>
          <label className="text-[10px] text-muted-foreground">Narration</label>
          <Input value={narration} onChange={e => setNarration(e.target.value)} placeholder="Being paid to..." className="mt-1 h-8 text-xs bg-muted/20 border-white/10" />
        </div>
      </div>

      {/* Entry Legs */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Debit / Credit Legs</p>
          <button onClick={addLeg} className="flex items-center gap-1 text-xs text-cyan-400 hover:text-cyan-300">
            <Plus className="w-3 h-3" /> Add Leg
          </button>
        </div>

        <div className="rounded-xl border border-white/8 overflow-hidden">
          {/* Header */}
          <div className="grid grid-cols-12 gap-0 bg-muted/10 border-b border-white/5 px-3 py-2">
            <div className="col-span-5 text-[10px] text-muted-foreground font-medium">Account</div>
            <div className="col-span-2 text-[10px] text-muted-foreground font-medium">Dr / Cr</div>
            <div className="col-span-3 text-[10px] text-muted-foreground font-medium">Amount (₹)</div>
            <div className="col-span-1 text-[10px] text-muted-foreground font-medium">Narration</div>
            <div className="col-span-1"></div>
          </div>

          {legs.map((leg, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 px-3 py-2 border-b border-white/5 hover:bg-white/1 items-center">
              {/* Account selector */}
              <div className="col-span-5 relative">
                <Input
                  value={leg.account || accountSearch[i] || ""}
                  onChange={e => {
                    setAccountSearch(prev => ({ ...prev, [i]: e.target.value }));
                    updateLeg(i, "account", e.target.value);
                    setShowDropdown(i);
                  }}
                  onFocus={() => setShowDropdown(i)}
                  placeholder="Select account..."
                  className="h-7 text-xs bg-muted/20 border-white/10"
                />
                {showDropdown === i && (
                  <div className="absolute z-30 top-full left-0 right-0 bg-[#13181f] border border-white/10 rounded-lg mt-1 shadow-xl max-h-48 overflow-y-auto">
                    {filteredAccounts(accountSearch[i] || leg.account || "").map((acc, j) => (
                      <button
                        key={j}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-white/5 flex items-center justify-between gap-2"
                        onClick={() => {
                          updateLeg(i, "account", acc.account);
                          setAccountSearch(prev => ({ ...prev, [i]: "" }));
                          setShowDropdown(null);
                        }}
                      >
                        <span className="text-foreground">{acc.account}</span>
                        <span className="text-[9px] text-muted-foreground shrink-0">{acc.group}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Dr / Cr toggle */}
              <div className="col-span-2">
                <div className="flex rounded-lg overflow-hidden border border-white/10 h-7">
                  <button
                    onClick={() => updateLeg(i, "type", "Dr")}
                    className={`flex-1 text-xs font-bold transition-colors ${leg.type === "Dr" ? "bg-cyan-500/20 text-cyan-400" : "text-muted-foreground hover:bg-white/5"}`}
                  >Dr</button>
                  <button
                    onClick={() => updateLeg(i, "type", "Cr")}
                    className={`flex-1 text-xs font-bold transition-colors ${leg.type === "Cr" ? "bg-red-500/20 text-red-400" : "text-muted-foreground hover:bg-white/5"}`}
                  >Cr</button>
                </div>
              </div>

              {/* Amount */}
              <div className="col-span-3">
                <Input
                  type="number" min={0} value={leg.amount}
                  onChange={e => updateLeg(i, "amount", e.target.value)}
                  placeholder="0.00"
                  className={`h-7 text-xs bg-muted/20 border-white/10 font-mono ${leg.type === "Dr" ? "text-cyan-300" : "text-red-300"}`}
                />
              </div>

              {/* Narration */}
              <div className="col-span-1">
                <Input
                  value={leg.narration}
                  onChange={e => updateLeg(i, "narration", e.target.value)}
                  placeholder="Note"
                  className="h-7 text-xs bg-muted/20 border-white/10"
                />
              </div>

              {/* Remove */}
              <div className="col-span-1 flex justify-center">
                {legs.length > 2 && (
                  <button onClick={() => removeLeg(i)} className="p-1 text-muted-foreground hover:text-red-400 transition-colors">
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          ))}

          {/* Totals row */}
          <div className="grid grid-cols-12 gap-0 px-3 py-2.5 bg-muted/10">
            <div className="col-span-7 text-xs font-bold text-foreground">Total</div>
            <div className="col-span-2 text-xs font-bold font-mono text-cyan-400">Dr {fmt(totalDr)}</div>
            <div className="col-span-2 text-xs font-bold font-mono text-red-400">Cr {fmt(totalCr)}</div>
            <div className="col-span-1 flex items-center justify-center">
              {isBalanced
                ? <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                : <AlertCircle className="w-4 h-4 text-red-400" />
              }
            </div>
          </div>
        </div>

        {!isBalanced && totalDr > 0 && (
          <p className="mt-1.5 text-[10px] text-red-400 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            Entry not balanced — Difference: {fmt(Math.abs(totalDr - totalCr))}
          </p>
        )}
        {isBalanced && (
          <p className="mt-1.5 text-[10px] text-emerald-400 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            Entry is balanced ✓
          </p>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex gap-2 justify-end">
        <Button onClick={onCancel} variant="outline" size="sm" className="border-white/10 text-muted-foreground">Cancel</Button>
        <Button
          onClick={handleSave}
          size="sm"
          disabled={!isBalanced}
          className="bg-cyan-600 hover:bg-cyan-700 text-white gap-1.5"
        >
          <CheckCircle2 className="w-3.5 h-3.5" /> Save Entry
        </Button>
      </div>
    </motion.div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

interface DoubleEntryBookkeepingProps {
  invoices?: any[];
  purchases?: any[];
  expenses?: any[];
  bankTxns?: any[];
  payroll?: any[];
  companyName?: string;
  isDemo?: boolean;
  onSaveEntry?: (entry: JournalEntry) => Promise<void>;
}

type SubTab = "daybook" | "accounts" | "voucher" | "trial";

export function DoubleEntryBookkeeping({
  invoices = [], purchases = [], expenses = [], bankTxns = [], payroll = [],
  companyName = "Company", isDemo = false, onSaveEntry
}: DoubleEntryBookkeepingProps) {
  const [subTab, setSubTab] = useState<SubTab>("daybook");
  const [manualEntries, setManualEntries] = useState<JournalEntry[]>(() => loadEntries());
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<VoucherType | "All">("All");
  const [selectedAccount, setSelectedAccount] = useState<string | null>(null);
  const [accountSearch, setAccountSearch] = useState("");

  // Auto-generate entries from ERP data
  const autoEntries = useMemo(() =>
    autoGenerateEntries(invoices, purchases, expenses, bankTxns, payroll),
    [invoices, purchases, expenses, bankTxns, payroll]
  );

  // All entries combined
  const allEntries = useMemo(() => {
    const combined = [...autoEntries, ...manualEntries];
    return combined.sort((a, b) => b.date.localeCompare(a.date));
  }, [autoEntries, manualEntries]);

  // Filtered day book
  const filteredEntries = useMemo(() => {
    return allEntries.filter(e => {
      const matchSearch = !search ||
        e.party?.toLowerCase().includes(search.toLowerCase()) ||
        e.narration.toLowerCase().includes(search.toLowerCase()) ||
        e.voucher_no.toLowerCase().includes(search.toLowerCase());
      const matchType = filterType === "All" || e.voucher_type === filterType;
      return matchSearch && matchType;
    });
  }, [allEntries, search, filterType]);

  // Trial balance computation
  const trialBalance = useMemo(() => {
    const map: Record<string, { dr: number; cr: number; group: string; accountType: string }> = {};
    allEntries.forEach(entry => {
      entry.legs.forEach(leg => {
        if (!map[leg.account]) {
          const meta = getAccountMeta(leg.account);
          map[leg.account] = { dr: 0, cr: 0, group: meta.group, accountType: meta.type };
        }
        if (leg.type === "Dr") map[leg.account].dr += leg.amount;
        else map[leg.account].cr += leg.amount;
      });
    });
    return Object.entries(map).map(([account, v]) => ({
      account, ...v,
      net: v.dr - v.cr,
      closing_dr: Math.max(0, v.dr - v.cr),
      closing_cr: Math.max(0, v.cr - v.dr),
    })).sort((a, b) => a.group.localeCompare(b.group));
  }, [allEntries]);

  const totalDrTB = trialBalance.reduce((s, r) => s + r.closing_dr, 0);
  const totalCrTB = trialBalance.reduce((s, r) => s + r.closing_cr, 0);

  const handleSaveEntry = async (entry: JournalEntry) => {
    const updated = [...manualEntries, entry];
    setManualEntries(updated);
    saveEntries(updated);
    setShowForm(false);
    if (onSaveEntry && !isDemo) {
      try { await onSaveEntry(entry); } catch {}
    }
  };

  const SUB_TABS: { id: SubTab; label: string; icon: any }[] = [
    { id: "daybook", label: "Day Book", icon: FileText },
    { id: "voucher", label: "New Entry", icon: Plus },
    { id: "accounts", label: "Account Ledger", icon: BookOpen },
    { id: "trial", label: "Trial Balance", icon: BarChart3 },
  ];

  return (
    <div className="space-y-4">
      {/* Sub Tab Nav */}
      <div className="flex items-center justify-between gap-2 border-b border-white/5 pb-0">
        <div className="flex gap-0">
          {SUB_TABS.map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => { setSubTab(t.id); if (t.id === "voucher") setShowForm(true); }}
                className={`flex items-center gap-1.5 px-3 py-2 text-xs font-medium border-b-2 transition-all -mb-px ${
                  subTab === t.id ? "text-teal-400 border-teal-400" : "text-muted-foreground border-transparent hover:text-foreground"
                }`}
              >
                <Icon className="w-3 h-3" /> {t.label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2 pb-1">
          {isDemo && <Badge className="text-[9px] bg-amber-500/15 text-amber-400 border-amber-500/30">Demo — entries stored in browser</Badge>}
          <Button size="sm" variant="outline" className="h-7 text-[10px] border-white/10 gap-1">
            <Download className="w-3 h-3" /> Export
          </Button>
        </div>
      </div>

      {/* ── DAY BOOK ─────────────────────────────────────────────────────── */}
      {subTab === "daybook" && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search entries..." className="pl-8 h-8 text-xs bg-muted/20 border-white/10" />
            </div>
            <select
              value={filterType}
              onChange={e => setFilterType(e.target.value as any)}
              className="h-8 px-2 text-xs bg-muted/20 border border-white/10 rounded-lg text-foreground"
            >
              <option value="All">All Types</option>
              {(Object.keys(VOUCHER_CONFIG) as VoucherType[]).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <p className="text-[10px] text-muted-foreground shrink-0">{filteredEntries.length} entries · Auto: {autoEntries.length} · Manual: {manualEntries.length}</p>
          </div>

          <div className="rounded-xl border border-white/5 overflow-hidden">
            <table className="w-full text-[11px]">
              <thead className="bg-muted/10 border-b border-white/5">
                <tr className="text-muted-foreground">
                  <th className="text-left px-3 py-2.5 font-medium">Date</th>
                  <th className="text-left px-3 py-2.5 font-medium">Voucher</th>
                  <th className="text-left px-3 py-2.5 font-medium">Party / Narration</th>
                  <th className="text-left px-3 py-2.5 font-medium">Dr Account</th>
                  <th className="text-left px-3 py-2.5 font-medium">Cr Account</th>
                  <th className="text-right px-3 py-2.5 font-medium text-cyan-400/80">Debit</th>
                  <th className="text-right px-3 py-2.5 font-medium text-red-400/80">Credit</th>
                </tr>
              </thead>
              <tbody>
                {filteredEntries.length === 0 ? (
                  <tr><td colSpan={7} className="text-center py-10 text-muted-foreground text-xs">No entries found.</td></tr>
                ) : filteredEntries.map((entry, i) => {
                  const drLegs = entry.legs.filter(l => l.type === "Dr");
                  const crLegs = entry.legs.filter(l => l.type === "Cr");
                  const drAccounts = drLegs.map(l => l.account).join(", ");
                  const crAccounts = crLegs.map(l => l.account).join(", ");
                  const cfg = VOUCHER_CONFIG[entry.voucher_type];
                  return (
                    <motion.tr
                      key={entry.id}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      transition={{ delay: Math.min(i * 0.01, 0.3) }}
                      className="border-b border-white/3 hover:bg-white/2"
                    >
                      <td className="px-3 py-2 text-muted-foreground whitespace-nowrap">{entry.date}</td>
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-1.5">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold ${cfg?.bg} ${cfg?.color}`}>{entry.voucher_type}</span>
                          <span className="font-mono text-cyan-400/80 text-[9px]">{entry.voucher_no}</span>
                          {entry.is_auto && <span className="text-[8px] text-muted-foreground/50">Auto</span>}
                        </div>
                      </td>
                      <td className="px-3 py-2 max-w-[160px]">
                        <p className="truncate font-medium">{entry.party || entry.narration}</p>
                        {entry.party && <p className="text-muted-foreground/60 truncate text-[9px]">{entry.narration}</p>}
                      </td>
                      <td className="px-3 py-2 max-w-[140px]">
                        <p className="truncate text-cyan-400/80">{drAccounts}</p>
                      </td>
                      <td className="px-3 py-2 max-w-[140px]">
                        <p className="truncate text-red-400/80">{crAccounts}</p>
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-cyan-400">{fmt(entry.total_amount)}</td>
                      <td className="px-3 py-2 text-right font-mono text-red-400">{fmt(entry.total_amount)}</td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── NEW ENTRY FORM ────────────────────────────────────────────────── */}
      {subTab === "voucher" && (
        <JournalEntryForm
          onSave={handleSaveEntry}
          onCancel={() => setSubTab("daybook")}
        />
      )}

      {/* ── ACCOUNT LEDGER ────────────────────────────────────────────────── */}
      {subTab === "accounts" && (
        <div className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-muted-foreground" />
            <Input value={accountSearch} onChange={e => setAccountSearch(e.target.value)} placeholder="Search accounts..." className="pl-8 h-8 text-xs bg-muted/20 border-white/10" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CHART_OF_ACCOUNTS.map((group) => {
              const filteredAccs = group.accounts.filter(a => !accountSearch || a.toLowerCase().includes(accountSearch.toLowerCase()));
              if (filteredAccs.length === 0) return null;

              const typeColor: Record<string, string> = {
                Asset: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
                Liability: "text-red-400 bg-red-500/10 border-red-500/20",
                Income: "text-blue-400 bg-blue-500/10 border-blue-500/20",
                Expense: "text-orange-400 bg-orange-500/10 border-orange-500/20",
                Equity: "text-purple-400 bg-purple-500/10 border-purple-500/20",
              };

              return (
                <div key={group.group} className="rounded-xl border border-white/5 bg-muted/5 overflow-hidden">
                  <div className="flex items-center justify-between px-3 py-2 bg-muted/10 border-b border-white/5">
                    <p className="text-xs font-bold text-foreground">{group.group}</p>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-semibold border ${typeColor[group.type]}`}>{group.type}</span>
                  </div>
                  <div className="p-1.5 space-y-0.5">
                    {filteredAccs.map((acc) => {
                      const tbRow = trialBalance.find(r => r.account === acc);
                      const hasEntries = !!tbRow;
                      return (
                        <button
                          key={acc}
                          onClick={() => setSelectedAccount(acc)}
                          className="w-full text-left px-2.5 py-2 rounded-lg text-xs hover:bg-white/5 transition-colors flex items-center justify-between gap-2 group"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <BookOpen className="w-3 h-3 text-muted-foreground/50 shrink-0 group-hover:text-teal-400 transition-colors" />
                            <span className="truncate text-muted-foreground group-hover:text-foreground transition-colors">{acc}</span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {hasEntries && (
                              <span className={`font-mono text-[10px] font-semibold ${tbRow.closing_dr > 0 ? "text-cyan-400" : "text-red-400"}`}>
                                {tbRow.closing_dr > 0 ? `Dr ${fmtL(tbRow.closing_dr)}` : `Cr ${fmtL(tbRow.closing_cr)}`}
                              </span>
                            )}
                            <ChevronRight className="w-3 h-3 text-muted-foreground/30 group-hover:text-teal-400 transition-colors" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── TRIAL BALANCE ─────────────────────────────────────────────────── */}
      {subTab === "trial" && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/5 p-3">
              <p className="text-[10px] text-muted-foreground">Total Debit</p>
              <p className="text-lg font-bold text-cyan-400">{fmtL(totalDrTB)}</p>
            </div>
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3">
              <p className="text-[10px] text-muted-foreground">Total Credit</p>
              <p className="text-lg font-bold text-red-400">{fmtL(totalCrTB)}</p>
            </div>
            <div className={`rounded-xl border p-3 ${Math.abs(totalDrTB - totalCrTB) < 1 ? "border-emerald-500/20 bg-emerald-500/5" : "border-red-500/20 bg-red-500/5"}`}>
              <p className="text-[10px] text-muted-foreground">Balance Status</p>
              <p className={`text-sm font-bold flex items-center gap-1 ${Math.abs(totalDrTB - totalCrTB) < 1 ? "text-emerald-400" : "text-red-400"}`}>
                {Math.abs(totalDrTB - totalCrTB) < 1 ? <><CheckCircle2 className="w-4 h-4" /> Balanced ✓</> : <><AlertCircle className="w-4 h-4" /> Unbalanced</>}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-white/5 overflow-hidden">
            <table className="w-full text-[11px]">
              <thead className="bg-muted/10 border-b border-white/5">
                <tr className="text-muted-foreground">
                  <th className="text-left px-3 py-2.5 font-medium">Account</th>
                  <th className="text-left px-3 py-2.5 font-medium">Group</th>
                  <th className="text-left px-3 py-2.5 font-medium">Type</th>
                  <th className="text-right px-3 py-2.5 font-medium text-cyan-400/80">Debit (₹)</th>
                  <th className="text-right px-3 py-2.5 font-medium text-red-400/80">Credit (₹)</th>
                  <th className="text-left px-3 py-2.5 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {trialBalance.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-10 text-muted-foreground text-xs">No transactions yet. Add journal entries to see the trial balance.</td></tr>
                ) : trialBalance.map((row, i) => (
                  <tr key={i} className="border-b border-white/3 hover:bg-white/2">
                    <td className="px-3 py-2 font-medium text-foreground">{row.account}</td>
                    <td className="px-3 py-2 text-muted-foreground">{row.group}</td>
                    <td className="px-3 py-2">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-semibold ${
                        row.accountType === "Asset" ? "bg-emerald-500/15 text-emerald-400" :
                        row.accountType === "Liability" ? "bg-red-500/15 text-red-400" :
                        row.accountType === "Income" ? "bg-blue-500/15 text-blue-400" :
                        row.accountType === "Expense" ? "bg-orange-500/15 text-orange-400" :
                        "bg-purple-500/15 text-purple-400"
                      }`}>{row.accountType}</span>
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-cyan-400">{row.closing_dr > 0 ? fmt(row.closing_dr) : "—"}</td>
                    <td className="px-3 py-2 text-right font-mono text-red-400">{row.closing_cr > 0 ? fmt(row.closing_cr) : "—"}</td>
                    <td className="px-3 py-2">
                      <button onClick={() => { setSelectedAccount(row.account); setSubTab("accounts"); }} className="text-[9px] text-teal-400/60 hover:text-teal-400 flex items-center gap-0.5">
                        <Eye className="w-2.5 h-2.5" /> Ledger
                      </button>
                    </td>
                  </tr>
                ))}
                <tr className="bg-muted/10 border-t-2 border-white/10 font-bold">
                  <td colSpan={3} className="px-3 py-2.5 text-xs font-bold">TOTAL</td>
                  <td className="px-3 py-2.5 text-right font-mono text-cyan-300 text-xs">{fmt(totalDrTB)}</td>
                  <td className="px-3 py-2.5 text-right font-mono text-red-300 text-xs">{fmt(totalCrTB)}</td>
                  <td></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Account Ledger Drawer */}
      <AnimatePresence>
        {selectedAccount && (
          <AccountLedgerDrawer
            account={selectedAccount}
            entries={allEntries}
            onClose={() => setSelectedAccount(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default DoubleEntryBookkeeping;
