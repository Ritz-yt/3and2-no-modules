import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  User, Eye, EyeOff, ArrowRight, ShieldCheck, 
  Sparkles, LayoutDashboard, Building2, Briefcase, 
  Users, CheckCircle2, Lock, Mail, Zap, ArrowLeft
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SignUp() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    accountType: 'contractor' as 'client' | 'contractor' | 'worker',
    agreeTerms: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (!formData.agreeTerms) {
      setError('Please agree to the terms and conditions');
      return;
    }

    setLoading(true);
    try {
      await signUp(formData);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Failed to create account');
    } finally {
      setLoading(false);
    }
  };

  const accountTypes = [
    {
      type: 'client',
      icon: <Building2 className="w-6 h-6" />,
      title: 'Client',
      description: 'Access contractors & projects',
      color: 'indigo'
    },
    {
      type: 'contractor',
      icon: <Briefcase className="w-6 h-6" />,
      title: 'Contractor',
      description: 'Manage contracts & projects',
      color: 'emerald'
    },
    {
      type: 'worker',
      icon: <Users className="w-6 h-6" />,
      title: 'Worker',
      description: 'Complete assigned tasks',
      color: 'amber'
    }
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row overflow-hidden">
      
      {/* Visual Identity Section - Left Side */}
      <div className="hidden lg:flex lg:w-1/3 bg-slate-950 relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 to-purple-600/20"></div>
        <div className="absolute top-0 left-0 p-12">
          <Link to="/" className="group flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-2xl group-hover:bg-indigo-600 transition-colors duration-500">
              <span className="text-slate-950 group-hover:text-white font-black text-2xl tracking-tighter">E</span>
            </div>
            <span className="text-2xl font-black text-white tracking-tighter">Empowise</span>
          </Link>
        </div>
        
        <div className="relative z-10 space-y-16 pt-24 lg:pt-0">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-6 py-2.5 bg-white/10 backdrop-blur-md rounded-full border border-white/10">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <span className="text-white text-xs font-bold uppercase tracking-[0.2em]">Sign Up</span>
            </div>
            <h2 className="text-5xl font-black text-white tracking-tighter leading-tight">
              Get <span className="text-indigo-400">Started</span>
            </h2>
            <p className="text-indigo-200/60 text-lg font-medium leading-relaxed">
              Create your account and join today.
            </p>
          </div>

          <div className="space-y-6">
            {[
              { label: 'Secure Platform', icon: <ShieldCheck className="w-5 h-5" />, color: 'text-indigo-400' },
              { label: 'Real-time Updates', icon: <Zap className="w-5 h-5" />, color: 'text-amber-400' },
              { label: 'Verified Results', icon: <CheckCircle2 className="w-5 h-5" />, color: 'text-emerald-400' }
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-4 group cursor-default">
                <div className={`w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center transition-all duration-500 group-hover:bg-white/10 group-hover:border-white/20 ${item.color}`}>
                  {item.icon}
                </div>
                <span className="text-white/80 font-black text-[10px] uppercase tracking-widest">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Auth Form Section - Right Side */}
      <div className="relative flex flex-1 items-center lg:items-start justify-center overflow-y-auto px-8 py-4 sm:p-6 lg:px-12 lg:py-0 custom-scrollbar">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-100/50 rounded-full -mt-48 blur-3xl"></div>
        
        <div className="relative z-10 w-full max-w-2xl space-y-8 lg:space-y-0 py-8 sm:space-y-12 sm:py-12 lg:pt-6 lg:pb-0">
          <div className="lg:hidden">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-500 transition-colors hover:text-indigo-600 touch-manipulation"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              Back to Home
            </Link>
          </div>

          <div className="lg:hidden space-y-2 sm:space-y-3">
            <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Create Account</h1>
            <p className="text-base font-medium leading-relaxed text-slate-500 sm:text-lg">Select your role and enter your details.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-[1.8rem]">
            {/* Account Type Precision Selection */}
            <div className="space-y-4">
              <label className="text-[11.5px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <LayoutDashboard className="w-3.5 h-3.5" /> Select Your Role
              </label>
              <div className="grid grid-cols-3 gap-2 sm:gap-4">
                {accountTypes.map((type) => (
                  <button
                    key={type.type}
                    type="button"
                    onClick={() => setFormData({ ...formData, accountType: type.type as any })}
                    className={`group/type relative p-3 sm:p-6 rounded-2xl sm:rounded-[2rem] border-2 transition-all duration-500 text-left h-full flex flex-col ${
                      formData.accountType === type.type
                        ? `border-${type.color}-500/20 bg-${type.color}-50/30 shadow-xl shadow-${type.color}-100/50`
                        : 'border-slate-100 bg-white hover:border-slate-200 hover:bg-slate-50/50'
                    }`}
                  >
                    <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-lg sm:rounded-2xl flex items-center justify-center mb-4 sm:mb-6 transition-all duration-500 ${
                      formData.accountType === type.type 
                        ? `bg-${type.color}-600 text-white shadow-lg shadow-${type.color}-200` 
                        : `bg-slate-100 text-slate-400 group-hover/type:bg-${type.color}-50 group-hover/type:text-${type.color}-600`
                    }`}>
                      <div className="scale-100 sm:scale-100">
                        {type.icon}
                      </div>
                    </div>
                    <h3 className={`font-black text-sm tracking-tight mb-1 sm:mb-2 ${formData.accountType === type.type ? 'text-slate-950' : 'text-slate-600'}`}>{type.title}</h3>
                    <p className="text-[11.5px] sm:text-[11px] font-medium text-slate-400 leading-tight sm:leading-relaxed lg:whitespace-nowrap">{type.description}</p>
                    
                    {formData.accountType === type.type && (
                      <div className={`absolute top-2 right-2 sm:top-4 sm:right-4 w-5.5 h-5.5 sm:w-6 sm:h-6 bg-${type.color}-600 rounded-full flex items-center justify-center text-white animate-fadeIn`}>
                        <CheckCircle2 className="w-4 h-4 sm:w-4 sm:h-4" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[11.5px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <User className="w-3.5 h-3.5" /> Full Name
                </label>
                <div className="relative group">
                  <User className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    className="w-full pl-14 pr-6 py-5 lg:py-4 bg-white border-2 border-slate-100 focus:border-indigo-500/20 focus:bg-white rounded-[1.5rem] text-slate-900 placeholder:text-slate-400 font-bold leading-relaxed transition-all outline-none shadow-sm"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11.5px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5" /> Email Address
                </label>
                <div className="relative group">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    className="w-full pl-14 pr-6 py-5 lg:py-4 bg-white border-2 border-slate-100 focus:border-indigo-500/20 focus:bg-white rounded-[1.5rem] text-slate-900 placeholder:text-slate-400 font-bold leading-relaxed transition-all outline-none shadow-sm"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[11.5px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5" /> Password
                </label>
                <div className="relative group">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Create a password"
                    className="w-full pl-14 pr-14 py-5 lg:py-4 bg-white border-2 border-slate-100 focus:border-indigo-500/20 focus:bg-white rounded-[1.5rem] text-slate-900 placeholder:text-slate-400 font-bold leading-relaxed transition-all outline-none shadow-sm"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11.5px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5" /> Confirm Password
                </label>
                <div className="relative group">
                  <ShieldCheck className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    placeholder="Confirm your password"
                    className="w-full pl-14 pr-14 py-5 lg:py-4 bg-white border-2 border-slate-100 focus:border-indigo-500/20 focus:bg-white rounded-[1.5rem] text-slate-900 placeholder:text-slate-400 font-bold leading-relaxed transition-all outline-none shadow-sm"
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            </div>

            {error && (
              <div className="p-5 bg-rose-50 border border-rose-100 rounded-[1.25rem] flex items-center gap-4 text-rose-600 animate-fadeIn">
                <ShieldCheck className="w-5 h-5 flex-shrink-0" />
                <p className="font-bold text-xs">{error}</p>
              </div>
            )}

            <div className="space-y-6">
              <div className="flex items-center gap-3 px-1">
                <div className="relative flex items-center">
                  <input
                    type="checkbox"
                    id="agreeTerms"
                    checked={formData.agreeTerms}
                    onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
                    className="peer appearance-none w-5 h-5 border-2 border-slate-200 rounded-lg checked:bg-indigo-600 checked:border-indigo-600 transition-all cursor-pointer"
                  />
                  <CheckCircle2 className="absolute w-5 h-5 text-white scale-0 peer-checked:scale-75 transition-transform pointer-events-none" />
                </div>
                <label htmlFor="agreeTerms" className="text-xs font-bold text-slate-500 cursor-pointer select-none">
                  I agree to the <a href="#" className="text-indigo-600 hover:underline">Terms of Service</a> and <a href="#" className="text-indigo-600 hover:underline">Privacy Policy</a>
                </label>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="group relative w-full py-6 bg-slate-950 hover:bg-indigo-600 text-white rounded-[1.5rem] transition-all duration-500 font-black text-xs uppercase tracking-widest shadow-2xl shadow-slate-200 flex items-center justify-center gap-3 overflow-hidden disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/0 via-white/10 to-indigo-600/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                    <span>Creating Account...</span>
                  </div>
                ) : (
                  <>
                    <span>Create Account</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="pt-6 text-center">
            <p className="text-slate-500 font-medium text-sm">
              Already have an account?{' '}
              <Link to="/signin" className="text-indigo-600 hover:text-indigo-700 font-black uppercase tracking-widest text-xs ml-2 hover:underline transition-all">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
