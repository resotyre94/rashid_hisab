import { useState } from 'react';
import { Budget, Goal, Category, Transaction, Account } from '../types';
import { Target, Flag, Plus, Trash2, PieChart } from 'lucide-react';
import { cn } from '../lib/utils';
import { format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';

interface BudgetGoalsProps {
  budgets: Budget[];
  goals: Goal[];
  categories: Category[];
  transactions: Transaction[];
  setBudgets: (b: Budget[]) => void;
  setGoals: (g: Goal[]) => void;
  accounts: Account[];
}

export default function BudgetGoals({ 
  budgets, 
  goals, 
  categories, 
  transactions,
  setBudgets,
  setGoals,
  accounts
}: BudgetGoalsProps) {
  const [activeAccId, setActiveAccId] = useState(accounts[0]?.id || '');
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [showGoalForm, setShowGoalForm] = useState(false);

  const currentAccount = accounts.find(a => a.id === activeAccId);

  // Budget Form State
  const [budgetAmount, setBudgetAmount] = useState('');
  const [budgetCategoryId, setBudgetCategoryId] = useState('');

  // Goal Form State
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalDeadline, setGoalDeadline] = useState('');

  const handleAddBudget = () => {
    if (!budgetAmount || !budgetCategoryId) return;
    const newBudget: Budget = {
      id: Math.random().toString(36).substr(2, 9),
      categoryId: budgetCategoryId,
      amount: parseFloat(budgetAmount),
      month: format(new Date(), 'yyyy-MM'),
      accountId: activeAccId
    };
    setBudgets([...budgets, newBudget]);
    setBudgetAmount('');
    setBudgetCategoryId('');
    setShowBudgetForm(false);
  };

  const handleAddGoal = () => {
    if (!goalName || !goalTarget || !goalDeadline) return;
    const newGoal: Goal = {
      id: Math.random().toString(36).substr(2, 9),
      name: goalName,
      targetAmount: parseFloat(goalTarget),
      currentAmount: 0,
      deadline: goalDeadline,
      accountId: activeAccId
    };
    setGoals([...goals, newGoal]);
    setGoalName('');
    setGoalTarget('');
    setGoalDeadline('');
    setShowGoalForm(false);
  };

  const deleteBudget = (id: string) => setBudgets(budgets.filter(b => b.id !== id));
  const deleteGoal = (id: string) => setGoals(goals.filter(g => g.id !== id));

  const filteredBudgets = budgets.filter(b => b.accountId === activeAccId);
  const filteredGoals = goals.filter(g => g.accountId === activeAccId);

  return (
    <div className="space-y-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-3xl font-black tracking-tighter uppercase text-text-main">Planning Node</h2>
          <p className="text-text-dim uppercase tracking-widest font-black text-[10px] mt-1">Allocation Strategy</p>
        </div>
        
        <div className="flex gap-2 bg-black/40 p-1.5 rounded-xl border border-brand-border">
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
      </div>

      {/* Budgets Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-lg bg-white/5 border border-brand-border flex items-center justify-center">
                <PieChart size={16} className="text-brand-primary" />
             </div>
             <h3 className="text-sm font-black uppercase tracking-widest text-text-dim">Risk Caps ({currentAccount?.code})</h3>
          </div>
          <button 
            onClick={() => setShowBudgetForm(!showBudgetForm)}
            className="flex items-center gap-2 bg-brand-dark border border-brand-border px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest hover:text-white transition-colors"
          >
            <Plus size={14} /> Set Cap
          </button>
        </div>

        {showBudgetForm && (
          <div className="neo-card p-6 rounded-2xl grid grid-cols-1 md:grid-cols-3 gap-4 animate-in slide-in-from-top-4">
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-text-dim">Sector</label>
                <select 
                  value={budgetCategoryId}
                  onChange={(e) => setBudgetCategoryId(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border rounded-lg p-2.5 text-xs font-bold focus:outline-none focus:border-brand-primary"
                >
                  <option value="" className="bg-brand-card">Select Sector</option>
                  {categories.filter(c => c.type === 'expense').map(c => (
                    <option key={c.id} value={c.id} className="bg-brand-card">{c.name}</option>
                  ))}
                </select>
             </div>
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-text-dim">Quota</label>
                <input 
                  type="number"
                  placeholder="Amount"
                  value={budgetAmount}
                  onChange={(e) => setBudgetAmount(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border rounded-lg p-2.5 text-xs font-bold focus:outline-none focus:border-brand-primary"
                />
             </div>
             <div className="flex items-end">
                <button 
                  onClick={handleAddBudget}
                  className="btn-neon w-full py-3 rounded-lg text-[10px]"
                >
                  ACTIVATE CAP
                </button>
             </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBudgets.map(b => {
             const category = categories.find(c => c.id === b.categoryId);
             const spent = transactions
                .filter(t => t.accountId === activeAccId && t.categoryId === b.categoryId && isWithinInterval(new Date(t.date), {
                  start: startOfMonth(new Date()),
                  end: endOfMonth(new Date())
                }))
                .reduce((acc, t) => acc + t.amount, 0);
             const percent = Math.min((spent / b.amount) * 100, 100);

             return (
               <div key={b.id} className="neo-card p-5 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                     <span className="text-[10px] font-black uppercase tracking-widest text-text-dim">{category?.name}</span>
                     <button onClick={() => deleteBudget(b.id)} className="text-text-dim hover:text-brand-accent transition-colors">
                        <Trash2 size={14} />
                     </button>
                  </div>
                  <div>
                     <p className="text-xl font-black text-text-main">{currentAccount?.currency.symbol}{spent.toLocaleString()} <span className="text-[10px] font-bold text-text-dim">/ {b.amount.toLocaleString()}</span></p>
                  </div>
                  <div className="h-2.5 w-full bg-brand-dark rounded-full overflow-hidden border border-brand-border">
                     <div 
                        className={cn(
                          "h-full transition-all duration-1000 ease-out",
                          percent > 90 ? "bg-brand-accent" : percent > 70 ? "bg-orange-500" : "bg-brand-primary"
                        )}
                        style={{ width: `${percent}%` }}
                     />
                  </div>
               </div>
             );
          })}
          {filteredBudgets.length === 0 && !showBudgetForm && (
            <div className="col-span-full py-10 text-center text-text-dim text-[10px] font-black uppercase tracking-widest border-2 border-dashed border-brand-border rounded-2xl">
              No budgeting caps active for {currentAccount?.name}
            </div>
          )}
        </div>
      </section>

      {/* Goals Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between pt-8 border-t-2 border-brand-border">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 rounded-lg bg-white/5 border border-brand-border flex items-center justify-center">
                <Target size={16} className="text-brand-accent" />
             </div>
             <h3 className="text-sm font-black uppercase tracking-widest text-text-dim">Acquisition Targets</h3>
          </div>
          <button 
            onClick={() => setShowGoalForm(!showGoalForm)}
            className="flex items-center gap-2 bg-brand-dark border border-brand-border px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest hover:text-white transition-colors"
          >
            <Plus size={14} /> New Target
          </button>
        </div>

        {showGoalForm && (
          <div className="neo-card p-6 rounded-2xl grid grid-cols-1 md:grid-cols-4 gap-4 animate-in slide-in-from-top-4">
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-text-dim">Object</label>
                <input 
                  type="text"
                  placeholder="New Macbook..."
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border rounded-lg p-2.5 text-xs font-bold focus:outline-none focus:border-brand-primary"
                />
             </div>
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-text-dim">Quota ({currentAccount?.currency.symbol})</label>
                <input 
                  type="number"
                  placeholder="Value"
                  value={goalTarget}
                  onChange={(e) => setGoalTarget(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border rounded-lg p-2.5 text-xs font-bold focus:outline-none focus:border-brand-primary"
                />
             </div>
             <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-text-dim">Deadline</label>
                <input 
                  type="date"
                  value={goalDeadline}
                  onChange={(e) => setGoalDeadline(e.target.value)}
                  className="w-full bg-brand-dark border border-brand-border rounded-lg p-2.5 text-xs font-bold focus:outline-none focus:border-brand-primary"
                />
             </div>
             <div className="flex items-end">
                <button 
                  onClick={handleAddGoal}
                  className="w-full bg-brand-accent text-white py-3 rounded-lg font-black uppercase text-[10px] tracking-widest hover:brightness-110 active:scale-95 transition-all"
                >
                  START BUILD
                </button>
             </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredGoals.map(g => {
             const percent = Math.min((g.currentAmount / g.targetAmount) * 100, 100);
             return (
               <div key={g.id} className="neo-card p-6 rounded-2xl relative overflow-hidden group">
                  <div className="flex justify-between items-start mb-6">
                     <div>
                        <h4 className="text-xl font-black uppercase tracking-tighter text-text-main">{g.name}</h4>
                        <p className="text-[10px] text-text-dim font-bold uppercase tracking-widest mt-1">Quota: {currentAccount?.currency.symbol}{g.targetAmount.toLocaleString()} • Due: {g.deadline}</p>
                     </div>
                     <button onClick={() => deleteGoal(g.id)} className="text-text-dim hover:text-brand-accent transition-colors">
                        <Trash2 size={18} />
                     </button>
                  </div>
                  <div className="space-y-3">
                     <div className="flex justify-between items-end mb-1">
                        <span className="text-xs font-bold text-text-dim">{currentAccount?.currency.symbol}{g.currentAmount.toLocaleString()} saved</span>
                        <span className="text-sm font-black text-brand-primary">{percent.toFixed(0)}%</span>
                     </div>
                     <div className="h-4 w-full bg-brand-dark rounded-full overflow-hidden border border-brand-border">
                        <div 
                          className="h-full bg-brand-primary transition-all duration-1000 ease-out"
                          style={{ width: `${percent}%` }}
                        />
                     </div>
                  </div>
                  
                  <div className="mt-6 pt-4 border-t border-brand-border flex gap-2">
                    <button 
                      onClick={() => {
                        const amount = prompt('Contribution amount:');
                        if (amount) {
                          const val = parseFloat(amount);
                          setGoals(goals.map(goal => goal.id === g.id ? { ...goal, currentAmount: goal.currentAmount + val } : goal));
                        }
                      }}
                      className="flex-1 bg-brand-dark border border-brand-border py-2.5 rounded-lg text-[10px] font-black uppercase tracking-widest text-text-dim hover:text-text-main transition-all"
                    >
                      ADD DEPOSIT +
                    </button>
                  </div>
               </div>
             );
          })}
          {filteredGoals.length === 0 && !showGoalForm && (
            <div className="col-span-full py-16 text-center text-text-dim text-[10px] font-black uppercase tracking-widest border-2 border-dashed border-brand-border rounded-2xl">
              Zero acquisition targets found for this sector
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
