import React from 'react';
import { X, User, Building, Mail, Phone, Save, Loader } from 'lucide-react';

interface CustomerForm {
  contact_name: string;
  email: string;
  phone: string;
  company_name: string;
}

interface NewCustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => Promise<void>;
  customerForm: CustomerForm;
  onFormChange: (form: CustomerForm) => void;
  isSaving: boolean;
}

export default function NewCustomerModal({
  isOpen,
  onClose,
  onSubmit,
  customerForm,
  onFormChange,
  isSaving,
}: NewCustomerModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] border border-slate-200/60 w-full max-w-lg shadow-2xl shadow-slate-200/50 overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-8 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center border border-indigo-100">
              <User className="w-6 h-6 text-indigo-600" />
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl font-black text-slate-950 tracking-tight">New Customer</h3>
              <p className="text-slate-500 text-sm font-medium">Add a new client to your database</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center bg-white hover:bg-slate-50 text-slate-400 hover:text-slate-900 rounded-xl border border-slate-200 transition-all duration-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-8 space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <User className="w-3 h-3" /> Customer Name *
              </label>
              <input
                type="text"
                required
                value={customerForm.contact_name}
                onChange={(e) => onFormChange({ ...customerForm, contact_name: e.target.value })}
                placeholder="e.g. John Doe"
                className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <Building className="w-3 h-3" /> Company Name
              </label>
              <input
                type="text"
                value={customerForm.company_name}
                onChange={(e) => onFormChange({ ...customerForm, company_name: e.target.value })}
                placeholder="e.g. Acme Corp"
                className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Mail className="w-3 h-3" /> Email Address
                </label>
                <input
                  type="email"
                  value={customerForm.email}
                  onChange={(e) => onFormChange({ ...customerForm, email: e.target.value })}
                  placeholder="john@example.com"
                  className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Phone className="w-3 h-3" /> Phone Number
                </label>
                <input
                  type="tel"
                  value={customerForm.phone}
                  onChange={(e) => onFormChange({ ...customerForm, phone: e.target.value })}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-4 pt-4">
            <button
              type="submit"
              disabled={isSaving}
              className="flex-1 py-4 bg-slate-950 hover:bg-indigo-600 text-white rounded-2xl transition-all duration-500 font-black text-sm shadow-xl shadow-slate-200 flex items-center justify-center gap-3 disabled:opacity-50"
            >
              {isSaving ? (
                <Loader className="w-5 h-5 animate-spin" />
              ) : (
                <Save className="w-5 h-5" />
              )}
              <span>Create Customer</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-8 py-4 bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 rounded-2xl transition-all duration-300 font-black text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
