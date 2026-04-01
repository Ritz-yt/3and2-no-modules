import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LogOut, Zap, BookOpen, DollarSign, Users, Building, ShoppingCart, BarChart2, 
  Plus, X, AlertCircle, CheckCircle, Loader, ChevronDown, Search, Filter, 
  ArrowRight, MoreVertical, Trash2, Edit2, Download, Send, Eye
} from 'lucide-react';
import { getZohoBooksAuthUrl } from '../lib/zohoBooksService';
import { useToast } from '../hooks/useToast';
import { useZohoBooksConnection } from '../hooks/useZohoBooksConnection';
import { useBooksDataManagement } from '../hooks/useBooksDataManagement';
import PageHeader from '../components/PageHeader';

// Components
import ConnectionScreen from '../components/ConnectionScreen';
import NewInvoiceModal from '../components/NewInvoiceModal';
import NewCustomerModal from '../components/NewCustomerModal';
import NewVendorModal from '../components/NewVendorModal';
import NewExpenseModal from '../components/NewExpenseModal';
import InvoiceDetailModal from '../components/InvoiceDetailModal';
import CustomerDetailModal from '../components/CustomerDetailModal';
import VendorDetailModal from '../components/VendorDetailModal';
import ExpenseDetailModal from '../components/ExpenseDetailModal';
import DashboardTab from '../components/DashboardTab';
import InvoicesTab from '../components/InvoicesTab';
import CustomersTab from '../components/CustomersTab';
import VendorsTab from '../components/VendorsTab';
import ExpensesTab from '../components/ExpensesTab';
import ReportsTab from '../components/ReportsTab';

const tabConfig = {
  dashboard: { icon: BarChart2, label: 'Dashboard' },
  invoices: { icon: DollarSign, label: 'Invoices' },
  customers: { icon: Users, label: 'Customers' },
  vendors: { icon: Building, label: 'Vendors' },
  expenses: { icon: ShoppingCart, label: 'Expenses' },
  reports: { icon: BookOpen, label: 'Reports' },
};

export default function Books() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const {
    isConnected,
    organizationId,
    currency,
    loading: connectionLoading,
    isProcessingCallback,
    handleDisconnect,
  } = useZohoBooksConnection();

  const {
    invoices,
    customers,
    vendors,
    expenses,
    expenseAccounts,
    reports,
    selectedInvoice,
    setSelectedInvoice,
    selectedCustomer,
    setSelectedCustomer,
    selectedVendor,
    setSelectedVendor,
    selectedExpense,
    setSelectedExpense,
    loadingInvoices,
    loadingCustomers,
    loadingVendors,
    loadingExpenses,
    loadingReports,
    loadingDashboard,
    loadInvoicesData,
    loadCustomersData,
    loadVendorsData,
    loadExpensesData,
    loadReportsData,
    loadExpenseAccountsData,
    loadDashboardData,
    handleCreateInvoice: createInvoiceHandler,
    handleCreateCustomer: createCustomerHandler,
    handleCreateVendor: createVendorHandler,
    handleCreateExpense: createExpenseHandler,
    handleViewInvoice: viewInvoiceHandler,
    handleUpdateInvoice: updateInvoiceHandler,
    handleDeleteInvoice: deleteInvoiceHandler,
    handleViewCustomer: viewCustomerHandler,
    handleUpdateCustomer: updateCustomerHandler,
    handleViewExpense: viewExpenseHandler,
    handleUpdateExpense: updateExpenseHandler,
    handleDeleteExpense: deleteExpenseHandler,
    handleDeleteCustomer: deleteCustomerHandler,
    handleViewVendor: viewVendorHandler,
    handleUpdateVendor: updateVendorHandler,
    handleDeleteVendor: deleteVendorHandler,
  } = useBooksDataManagement(organizationId, isConnected);

  const [activeTab, setActiveTab] = useState<keyof typeof tabConfig>('dashboard');
  const [showNewInvoiceModal, setShowNewInvoiceModal] = useState(false);
  const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);
  const [showNewVendorModal, setShowNewVendorModal] = useState(false);
  const [showNewExpenseModal, setShowNewExpenseModal] = useState(false);
  const [showInvoiceDetailModal, setShowInvoiceDetailModal] = useState(false);
  const [showCustomerDetailModal, setShowCustomerDetailModal] = useState(false);
  const [showVendorDetailModal, setShowVendorDetailModal] = useState(false);
  const [showExpenseDetailModal, setShowExpenseDetailModal] = useState(false);

  const [invoiceForm, setInvoiceForm] = useState({
    customer_id: '',
    description: '',
    quantity: 1,
    rate: 0,
    invoice_date: new Date().toISOString().split('T')[0],
    due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notes: '',
  });

  const [customerForm, setCustomerForm] = useState({
    contact_name: '',
    email: '',
    phone: '',
    company_name: '',
  });

  const [vendorForm, setVendorForm] = useState({
    contact_name: '',
    email: '',
    phone: '',
    company_name: '',
  });

  const [expenseForm, setExpenseForm] = useState({
    vendor_id: '',
    account_id: '',
    reference_number: '',
    amount: 0,
    expense_date: new Date().toISOString().split('T')[0],
    notes: '',
  });

  const [savingInvoice, setSavingInvoice] = useState(false);
  const [savingCustomer, setSavingCustomer] = useState(false);
  const [savingVendor, setSavingVendor] = useState(false);
  const [savingExpense, setSavingExpense] = useState(false);

  useEffect(() => {
    if (!isConnected || !user?.id || !organizationId) return;

    const actions = {
      invoices: loadInvoicesData,
      customers: loadCustomersData,
      vendors: loadVendorsData,
      expenses: loadExpensesData,
      dashboard: loadDashboardData,
      reports: loadReportsData,
    };

    actions[activeTab]?.();
  }, [activeTab, isConnected, organizationId, user?.id]);

  useEffect(() => {
    if (showNewExpenseModal && isConnected && user?.id && organizationId && expenseAccounts.length === 0) {
      loadExpenseAccountsData();
    }
  }, [showNewExpenseModal, isConnected, user?.id, organizationId]);

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingInvoice(true);
    try {
      await createInvoiceHandler(invoiceForm, () => {
        setShowNewInvoiceModal(false);
        setInvoiceForm({ customer_id: '', description: '', quantity: 1, rate: 0, invoice_date: new Date().toISOString().split('T')[0], due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], notes: '' });
      });
    } finally {
      setSavingInvoice(false);
    }
  };

  const handleCreateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCustomer(true);
    try {
      await createCustomerHandler(customerForm, () => {
        setShowNewCustomerModal(false);
        setCustomerForm({ contact_name: '', email: '', phone: '', company_name: '' });
      });
    } finally {
      setSavingCustomer(false);
    }
  };

  const handleCreateVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingVendor(true);
    try {
      await createVendorHandler(vendorForm, () => {
        setShowNewVendorModal(false);
        setVendorForm({ contact_name: '', email: '', phone: '', company_name: '' });
      });
    } finally {
      setSavingVendor(false);
    }
  };

  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingExpense(true);
    try {
      await createExpenseHandler(expenseForm, () => {
        setShowNewExpenseModal(false);
        setExpenseForm({ vendor_id: '', account_id: expenseAccounts.length > 0 ? expenseAccounts[0].account_id : '', reference_number: '', amount: 0, expense_date: new Date().toISOString().split('T')[0], notes: '' });
      });
    } finally {
      setSavingExpense(false);
    }
  };

  const handleViewExpense = async (expenseId: string) => {
    await viewExpenseHandler(expenseId, currency);
    setShowExpenseDetailModal(true);
  };

  const handleDeleteExpense = async (expenseId: string) => {
    await deleteExpenseHandler(expenseId);
  };

  const getConnectUrl = () => {
    try {
      return getZohoBooksAuthUrl();
    } catch (error) {
      console.error('🔴 Error generating OAuth URL:', error);
      addToast(error instanceof Error ? error.message : 'Failed to generate OAuth URL', 'error');
      return '#';
    }
  };

  if (!isConnected && !connectionLoading) {
    return <ConnectionScreen onConnect={() => {}} connectUrl={getConnectUrl()} />;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-8 lg:p-12">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          icon={BookOpen}
          subtitle="Realtime Records"
          title={<>Books of <span className="text-indigo-600">Account</span></>}
          description="Audit-ready financial records in one place, secure and encrypted in real time."
        >
          <button
            type="button"
            onClick={handleDisconnect}
            className="group relative flex w-full min-h-[48px] items-center justify-center gap-3 rounded-[1.5rem] border border-rose-100 bg-rose-50 px-6 py-3 text-sm font-bold text-rose-600 shadow-lg shadow-rose-100/50 transition-all duration-500 hover:bg-rose-100 sm:w-auto sm:px-8 sm:py-4"
          >
            <LogOut className="w-4 h-4" />
            Disconnect
          </button>
        </PageHeader>

        {/* Tabs */}
        <div className="scrollbar-hide mb-10 -mx-1 flex gap-2 overflow-x-auto rounded-[1.5rem] border border-slate-200/60 bg-white p-2 shadow-xl shadow-slate-200/50 sm:mx-0 sm:flex-wrap">
          {Object.entries(tabConfig).map(([key, { icon: Icon, label }]) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key as keyof typeof tabConfig)}
              className={`flex min-h-[48px] min-w-[max(44%,8rem)] shrink-0 flex-1 items-center justify-center gap-2 rounded-xl border-2 px-4 py-3 text-[10px] font-black uppercase tracking-widest transition-all duration-500 touch-manipulation sm:min-w-0 sm:px-6 sm:py-4 sm:text-xs ${
                activeTab === key
                  ? 'scale-[1.01] border-slate-950 bg-slate-950 text-white shadow-2xl shadow-slate-400/30 sm:scale-[1.02]'
                  : 'border-transparent text-slate-400 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 transition-transform duration-500 ${activeTab === key ? 'scale-110' : ''}`} />
              <span className="whitespace-nowrap">{label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content Area */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-2xl shadow-slate-200/50 overflow-hidden min-h-[40rem]">
          <div className="p-10 border-b border-slate-100 bg-slate-50/30 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1 text-center md:text-left">
              <h2 className="text-3xl font-black text-slate-950 tracking-tight leading-none">{tabConfig[activeTab].label}</h2>
              <p className="text-slate-500 text-sm font-medium italic">Operational overview of your {tabConfig[activeTab].label.toLowerCase()} lifecycle.</p>
            </div>
            {activeTab !== 'dashboard' && activeTab !== 'reports' && (
              <button
                onClick={() => {
                  if (activeTab === 'invoices') setShowNewInvoiceModal(true);
                  if (activeTab === 'customers') setShowNewCustomerModal(true);
                  if (activeTab === 'vendors') setShowNewVendorModal(true);
                  if (activeTab === 'expenses') setShowNewExpenseModal(true);
                }}
                className="group relative px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl transition-all duration-300 font-black text-xs uppercase tracking-widest shadow-xl shadow-indigo-100 flex items-center gap-3 overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/10 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-500" />
                <span>Initialize {tabConfig[activeTab].label.slice(0, -1)}</span>
              </button>
            )}
          </div>

          <div className="p-10">
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
              {activeTab === 'dashboard' && <DashboardTab invoices={invoices} customers={customers} expenses={expenses} />}
              {activeTab === 'invoices' && <InvoicesTab invoices={invoices} isLoading={loadingInvoices} onNewClick={() => setShowNewInvoiceModal(true)} onView={viewInvoiceHandler} onUpdate={updateInvoiceHandler} onDelete={deleteInvoiceHandler} />}
              {activeTab === 'customers' && <CustomersTab customers={customers} isLoading={loadingCustomers} onNewClick={() => setShowNewCustomerModal(true)} onDelete={deleteCustomerHandler} onView={viewCustomerHandler} onUpdate={updateCustomerHandler} />}
              {activeTab === 'vendors' && <VendorsTab vendors={vendors} isLoading={loadingVendors} onNewClick={() => setShowNewVendorModal(true)} onDelete={deleteVendorHandler} onView={viewVendorHandler} onUpdate={updateVendorHandler} />}
              {activeTab === 'expenses' && <ExpensesTab expenses={expenses} isLoading={loadingExpenses} currency={currency} onNewClick={() => setShowNewExpenseModal(true)} onView={(expenseId) => { viewExpenseHandler(expenseId, currency); setShowExpenseDetailModal(true); }} onEdit={(expenseId) => { const expense = expenses.find(e => e.expense_id === expenseId); if (expense) { setSelectedExpense(expense); setShowExpenseDetailModal(true); } }} onDelete={deleteExpenseHandler} />}
              {activeTab === 'reports' && <ReportsTab reports={reports} isLoading={loadingReports} />}
            </div>
          </div>
        </div>

        {/* Modals */}
        <NewInvoiceModal isOpen={showNewInvoiceModal} onClose={() => setShowNewInvoiceModal(false)} onSubmit={handleCreateInvoice} invoiceForm={invoiceForm} onFormChange={setInvoiceForm} customers={customers} isSaving={savingInvoice} />
        <NewCustomerModal isOpen={showNewCustomerModal} onClose={() => setShowNewCustomerModal(false)} onSubmit={handleCreateCustomer} customerForm={customerForm} onFormChange={setCustomerForm} isSaving={savingCustomer} />
        <NewVendorModal isOpen={showNewVendorModal} onClose={() => setShowNewVendorModal(false)} onSubmit={handleCreateVendor} vendorForm={vendorForm} onFormChange={setVendorForm} isSaving={savingVendor} />
        <NewExpenseModal isOpen={showNewExpenseModal} onClose={(resetForm) => { setShowNewExpenseModal(false); if (resetForm) { setExpenseForm({ vendor_id: '', account_id: expenseAccounts.length > 0 ? expenseAccounts[0].account_id : '', reference_number: '', amount: 0, expense_date: new Date().toISOString().split('T')[0], notes: '' }); } }} onSubmit={handleCreateExpense} expenseForm={expenseForm} onFormChange={setExpenseForm} vendors={vendors} expenseAccounts={expenseAccounts} isSaving={savingExpense} isLoading={loadingExpenses} />
        <InvoiceDetailModal isOpen={showInvoiceDetailModal} onClose={() => setShowInvoiceDetailModal(false)} invoice={selectedInvoice} onDelete={deleteInvoiceHandler} onUpdate={updateInvoiceHandler} />
        <CustomerDetailModal isOpen={showCustomerDetailModal} onClose={() => setShowCustomerDetailModal(false)} customer={selectedCustomer} onDelete={deleteCustomerHandler} onUpdate={updateCustomerHandler} />
        <VendorDetailModal isOpen={showVendorDetailModal} onClose={() => setShowVendorDetailModal(false)} vendor={selectedVendor} onDelete={deleteVendorHandler} onUpdate={updateVendorHandler} />
        <ExpenseDetailModal isOpen={showExpenseDetailModal} onClose={() => setShowExpenseDetailModal(false)} expense={selectedExpense} currencyDefault={currency} onDelete={deleteExpenseHandler} onUpdate={updateExpenseHandler} />
      </div>
    </div>
  );
}
