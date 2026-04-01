import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ArrowRight, CheckCircle, Zap, Shield, TrendingUp, Users, FileText, 
  Clock, Sparkles, Trophy, ShieldCheck, Target, BarChart3, 
  ChevronRight, Play, Star, ArrowUpRight, Globe, Building2,
  Lock, CheckCircle2, LayoutDashboard, Briefcase, Layers
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');

  const handleWaitlist = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Waitlist signup:', email);
    setEmail('');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] overflow-x-hidden">
      
      {/* Hero Section - Breathtaking First Impression */}
      <div className="relative overflow-hidden px-4 pb-16 pt-24 sm:px-6 sm:pb-24 sm:pt-28 lg:px-8 lg:pt-32">
        {/* Abstract Background Elements */}
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-50/50 rounded-full -mr-64 -mt-64 blur-3xl animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-emerald-50/30 rounded-full -ml-32 -mb-32 blur-3xl"></div>
        
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center space-y-8 max-w-5xl mx-auto">
            <div className="inline-flex items-center gap-2 px-6 py-2 bg-white rounded-full border border-slate-200 shadow-xl shadow-slate-200/50">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              <span className="text-slate-950 text-xs font-black uppercase tracking-[0.2em]">Operational Intelligence for Contractors</span>
            </div>

            <h1 className="text-4xl font-black leading-[0.95] tracking-tighter text-slate-950 sm:text-5xl md:text-7xl lg:text-8xl">
              Never Miss a <span className="text-indigo-600">Deadline Again</span>
            </h1>

            <p className="mx-auto max-w-3xl text-base font-medium leading-relaxed text-slate-500 sm:text-lg md:text-xl md:leading-relaxed">
              Empowise automates compliance tracking, milestone verification, and payment processing. Spend less time on paperwork. More time winning contracts.
              </p>

            <div className="flex flex-col justify-center gap-3 pt-6 sm:flex-row sm:gap-4 sm:pt-8">
              <Link
                to="/signup"
                className="group relative flex min-h-[52px] items-center justify-center gap-3 overflow-hidden rounded-[2rem] bg-slate-950 px-8 py-4 text-sm font-black text-white shadow-2xl shadow-slate-200 transition-all duration-500 hover:bg-indigo-600 sm:px-10 sm:py-6"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/0 via-white/10 to-indigo-600/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                <span>Start Free Trial</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('features');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="flex min-h-[52px] items-center justify-center gap-3 rounded-[2rem] border border-slate-200 bg-white px-8 py-4 text-sm font-black text-slate-950 shadow-xl shadow-slate-100 transition-all duration-300 hover:bg-slate-50 sm:px-10 sm:py-6"
              >
                <Play className="w-4 h-4 text-indigo-600 fill-indigo-600" />
                Learn More
              </button>
            </div>

            {/* Premium Trust Indicators */}
            <div className="mx-auto grid max-w-4xl grid-cols-2 gap-4 gap-y-6 pt-12 opacity-60 sm:gap-8 sm:pt-16 md:grid-cols-4">
              {[
                { label: 'Bank-Grade Security', icon: <Lock className="w-4 h-4" /> },
                { label: '99.9% Uptime SLA', icon: <Zap className="w-4 h-4" /> },
                { label: 'Verified Network', icon: <ShieldCheck className="w-4 h-4" /> },
                { label: 'Industry Compliance', icon: <Globe className="w-4 h-4" /> }
              ].map((item, idx) => (
                <div key={idx} className="flex items-center justify-center gap-2 text-slate-950 font-black text-[10px] uppercase tracking-widest">
                  <div className="text-indigo-600">{item.icon}</div>
                  {item.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Problem Section - High Impact Visuals */}
      <div className="relative bg-white px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row items-end justify-between gap-8 mb-20">
            <div className="max-w-2xl space-y-4 text-center lg:text-left">
              <div className="text-rose-600 text-xs font-black uppercase tracking-[0.2em]">The Compliance Crisis</div>
              <h2 className="text-4xl md:text-5xl font-black text-slate-950 tracking-tight leading-tight">
                Operational Inefficiency is <span className="text-rose-600">Costing You Money</span>
              </h2>
            </div>
            <div className="text-slate-500 font-medium text-lg max-w-sm text-center lg:text-right">
              Traditional management systems are reactive. Empowise is built for the proactive enterprise.
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                problem: 'Lost Milestones',
                cost: 'UGX 50M-500M',
                icon: <Target className="w-8 h-8" />,
                description: 'Delays, fraud & disputes cost you weeks of follow-up and paralyze your workflow.',
                color: 'rose'
              },
              {
                problem: 'Tax Vulnerability',
                cost: 'UGX 10M+ Penalties',
                icon: <Shield className="w-8 h-8" />,
                description: 'Expired clearances lead to immediate disqualification from high-value tenders.',
                color: 'rose'
              },
              {
                problem: 'Administrative Chaos',
                cost: '40+ Hours/Month',
                icon: <Clock className="w-8 h-8" />,
                description: 'Manual document management consumes your most valuable resource: focus.',
                color: 'rose'
              },
              {
                problem: 'Audit Exposure',
                cost: 'High Risk Profile',
                icon: <FileText className="w-8 h-8" />,
                description: 'Disorganized records lead to failed audits, loss of contracts and reputation.',
                color: 'rose'
              }
            ].map((item, index) => (
              <div key={index} className="group p-8 bg-slate-50 rounded-[2.5rem] border border-transparent hover:border-rose-100 transition-all duration-500 hover:bg-white hover:shadow-2xl hover:shadow-rose-50/50">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mb-8 shadow-lg shadow-slate-200 group-hover:scale-110 transition-transform duration-500">
                  {React.cloneElement(item.icon as React.ReactElement, { className: `w-8 h-8 text-rose-600` })}
                </div>
                <h3 className="text-slate-950 text-xl font-black mb-2 tracking-tight">{item.problem}</h3>
                <div className="text-rose-600 font-black text-xs uppercase tracking-widest mb-4">{item.cost} Cost</div>
                <p className="text-slate-500 font-medium text-sm leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Solution Section - Precision Engineered Features */}
      <div className="bg-[#F8FAFC] px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32" id="features">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-24 space-y-4">
            <div className="text-indigo-600 text-xs font-black uppercase tracking-[0.2em]">The Empowise Solution</div>
            <h2 className="text-4xl md:text-6xl font-black text-slate-950 tracking-tighter">
              Save Time & Money with <span className="text-indigo-600">Total Oversight</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: <ShieldCheck className="w-8 h-8" />,
                title: 'Compliance Intelligence',
                description: 'Intelligent tracking of tax clearance, NSSF, and insurance. Receive predictive alerts before expiration.',
                benefit: 'Zero-Disqualification Guarantee',
                color: 'indigo'
              },
              {
                icon: <Target className="w-8 h-8" />,
                title: 'Performance Proof',
                description: 'GPS-validated videographic/photographic evidence of work recorded. Instant milestone verification and auto-invoicing.',
                benefit: 'Accelerated Payment Cycle',
                color: 'emerald'
              },
              {
                icon: <BarChart3 className="w-8 h-8" />,
                title: 'Financial Analytics',
                description: 'Real-time P&L intelligence. Automated tax liability calculation and audit-ready reporting.',
                benefit: 'Investment Control Dashboard',
                color: 'amber'
              },
              {
                icon: <Building2 className="w-8 h-8" />,
                title: 'Tiered Networking',
                description: 'Connect with a verified ecosystem of suppliers and contractors. Secure audit-trailed communication.',
                benefit: 'Elite Partner Network',
                color: 'purple'
              },
              {
                icon: <Layers className="w-8 h-8" />,
                title: 'Resource Allocation',
                description: 'Centralized management of equipment, human capital, and materials across all active projects.',
                benefit: 'Optimized Operational Flow',
                color: 'rose'
              },
              {
                icon: <Trophy className="w-8 h-8" />,
                title: 'Tender Intelligence',
                description: 'Discover strategic opportunities and recommendations matching your specific expertise and performance profile.',
                benefit: 'Strategic Growth Engine',
                color: 'indigo'
              }
            ].map((feature, index) => (
              <div key={index} className="group relative bg-white p-10 rounded-[3rem] border border-slate-200/60 hover:border-indigo-200 shadow-xl shadow-slate-200/40 hover:shadow-2xl hover:shadow-indigo-50/50 transition-all duration-500 overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 group-hover:bg-indigo-50/50 transition-colors duration-500 rounded-bl-[4rem] -z-0 opacity-50"></div>
                <div className="relative z-10">
                  <div className={`w-16 h-16 bg-${feature.color}-50 rounded-2xl flex items-center justify-center mb-8 border border-${feature.color}-100 group-hover:scale-110 transition-transform duration-500`}>
                    {React.cloneElement(feature.icon as React.ReactElement, { className: `w-8 h-8 text-${feature.color}-600` })}
                  </div>
                  <h3 className="text-2xl font-black text-slate-950 mb-4 tracking-tight group-hover:text-indigo-600 transition-colors">{feature.title}</h3>
                  <p className="text-slate-500 font-medium text-base leading-relaxed mb-8">{feature.description}</p>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className={`w-4 h-4 text-${feature.color}-600`} />
                    <span className={`text-[10px] font-black uppercase tracking-widest text-${feature.color}-600`}>{feature.benefit}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ROI Section - Data Driven Value */}
      <div className="relative overflow-hidden bg-slate-950 px-4 py-16 text-white sm:px-6 sm:py-24 lg:px-8 lg:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/10 to-purple-600/10"></div>
        <div className="absolute top-0 right-0 p-32 opacity-5">
          <Sparkles className="w-[600px] h-[600px]" />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-24 space-y-4">
            <div className="text-indigo-400 text-xs font-black uppercase tracking-[0.2em]">Success Analytics</div>
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter">
              Discover <span className="text-indigo-400">Massive Growth</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-12 mb-24">
            {[
              {
                number: '40+',
                unit: 'hours/month',
                description: 'Admin work automated.'
              },
              {
                number: '2',
                unit: 'Weeks Faster',
                description: 'Accelerated payments.'
              },
              {
                number: '≈10%',
                unit: 'profit increase',
                description: 'From reduced waste & disputes.'
              }
            ].map((metric, index) => (
              <div key={index} className="text-center space-y-4">
                <div className="text-7xl font-black text-white tracking-tighter animate-pulse">{metric.number}</div>
                <div className="text-indigo-400 font-black text-xs uppercase tracking-[0.2em]">{metric.unit}</div>
                <div className="text-slate-400 font-medium text-lg max-w-xs mx-auto">{metric.description}</div>
              </div>
            ))}
          </div>

          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[3rem] p-12 max-w-4xl mx-auto text-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-indigo-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
            <div className="relative z-10 space-y-6">
              <p className="text-slate-400 text-lg font-medium">Standard Enterprise Projection - </p>
              <h3 className="text-5xl font-black text-white tracking-tighter">
                UGX 2M - 5M <span className="text-indigo-400 text-3xl font-black uppercase tracking-widest ml-4">Savings Per Month</span>
              </h3>
              <p className="text-slate-500 font-medium">From faster invoicing, fewer disputes & reduced admin overhead on 5 Active Contracts.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Pricing Section - Transparent Professional Tiers */}
      <div className="bg-white px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32" id="pricing">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-24 space-y-4">
            <div className="text-indigo-600 text-xs font-black uppercase tracking-[0.2em]">Pricing</div>
            <h2 className="text-4xl md:text-6xl font-black text-slate-950 tracking-tighter">
              Choose <span className="text-indigo-600">Your Package</span>
            </h2>
            <p className="text-slate-500 font-medium text-lg pt-4">Get started and witness Empowise Operational Intelligence firsthand.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 items-stretch">
            {[
              {
                name: 'Compliance',
                price: '150K',
                description: 'Essential oversight for emerging contractors.',
                features: [
                  'Compliance Vault',
                  'Document Tracking',
                  'Access to Tenders',
                  'One Active Contract',
                  'Email Support'
                ],
                highlighted: false
              },
              {
                name: 'Professional',
                price: '300K',
                description: 'Advanced for established professional firms.',
                features: [
                  'Everything in Compliance Suite',
                  'Milestone Performance Verification',
                  'Books of Accounts',
                  '5 Active Contracts',
                  'Business Networking Directory',
                  'Team Management',
                  'Priority support'
                ],
                highlighted: true
              },
              {
                name: 'Elite',
                price: '500K',
                description: 'Enterprise solution for agencies & large firms.',
                features: [
                  'Everything in Professional Suite',
                  'Concierge Document Renewal',
                  'Unlimited Contracts',
                  'Advanced Analytics',
                  'Supplies Marketplace',
                  'Dedicated Account Manager',
                  '24/7 Phone Support'
                ],
                highlighted: false
              }
            ].map((plan, index) => (
              <div
                key={index}
                className={`relative flex flex-col rounded-[3rem] p-8 transition-all duration-500 sm:p-10 ${
                  plan.highlighted
                    ? 'z-10 scale-100 transform overflow-hidden bg-slate-950 text-white shadow-2xl shadow-indigo-200 lg:scale-105'
                    : 'border border-slate-200/60 bg-slate-50 hover:border-indigo-100 hover:bg-white hover:shadow-2xl hover:shadow-slate-100'
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute top-0 right-0 p-6">
                    <Star className="w-8 h-8 text-indigo-500 fill-indigo-500 opacity-20" />
                  </div>
                )}
                
                <div className="mb-8">
                  <h3 className={`text-2xl font-black mb-4 tracking-tight ${plan.highlighted ? 'text-white' : 'text-slate-950'}`}>
                    {plan.name}
                  </h3>
                  <p className={`text-sm font-medium leading-relaxed ${plan.highlighted ? 'text-slate-400' : 'text-slate-500'}`}>
                    {plan.description}
                  </p>
                </div>

                <div className="mb-10">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">UGX</span>
                    <span className={`text-5xl font-black tabular-nums ${plan.highlighted ? 'text-white' : 'text-slate-950'}`}>
                      {plan.price}
                    </span>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${plan.highlighted ? 'text-slate-500' : 'text-slate-400'}`}>/ Month</span>
                  </div>
                </div>

                <button
                  className={`w-full py-5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all duration-300 mb-10 shadow-xl ${
                    plan.highlighted
                      ? 'bg-indigo-600 text-white hover:bg-white hover:text-indigo-600 shadow-indigo-900/50'
                      : 'bg-slate-950 text-white hover:bg-indigo-600 shadow-slate-200'
                  }`}
                >
                  Get Started
                </button>

                <div className="space-y-4 flex-1">
                  {plan.features.map((feature, fIndex) => (
                    <div key={fIndex} className="flex items-start gap-3">
                      <div className={`mt-1 flex-shrink-0 ${plan.highlighted ? 'text-indigo-400' : 'text-indigo-600'}`}>
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <span className={`text-xs font-bold ${plan.highlighted ? 'text-slate-300' : 'text-slate-600'}`}>
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section - The Final Call to Excellence */}
      <div className="bg-[#F8FAFC] px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
        <div className="mx-auto max-w-5xl">
          <div className="group relative overflow-hidden rounded-[2.5rem] bg-slate-950 p-8 text-center text-white sm:rounded-[3rem] sm:p-12 lg:rounded-[4rem] lg:p-16">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 to-purple-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
            <div className="absolute bottom-0 right-0 p-12 opacity-5 rotate-12 group-hover:rotate-0 transition-transform duration-1000">
              <Sparkles className="w-64 h-64" />
            </div>

            <div className="relative z-10 space-y-10 max-w-3xl mx-auto">
              <h2 className="text-3xl font-black leading-none tracking-tighter sm:text-4xl md:text-6xl lg:text-7xl">
                Now <span className="text-indigo-400">is the Time</span>
              </h2>
              <p className="text-base font-medium leading-relaxed text-slate-400 sm:text-lg md:text-xl">
                Join the community of contractors and secure high-value contracts, improve compliance, reduce risk, and automate key operations for success.
              </p>

              <div className="flex flex-col justify-center gap-3 pt-4 sm:flex-row sm:gap-4">
                {user ? (
                  <Link
                    to="/dashboard"
                    className="px-12 py-6 bg-indigo-600 hover:bg-white hover:text-indigo-600 text-white font-black text-xs uppercase tracking-[0.2em] rounded-2xl transition-all duration-500 flex items-center justify-center gap-3 shadow-2xl shadow-indigo-900/50"
                  >
                    <LayoutDashboard className="w-5 h-5" />
                    Access Command Center
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/signup"
                      className="px-12 py-6 bg-indigo-600 hover:bg-white hover:text-indigo-600 text-white font-black text-xs uppercase tracking-[0.2em] rounded-2xl transition-all duration-500 flex items-center justify-center gap-3 shadow-2xl shadow-indigo-900/50"
                    >
                      Start Free Trial
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                    <Link
                      to="/signin"
                      className="px-12 py-6 bg-white/5 hover:bg-white/10 text-white border border-white/10 font-black text-xs uppercase tracking-[0.2em] rounded-2xl transition-all duration-500 flex items-center justify-center"
                    >
                      Sign In
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer - Elegant Closure */}
      <footer className="border-t border-slate-100 bg-white px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="max-w-7xl mx-auto">
          <div className="pt-12 flex flex-col md:flex-row justify-between items-center gap-8 text-center md:text-left">
            <div className="space-y-4">
              <p className="text-slate-400 font-black text-[10px] uppercase tracking-widest">
                © 2026 Empowise by Pro Empo Consults LLP. All Rights Reserved
              </p>
              <div className="flex flex-wrap justify-center md:justify-start gap-6">
                <a href="#" className="text-slate-400 hover:text-indigo-600 font-black text-[10px] uppercase tracking-widest transition-colors">Privacy Policy</a>
                <a href="#" className="text-slate-400 hover:text-indigo-600 font-black text-[10px] uppercase tracking-widest transition-colors">Terms of Service</a>
                <a href="#" className="text-slate-400 hover:text-indigo-600 font-black text-[10px] uppercase tracking-widest transition-colors">Contact Support</a>
              </div>
            </div>
            
            <div className="flex gap-8 items-center">
              <Globe className="w-5 h-5 text-slate-300 hover:text-indigo-600 cursor-pointer transition-colors" />
              <Briefcase className="w-5 h-5 text-slate-300 hover:text-indigo-600 cursor-pointer transition-colors" />
              <ShieldCheck className="w-5 h-5 text-slate-300 hover:text-indigo-600 cursor-pointer transition-colors" />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
