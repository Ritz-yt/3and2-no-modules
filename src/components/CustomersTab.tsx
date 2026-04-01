import React, { useState } from 'react';
import { Plus, Users, Mail, Phone, Trash2, Zap, Eye, Edit2, Loader } from 'lucide-react';
import CustomerDetailModal from './CustomerDetailModal';

interface Customer {
  contact_id: string;
  contact_name: string;
  email: string;
  company_name?: string;
  phone?: string;
}

interface CustomersTabProps {
  customers: Customer[];
  isLoading: boolean;
  onNewClick: () => void;
  onDelete: (customerId: string) => Promise<void>;
  onView?: (customerId: string) => Promise<void>;
  onUpdate?: (customerId: string, data: Partial<Customer>) => Promise<void>;
}

export default function CustomersTab({ customers, isLoading, onNewClick, onDelete, onView, onUpdate }: CustomersTabProps) {
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const handleViewCustomer = async (customer: Customer) => {
    if (onView) {
      await onView(customer.contact_id);
    }
    setSelectedCustomer(customer);
    setShowDetailModal(true);
  };

  return (
    <div className="space-y-6">
      {customers.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2.5rem] border border-dashed border-slate-200">
          <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
            <Users className="w-8 h-8 text-slate-300" />
          </div>
          <h3 className="text-lg font-black text-slate-900 mb-1">No customers found</h3>
          <p className="text-slate-500 font-medium text-center max-w-xs">Your client database is currently empty.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {customers.map((customer) => (
            <div key={customer.contact_id} className="group relative bg-white p-8 rounded-[2rem] border border-slate-200/60 hover:border-indigo-200 hover:shadow-2xl hover:shadow-indigo-50/50 transition-all duration-500">
              <div className="flex items-start justify-between mb-6">
                <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center border border-indigo-100 group-hover:scale-110 transition-transform duration-500">
                  <Users className="w-7 h-7 text-indigo-600" />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleViewCustomer(customer)}
                    className="p-2.5 bg-white hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 border border-slate-200 rounded-xl transition-all duration-300"
                    title="View details"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-xl font-black text-slate-950 group-hover:text-indigo-600 transition-colors">
                    {customer.contact_name}
                  </h4>
                  {customer.company_name && (
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-1">
                      {customer.company_name}
                    </p>
                  )}
                </div>

                <div className="pt-6 border-t border-slate-50 space-y-3">
                  {customer.email && (
                    <div className="flex items-center gap-3 text-slate-600">
                      <Mail className="w-4 h-4 text-indigo-500" />
                      <span className="text-sm font-bold truncate">{customer.email}</span>
                    </div>
                  )}
                  {customer.phone && (
                    <div className="flex items-center gap-3 text-slate-600">
                      <Phone className="w-4 h-4 text-indigo-500" />
                      <span className="text-sm font-bold">{customer.phone}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <CustomerDetailModal
        isOpen={showDetailModal}
        onClose={() => {
          setShowDetailModal(false);
          setSelectedCustomer(null);
        }}
        customer={selectedCustomer}
        onDelete={onDelete}
        onUpdate={onUpdate}
      />
    </div>
  );
}
