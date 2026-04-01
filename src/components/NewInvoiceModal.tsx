import React from 'react';
import { X, FileText, User, Calendar, Save, Loader, ShoppingCart, DollarSign } from 'lucide-react';

interface Customer {
  contact_id: string;
  contact_name: string;
}

interface InvoiceForm {
  customer_id: string;
  description: string;
  quantity: number;
  rate: number;
  invoice_date: string;
  due_date: string;
  notes: string;
}

interface NewInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  invoiceForm: InvoiceForm;
  onFormChange: (form: InvoiceForm) => void;
  customers: Customer[];
  isSaving: boolean;
}

export default function NewInvoiceModal({
  isOpen,
  onClose,
  onSubmit,
  invoiceForm,
  onFormChange,
  customers,
  isSaving,
}: NewInvoiceModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] border border-slate-200/60 w-full max-w-lg shadow-2xl shadow-slate-200/50 overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-8 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center border border-indigo-100">
              <FileText className="w-6 h-6 text-indigo-600" />
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl font-black text-slate-950 tracking-tight">New Invoice</h3>
              <p className="text-slate-500 text-sm font-medium">Issue a new financial request</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center bg-white hover:bg-slate-50 text-slate-400 hover:text-slate-900 rounded-xl border border-slate-200 transition-all duration-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
              <User className="w-3 h-3" /> Select Customer *
            </label>
            <select
              required
              value={invoiceForm.customer_id}
              onChange={(e) => onFormChange({ ...invoiceForm, customer_id: e.target.value })}
              className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 font-bold transition-all outline-none appearance-none cursor-pointer"
            >
              <option value="">Select a client</option>
              {customers.map((customer) => (
                <option key={customer.contact_id} value={customer.contact_id}>
                  {customer.contact_name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
              <ShoppingCart className="w-3 h-3" /> Item Description *
            </label>
            <input
              type="text"
              required
              value={invoiceForm.description}
              onChange={(e) => onFormChange({ ...invoiceForm, description: e.target.value })}
              placeholder="e.g. Professional Consulting Services"
              className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <ShoppingCart className="w-3 h-3" /> Quantity *
              </label>
              <input
                type="number"
                required
                min="1"
                value={invoiceForm.quantity}
                onChange={(e) => onFormChange({ ...invoiceForm, quantity: parseInt(e.target.value) || 1 })}
                className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 font-bold transition-all outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <DollarSign className="w-3 h-3" /> Unit Rate *
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={invoiceForm.rate}
                onChange={(e) => onFormChange({ ...invoiceForm, rate: parseFloat(e.target.value) || 0 })}
                className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 font-bold transition-all outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <Calendar className="w-3 h-3" /> Invoice Date *
              </label>
              <input
                type="date"
                required
                value={invoiceForm.invoice_date}
                onChange={(e) => onFormChange({ ...invoiceForm, invoice_date: e.target.value })}
                className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 font-bold transition-all outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <Calendar className="w-3 h-3" /> Due Date *
              </label>
              <input
                type="date"
                required
                value={invoiceForm.due_date}
                onChange={(e) => onFormChange({ ...invoiceForm, due_date: e.target.value })}
                className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 font-bold transition-all outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
              <FileText className="w-3 h-3" /> Customer Notes
            </label>
            <textarea
              value={invoiceForm.notes}
              onChange={(e) => onFormChange({ ...invoiceForm, notes: e.target.value })}
              placeholder="Strategic notes for your client..."
              rows={3}
              className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-[2rem] text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none resize-none"
            />
          </div>
        </form>

        <div className="p-8 bg-slate-50/30 border-t border-slate-100 flex flex-col md:flex-row gap-4">
          <button
            onClick={onSubmit}
            type="submit"
            disabled={isSaving}
            className="flex-1 py-4 bg-slate-950 hover:bg-indigo-600 text-white rounded-2xl transition-all duration-500 font-black text-sm shadow-xl shadow-slate-200 flex items-center justify-center gap-3 disabled:opacity-50 active:scale-[0.98]"
          >
            {isSaving ? (
              <Loader className="w-5 h-5 animate-spin" />
            ) : (
              <Save className="w-5 h-5" />
            )}
            <span>Generate Invoice</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-8 py-4 bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 rounded-2xl transition-all duration-300 font-black text-sm"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
