import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  DollarSign,
  FileText,
  TrendingUp,
  Plus,
  ArrowRight,
  Shield,
  Users,
  Calendar,
  BarChart3,
  Eye,
  Bell,
  ChevronRight,
  LayoutDashboard,
  Zap,
  Target,
  ArrowUpRight,
  Briefcase,
  Layers,
  Sparkles,
  CreditCard,
  Search,
  CheckSquare
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useContractorProfileWithCache } from '../hooks/useContractorProfileWithCache';
import { useDashboardWithCache } from '../hooks/useDashboardWithCache';
import PageHeader from '../components/PageHeader';

export default function Dashboard() {
  const { user } = useAuth();
  const { contractorId } = useContractorProfileWithCache(user?.id || null);
  const { complianceAlerts = [], activeContracts = [], financialData = null, subscriptionTier = 'pro' } = useDashboardWithCache(
    user?.id || null,
    contractorId
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical':
        return 'bg-rose-50 text-rose-600 border-rose-100';
      case 'warning':
        return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'ok':
        return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      default:
        return 'bg-slate-50 text-slate-400 border-slate-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'critical':
        return <AlertTriangle className="w-5 h-5" />;
      case 'warning':
        return <Clock className="w-5 h-5" />;
      case 'ok':
        return <CheckCircle className="w-5 h-5" />;
      default:
        return <Bell className="w-5 h-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-8 lg:p-12">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          icon={LayoutDashboard}
          subtitle="Control Tower"
          title={<>Welcome back, <span className="text-indigo-600">{user?.name?.split(' ')[0]}</span></>}
          description={`For contractor relations at the ${subscriptionTier.toUpperCase()} level.`}
        >
          <Link
            to="/contracts"
            className="group relative flex w-full min-h-[52px] items-center justify-center gap-3 overflow-hidden rounded-[1.5rem] bg-slate-950 px-6 py-4 text-sm font-black text-white shadow-2xl shadow-slate-200 transition-all duration-500 hover:bg-indigo-600 sm:w-auto sm:px-8 sm:py-5"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/0 via-white/10 to-indigo-600/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
            <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-500" />
            <span>New Contract</span>
          </Link>
        </PageHeader>

        {/* Quick Action Tiles - Handcrafted Look */}
        <div className="mb-12 grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: 'Upload Doc', icon: <FileText className="w-6 h-6" />, to: '/compliance', color: 'indigo' },
            { label: 'Verify Work', icon: <CheckSquare className="w-6 h-6" />, to: '/contracts', color: 'emerald' },
            { label: 'View Reports', icon: <DollarSign className="w-6 h-6" />, to: '/books', color: 'amber' },
            { label: 'Browse Tenders', icon: <Search className="w-6 h-6" />, to: '/tenders', color: 'purple' },
            { label: 'Intelligence', icon: <BarChart3 className="w-6 h-6" />, to: '/books', color: 'rose' }
          ].map((action, index) => (
            <Link
              key={index}
              to={action.to}
              className="group flex flex-col items-center justify-center p-6 bg-white border border-slate-200/60 rounded-[2rem] hover:border-indigo-200 hover:shadow-2xl hover:shadow-indigo-50/50 transition-all duration-500"
            >
              <div className={`w-14 h-14 bg-${action.color}-50 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-500 border border-${action.color}-100`}>
                {React.cloneElement(action.icon as React.ReactElement, { className: `w-7 h-7 text-${action.color}-600` })}
              </div>
              <span className="text-slate-950 text-xs font-black uppercase tracking-widest text-center group-hover:text-indigo-600 transition-colors">{action.label}</span>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Main Content - Left Side */}
          <div className="lg:col-span-2 space-y-10">
            
            {/* Compliance Alerts - High Precision Design */}
            <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/50 overflow-hidden group">
              <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center border border-indigo-100">
                    <Shield className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-2xl font-black text-slate-950 tracking-tight">Compliance Status</h2>
                    <p className="text-slate-500 text-xs font-black uppercase tracking-widest">Regulatory Health Check</p>
                  </div>
                </div>
                <Link
                  to="/compliance"
                  className="w-10 h-10 bg-slate-50 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 rounded-xl flex items-center justify-center transition-all duration-300"
                >
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </div>

              <div className="p-8 bg-slate-50/30">
                {complianceAlerts.length > 0 ? (
                  <div className="space-y-4">
                    {complianceAlerts.slice(0, 3).map((alert, index) => (
                      <div
                        key={index}
                        className={`flex items-center gap-6 p-6 bg-white rounded-[1.5rem] border transition-all duration-300 hover:shadow-lg hover:shadow-slate-100 ${getStatusColor(alert.status)}`}
                      >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-sm border border-current opacity-80`}>
                          {getStatusIcon(alert.status)}
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="font-black text-slate-900 text-lg">{alert.document_name}</div>
                          <div className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                            <Calendar className="w-3 h-3" />
                            Expires: {new Date(alert.expiry_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                            {alert.days_until_expiry <= 30 && (
                              <span className="text-rose-600 font-black ml-2 animate-pulse">({alert.days_until_expiry} days left)</span>
                            )}
                          </div>
                        </div>
                        {alert.status === 'critical' && subscriptionTier === 'elite' && (
                          <Link
                            to="/compliance/renewals"
                            className="px-6 py-3 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black uppercase tracking-widest rounded-xl shadow-lg shadow-rose-100 transition-all duration-300"
                          >
                            Renew
                          </Link>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-white rounded-[2rem] border border-dashed border-slate-200">
                    <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
                      <CheckCircle className="w-10 h-10 text-emerald-600" />
                    </div>
                    <h3 className="text-xl font-black text-slate-900 mb-2">All compliance documents valid</h3>
                    <p className="text-slate-500 font-medium"> You're audit-ready.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Active Contracts - Portfolio View */}
            <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/50 overflow-hidden group">
              <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-cyan-50 rounded-2xl flex items-center justify-center border border-cyan-100">
                    <Briefcase className="w-6 h-6 text-cyan-600" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-2xl font-black text-slate-950 tracking-tight">Active Contracts</h2>
                    <p className="text-slate-500 text-xs font-black uppercase tracking-widest">Ongoing Performance</p>
                  </div>
                </div>
                <Link
                  to="/contracts"
                  className="w-10 h-10 bg-slate-50 hover:bg-cyan-50 text-slate-400 hover:text-cyan-600 rounded-xl flex items-center justify-center transition-all duration-300"
                >
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </div>

              <div className="p-8 bg-slate-50/30">
                {activeContracts.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {activeContracts.slice(0, 4).map((contract, index) => (
                      <div key={index} className="group/contract relative bg-white p-6 rounded-[2rem] border border-slate-200/60 hover:border-cyan-200 hover:shadow-2xl hover:shadow-cyan-50/50 transition-all duration-500">
                        <div className="flex items-start justify-between mb-6">
                          <div className="space-y-1">
                            <div className="text-[10px] font-black text-cyan-600 uppercase tracking-widest">Contract #{contract.contract_number}</div>
                            <h4 className="text-lg font-black text-slate-950 group-hover/contract:text-cyan-600 transition-colors">
                              {contract.client_name}
                            </h4>
                          </div>
                          <Link
                            to={`/contracts/${contract.contract_id}`}
                            className="w-10 h-10 bg-slate-50 hover:bg-cyan-50 text-slate-400 hover:text-cyan-600 rounded-xl flex items-center justify-center transition-all duration-300"
                          >
                            <ArrowUpRight className="w-5 h-5" />
                          </Link>
                        </div>
                        
                        <div className="space-y-4">
                          <div className="flex items-end justify-between">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Progress</span>
                            <span className="text-lg font-black text-cyan-600">{contract.progress_percentage}%</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden p-0.5 shadow-inner">
                            <div
                              className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full transition-all duration-1000"
                              style={{ width: `${contract.progress_percentage}%` }}
                            />
                          </div>
                          <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            <Zap className="w-3 h-3 text-amber-500" />
                            {contract.active_milestones_count} Milestones Remaining
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 bg-white rounded-[2rem] border border-dashed border-slate-200">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Layers className="w-10 h-10 text-slate-300" />
                    </div>
                    <h3 className="text-xl font-black text-slate-900 mb-2">No active projects</h3>
                    <p className="text-slate-500 font-medium mb-6">Your portfolio is currently awaiting new opportunities.</p>
                    <Link
                      to="/tenders"
                      className="px-8 py-4 bg-slate-900 hover:bg-indigo-600 text-white text-xs font-black uppercase tracking-widest rounded-xl transition-all duration-300 flex items-center gap-2 mx-auto w-fit shadow-xl shadow-slate-200"
                    >
                      <Search className="w-4 h-4" />
                      Browse Tenders
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar - Analytics & Stats */}
          <div className="space-y-10">
            {/* Financial Health - Premium Layout */}
            {financialData && (
              <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/50 p-8 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50/50 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-emerald-100/50 transition-colors duration-500"></div>
                
                <div className="relative">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center border border-emerald-100">
                      <TrendingUp className="w-6 h-6 text-emerald-600" />
                    </div>
                    <div className="space-y-1">
                      <h2 className="text-xl font-black text-slate-950 tracking-tight">Financial Health</h2>
                      <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">This Month</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="p-6 bg-slate-50/50 rounded-2xl border border-slate-100">
                      <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Income</div>
                      <div className="text-3xl font-black text-emerald-600 tabular-nums">
                        UGX {(financialData.current_month_income / 1000000).toFixed(1)}M
                      </div>
                    </div>

                    <div className="p-6 bg-slate-50/50 rounded-2xl border border-slate-100">
                      <div className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-2">Expenditure</div>
                      <div className="text-3xl font-black text-rose-600 tabular-nums">
                        UGX {(financialData.current_month_expenses / 1000000).toFixed(1)}M
                      </div>
                    </div>

                    <div className="p-8 bg-indigo-600 rounded-[2rem] shadow-xl shadow-indigo-100 relative overflow-hidden group/profit">
                      <div className="absolute inset-0 bg-white/5 opacity-0 group-hover/profit:opacity-100 transition-opacity duration-500"></div>
                      <div className="relative z-10">
                        <div className="text-indigo-100 text-[10px] font-black uppercase tracking-widest mb-2">Net Profit</div>
                        <div className="text-4xl font-black text-white mb-4 tabular-nums">
                          UGX {(financialData.net_profit / 1000000).toFixed(1)}M
                        </div>
                        <div className="flex items-center justify-between text-indigo-100">
                          <span className="text-xs font-bold tracking-widest uppercase">Profit Margin</span>
                          <span className="text-lg font-black">{((financialData.net_profit / financialData.current_month_income) * 100).toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Link
                    to="/books"
                    className="mt-8 w-full py-5 bg-white hover:bg-slate-50 text-slate-950 font-black text-xs uppercase tracking-widest rounded-2xl border border-slate-200 transition-all duration-300 flex items-center justify-center gap-2 group/btn"
                  >
                    <BarChart3 className="w-4 h-4 text-indigo-600" />
                    <span>Full Reports</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            )}

            {/* Tax Overview - Critical Intelligence */}
            {financialData && (
              <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/50 p-8 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-32 h-32 bg-rose-50/50 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-rose-100/50 transition-colors duration-500"></div>
                
                <div className="relative">
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center border border-rose-100">
                      <Target className="w-6 h-6 text-rose-600" />
                    </div>
                    <div className="space-y-1">
                      <h2 className="text-xl font-black text-slate-950 tracking-tight">Tax Intelligence</h2>
                      <p className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Reporting Live</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-4 bg-slate-50/50 rounded-xl border border-slate-100">
                      <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Withholding Tax (6%)</div>
                      <div className="text-xl font-black text-rose-600 tabular-nums">
                        UGX {(financialData.tax_owed / 1000000).toFixed(1)}M
                      </div>
                    </div>

                    <div className="flex justify-between items-center p-4 bg-slate-50/50 rounded-xl border border-slate-100">
                      <div className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Net Payable</div>
                      <div className="text-xl font-black text-emerald-600 tabular-nums">
                        UGX {(financialData.net_payable / 1000000).toFixed(1)}M
                      </div>
                    </div>

                    {financialData.tax_filing_ready && (
                      <div className="bg-emerald-50 border border-emerald-100 rounded-[1.5rem] p-6 mt-4 flex items-center gap-4">
                        <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-emerald-600 border border-emerald-50">
                          <CheckCircle className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-emerald-900 font-black text-sm uppercase tracking-tighter">Filing Ready</div>
                          <div className="text-emerald-600/70 text-[10px] font-bold">System validated</div>
                        </div>
                      </div>
                    )}
                  </div>

                  <Link
                    to="/books"
                    className="mt-6 w-full py-4 border-2 border-slate-100 hover:border-rose-100 text-slate-500 hover:text-rose-600 font-black text-[10px] uppercase tracking-widest rounded-xl transition-all duration-300 text-center block"
                  >
                    Generate Tax Report
                  </Link>
                </div>
              </div>
            )}

            {/* Plan Status - Premium Tier Card */}
            <div className="bg-slate-950 rounded-[2.5rem] p-8 text-white relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 to-purple-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity duration-500">
                <Sparkles className="w-24 h-24" />
              </div>

              <div className="relative z-10 text-center">
                <div className="inline-flex items-center gap-2 px-6 py-2 bg-white/10 backdrop-blur-md rounded-full text-white font-black text-[10px] uppercase tracking-[0.2em] mb-6 border border-white/10">
                  <CreditCard className="w-4 h-4 text-indigo-400" />
                  {subscriptionTier} Suite
                </div>
                
                <h3 className="text-2xl font-black tracking-tight mb-4">
                  {subscriptionTier === 'starter' && 'Growth Phase'}
                  {subscriptionTier === 'pro' && 'Professional Scale'}
                  {subscriptionTier === 'elite' && 'Enterprise Excellence'}
                </h3>
                
                <p className="text-indigo-200/60 text-sm font-medium mb-8 leading-relaxed">
                  {subscriptionTier === 'starter' && 'Secure your first high-value contracts with essential oversight tools.'}
                  {subscriptionTier === 'pro' && '5 contracts, all core features.'}
                  {subscriptionTier === 'elite' && 'Unlimited scalability with priority renewal and legal protocols.'}
                </p>

                {subscriptionTier !== 'elite' && (
                  <button className="w-full py-5 bg-indigo-600 hover:bg-white hover:text-indigo-600 text-white font-black text-xs uppercase tracking-widest rounded-2xl transition-all duration-500 shadow-2xl shadow-indigo-950/50">
                    Upgrade to Elite Suite
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
