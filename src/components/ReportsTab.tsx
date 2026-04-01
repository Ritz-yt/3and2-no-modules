import React from 'react';
import { Zap, Loader, BarChart2, TrendingUp } from 'lucide-react';

interface Reports {
  total_income?: number;
  total_expenses?: number;
  net_profit?: number;
  total_assets?: number;
  total_liabilities?: number;
  [key: string]: any;
}

interface ReportsTabProps {
  reports: Reports | null;
  isLoading: boolean;
}

export default function ReportsTab({ reports, isLoading }: ReportsTabProps) {
  return (
    <div className="space-y-10">
      <div className="bg-amber-50 border border-amber-100 rounded-[2rem] p-8 flex items-start gap-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-100/50 rounded-full -mr-16 -mt-16 blur-2xl"></div>
            <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center border border-amber-200 shadow-sm flex-shrink-0">
              <BarChart2 className="w-7 h-7 text-amber-600" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-black text-amber-950 tracking-tight uppercase">Financial Intelligence</h3>
              <p className="text-amber-700 font-medium leading-relaxed max-w-2xl">
                Reports are synthesized directly from your Zoho Books ledger. Ensure all transaction records are verified for absolute financial accuracy.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Profit & Loss */}
            <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/50 overflow-hidden">
              <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-xl font-black text-slate-950 tracking-tight">Profit & Loss</h3>
                <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100 text-slate-400">
                  <TrendingUp className="w-5 h-5" />
                </div>
              </div>
              <div className="p-8 space-y-6 bg-slate-50/30">
                {reports ? (
                  <>
                    <div className="flex items-center justify-between p-5 bg-white rounded-2xl border border-slate-100 shadow-sm">
                      <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Total Income</span>
                      <span className="text-lg font-black text-slate-900">
                        ${typeof reports.total_income === 'number' ? reports.total_income.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '0.00'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-5 bg-white rounded-2xl border border-slate-100 shadow-sm">
                      <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Total Expenses</span>
                      <span className="text-lg font-black text-slate-900">
                        ${typeof reports.total_expenses === 'number' ? reports.total_expenses.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '0.00'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-6 bg-emerald-50 rounded-[1.5rem] border border-emerald-100 shadow-inner">
                      <span className="text-sm font-black text-emerald-600 uppercase tracking-widest">Net Profit</span>
                      <span className="text-2xl font-black text-emerald-700">
                        ${typeof reports.net_profit === 'number' ? reports.net_profit.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '0.00'}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-10">
                    <p className="text-slate-400 font-bold text-sm italic">No P&L data available</p>
                  </div>
                )}
              </div>
            </div>

            {/* Balance Sheet */}
            <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/50 overflow-hidden">
              <div className="p-8 border-b border-slate-100 flex items-center justify-between">
                <h3 className="text-xl font-black text-slate-950 tracking-tight">Balance Sheet</h3>
                <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center border border-slate-100 text-slate-400">
                  <Zap className="w-5 h-5" />
                </div>
              </div>
              <div className="p-8 space-y-6 bg-slate-50/30">
                {reports && (reports.total_assets !== undefined || reports.total_liabilities !== undefined) ? (
                  <>
                    <div className="flex items-center justify-between p-5 bg-white rounded-2xl border border-slate-100 shadow-sm">
                      <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Total Assets</span>
                      <span className="text-lg font-black text-slate-900">
                        ${typeof reports.total_assets === 'number' ? reports.total_assets.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '0.00'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-5 bg-white rounded-2xl border border-slate-100 shadow-sm">
                      <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Total Liabilities</span>
                      <span className="text-lg font-black text-slate-900">
                        ${typeof reports.total_liabilities === 'number' ? reports.total_liabilities.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '0.00'}
                      </span>
                    </div>
                    <div className="p-6 bg-indigo-50 rounded-[1.5rem] border border-indigo-100 shadow-inner">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-black text-indigo-600 uppercase tracking-widest">Equity Value</span>
                        <span className="text-2xl font-black text-indigo-700">
                          ${typeof (reports.total_assets - reports.total_liabilities) === 'number' ? (reports.total_assets - reports.total_liabilities).toLocaleString(undefined, { minimumFractionDigits: 2 }) : '0.00'}
                        </span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-10">
                    <p className="text-slate-400 font-bold text-sm italic">No balance sheet data available</p>
                  </div>
                )}
              </div>
            </div>
          </div>
    </div>
  );
}
