import { Transaction, Category, Account } from '../types';
import { 
  TrendingUp, 
  TrendingDown, 
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  LayoutGrid
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { useState } from 'react';
import { format, subMonths, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { cn } from '../lib/utils';

interface DashboardProps {
  transactions: Transaction[];
  categories: Category[];
  accounts: Account[];
}

export default function Dashboard({ transactions, categories, accounts }: DashboardProps) {
  const [activeAccId, setActiveAccId] = useState(accounts[0]?.id || '');

  const currentAccount = accounts.find(a => a.id === activeAccId);
  
  const filteredTransactions = transactions.filter(t => t.accountId === activeAccId && !t.isArchived);

  const totalIncome = filteredTransactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpense = filteredTransactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);

  const balance = totalIncome - totalExpense;

  // Last 6 months data for Bar Chart
  const monthsData = Array.from({ length: 6 }).map((_, i) => {
    const monthDate = subMonths(new Date(), 5 - i);
    const monthTransactions = filteredTransactions.filter(t => {
      const d = new Date(t.date);
      return isWithinInterval(d, {
        start: startOfMonth(monthDate),
        end: endOfMonth(monthDate)
      });
    });

    return {
      name: format(monthDate, 'MMM'),
      income: monthTransactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0),
      expense: monthTransactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0),
    };
  });

  // Category breakdown for Pie Chart
  const expenseData = categories
    .filter(c => c.type === 'expense')
    .map(c => {
      const amount = filteredTransactions
        .filter(t => t.categoryId === c.id && t.type === 'expense')
        .reduce((acc, t) => acc + t.amount, 0);
      return { 
        name: c.name, 
        value: amount, 
        color: c.type === 'income' ? 'var(--brand-primary)' : 'var(--brand-accent)' 
      };
    })
    .filter(d => d.value > 0);

  const recentTransactions = filteredTransactions.slice(0, 5);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* Account Switcher */}
      <div className="flex gap-2 bg-black/40 p-1 rounded-xl border border-brand-border self-start inline-flex">
        {accounts.map(acc => (
          <button
            key={acc.id}
            onClick={() => setActiveAccId(acc.id)}
            className={cn(
              "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
              activeAccId === acc.id ? "bg-brand-primary text-black" : "text-text-dim hover:text-text-main"
            )}
          >
            {acc.name}
          </button>
        ))}
      </div>

      {/* Welcome & Balance */}
      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 neo-card p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:scale-110 transition-transform duration-500">
            <LayoutGrid size={100} className="text-brand-primary" />
          </div>
          <p className="text-text-dim uppercase tracking-widest font-black text-[10px] mb-3">Balance Summary</p>
          <h2 className="text-4xl font-black tracking-tighter">
            {currentAccount?.currency.symbol}{balance.toLocaleString()}
          </h2>
          <div className="flex gap-3 mt-6">
            <div className="bg-brand-primary/10 text-brand-primary border border-brand-primary/20 px-3 py-1 rounded-full flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest">{currentAccount?.code}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 w-full md:w-72">
          <div className="neo-card p-5 rounded-2xl flex flex-col justify-between border-l-4 border-l-brand-primary">
            <p className="text-text-dim text-[10px] font-black uppercase tracking-widest">Inflow</p>
            <p className="text-2xl font-black text-brand-primary mt-1">{currentAccount?.currency.symbol}{totalIncome.toLocaleString()}</p>
          </div>
          <div className="neo-card p-5 rounded-2xl flex flex-col justify-between border-l-4 border-l-brand-accent">
            <p className="text-text-dim text-[10px] font-black uppercase tracking-widest">Outflow</p>
            <p className="text-2xl font-black text-brand-accent mt-1">{currentAccount?.currency.symbol}{totalExpense.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="neo-card p-6 rounded-2xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-black text-[10px] uppercase tracking-widest text-text-dim">Cash Performance</h3>
            <div className="flex gap-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded bg-brand-primary" />
                <span className="text-[10px] text-text-dim font-bold uppercase tracking-widest">IN</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded bg-text-dim" />
                <span className="text-[10px] text-text-dim font-bold uppercase tracking-widest">OUT</span>
              </div>
            </div>
          </div>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthsData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-dim)', fontSize: 10, fontWeight: 800 }} dy={10} />
                <YAxis hide />
                <RechartsTooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                  contentStyle={{ backgroundColor: 'var(--brand-card)', border: '2px solid var(--brand-border)', borderRadius: '8px' }}
                />
                <Bar dataKey="income" fill="var(--brand-primary)" radius={[2, 2, 0, 0]} />
                <Bar dataKey="expense" fill="var(--text-dim)" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="neo-card p-6 rounded-2xl">
          <h3 className="font-black text-[10px] uppercase tracking-widest text-text-dim mb-6">Category Breakdown</h3>
          <div className="h-[240px] w-full flex items-center justify-center">
            {expenseData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {expenseData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color || 'var(--brand-primary)'} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: 'var(--brand-card)', border: '2px solid var(--brand-border)', borderRadius: '8px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-text-dim text-[10px] font-black uppercase tracking-widest italic">No Data logged</div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="neo-card rounded-2xl overflow-hidden">
        <div className="p-5 border-b-2 border-brand-border flex items-center justify-between bg-black/20">
          <h3 className="font-black text-[10px] uppercase tracking-widest text-text-dim">Latest activity</h3>
        </div>
        <div className="divide-y-2 divide-brand-border">
          {recentTransactions.map((t) => {
            const category = categories.find(c => c.id === t.categoryId);
            return (
              <div key={t.id} className="p-4 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center border-2 border-brand-border"
                  >
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: t.type === 'income' ? 'var(--brand-primary)' : 'var(--brand-accent)' }} />
                  </div>
                  <div>
                    <p className="font-bold text-sm tracking-tight">{category?.name}</p>
                    <p className="text-[10px] text-text-dim font-bold uppercase">{format(new Date(t.date), 'dd-MM-yyyy')}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={cn(
                    "font-black text-base tracking-tighter",
                    t.type === 'income' ? "text-brand-primary" : "text-text-main"
                  )}>
                    {t.type === 'income' ? '+' : '-'}{currentAccount?.currency.symbol}{t.amount.toLocaleString()}
                  </p>
                </div>
              </div>
            );
          })}
          {recentTransactions.length === 0 && (
            <div className="p-10 text-center text-text-dim text-[10px] font-black uppercase tracking-widest">
              Empty Node
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
