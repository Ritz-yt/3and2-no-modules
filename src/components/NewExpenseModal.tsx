import React from 'react';
import { X, ShoppingCart, User, CreditCard, Calendar, FileText, Save, Loader, AlertCircle } from 'lucide-react';

interface Vendor {
  contact_id: string;
  contact_name: string;
  email: string;
  company_name?: string;
  phone?: string;
}

interface ExpenseAccount {
  account_id: string;
  account_name: string;
  account_type: string;
}

interface ExpenseForm {
  vendor_id: string;
  account_id: string;
  reference_number: string;
  amount: number;
  expense_date: string;
  notes: string;
}

interface NewExpenseModalProps {
  isOpen: boolean;
  onClose: (resetForm?: boolean) => void;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  expenseForm: ExpenseForm;
  onFormChange: (form: ExpenseForm) => void;
  vendors: Vendor[];
  expenseAccounts: ExpenseAccount[];
  isSaving: boolean;
  isLoading: boolean;
}

export default function NewExpenseModal({
  isOpen,
  onClose,
  onSubmit,
  expenseForm,
  onFormChange,
  vendors,
  expenseAccounts,
  isSaving,
  isLoading,
}: NewExpenseModalProps) {
  if (!isOpen) return null;

  const handleClose = () => {
    onClose(true);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] border border-slate-200/60 w-full max-w-lg shadow-2xl shadow-slate-200/50 overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-8 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center border border-indigo-100">
              <ShoppingCart className="w-6 h-6 text-indigo-600" />
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl font-black text-slate-950 tracking-tight">New Expense</h3>
              <p className="text-slate-500 text-sm font-medium">Record a new financial transaction</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="w-10 h-10 flex items-center justify-center bg-white hover:bg-slate-50 text-slate-400 hover:text-slate-900 rounded-xl border border-slate-200 transition-all duration-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
          {expenseAccounts.length === 0 && (
            <div className="flex items-center justify-center gap-2 p-4 bg-slate-50 rounded-2xl border border-slate-100 text-slate-500 font-bold text-sm">
              <Loader className="w-4 h-4 animate-spin" />
              {isLoading ? 'Synchronizing accounts...' : 'No accounts found'}
            </div>
          )}

          {vendors.length === 0 ? (
            <div className="p-6 bg-rose-50 border border-rose-100 rounded-[2rem] flex items-start gap-4">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-rose-100 flex-shrink-0">
                <AlertCircle className="w-5 h-5 text-rose-600" />
              </div>
              <div className="space-y-1">
                <p className="text-rose-950 font-black text-xs uppercase tracking-widest">No Vendors Found</p>
                <p className="text-rose-700 text-sm font-medium">Please register a vendor before recording an expense.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <User className="w-3 h-3" /> Vendor *
              </label>
              <select
                required
                value={expenseForm.vendor_id}
                onChange={(e) => onFormChange({ ...expenseForm, vendor_id: e.target.value })}
                className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 font-bold transition-all outline-none appearance-none cursor-pointer"
              >
                <option value="">Select a vendor</option>
                {vendors.map((vendor) => (
                  <option key={vendor.contact_id} value={vendor.contact_id}>
                    {vendor.contact_name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
              <CreditCard className="w-3 h-3" /> Expense Account *
            </label>
            <select
              required
              value={expenseForm.account_id}
              onChange={(e) => onFormChange({ ...expenseForm, account_id: e.target.value })}
              className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 font-bold transition-all outline-none appearance-none cursor-pointer"
            >
              <option value="">Select an account</option>
              {expenseAccounts.map((account) => (
                <option key={account.account_id} value={account.account_id}>
                  {account.account_name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <FileText className="w-3 h-3" /> Ref Number
              </label>
              <input
                type="text"
                value={expenseForm.reference_number}
                onChange={(e) => onFormChange({ ...expenseForm, reference_number: e.target.value })}
                placeholder="Auto-generated"
                className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <ShoppingCart className="w-3 h-3" /> Amount *
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={expenseForm.amount}
                onChange={(e) => onFormChange({ ...expenseForm, amount: parseFloat(e.target.value) || 0 })}
                placeholder="0.00"
                className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
              <Calendar className="w-3 h-3" /> Expense Date *
            </label>
            <input
              type="date"
              required
              value={expenseForm.expense_date}
              onChange={(e) => onFormChange({ ...expenseForm, expense_date: e.target.value })}
              className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 font-bold transition-all outline-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
              <FileText className="w-3 h-3" /> Notes
            </label>
            <textarea
              value={expenseForm.notes}
              onChange={(e) => onFormChange({ ...expenseForm, notes: e.target.value })}
              placeholder="Strategic description of this expense..."
              rows={3}
              className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-[2rem] text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none resize-none"
            />
          </div>
        </form>

        <div className="p-8 bg-slate-50/30 border-t border-slate-100 flex flex-col md:flex-row gap-4">
          <button
            onClick={onSubmit}
            type="submit"
            disabled={isSaving || vendors.length === 0 || expenseAccounts.length === 0}
            className="flex-1 py-4 bg-slate-950 hover:bg-indigo-600 text-white rounded-2xl transition-all duration-500 font-black text-sm shadow-xl shadow-slate-200 flex items-center justify-center gap-3 disabled:opacity-50"
          >
            {isSaving ? (
              <Loader className="w-5 h-5 animate-spin" />
            ) : (
              <Save className="w-5 h-5" />
            )}
            <span>Create Expense</span>
          </button>
          <button
            type="button"
            onClick={handleClose}
            className="px-8 py-4 bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 rounded-2xl transition-all duration-300 font-black text-sm"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
