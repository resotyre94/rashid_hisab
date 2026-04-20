/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  ReceiptIndianRupee, 
  Target, 
  FilePieChart, 
  Settings as SettingsIcon,
  Github,
  Mail
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Transaction, Category, Budget, Goal, UserSettings, Currency, Settlement, Account } from './types';
import Dashboard from './components/Dashboard';
import Transactions from './components/Transactions';
import BudgetGoals from './components/BudgetGoals';
import Reports from './components/Reports';
import Settings from './components/Settings';
import { cn } from './lib/utils';

const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Salary', type: 'income', color: '#00FF94' },
  { id: '2', name: 'Other Income', type: 'income', color: '#7000FF' },
  { id: '3', name: 'KSFE Loan', type: 'expense', color: '#FF00E5' },
  { id: '4', name: 'Gold Loan', type: 'expense', color: '#FF9E00' },
  { id: '5', name: 'Food', type: 'expense', color: '#00D1FF' },
  { id: '6', name: 'Rent', type: 'expense', color: '#FF4D4D' },
  { id: '7', name: 'Transfer', type: 'expense', color: '#00FF94' },
  { id: '8', name: 'NRE Deposit', type: 'income', color: '#00FF94' },
];

const DEFAULT_CURRENCY: Currency = { code: 'QAR', symbol: 'QR', name: 'Qatari Riyal' };
const INR_CURRENCY: Currency = { code: 'INR', symbol: '₹', name: 'Indian Rupee' };

const DEFAULT_ACCOUNTS: Account[] = [
  { id: 'acc-qatar', name: 'Qatar Account', code: 'QATAR', currency: DEFAULT_CURRENCY },
  { id: 'acc-india', name: 'India (Family)', code: 'INDIA', currency: INR_CURRENCY },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('hisab_transactions');
    return saved ? JSON.parse(saved) : [];
  });
  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('hisab_categories');
    return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
  });
  const [budgets, setBudgets] = useState<Budget[]>(() => {
    const saved = localStorage.getItem('hisab_budgets');
    return saved ? JSON.parse(saved) : [];
  });
  const [goals, setGoals] = useState<Goal[]>(() => {
    const saved = localStorage.getItem('hisab_goals');
    return saved ? JSON.parse(saved) : [];
  });
  const [settings, setSettings] = useState<UserSettings>(() => {
    const saved = localStorage.getItem('hisab_settings');
    const defaultSettings: UserSettings = { 
      currency: DEFAULT_CURRENCY, 
      categories: DEFAULT_CATEGORIES,
      theme: 'geometric',
      font: 'inter',
      accounts: DEFAULT_ACCOUNTS
    };
    if (!saved) return defaultSettings;
    const parsed = JSON.parse(saved);
    return { ...defaultSettings, ...parsed };
  });

  useEffect(() => {
    const body = document.body;
    body.classList.remove('theme-geometric', 'theme-midnight', 'theme-minimalist');
    if (settings.theme !== 'geometric') {
      body.classList.add(`theme-${settings.theme}`);
    }

    // Apply font
    const fontFamilies: Record<string, string> = {
      'inter': '"Inter", sans-serif',
      'space-grotesk': '"Space Grotesk", sans-serif',
      'jetbrains-mono': '"JetBrains Mono", monospace',
      'outfit': '"Outfit", sans-serif'
    };
    document.documentElement.style.setProperty('--app-font', fontFamilies[settings.font] || fontFamilies.inter);
  }, [settings.theme, settings.font]);

  useEffect(() => {
    localStorage.setItem('hisab_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('hisab_categories', JSON.stringify(categories));
  }, [categories]);

  useEffect(() => {
    localStorage.setItem('hisab_budgets', JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem('hisab_goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('hisab_settings', JSON.stringify(settings));
  }, [settings]);

  const addTransaction = (t: Transaction) => setTransactions(prev => [t, ...prev]);
  const deleteTransaction = (id: string) => setTransactions(prev => prev.filter(t => t.id !== id));
  const updateTransaction = (updatedT: Transaction) => {
    setTransactions(prev => prev.map(t => t.id === updatedT.id ? updatedT : t));
  };
  
  const navItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'transactions', label: 'Income & Expense', icon: ReceiptIndianRupee },
    { id: 'budgets', label: 'Planning', icon: Target },
    { id: 'reports', label: 'Audit', icon: FilePieChart },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-brand-dark overflow-hidden">
      {/* Mobile Nav Top */}
      <div className="md:hidden flex items-center justify-between p-4 bg-brand-card border-b border-white/10 z-50">
        <div>
          <h1 className="text-sm font-black italic tracking-tighter text-brand-primary uppercase">Hisab Management</h1>
          <p className="text-[8px] text-text-dim uppercase font-black tracking-widest leading-none">Rshid Varamangalath</p>
        </div>
        <div className="flex gap-4">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "p-2 rounded-xl transition-all",
                activeTab === item.id ? "bg-brand-primary text-black" : "text-text-dim"
              )}
            >
              <item.icon size={20} />
            </button>
          ))}
        </div>
      </div>

      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-60 bg-brand-card border-r-2 border-brand-border p-5 h-screen sticky top-0">
        <div className="mb-10 flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-primary rounded-lg flex items-center justify-center">
            <span className="text-black font-black text-xl">H</span>
          </div>
          <div>
            <h1 className="text-[14px] font-black tracking-tighter leading-tight uppercase">
              Hisab <span className="text-brand-primary block text-[12px]">Management</span>
            </h1>
            <p className="text-[8px] text-text-dim uppercase font-black tracking-widest mt-0.5 leading-none">Rshid Varamangalath</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-2.5 rounded-lg font-bold text-[10px] uppercase tracking-widest transition-all group",
                activeTab === item.id 
                  ? "bg-brand-primary text-black" 
                  : "text-text-dim hover:bg-white/5 hover:text-text-main"
              )}
            >
              <item.icon size={14} className={cn(activeTab === item.id ? "text-black" : "text-brand-primary")} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-4 pt-6 border-t border-brand-border">
          <div className="bg-black/40 border border-brand-border rounded-lg p-4">
            <p className="text-[8px] uppercase tracking-widest text-text-dim mb-2 font-black">Multi-Node Active</p>
            <div className="flex flex-col gap-2">
              {settings.accounts.map(acc => (
                <div key={acc.id} className="flex items-center justify-between">
                  <span className="text-[10px] font-black">{acc.code}</span>
                  <span className="text-[10px] font-bold text-zinc-600">{acc.currency.symbol}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-screen overflow-y-auto relative pb-20 md:pb-0">
        <div className="max-w-6xl mx-auto p-4 md:p-10">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div key="dashboard" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <Dashboard 
                  transactions={transactions} 
                  categories={categories} 
                  accounts={settings.accounts}
                />
              </motion.div>
            )}
            {activeTab === 'transactions' && (
              <motion.div key="transactions" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <Transactions 
                  transactions={transactions} 
                  categories={categories} 
                  addTransaction={addTransaction}
                  updateTransaction={updateTransaction}
                  deleteTransaction={deleteTransaction}
                  accounts={settings.accounts}
                  setCategories={setCategories}
                />
              </motion.div>
            )}
            {activeTab === 'budgets' && (
              <motion.div key="budgets" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <BudgetGoals 
                  budgets={budgets} 
                  goals={goals} 
                  categories={categories} 
                  transactions={transactions}
                  setBudgets={setBudgets}
                  setGoals={setGoals}
                  accounts={settings.accounts}
                />
              </motion.div>
            )}
            {activeTab === 'reports' && (
              <motion.div key="reports" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <Reports 
                  transactions={transactions} 
                  categories={categories} 
                  accounts={settings.accounts}
                  setTransactions={setTransactions}
                />
              </motion.div>
            )}
            {activeTab === 'settings' && (
              <motion.div key="settings" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <Settings 
                  settings={settings}
                  setSettings={setSettings}
                  setCategories={setCategories}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Component */}
        <footer className="mt-12 mb-8 px-10 text-center">
          <div className="max-w-6xl mx-auto py-8 border-t border-white/5 flex flex-col items-center gap-4">
             <div className="flex gap-6 items-center">
               <a href="mailto:m.nharakkat@eleganciagroup.com" className="text-white/30 hover:text-brand-primary transition-colors flex items-center gap-2 text-xs uppercase tracking-widest font-bold">
                 <Mail size={14} /> Contact
               </a>
               <span className="w-1 h-1 bg-white/10 rounded-full"></span>
               <p className="text-white/20 text-[10px] uppercase tracking-widest font-bold">
                 Created By ALI, m.nharakkat@eleganciagroup.com @2026
               </p>
             </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
