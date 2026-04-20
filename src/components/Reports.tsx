import { useState } from 'react';
import { Transaction, Category, Settlement, Account } from '../types';
import { 
  FileDown, 
  Table, 
  CheckCircle2, 
  AlertCircle
} from 'lucide-react';
import { cn } from '../lib/utils';
import { format, startOfMonth, endOfMonth, isWithinInterval, subMonths } from 'date-fns';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

interface ReportsProps {
  transactions: Transaction[];
  categories: Category[];
  accounts: Account[];
  setTransactions: (t: Transaction[] | ((prev: Transaction[]) => Transaction[])) => void;
}

export default function Reports({ transactions, categories, accounts, setTransactions }: ReportsProps) {
  const [reportMonth, setReportMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [activeAccId, setActiveAccId] = useState(accounts[0]?.id || '');

  const [settlements, setSettlements] = useState<Settlement[]>(() => {
    const saved = localStorage.getItem('hisab_settlements');
    return saved ? JSON.parse(saved) : [];
  });

  const currentAccount = accounts.find(a => a.id === activeAccId);
  const monthStart = startOfMonth(new Date(reportMonth));
  const monthEnd = endOfMonth(new Date(reportMonth));

  const filteredTransactions = transactions.filter(t => 
    t.accountId === activeAccId &&
    isWithinInterval(new Date(t.date), { start: monthStart, end: monthEnd })
  );

  const totalIncome = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpense = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const netSavings = totalIncome - totalExpense;

  const isClosed = settlements.some(s => s.month === `${reportMonth}-${activeAccId}` && s.status === 'closed');

  const handleMonthClose = () => {
    if (isClosed) return;
    
    const settlementKey = `${reportMonth}-${activeAccId}`;
    const prevMonth = format(subMonths(new Date(reportMonth), 1), 'yyyy-MM');
    const openingBalance = settlements.find(s => s.month === `${prevMonth}-${activeAccId}`)?.closingBalance || 0;
    
    const newSettlement: Settlement = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toISOString(),
      month: settlementKey,
      openingBalance,
      totalIncome,
      totalExpense,
      closingBalance: openingBalance + netSavings,
      status: 'closed'
    };

    // Mark transactions as archived
    setTransactions(prev => prev.map(t => {
      const isThisMonth = isWithinInterval(new Date(t.date), { start: monthStart, end: monthEnd });
      if (t.accountId === activeAccId && isThisMonth) {
        return { ...t, isArchived: true };
      }
      return t;
    }));

    const newSettlements = [...settlements, newSettlement];
    setSettlements(newSettlements);
    localStorage.setItem('hisab_settlements', JSON.stringify(newSettlements));
  };

  const exportExcel = () => {
    const data = filteredTransactions.map(t => ({
      Date: format(new Date(t.date), 'dd-MM-yyyy'),
      Account: currentAccount?.code,
      Category: categories.find(c => c.id === t.categoryId)?.name,
      Type: t.type,
      Amount: t.amount,
      Notes: t.notes
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Report");
    XLSX.writeFile(wb, `Audit_${currentAccount?.code}_${reportMonth}.xlsx`);
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text(`Financial Audit: ${currentAccount?.name}`, 14, 22);
    doc.setFontSize(11);
    doc.text(`Period: ${reportMonth}`, 14, 30);
    doc.text(`Total Income: ${currentAccount?.currency.symbol}${totalIncome}`, 14, 38);
    doc.text(`Total Expense: ${currentAccount?.currency.symbol}${totalExpense}`, 14, 43);
    doc.text(`Net Surplus: ${currentAccount?.currency.symbol}${netSavings}`, 14, 48);

    const tableData = filteredTransactions.map(t => [
      format(new Date(t.date), 'dd-MM-yyyy'),
      categories.find(c => c.id === t.categoryId)?.name || 'N/A',
      t.type.toUpperCase(),
      `${currentAccount?.currency.symbol}${t.amount}`,
      t.notes
    ]);

    autoTable(doc, {
      startY: 55,
      head: [['Date', 'Category', 'Type', 'Amount', 'Notes']],
      body: tableData,
    });

    doc.save(`Audit_${currentAccount?.code}_${reportMonth}.pdf`);
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-black tracking-tighter uppercase text-text-main">Audit Node</h2>
          <p className="text-text-dim uppercase tracking-widest font-black text-[10px] mt-1">Financial Integrity Log</p>
        </div>
        <div className="flex flex-wrap gap-4 bg-black/40 p-1.5 rounded-2xl border-2 border-brand-border">
          <div className="flex gap-1 pr-4 border-r border-brand-border mr-1">
             {accounts.map(acc => (
               <button
                key={acc.id}
                onClick={() => setActiveAccId(acc.id)}
                className={cn(
                  "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                  activeAccId === acc.id ? "bg-brand-primary text-black" : "text-text-dim hover:text-text-main"
                )}
               >
                 {acc.code}
               </button>
             ))}
          </div>
          <input 
            type="month" 
            value={reportMonth}
            onChange={(e) => setReportMonth(e.target.value)}
            className="bg-transparent text-xs font-black text-text-main focus:outline-none"
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="neo-card p-6 rounded-2xl flex flex-col gap-1 border-l-4 border-l-brand-primary">
           <span className="text-[9px] font-black uppercase tracking-widest text-text-dim">Node Inflow</span>
           <p className="text-2xl font-black text-brand-primary">{currentAccount?.currency.symbol}{totalIncome.toLocaleString()}</p>
        </div>
        <div className="neo-card p-6 rounded-2xl flex flex-col gap-1 border-l-4 border-l-brand-accent">
           <span className="text-[9px] font-black uppercase tracking-widest text-text-dim">Node Outflow</span>
           <p className="text-2xl font-black text-brand-accent">{currentAccount?.currency.symbol}{totalExpense.toLocaleString()}</p>
        </div>
        <div className="neo-card p-6 rounded-2xl flex flex-col gap-1 relative overflow-hidden bg-white/5">
           <span className="text-[9px] font-black uppercase tracking-widest text-text-dim">Monthly Surplus</span>
           <p className="text-2xl font-black text-text-main">{currentAccount?.currency.symbol}{netSavings.toLocaleString()}</p>
        </div>
      </div>

      {/* Status & Actions */}
      <div className="neo-card p-8 rounded-[2rem] flex flex-col md:flex-row items-center justify-between gap-8 bg-black/40">
        <div className="flex items-center gap-4">
          <div className={cn(
             "w-12 h-12 rounded-lg flex items-center justify-center border-2",
             isClosed ? "bg-brand-primary/10 border-brand-primary text-brand-primary" : "bg-brand-dark border-brand-border text-text-dim"
          )}>
            {isClosed ? <CheckCircle2 size={24} /> : <AlertCircle size={24} />}
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-widest">State: {isClosed ? 'SETTLED' : 'DRAFT'}</h3>
            <p className="text-[9px] text-text-dim font-black uppercase tracking-widest mt-1">
              {isClosed ? 'Ledger locked and reconciled' : 'Awaiting month-end validation'}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 justify-center">
           <button 
             onClick={exportPDF}
             className="flex items-center gap-2 bg-brand-dark border-2 border-brand-border px-5 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest text-text-dim hover:text-text-main transition-all"
           >
             <FileDown size={14} /> PDF
           </button>
           <button 
             onClick={exportExcel}
             className="flex items-center gap-2 bg-brand-dark border-2 border-brand-border px-5 py-3 rounded-xl text-[9px] font-black uppercase tracking-widest text-text-dim hover:text-text-main transition-all"
           >
             <Table size={14} /> XLS
           </button>
           {!isClosed && (
            <button 
              onClick={handleMonthClose}
              className="btn-neon px-8 py-3 rounded-xl text-[10px]"
            >
              MONTH CLOSE 🔒
            </button>
           )}
        </div>
      </div>

      {/* Transaction Log */}
      <div className="neo-card rounded-2xl overflow-hidden">
        <div className="p-4 border-b-2 border-brand-border bg-black/20">
           <h3 className="text-[10px] font-black uppercase tracking-widest text-text-dim">Account Reconciliation Trace</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/5">
                <th className="p-3 text-[9px] font-black uppercase tracking-widest text-text-dim border-r-2 border-brand-border">Sequence</th>
                <th className="p-3 text-[9px] font-black uppercase tracking-widest text-text-dim border-r-2 border-brand-border">Category</th>
                <th className="p-3 text-[9px] font-black uppercase tracking-widest text-text-dim border-r-2 border-brand-border">Memo</th>
                <th className="p-3 text-[9px] font-black uppercase tracking-widest text-text-dim text-right">Magnitude</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-brand-border text-xs font-bold font-mono">
              {filteredTransactions.map(t => (
                <tr key={t.id} className="hover:bg-white/[0.01] transition-colors">
                  <td className="p-3 text-text-dim">{format(new Date(t.date), 'dd-MM-yyyy')}</td>
                  <td className="p-3">
                    <span className="text-[9px] font-black tracking-widest uppercase text-text-main">
                      {categories.find(c => c.id === t.categoryId)?.name}
                    </span>
                  </td>
                  <td className="p-3 text-text-dim truncate max-w-[150px] italic">"{t.notes || 'NA'}"</td>
                  <td className={cn(
                    "p-3 text-right font-black font-sans uppercase tracking-tighter text-sm",
                    t.type === 'income' ? "text-brand-primary" : "text-text-main"
                  )}>
                    {t.type === 'income' ? '+' : '-'}{currentAccount?.currency.symbol}{t.amount.toLocaleString()}
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-10 text-center text-text-dim text-[10px] font-black uppercase tracking-widest">
                    No data entries for this period / account
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
