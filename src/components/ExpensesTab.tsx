import React from 'react';
import { Plus, TrendingUp, Eye, Edit2, Trash2, Zap, Loader, ShoppingCart } from 'lucide-react';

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

interface ExpensesTabProps {
  expenses: Expense[];
  isLoading: boolean;
  currency: string;
  onNewClick: () => void;
  onView: (expenseId: string) => Promise<void>;
  onEdit?: (expenseId: string) => Promise<void>;
  onDelete: (expenseId: string) => Promise<void>;
}

export default function ExpensesTab({
  expenses,
  isLoading,
  currency,
  onNewClick,
  onView,
  onEdit,
  onDelete,
}: ExpensesTabProps) {
  return (
    <div className="space-y-6">
      {expenses.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2.5rem] border border-dashed border-slate-200">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
            <ShoppingCart className="w-8 h-8 text-slate-300" />
          </div>
          <h3 className="text-lg font-black text-slate-900 mb-1">No expenses found</h3>
          <p className="text-slate-500 font-medium text-center max-w-xs">Your expense tracker is currently empty.</p>
        </div>
      ) : (
        <div className="bg-white rounded-[2rem] border border-slate-200/60 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50/50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Vendor</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Customer</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Ref #</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Account</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                  <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {expenses.map((expense) => (
                  <tr key={expense.expense_id} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-black text-slate-900">{expense.vendor_name || '-'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-slate-600">{expense.customer_name || '-'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-black text-slate-950">
                        {expense.currency || currency} {expense.amount.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-slate-500">{expense.reference_number || '-'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-slate-600">{expense.account_name || '-'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border ${
                        expense.status === 'billable' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' :
                        'bg-slate-50 text-slate-600 border-slate-100'
                      }`}>
                        {expense.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-500">
                      {new Date(expense.expense_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => onView(expense.expense_id)}
                          className="p-2.5 bg-white hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 border border-slate-200 rounded-xl transition-all duration-300"
                          title="View details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {onEdit && (
                          <button
                            onClick={() => onEdit(expense.expense_id)}
                            className="p-2.5 bg-white hover:bg-emerald-50 text-slate-400 hover:text-emerald-600 border border-slate-200 rounded-xl transition-all duration-300"
                            title="Edit expense"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => onDelete(expense.expense_id)}
                          className="p-2.5 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 rounded-xl transition-all duration-300"
                          title="Delete expense"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
