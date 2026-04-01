import React, { useState } from 'react';
import { Edit2, X, Trash2, ShoppingCart, User, Calendar, Save, Loader, CreditCard, FileText, CheckCircle2, Clock, AlertCircle } from 'lucide-react';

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

interface ExpenseDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  expense: Expense | null;
  currencyDefault: string;
  onDelete: (expenseId: string) => Promise<void>;
  onUpdate?: (expenseId: string, data: Partial<Expense>) => Promise<void>;
}

export default function ExpenseDetailModal({
  isOpen,
  onClose,
  expense,
  currencyDefault,
  onDelete,
  onUpdate,
}: ExpenseDetailModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<Partial<Expense> | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen || !expense) return null;

  const handleEdit = () => {
    setEditData({
      amount: expense.amount,
      reference_number: expense.reference_number,
      customer_name: expense.customer_name,
      expense_date: expense.expense_date,
    });
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!editData || !onUpdate) return;
    setIsSaving(true);
    try {
      await onUpdate(expense.expense_id, editData);
      setIsEditing(false);
      setEditData(null);
    } catch (error) {
      console.error('Error updating expense:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      await onDelete(expense.expense_id);
      onClose();
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'paid': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'pending': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'overdue': return 'bg-rose-50 text-rose-600 border-rose-100';
      default: return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'paid': return <CheckCircle2 className="w-3.5 h-3.5" />;
      case 'pending': return <Clock className="w-3.5 h-3.5" />;
      default: return <AlertCircle className="w-3.5 h-3.5" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] border border-slate-200/60 w-full max-w-lg shadow-2xl shadow-slate-200/50 overflow-hidden animate-in zoom-in-95 duration-300 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-8 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center border border-indigo-100">
              <ShoppingCart className="w-6 h-6 text-indigo-600" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <h3 className="text-2xl font-black text-slate-950 tracking-tight">
                  {isEditing ? 'Edit Expense' : 'Expense Details'}
                </h3>
                {!isEditing && (
                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border flex items-center gap-1.5 ${getStatusColor(expense.status)}`}>
                    {getStatusIcon(expense.status)}
                    {expense.status}
                  </span>
                )}
              </div>
              <p className="text-slate-500 text-sm font-medium">
                {isEditing ? 'Modify financial record' : `Ref: ${expense.reference_number || 'No Reference'}`}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center bg-white hover:bg-slate-50 text-slate-400 hover:text-slate-900 rounded-xl border border-slate-200 transition-all duration-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 space-y-8 overflow-y-auto custom-scrollbar flex-grow">
          {!isEditing ? (
            <div className="space-y-8">
              {/* Summary Card */}
              <div className="bg-slate-950 rounded-[2rem] p-8 text-white relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                  <CreditCard className="w-24 h-24 rotate-12" />
                </div>
                <div className="relative z-10 space-y-4">
                  <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Total Amount</p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-black tracking-tighter">
                      {expense.currency || currencyDefault} {expense.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                  </div>
                  <div className="pt-4 flex items-center gap-4">
                    <div className="px-4 py-2 bg-white/10 rounded-xl border border-white/10 backdrop-blur-md">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Vendor</p>
                      <p className="font-bold text-sm">{expense.vendor_name}</p>
                    </div>
                    <div className="px-4 py-2 bg-white/10 rounded-xl border border-white/10 backdrop-blur-md">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Date</p>
                      <p className="font-bold text-sm">{new Date(expense.expense_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Details Grid */}
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <FileText className="w-3 h-3" /> Account
                  </label>
                  <p className="text-slate-900 font-bold px-1">{expense.account_name || 'Uncategorized'}</p>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <User className="w-3 h-3" /> Customer
                  </label>
                  <p className="text-slate-900 font-bold px-1">{expense.customer_name || 'None'}</p>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <CreditCard className="w-3 h-3" /> Paid Through
                  </label>
                  <p className="text-slate-900 font-bold px-1">{expense.paid_through || 'N/A'}</p>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Calendar className="w-3 h-3" /> Status
                  </label>
                  <p className="text-slate-900 font-bold px-1 capitalize">{expense.status}</p>
                </div>
              </div>
            </div>
          ) : editData ? (
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <ShoppingCart className="w-3 h-3" /> Amount *
                </label>
                <div className="relative">
                  <span className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 font-bold">{expense.currency || currencyDefault}</span>
                  <input
                    type="number"
                    required
                    value={editData.amount || 0}
                    onChange={(e) => setEditData({ ...editData, amount: parseFloat(e.target.value) })}
                    className="w-full pl-16 pr-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 font-bold transition-all outline-none"
                    step="0.01"
                    min="0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <FileText className="w-3 h-3" /> Reference #
                  </label>
                  <input
                    type="text"
                    value={editData.reference_number || ''}
                    onChange={(e) => setEditData({ ...editData, reference_number: e.target.value })}
                    className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none"
                    placeholder="Enter reference"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <Calendar className="w-3 h-3" /> Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={editData.expense_date?.split('T')[0] || ''}
                    onChange={(e) => setEditData({ ...editData, expense_date: e.target.value })}
                    className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 font-bold transition-all outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <User className="w-3 h-3" /> Customer Name
                </label>
                <input
                  type="text"
                  value={editData.customer_name || ''}
                  onChange={(e) => setEditData({ ...editData, customer_name: e.target.value })}
                  className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none"
                  placeholder="Associated customer"
                />
              </div>

              <div className="p-4 bg-amber-50 rounded-[1.5rem] border border-amber-100 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-amber-800 font-medium leading-relaxed">
                  Note: The Vendor and Account categories are locked for this transaction. To change them, please delete and recreate the expense.
                </p>
              </div>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="p-8 border-t border-slate-100 bg-slate-50/30 flex items-center gap-4 flex-shrink-0">
          {!isEditing ? (
            <>
              <button
                onClick={handleEdit}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-indigo-200 active:scale-[0.98]"
              >
                <Edit2 className="w-4 h-4" /> Edit Record
              </button>
              <button
                onClick={handleDelete}
                className="flex items-center justify-center gap-2 px-6 py-4 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-2xl font-black text-xs uppercase tracking-widest transition-all border border-slate-200 hover:border-rose-100"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-lg shadow-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
              >
                {isSaving ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" /> Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" /> Save Changes
                  </>
                )}
              </button>
              <button
                onClick={() => {
                  setIsEditing(false);
                  setEditData(null);
                }}
                disabled={isSaving}
                className="px-6 py-4 bg-white hover:bg-slate-50 text-slate-500 font-black text-xs uppercase tracking-widest rounded-2xl border border-slate-200 transition-all"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
