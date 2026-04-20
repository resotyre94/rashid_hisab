import React, { useState } from 'react';
import { Transaction, Category, TransactionType, Account } from '../types';
import { Plus, Trash2, Calendar, Wallet, FileText, ChevronDown, Check, Edit2, X, ArrowLeftRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { format } from 'date-fns';
import { motion } from 'motion/react';

interface TransactionsProps {
  transactions: Transaction[];
  categories: Category[];
  addTransaction: (t: Transaction) => void;
  updateTransaction: (t: Transaction) => void;
  deleteTransaction: (id: string) => void;
  accounts: Account[];
  setCategories: (c: Category[]) => void;
}

export default function Transactions({ 
  transactions, 
  categories, 
  addTransaction, 
  updateTransaction,
  deleteTransaction,
  accounts,
  setCategories
}: TransactionsProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [notes, setNotes] = useState('');
  const [accountId, setAccountId] = useState(accounts[0]?.id || '');
  
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  // NRE Transfer State
  const [showNREForm, setShowNREForm] = useState(false);
  const [nreAmount, setNreAmount] = useState('');
  const [nreRate, setNreRate] = useState('');
  const [nreFee, setNreFee] = useState('20');

  const calculateNRE = () => {
    const amt = parseFloat(nreAmount) || 0;
    const rate = parseFloat(nreRate) || 0;
    const fee = parseFloat(nreFee) || 0;
    return (amt - fee) * rate;
  };

  const handleNRETransfer = (e: React.FormEvent) => {
    e.preventDefault();
    const qatarAcc = accounts.find(a => a.code === 'QATAR');
    const indiaAcc = accounts.find(a => a.code === 'INDIA');
    
    if (!qatarAcc || !indiaAcc) return;

    const inrValue = calculateNRE();
    const transferDate = format(new Date(), 'yyyy-MM-dd');
    
    // 1. Qatar Expense
    addTransaction({
      id: `nre-out-${Math.random().toString(36).substr(2, 9)}`,
      amount: parseFloat(nreAmount),
      categoryId: categories.find(c => c.name === 'Transfer')?.id || '7',
      date: transferDate,
      notes: `Transfer to NRE: ${nreAmount} QAR @ ${nreRate}`,
      type: 'expense',
      accountId: qatarAcc.id
    });

    // 2. India Income
    addTransaction({
      id: `nre-in-${Math.random().toString(36).substr(2, 9)}`,
      amount: inrValue,
      categoryId: categories.find(c => c.name === 'NRE Deposit')?.id || '8',
      date: transferDate,
      notes: `Received from Qatar: ${nreAmount} QAR (Fee: ${nreFee})`,
      type: 'income',
      accountId: indiaAcc.id
    });

    setShowNREForm(false);
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !categoryId || !date || !accountId) return;

    const transactionData: Transaction = {
      id: editingId || Math.random().toString(36).substr(2, 9),
      amount: parseFloat(amount),
      categoryId,
      date,
      notes,
      type,
      accountId,
      isArchived: false
    };

    if (editingId) {
      updateTransaction(transactionData);
      setEditingId(null);
    } else {
      addTransaction(transactionData);
    }

    setAmount('');
    setNotes('');
    setCategoryId('');
  };

  const startEdit = (t: Transaction) => {
    setEditingId(t.id);
    setType(t.type);
    setAmount(t.amount.toString());
    setCategoryId(t.categoryId);
    setDate(t.date);
    setNotes(t.notes);
    setAccountId(t.accountId);
    
    // Scroll to form for better UX
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setAmount('');
    setNotes('');
    setCategoryId('');
    setDate(format(new Date(), 'yyyy-MM-dd'));
  };

  const currentAccount = accounts.find(a => a.id === accountId);
  const filteredCategories = categories.filter(c => c.type === type);
  const activeTransactions = transactions.filter(t => !t.isArchived);

  const handleQuickAddCategory = () => {
    if (!newCategoryName) return;
    const newCat: Category = {
      id: Math.random().toString(36).substr(2, 9),
      name: newCategoryName,
      type: type,
      color: type === 'income' ? '#CCFF00' : '#FF4444'
    };
    const updated = [...categories, newCat];
    setCategories(updated);
    setCategoryId(newCat.id);
    setNewCategoryName('');
    setShowAddCategory(false);
  };

  return (
    <div className="space-y-8">
      {/* Selection Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col">
          <h2 className="text-2xl font-black tracking-tight uppercase">
            {editingId ? "Modify Entry" : "Money Entry"}
          </h2>
          <p className="text-text-dim uppercase tracking-widest font-black text-[10px] mt-1">
            {editingId ? `Editing existing node #${editingId}` : "Record your cash flow"}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setShowNREForm(!showNREForm)}
            className={cn(
              "flex items-center gap-2 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
              showNREForm ? "bg-white text-black" : "bg-brand-primary/10 text-brand-primary border-2 border-brand-primary/20"
            )}
          >
            <ArrowLeftRight size={14} /> To NRE
          </button>
          <div className="flex bg-black p-1 rounded-xl border-2 border-brand-border">
            <button
              type="button"
              disabled={!!editingId}
              onClick={() => setType('expense')}
              className={cn(
                "px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                type === 'expense' ? "bg-brand-accent text-white" : "text-text-dim",
                editingId && "opacity-50 cursor-not-allowed"
              )}
            >
              Expense
            </button>
            <button
              type="button"
              disabled={!!editingId}
              onClick={() => setType('income')}
              className={cn(
                "px-6 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                type === 'income' ? "bg-brand-primary text-black" : "text-text-dim",
                editingId && "opacity-50 cursor-not-allowed"
              )}
            >
              Income
            </button>
          </div>
        </div>
      </div>

      {showNREForm && (
        <motion.div 
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="neo-card p-8 rounded-3xl border-2 border-brand-primary/30 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <ArrowLeftRight size={120} className="text-brand-primary" />
          </div>
          
          <h3 className="text-2xl font-black italic tracking-tighter mb-8 flex items-center gap-3">
            NRE REMITTANCE <span className="text-[10px] bg-brand-primary text-black px-2 py-0.5 rounded not-italic tracking-widest">QATAR → INDIA</span>
          </h3>

          <form onSubmit={handleNRETransfer} className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-text-dim">Amount (QAR)</label>
              <input
                type="number"
                value={nreAmount}
                onChange={(e) => setNreAmount(e.target.value)}
                placeholder="0.00"
                className="w-full bg-black border border-brand-border rounded-xl p-4 text-xl font-black focus:border-brand-primary"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-text-dim">Rate (1 QAR = ? INR)</label>
              <input
                type="number"
                step="0.01"
                value={nreRate}
                onChange={(e) => setNreRate(e.target.value)}
                placeholder="0.00"
                className="w-full bg-black border border-brand-border rounded-xl p-4 text-xl font-black focus:border-brand-primary"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-text-dim">Fee (QAR)</label>
              <input
                type="number"
                value={nreFee}
                onChange={(e) => setNreFee(e.target.value)}
                className="w-full bg-black border border-brand-border rounded-xl p-4 text-xl font-black focus:border-brand-primary"
              />
            </div>
            <button type="submit" className="btn-neon py-5 rounded-xl text-[10px] font-black">
              EXECUTE TRANSFER
            </button>
          </form>
          
          <div className="mt-8 pt-8 border-t border-brand-border flex flex-col md:flex-row justify-between items-center bg-brand-primary/5 -mx-8 px-8 pb-8">
            <div className="text-center md:text-left">
              <p className="text-text-dim text-[10px] font-black uppercase tracking-widest">Calculated Received Amount</p>
              <h2 className="text-4xl font-black text-brand-primary tracking-tighter mt-1">₹{calculateNRE().toLocaleString()}</h2>
            </div>
            <div className="text-[10px] font-bold text-text-dim max-w-xs mt-4 md:mt-0 text-center md:text-right italic">
              Calculation: ({nreAmount} - {nreFee}) × {nreRate} = {calculateNRE()} INR
            </div>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Entry Form */}
        <div className="lg:col-span-1 neo-card p-6 rounded-2xl sticky top-8">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-text-dim">
              {editingId ? "Update Parameters" : "Form Entry"}
            </h3>
            {editingId && (
              <button 
                onClick={cancelEdit}
                className="text-text-dim hover:text-brand-accent transition-colors flex items-center gap-1"
              >
                <X size={14} />
                <span className="text-[8px] font-black uppercase tracking-widest">Cancel</span>
              </button>
            )}
          </div>

          <form onSubmit={handleAdd} className="space-y-6">
            {/* Account Selector */}
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-text-dim flex items-center gap-2">
                <Wallet size={10} /> Account Context
              </label>
              <div className="grid grid-cols-2 gap-2">
                {accounts.map(acc => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => setAccountId(acc.id)}
                    className={cn(
                      "py-2 px-3 rounded-lg border text-[10px] font-black uppercase transition-all",
                      accountId === acc.id 
                        ? "bg-brand-primary/10 border-brand-primary text-brand-primary" 
                        : "bg-black border-brand-border text-text-dim"
                    )}
                  >
                    {acc.code}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-text-dim flex items-center gap-2">
                Value Amount
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-black text-brand-primary">{currentAccount?.currency.symbol}</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-black border border-brand-border rounded-lg py-3 pl-12 pr-4 text-xl font-black focus:outline-none focus:border-brand-primary transition-colors"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-black uppercase tracking-widest text-text-dim flex items-center gap-2">
                  <ChevronDown size={10} /> Category
                </label>
                {!editingId && (
                  <button 
                    type="button"
                    onClick={() => setShowAddCategory(!showAddCategory)}
                    className="text-[9px] font-black uppercase text-brand-primary hover:underline"
                  >
                    {showAddCategory ? "Cancel" : "+ New Option"}
                  </button>
                )}
              </div>
              
              {showAddCategory ? (
                <div className="flex gap-2 animate-in fade-in slide-in-from-top-1">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="New category..."
                    className="flex-1 bg-black border border-brand-primary rounded-lg py-2 px-3 text-xs font-bold focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleQuickAddCategory}
                    className="bg-brand-primary text-black p-2 rounded-lg"
                  >
                    <Check size={16} />
                  </button>
                </div>
              ) : (
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-black border border-brand-border rounded-lg py-3 px-4 text-xs font-bold focus:outline-none focus:border-brand-primary appearance-none"
                  required
                >
                  <option value="" disabled>Pick Category</option>
                  {filteredCategories.map(c => (
                    <option key={c.id} value={c.id} className="bg-brand-card">
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-text-dim flex items-center gap-2">
                <Calendar size={10} /> Transaction Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-black border border-brand-border rounded-lg py-3 px-4 text-xs font-bold focus:outline-none focus:border-brand-primary"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-text-dim flex items-center gap-2">
                <FileText size={10} /> Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="..."
                className="w-full bg-black border border-brand-border rounded-lg py-3 px-4 text-xs font-medium focus:outline-none focus:border-brand-primary h-20 resize-none"
              />
            </div>

            <button
              type="submit"
              className={cn(
                "btn-neon w-full py-4 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] transition-all",
                type === 'expense' && "bg-brand-accent text-white",
                editingId && "bg-blue-600 ring-2 ring-blue-400 ring-offset-2 ring-offset-black"
              )}
            >
              {editingId ? "UPDATE NODE" : `SAVE ${type}`}
            </button>
          </form>
        </div>

        {/* History List */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between px-2 mb-2">
             <h3 className="text-[10px] font-black uppercase tracking-widest text-zinc-600">History Trace</h3>
          </div>
          <div className="space-y-2">
            {activeTransactions.map((t) => {
              const category = categories.find(c => c.id === t.categoryId);
              const acc = accounts.find(a => a.id === t.accountId);
              const isEditing = editingId === t.id;
              return (
                <div 
                  key={t.id} 
                  className={cn(
                    "neo-card p-4 rounded-xl flex items-center justify-between hover:border-brand-primary/30 transition-all group relative overflow-hidden",
                    isEditing && "border-brand-primary ring-1 ring-brand-primary bg-brand-primary/5"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-10 h-10 rounded-lg flex items-center justify-center border"
                      style={{ borderColor: `${category?.color}40`, backgroundColor: `${category?.color}10` }}
                    >
                      <div className="w-1.5 h-1.5 rounded-sm" style={{ backgroundColor: category?.color }} />
                    </div>
                    <div>
                      <p className="font-bold text-sm tracking-tight">{category?.name}</p>
                      <div className="flex items-center gap-2 text-[10px] text-text-dim font-bold uppercase">
                        <span>{format(new Date(t.date), 'dd-MM-yyyy')}</span>
                        <span className="w-1 h-1 bg-zinc-800 rounded-full" />
                        <span className="text-zinc-500">{acc?.code}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 md:gap-6">
                    <div className="text-right">
                       <p className={cn(
                          "text-lg font-black tracking-tighter",
                          t.type === 'income' ? "text-brand-primary" : "text-text-main"
                        )}>
                          {t.type === 'income' ? '+' : '-'}{acc?.currency.symbol}{t.amount.toLocaleString()}
                        </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={() => startEdit(t)}
                        className="p-2 text-zinc-800 hover:text-brand-primary transition-colors hover:bg-brand-primary/5 rounded-lg"
                        title="Edit Entry"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button 
                        onClick={() => deleteTransaction(t.id)}
                        className="p-2 text-zinc-800 hover:text-brand-accent transition-colors hover:bg-brand-accent/5 rounded-lg"
                        title="Delete Entry"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
            {activeTransactions.length === 0 && (
              <div className="py-20 text-center neo-card rounded-2xl border-dashed">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-text-dim">No Trace Logs Found</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
