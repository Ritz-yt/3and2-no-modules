import React from 'react';
import { Receipt, Users, CreditCard, BarChart4 } from 'lucide-react';

interface Invoice {
  invoice_id: string;
  invoice_number: string;
  customer_name: string;
  total: number;
  status: string;
  invoice_date: string;
  due_date: string;
}

interface Expense {
  expense_id: string;
  vendor_name: string;
  vendor_id?: string;
  amount: number;
  status: string;
  expense_date: string;
  reference_number?: string;
  customer_name?: string;
  paid_through?: string;
  account_name?: string;
  account_id?: string;
  currency?: string;
}

interface DashboardTabProps {
  invoices: Invoice[];
  customers: any[];
  expenses: Expense[];
}

export default function DashboardTab({ invoices, customers, expenses }: DashboardTabProps) {
  const totalExpenses = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);

  return (
    <div className="space-y-10">
      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="group bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-xl shadow-slate-200/50 hover:border-indigo-200 transition-all duration-500 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50/50 rounded-full -mr-12 -mt-12 blur-2xl group-hover:bg-indigo-100 transition-colors"></div>
          <div className="relative">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center border border-indigo-100 mb-6 group-hover:scale-110 transition-transform duration-500">
              <Receipt className="w-6 h-6 text-indigo-600" />
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Invoices</p>
            <p className="text-3xl font-black text-slate-950">{invoices.length}</p>
          </div>
        </div>

        <div className="group bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-xl shadow-slate-200/50 hover:border-emerald-200 transition-all duration-500 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50/50 rounded-full -mr-12 -mt-12 blur-2xl group-hover:bg-emerald-100 transition-colors"></div>
          <div className="relative">
            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center border border-emerald-100 mb-6 group-hover:scale-110 transition-transform duration-500">
              <Users className="w-6 h-6 text-emerald-600" />
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Customers</p>
            <p className="text-3xl font-black text-slate-950">{customers.length}</p>
          </div>
        </div>

        <div className="group bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-xl shadow-slate-200/50 hover:border-amber-200 transition-all duration-500 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-50/50 rounded-full -mr-12 -mt-12 blur-2xl group-hover:bg-amber-100 transition-colors"></div>
          <div className="relative">
            <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center border border-amber-100 mb-6 group-hover:scale-110 transition-transform duration-500">
              <CreditCard className="w-6 h-6 text-amber-600" />
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Expenses</p>
            <p className="text-3xl font-black text-slate-950">${totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
          </div>
        </div>

        <div className="group bg-white p-8 rounded-[2rem] border border-slate-200/60 shadow-xl shadow-slate-200/50 hover:border-purple-200 transition-all duration-500 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-50/50 rounded-full -mr-12 -mt-12 blur-2xl group-hover:bg-purple-100 transition-colors"></div>
          <div className="relative">
            <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center border border-purple-100 mb-6 group-hover:scale-110 transition-transform duration-500">
              <BarChart4 className="w-6 h-6 text-purple-600" />
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Portfolio Status</p>
            <p className="text-3xl font-black text-slate-950">Active</p>
          </div>
        </div>
      </div>

      {/* Recent Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Recent Invoices */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/50 overflow-hidden">
          <div className="p-8 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-xl font-black text-slate-950 tracking-tight">Recent Invoices</h3>
            <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100 text-slate-400">
              <Receipt className="w-5 h-5" />
            </div>
          </div>
          <div className="p-8 space-y-4 max-h-[30rem] overflow-y-auto bg-slate-50/30">
            {invoices.length > 0 ? (
              invoices.slice(0, 5).map((invoice) => (
                <div key={invoice.invoice_id} className="flex items-center justify-between p-5 bg-white rounded-2xl border border-slate-100 shadow-sm hover:border-indigo-100 transition-all duration-300">
                  <div className="space-y-1">
                    <p className="text-slate-950 font-black text-sm">{invoice.invoice_number}</p>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{invoice.customer_name}</p>
                  </div>
                  <div className="text-right space-y-2">
                    <p className="text-sm font-black text-slate-950">${invoice.total.toLocaleString()}</p>
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tighter border ${
                      invoice.status === 'paid' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                      invoice.status === 'overdue' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                      'bg-amber-50 text-amber-600 border-amber-100'
                    }`}>
                      {invoice.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-10">
                <p className="text-slate-400 font-bold text-sm italic">No recent invoice activity</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Expenses */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/50 overflow-hidden">
          <div className="p-8 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-xl font-black text-slate-950 tracking-tight">Recent Expenses</h3>
            <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100 text-slate-400">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="p-8 space-y-4 max-h-[30rem] overflow-y-auto bg-slate-50/30">
            {expenses.length > 0 ? (
              expenses.slice(0, 5).map((expense) => (
                <div key={expense.expense_id} className="flex items-center justify-between p-5 bg-white rounded-2xl border border-slate-100 shadow-sm hover:border-amber-100 transition-all duration-300">
                  <div className="space-y-1">
                    <p className="text-slate-950 font-black text-sm">{expense.vendor_name || 'Generic Expense'}</p>
                    <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                      {new Date(expense.expense_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  </div>
                  <div className="text-right space-y-2">
                    <p className="text-sm font-black text-slate-950">${expense.amount.toLocaleString()}</p>
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-tighter bg-slate-50 text-slate-600 border border-slate-100">
                      {expense.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-10">
                <p className="text-slate-400 font-bold text-sm italic">No recent expense activity</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
