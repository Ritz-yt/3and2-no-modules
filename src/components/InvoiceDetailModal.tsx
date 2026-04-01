import React, { useState, useMemo } from 'react';
import { Edit2, X, Plus, Trash2, FileText, User, Calendar, Save, Loader, ShoppingCart, DollarSign, CheckCircle2, AlertCircle, Clock, Mail } from 'lucide-react';

interface LineItem {
  item_id?: string;
  description: string;
  quantity: number;
  rate: number;
  line_item_id?: string;
}

interface Invoice {
  invoice_id: string;
  invoice_number: string;
  customer_name: string;
  customer_id?: string;
  total: number;
  status: string;
  invoice_date: string;
  due_date: string;
  notes?: string;
  reference_number?: string;
  line_items?: LineItem[];
}

interface InvoiceDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: Invoice | null;
  onDelete: (invoiceId: string) => Promise<void>;
  onUpdate?: (invoiceId: string, data: Partial<Invoice>) => Promise<void>;
}

export default function InvoiceDetailModal({
  isOpen,
  onClose,
  invoice,
  onDelete,
  onUpdate,
}: InvoiceDetailModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<Partial<Invoice> | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const calculatedTotal = useMemo(() => {
    if (!editData?.line_items) return invoice?.total || 0;
    return editData.line_items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
  }, [editData?.line_items, invoice]);

  if (!isOpen || !invoice) return null;

  const handleEdit = () => {
    setEditData({
      invoice_date: invoice.invoice_date,
      due_date: invoice.due_date,
      notes: invoice.notes,
      reference_number: invoice.reference_number,
      line_items: invoice.line_items || [],
    });
    setIsEditing(true);
  };

  const handleAddLineItem = () => {
    if (!editData) return;
    const newItem: LineItem = {
      description: '',
      quantity: 1,
      rate: 0,
    };
    setEditData({
      ...editData,
      line_items: [...(editData.line_items || []), newItem],
    });
  };

  const handleUpdateLineItem = (index: number, field: string, value: any) => {
    if (!editData?.line_items) return;
    const updatedItems = [...editData.line_items];
    updatedItems[index] = {
      ...updatedItems[index],
      [field]: field === 'quantity' || field === 'rate' ? parseFloat(value) || 0 : value,
    };
    setEditData({
      ...editData,
      line_items: updatedItems,
    });
  };

  const handleRemoveLineItem = (index: number) => {
    if (!editData?.line_items) return;
    setEditData({
      ...editData,
      line_items: editData.line_items.filter((_, i) => i !== index),
    });
  };

  const handleSave = async () => {
    if (!editData || !onUpdate) return;
    setIsSaving(true);
    try {
      await onUpdate(invoice.invoice_id, editData);
      setIsEditing(false);
      setEditData(null);
    } catch (error) {
      console.error('Error updating invoice:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this invoice?')) {
      await onDelete(invoice.invoice_id);
      onClose();
    }
  };

  const getStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    return (
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border ${
        s === 'paid' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
        s === 'overdue' ? 'bg-rose-50 text-rose-600 border-rose-100' :
        'bg-amber-50 text-amber-600 border-amber-100'
      }`}>
        {s === 'paid' && <CheckCircle2 className="w-3 h-3" />}
        {s === 'overdue' && <AlertCircle className="w-3 h-3" />}
        {s === 'sent' && <Mail className="w-3 h-3" />}
        {s !== 'paid' && s !== 'overdue' && s !== 'sent' && <Clock className="w-3 h-3" />}
        {status}
      </span>
    );
  };

  return (
    <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
      <div className="bg-white rounded-[2.5rem] border border-slate-200/60 w-full max-w-2xl shadow-2xl shadow-slate-200/50 overflow-hidden animate-in zoom-in-95 duration-300">
        <div className="p-8 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center border border-indigo-100">
              <FileText className="w-6 h-6 text-indigo-600" />
            </div>
            <div className="space-y-1">
              <h3 className="text-2xl font-black text-slate-950 tracking-tight">
                {isEditing ? 'Edit Invoice' : 'Invoice Details'}
              </h3>
              <p className="text-slate-500 text-sm font-medium">
                {isEditing ? 'Update financial request' : `Secure Ledger: ${invoice.invoice_number}`}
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

        <div className="p-8 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
          {!isEditing ? (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <User className="w-3 h-3" /> Customer
                    </label>
                    <p className="text-lg font-black text-slate-900">{invoice.customer_name}</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <FileText className="w-3 h-3" /> Invoice Number
                    </label>
                    <p className="text-slate-700 font-bold">{invoice.invoice_number}</p>
                  </div>
                </div>

                <div className="p-6 bg-slate-950 rounded-2xl shadow-xl shadow-slate-200 space-y-4 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16 blur-2xl transition-colors duration-500"></div>
                  <div className="relative space-y-1">
                    <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                      <DollarSign className="w-3 h-3" /> Total Amount
                    </label>
                    <p className="text-3xl font-black text-white">${invoice.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
                    <div className="pt-2">
                      {getStatusBadge(invoice.status)}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Calendar className="w-3 h-3" /> Issue Date
                  </label>
                  <p className="text-sm font-bold text-slate-700">
                    {new Date(invoice.invoice_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
                <div className="p-6 bg-slate-50/50 rounded-2xl border border-slate-100 space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <Clock className="w-3 h-3" /> Due Date
                  </label>
                  <p className="text-sm font-bold text-slate-700">
                    {new Date(invoice.due_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                  </p>
                </div>
              </div>

              {invoice.line_items && invoice.line_items.length > 0 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
                    <h4 className="text-lg font-black text-slate-950 tracking-tight uppercase">Line Items</h4>
                  </div>
                  <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden shadow-sm">
                    <table className="w-full">
                      <thead className="bg-slate-50/50 border-b border-slate-100">
                        <tr>
                          <th className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Description</th>
                          <th className="px-6 py-3 text-center text-[10px] font-black text-slate-400 uppercase tracking-widest">Qty</th>
                          <th className="px-6 py-3 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Rate</th>
                          <th className="px-6 py-3 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {invoice.line_items.map((item, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                            <td className="px-6 py-4 text-sm font-bold text-slate-700">{item.description}</td>
                            <td className="px-6 py-4 text-center text-sm font-black text-slate-900">{item.quantity}</td>
                            <td className="px-6 py-4 text-right text-sm font-bold text-slate-600">${item.rate.toLocaleString()}</td>
                            <td className="px-6 py-4 text-right text-sm font-black text-slate-950">${(item.quantity * item.rate).toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {invoice.notes && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-1.5 h-6 bg-purple-600 rounded-full"></div>
                    <h4 className="text-lg font-black text-slate-950 tracking-tight uppercase">Intelligence Notes</h4>
                  </div>
                  <div className="p-6 bg-slate-50/50 rounded-2xl border border-slate-100 italic text-slate-600 leading-relaxed font-medium">
                    "{invoice.notes}"
                  </div>
                </div>
              )}
            </div>
          ) : editData ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <Calendar className="w-3 h-3" /> Issue Date
                  </label>
                  <input
                    type="date"
                    value={editData.invoice_date || ''}
                    onChange={(e) => setEditData({ ...editData, invoice_date: e.target.value })}
                    className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 font-bold transition-all outline-none"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <Clock className="w-3 h-3" /> Due Date
                  </label>
                  <input
                    type="date"
                    value={editData.due_date || ''}
                    onChange={(e) => setEditData({ ...editData, due_date: e.target.value })}
                    className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 font-bold transition-all outline-none"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
                    <h4 className="text-lg font-black text-slate-950 tracking-tight uppercase">Line Items</h4>
                  </div>
                  <button
                    onClick={handleAddLineItem}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 border border-indigo-100 transition-all font-black text-[10px] uppercase tracking-widest"
                  >
                    <Plus className="w-3 h-3" /> Add Entry
                  </button>
                </div>

                <div className="space-y-4">
                  {editData.line_items?.map((item, idx) => (
                    <div key={idx} className="p-6 bg-slate-50/50 rounded-[2rem] border border-slate-100 space-y-4">
                      <div className="flex items-center justify-between gap-4">
                        <input
                          type="text"
                          value={item.description}
                          onChange={(e) => handleUpdateLineItem(idx, 'description', e.target.value)}
                          placeholder="Item description"
                          className="flex-1 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 text-sm font-bold focus:outline-none focus:border-indigo-500/20"
                        />
                        <button
                          onClick={() => handleRemoveLineItem(idx)}
                          className="p-2 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Qty</label>
                          <input
                            type="number"
                            value={item.quantity}
                            onChange={(e) => handleUpdateLineItem(idx, 'quantity', e.target.value)}
                            className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 text-sm font-black focus:outline-none focus:border-indigo-500/20"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Rate</label>
                          <input
                            type="number"
                            value={item.rate}
                            onChange={(e) => handleUpdateLineItem(idx, 'rate', e.target.value)}
                            className="w-full px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-900 text-sm font-black focus:outline-none focus:border-indigo-500/20"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Total</label>
                          <div className="px-4 py-2 bg-slate-100 rounded-xl text-slate-950 text-sm font-black flex items-center justify-end">
                            ${(item.quantity * item.rate).toLocaleString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 bg-slate-950 rounded-2xl shadow-xl shadow-slate-200 flex justify-between items-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>
                <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest relative">Calculated Total</label>
                <p className="text-2xl font-black text-white relative">${calculatedTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <FileText className="w-3 h-3" /> Customer Notes
                </label>
                <textarea
                  value={editData.notes || ''}
                  onChange={(e) => setEditData({ ...editData, notes: e.target.value })}
                  placeholder="Update intelligence notes..."
                  rows={3}
                  className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-[2rem] text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none resize-none"
                />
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
                  Modify Invoice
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
                  <span>Synchronize Ledger</span>
                </button>
                <button
                  onClick={() => {
                    setIsEditing(false);
                    setEditData(null);
                  }}
                  className="px-8 py-4 bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 rounded-2xl transition-all duration-300 font-black text-sm"
                >
                  Discard
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
