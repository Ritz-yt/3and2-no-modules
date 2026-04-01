import React, { useState } from 'react';
import { Plus, FileText, CheckCircle2, AlertCircle, Mail, Clock, Eye, Edit2, Trash2, Zap, Loader } from 'lucide-react';
import InvoiceDetailModal from './InvoiceDetailModal';

interface LineItem {
  item_id?: string;
  line_item_id?: string;
  description: string;
  quantity: number;
  rate: number;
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

interface InvoicesTabProps {
  invoices: Invoice[];
  isLoading: boolean;
  onNewClick: () => void;
  onView?: (invoiceId: string) => Promise<void>;
  onEdit?: (invoiceId: string) => Promise<void>;
  onDelete?: (invoiceId: string) => Promise<void>;
  onUpdate?: (invoiceId: string, data: Partial<Invoice>) => Promise<void>;
}

export default function InvoicesTab({ invoices, isLoading, onNewClick, onView, onEdit, onDelete, onUpdate }: InvoicesTabProps) {
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const handleViewInvoice = async (invoice: Invoice) => {
    if (onView) {
      await onView(invoice.invoice_id);
    }
    setSelectedInvoice(invoice);
    setShowDetailModal(true);
  };

  return (
    <div className="space-y-6">
      {invoices.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2.5rem] border border-dashed border-slate-200">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
            <FileText className="w-8 h-8 text-slate-300" />
          </div>
          <h3 className="text-lg font-black text-slate-900 mb-1">No invoices found</h3>
          <p className="text-slate-500 font-medium text-center max-w-xs">Your financial ledger is currently empty.</p>
        </div>
      ) : (
        <div className="bg-white rounded-[2rem] border border-slate-200/60 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50/50 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Invoice #</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Customer</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Due Date</th>
                  <th className="px-6 py-4 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((invoice) => (
                  <tr key={invoice.invoice_id} className="group hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-black text-slate-900">{invoice.invoice_number}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-bold text-slate-600">{invoice.customer_name}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-black text-slate-950">${invoice.total.toLocaleString()}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border ${
                        invoice.status === 'paid' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                        invoice.status === 'overdue' ? 'bg-rose-50 text-rose-600 border-rose-100' :
                        'bg-amber-50 text-amber-600 border-amber-100'
                      }`}>
                        {invoice.status === 'paid' && <CheckCircle2 className="w-3 h-3" />}
                        {invoice.status === 'overdue' && <AlertCircle className="w-3 h-3" />}
                        {invoice.status === 'sent' && <Mail className="w-3 h-3" />}
                        {invoice.status !== 'paid' && invoice.status !== 'overdue' && invoice.status !== 'sent' && <Clock className="w-3 h-3" />}
                        {invoice.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-500">
                      {new Date(invoice.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleViewInvoice(invoice)}
                        className="p-2.5 bg-white hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 border border-slate-200 rounded-xl transition-all duration-300"
                        title="View invoice"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <InvoiceDetailModal
        isOpen={showDetailModal}
        onClose={() => {
          setShowDetailModal(false);
          setSelectedInvoice(null);
        }}
        invoice={selectedInvoice}
        onDelete={onDelete || (async () => {})}
        onUpdate={onUpdate}
      />
    </div>
  );
}
