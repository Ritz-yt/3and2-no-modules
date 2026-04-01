import React, { useState, useMemo } from 'react';
import { useTendersWithCache, Tender } from '../hooks/useTendersWithCache';
import { 
  Search, Filter, MapPin, Calendar, DollarSign, ChevronRight, Loader, 
  Briefcase, Globe, Building2, TrendingUp, Clock, AlertCircle, 
  CheckCircle2, ArrowUpRight, FileText, LayoutGrid, List, Sparkles,
  Trophy, ShieldCheck, Zap
} from 'lucide-react';
import PageHeader from '../components/PageHeader';

export default function Tenders() {
  const { tenders, loading, error } = useTendersWithCache();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedBudgetRange, setSelectedBudgetRange] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');

  // Filter tenders using useMemo to avoid state-update loops and maximize performance
  const filteredTenders = useMemo(() => {
    return tenders
      .filter((tender) => {
        if (!searchQuery) return true;
        const searchLower = searchQuery.toLowerCase();
        return (
          tender.client_name.toLowerCase().includes(searchLower) ||
          tender.description.toLowerCase().includes(searchLower)
        );
      })
      .filter((tender) => selectedType === 'all' || tender.client_type === selectedType)
      .filter((tender) => {
        if (selectedBudgetRange === 'all') return true;
        const [min, max] = selectedBudgetRange.split('-').map((v) => parseInt(v));
        return max ? tender.budget >= min && tender.budget <= max : tender.budget >= min;
      });
  }, [tenders, searchQuery, selectedType, selectedBudgetRange]);

  const formatCurrency = (amount: number, currency: string = 'UGX') => {
    return new Intl.NumberFormat('en-UG', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getClientTypeStyles = (type: string) => {
    switch (type) {
      case 'government':
        return { 
          bg: 'bg-indigo-50', 
          text: 'text-indigo-600', 
          border: 'border-indigo-100',
          icon: <Globe className="w-3 h-3" />
        };
      case 'ngo':
        return { 
          bg: 'bg-emerald-50', 
          text: 'text-emerald-600', 
          border: 'border-emerald-100',
          icon: <ShieldCheck className="w-3 h-3" />
        };
      case 'private':
        return { 
          bg: 'bg-purple-50', 
          text: 'text-purple-600', 
          border: 'border-purple-100',
          icon: <Building2 className="w-3 h-3" />
        };
      default:
        return { 
          bg: 'bg-slate-50', 
          text: 'text-slate-600', 
          border: 'border-slate-100',
          icon: <Briefcase className="w-3 h-3" />
        };
    }
  };

  const getDaysUntilDeadline = (endDate: string) => {
    const now = new Date();
    const deadline = new Date(endDate);
    const daysLeft = Math.ceil((deadline.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return daysLeft;
  };

  const stats = useMemo(() => {
    const totalValue = filteredTenders.reduce((sum, t) => sum + (t.budget || 0), 0);
    const closingSoon = filteredTenders.filter((t) => {
      const days = getDaysUntilDeadline(t.end_date);
      return days <= 7 && days > 0;
    }).length;
    
    return {
      count: filteredTenders.length,
      value: totalValue,
      closingSoon
    };
  }, [filteredTenders]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-8 lg:p-12">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          icon={Trophy}
          subtitle="Opportunities"
          title={<>Bids & <span className="text-indigo-600">Tenders</span></>}
          description="Find and bid on government, NGO, and private sector contracts."
        >
          <div className="inline-flex w-full max-w-full items-center gap-2 rounded-2xl border border-slate-200/60 bg-white p-1.5 shadow-sm sm:w-auto">
            <button 
              type="button"
              onClick={() => setViewMode('grid')}
              className={`min-h-[44px] min-w-[44px] rounded-xl p-2.5 transition-colors duration-300 touch-manipulation ${viewMode === 'grid' ? 'bg-indigo-50 text-indigo-600 shadow-inner' : 'text-slate-400 hover:text-slate-600'}`}
              aria-label="Grid view"
            >
              <LayoutGrid className="h-5 w-5" />
            </button>
            <button 
              type="button"
              onClick={() => setViewMode('list')}
              className={`min-h-[44px] min-w-[44px] rounded-xl p-2.5 transition-colors duration-300 touch-manipulation ${viewMode === 'list' ? 'bg-indigo-50 text-indigo-600 shadow-inner' : 'text-slate-400 hover:text-slate-600'}`}
              aria-label="List view"
            >
              <List className="h-5 w-5" />
            </button>
          </div>
        </PageHeader>

        {/* Intelligence Stats Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {[
            { label: 'Tenders Available', value: stats.count, icon: <Briefcase className="w-5 h-5" />, color: 'indigo' },
            { label: 'Opportunity Value', value: `UGX ${((stats.value || 0) / 1000000).toFixed(1)}M`, icon: <TrendingUp className="w-5 h-5" />, color: 'emerald' },
            { label: 'Closing Soon', value: stats.closingSoon, icon: <Clock className="w-5 h-5" />, color: 'rose' }
          ].map((stat, idx) => (
            <div key={idx} className="bg-white p-6 rounded-[2rem] border border-slate-200/60 shadow-xl shadow-slate-200/40 group hover:border-indigo-200 transition-shadow duration-500">
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 bg-${stat.color}-50 rounded-2xl flex items-center justify-center border border-${stat.color}-100 group-hover:scale-110 transition-transform duration-500`}>
                  {React.cloneElement(stat.icon as React.ReactElement, { className: `w-6 h-6 text-${stat.color}-600` })}
                </div>
                <div>
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</div>
                  <div className="text-2xl font-black text-slate-950 tabular-nums">{stat.value}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Search & Precision Filters */}
        <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/50 p-8 mb-12 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/30 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-indigo-100/40 transition-colors duration-500"></div>
          
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            {/* Search Input */}
            <div className="lg:col-span-6 space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <Search className="w-3 h-3" /> Search Tenders
              </label>
              <div className="relative group/input">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within/input:text-indigo-600 transition-colors" size={20} />
                <input
                  type="text"
                  placeholder="Search by client name or description"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-14 pr-6 py-5 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-[1.5rem] text-slate-900 placeholder:text-slate-400 font-bold leading-relaxed transition-colors outline-none shadow-inner shadow-slate-100"
                />
              </div>
            </div>

            {/* Client Type Precision */}
            <div className="lg:col-span-3 space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <Building2 className="w-3 h-3" /> Client Type
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full px-6 py-5 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-[1.5rem] text-slate-900 font-bold outline-none cursor-pointer appearance-none shadow-inner shadow-slate-100 transition-colors"
              >
                <option value="all">All Types</option>
                <option value="government">Government of Uganda</option>
                <option value="ngo">NGO & Non-Profits</option>
                <option value="private">Private Sector</option>
              </select>
            </div>

            {/* Budget Range Precision */}
            <div className="lg:col-span-3 space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <DollarSign className="w-3 h-3" /> Budget Range
              </label>
              <select
                value={selectedBudgetRange}
                onChange={(e) => setSelectedBudgetRange(e.target.value)}
                className="w-full px-6 py-5 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-[1.5rem] text-slate-900 font-bold outline-none cursor-pointer appearance-none shadow-inner shadow-slate-100 transition-colors"
              >
                <option value="all">All Budgets</option>
                <option value="0-50000000">Below UGX 50M</option>
                <option value="50000000-100000000">UGX 50M - 100M</option>
                <option value="100000000-500000000">UGX 100M - 500M</option>
                <option value="500000000-9999999999">UGX 500M+ (Elite)</option>
              </select>
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-10 p-6 bg-rose-50 border border-rose-100 rounded-[1.5rem] flex items-center gap-4 text-rose-600 animate-fadeIn">
            <AlertCircle className="w-6 h-6 flex-shrink-0" />
            <p className="font-bold">{error}</p>
          </div>
        )}

        {/* Opportunities Engine */}
        {filteredTenders.length === 0 && !loading ? (
          <div className="flex flex-col items-center justify-center py-32 bg-white rounded-[3rem] border border-dashed border-slate-200">
            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-8">
              <Search className="w-10 h-10 text-slate-300" />
            </div>
            <h3 className="text-2xl font-black text-slate-950 mb-2 tracking-tight">No Matching Opportunities</h3>
            <p className="text-slate-500 font-medium text-lg max-w-md text-center">We couldn't find any tenders matching your current filters. Try broadening your search criteria.</p>
          </div>
        ) : (
          <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8" : "space-y-6"}>
            {filteredTenders.map((tender) => {
              const daysLeft = getDaysUntilDeadline(tender.end_date);
              const isUrgent = daysLeft <= 7 && daysLeft > 0;
              const isExpired = daysLeft <= 0;
              const styles = getClientTypeStyles(tender.client_type);

              return (
                <div
                  key={tender.id}
                  className={`group/card bg-white rounded-[2.5rem] border border-slate-200/60 hover:border-indigo-200 shadow-xl shadow-slate-200/40 hover:shadow-2xl hover:shadow-indigo-50/50 transition-shadow duration-500 relative overflow-hidden ${viewMode === 'list' ? 'p-8' : 'flex flex-col'}`}
                >
                  {/* Decorative Elements */}
                  <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 group-hover/card:bg-indigo-50/50 transition-colors duration-500 rounded-bl-[4rem] -z-0 opacity-50"></div>
                  
                  <div className={`relative z-10 ${viewMode === 'grid' ? 'p-8 flex-1' : 'flex flex-col lg:flex-row gap-8 items-start'}`}>
                    
                    {/* Identification & Badge */}
                    <div className={viewMode === 'list' ? 'flex-1 space-y-4' : 'space-y-4'}>
                      <div className="flex items-center gap-3">
                        <span className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${styles.bg} ${styles.text} ${styles.border}`}>
                          {styles.icon}
                          {tender.client_type}
                        </span>
                        {isUrgent && (
                          <span className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-rose-50 text-rose-600 border border-rose-100 animate-pulse">
                            <Zap className="w-3 h-3" /> Closing Soon
                          </span>
                        )}
                        {isExpired && (
                          <span className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest bg-slate-100 text-slate-500 border border-slate-200">
                            Closed
                          </span>
                        )}
                      </div>

                      <h3 className="text-2xl font-black text-slate-950 tracking-tight leading-tight group-hover/card:text-indigo-600 transition-colors">
                        {tender.client_name}
                      </h3>
                      
                      <p className="text-slate-500 font-medium text-sm leading-relaxed line-clamp-2">
                        {tender.description}
                      </p>

                      <div className="flex flex-wrap gap-6 pt-2">
                        <div className="flex items-center gap-2 text-slate-400">
                          <Calendar className="w-4 h-4 text-indigo-400" />
                          <span className="text-[10px] font-black uppercase tracking-widest">Ends {new Date(tender.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-400">
                          <Clock className="w-4 h-4 text-amber-400" />
                          <span className="text-[10px] font-black uppercase tracking-widest">{isExpired ? 'Deadline Passed' : `${daysLeft} Days Left`}</span>
                        </div>
                      </div>
                    </div>

                    {/* Financials & Submission */}
                    <div className={`${viewMode === 'list' ? 'lg:w-80 border-l border-slate-100 lg:pl-8' : 'mt-8 pt-8 border-t border-slate-50'} flex flex-col justify-between gap-6`}>
                      <div className="space-y-1">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Budget</span>
                        <div className="text-3xl font-black text-slate-950 tabular-nums">
                          {formatCurrency(tender.budget, tender.currency)}
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <button 
                          className={`flex-1 flex items-center justify-center gap-3 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all duration-300 shadow-xl ${isExpired ? 'bg-slate-100 text-slate-400 cursor-not-allowed shadow-none' : 'bg-slate-950 hover:bg-indigo-600 text-white shadow-slate-200 hover:shadow-indigo-100'}`}
                          disabled={isExpired}
                        >
                          {isExpired ? 'Opportunity Closed' : 'Bid'}
                          {!isExpired && <ArrowUpRight className="w-4 h-4 group-hover/card:translate-x-1 group-hover/card:-translate-y-1 transition-transform" />}
                        </button>
                        <button className="w-14 h-14 bg-slate-50 hover:bg-indigo-50 text-slate-400 hover:text-indigo-600 border border-transparent hover:border-indigo-100 rounded-2xl transition-all duration-300 flex items-center justify-center">
                          <FileText className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Global Performance Summary */}
        {!loading && filteredTenders.length > 0 && (
          <div className="mt-16 bg-slate-950 rounded-[3rem] p-10 text-white relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 to-purple-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
            <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:opacity-10 transition-opacity duration-500">
              <Sparkles className="w-48 h-48" />
            </div>

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-12 items-center">
              <div className="text-center md:text-left space-y-2">
                <div className="text-indigo-400 text-[10px] font-black uppercase tracking-widest">Analytics</div>
                <h4 className="text-3xl font-black tracking-tight">Total Sum</h4>
              </div>
              
              <div className="flex flex-col items-center justify-center gap-2 border-x border-white/10 px-8">
                <div className="text-indigo-300 font-black text-4xl tabular-nums">{(stats.value / 1000000000).toFixed(2)}B</div>
                <div className="text-white/40 text-[10px] font-black uppercase tracking-widest text-center">UGX Total Market Volume</div>
              </div>

              <div className="flex flex-col items-center md:items-end justify-center gap-4">
                <div className="flex items-center gap-2 text-emerald-400 font-black text-sm bg-emerald-400/10 px-4 py-2 rounded-full border border-emerald-400/20">
                  <CheckCircle2 className="w-4 h-4" /> System Synchronized
                </div>
                <p className="text-white/40 text-[10px] font-black uppercase tracking-widest">Updated Real-time</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
