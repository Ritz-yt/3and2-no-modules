import React, { useState } from 'react';
import { Edit2, X, Trash2, User, Building, Mail, Phone, Save, Loader } from 'lucide-react';

interface Customer {
  contact_id: string;
  contact_name: string;
  email: string;
  company_name?: string;
  phone?: string;
}

interface CustomerDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer | null;
  onDelete: (customerId: string) => Promise<void>;
  onUpdate?: (customerId: string, data: Partial<Customer>) => Promise<void>;
}

export default function CustomerDetailModal({
  isOpen,
  onClose,
  customer,
  onDelete,
  onUpdate,
}: CustomerDetailModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<Partial<Customer> | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen || !customer) return null;

  const handleEdit = () => {
    setEditData({
      contact_name: customer.contact_name,
      email: customer.email,
      phone: customer.phone,
      company_name: customer.company_name,
    });
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!editData || !onUpdate) return;
    setIsSaving(true);
    try {
      await onUpdate(customer.contact_id, editData);
      setIsEditing(false);
      setEditData(null);
    } catch (error) {
      console.error('Error updating customer:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this customer?')) {
      await onDelete(customer.contact_id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] border border-slate-200/60 w-full max-w-lg shadow-2xl shadow-slate-200/50 overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-8 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center border border-indigo-100">
              <User className="w-6 h-6 text-indigo-600" />
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl font-black text-slate-950 tracking-tight">
                {isEditing ? 'Edit Customer' : 'Customer Details'}
              </h3>
              <p className="text-slate-500 text-sm font-medium">
                {isEditing ? 'Update client information' : 'View secure client profile'}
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

        <div className="p-8 space-y-6">
          {!isEditing ? (
            <div className="space-y-6">
              <div className="p-6 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <User className="w-3 h-3" /> Full Name
                  </label>
                  <p className="text-lg font-black text-slate-900">{customer.contact_name}</p>
                </div>

                {customer.company_name && (
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Building className="w-3 h-3" /> Organization
                    </label>
                    <p className="text-slate-700 font-bold">{customer.company_name}</p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-6 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Mail className="w-3 h-3" /> Email
                  </label>
                  <p className="text-sm font-bold text-slate-700 truncate">{customer.email || '—'}</p>
                </div>

                <div className="p-6 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Phone className="w-3 h-3" /> Phone
                  </label>
                  <p className="text-sm font-bold text-slate-700">{customer.phone || '—'}</p>
                </div>
              </div>
            </div>
          ) : editData ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <User className="w-3 h-3" /> Full Name
                </label>
                <input
                  type="text"
                  value={editData.contact_name || ''}
                  onChange={(e) => setEditData({ ...editData, contact_name: e.target.value })}
                  className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Building className="w-3 h-3" /> Organization
                </label>
                <input
                  type="text"
                  value={editData.company_name || ''}
                  onChange={(e) => setEditData({ ...editData, company_name: e.target.value })}
                  className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <Mail className="w-3 h-3" /> Email
                  </label>
                  <input
                    type="email"
                    value={editData.email || ''}
                    onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                    className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <Phone className="w-3 h-3" /> Phone
                  </label>
                  <input
                    type="tel"
                    value={editData.phone || ''}
                    onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                    className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none"
                  />
                </div>
              </div>
            </div>
          ) : null}

          <div className="flex flex-col md:flex-row gap-4 pt-4 border-t border-slate-100">
            {!isEditing ? (
              <>
                <button
                  onClick={handleEdit}
                  className="flex-1 py-4 bg-slate-900 hover:bg-indigo-600 text-white rounded-2xl transition-all duration-500 font-black text-sm shadow-xl shadow-slate-200 flex items-center justify-center gap-3"
                >
                  <Edit2 className="w-5 h-5" />
                  Edit Profile
                </button>
                <button
                  onClick={handleDelete}
                  className="px-8 py-4 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-2xl transition-all duration-300 font-black text-sm flex items-center justify-center gap-3"
                >
                  <Trash2 className="w-5 h-5" />
                  Delete
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="flex-1 py-4 bg-slate-950 hover:bg-indigo-600 text-white rounded-2xl transition-all duration-500 font-black text-sm shadow-xl shadow-slate-200 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {isSaving ? (
                    <Loader className="w-5 h-5 animate-spin" />
                  ) : (
                    <Save className="w-5 h-5" />
                  )}
                  <span>Save Changes</span>
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setEditData(null);
                  }}
                  className="px-8 py-4 bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 rounded-2xl transition-all duration-300 font-black text-sm"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
