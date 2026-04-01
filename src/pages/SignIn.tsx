import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  Lock, Mail, Eye, EyeOff, ArrowRight, ShieldCheck, 
  Sparkles, LayoutDashboard, Zap, CheckCircle2, ArrowLeft
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function SignIn() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const user = await signIn(formData.email, formData.password);
      const params = new URLSearchParams(location.search);
      const redirect = params.get('redirect');

      if (redirect) {
        navigate(redirect);
      } else if (user?.role === 'contractor' || user?.role === 'client') {
        navigate('/dashboard');
      } else {
        navigate('/dashboard'); // Unified command center for now
      }
    } catch (err: any) {
      setError(err.message || 'Failed to sign in');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col lg:flex-row overflow-hidden">
      
      {/* Visual Identity Section - Breathtaking Left Side */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-950 relative overflow-hidden items-center justify-center p-12">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 to-purple-600/20"></div>
        <div className="absolute top-0 left-0 p-12">
          <Link to="/" className="group flex items-center gap-3">
            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-2xl group-hover:bg-indigo-600 transition-colors duration-500">
              <span className="text-slate-950 group-hover:text-white font-black text-2xl tracking-tighter">E</span>
            </div>
            <span className="text-2xl font-black text-white tracking-tighter">Empowise</span>
          </Link>
        </div>
        
        <div className="relative z-10 max-w-lg space-y-16 pt-24 lg:pt-0">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-6 py-2.5 bg-white/10 backdrop-blur-md rounded-full border border-white/10">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <span className="text-white text-xs font-bold uppercase tracking-[0.2em]">Secure Access</span>
            </div>
            <h2 className="text-5xl md:text-6xl font-black text-white tracking-tighter leading-tight">
              Welcome <span className="text-indigo-400">Back</span>
            </h2>
            <p className="text-indigo-200/60 text-lg font-medium leading-relaxed">
              Sign in to manage your projects, track performance, and connect with your team.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {[
              { label: 'Secure Platform', icon: <ShieldCheck className="w-5 h-5" />, color: 'text-indigo-400' },
              { label: 'Real-time Updates', icon: <Zap className="w-5 h-5" />, color: 'text-amber-400' },
              { label: 'All-in-one Dashboard', icon: <LayoutDashboard className="w-5 h-5" />, color: 'text-emerald-400' }
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-4 group cursor-default">
                <div className={`w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center transition-all duration-500 group-hover:bg-white/10 group-hover:border-white/20 ${item.color}`}>
                  {item.icon}
                </div>
                <span className="text-white/80 font-black text-xs uppercase tracking-widest">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute bottom-0 right-0 p-12 opacity-10 rotate-12">
          <Sparkles className="w-64 h-64 text-white" />
        </div>
      </div>

      {/* Auth Form Section - High Precision Right Side */}
      <div className="relative flex flex-1 items-center justify-center overflow-y-auto px-8 py-4 sm:p-6 lg:px-12 lg:py-12">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-50/50 rounded-full -mt-48 blur-3xl"></div>
        
        <div className="relative z-10 w-full max-w-md space-y-4 sm:space-y-12 lg:space-y-8 py-4 sm:py-12 lg:py-0 lg:-mt-12">
          <div className="lg:hidden">
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center gap-2 text-xs font-black uppercase tracking-widest text-slate-500 transition-colors hover:text-indigo-600 touch-manipulation"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              Back to Home
            </Link>
          </div>

          <div className="space-y-2 sm:space-y-3">
            <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">Sign In</h1>
            <p className="text-base font-medium leading-relaxed text-slate-500 sm:text-lg">Enter your details to access your account.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[11.5px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <Mail className="w-3.5 h-3.5" /> Email Address
              </label>
              <div className="relative group">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                <input
                  type="email"
                  required
                  placeholder="Enter your email"
                  className="w-full pl-14 pr-6 py-5 bg-white border-2 border-slate-100 focus:border-indigo-500/20 focus:bg-white rounded-[1.5rem] text-slate-900 placeholder:text-slate-400 font-bold leading-relaxed transition-all outline-none shadow-sm shadow-slate-100 group-hover:border-slate-200"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-[11.5px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5" /> Password
                </label>
                <a href="#" className="text-[10px] font-black text-indigo-600 uppercase tracking-widest hover:underline transition-all">Forgot Password?</a>
              </div>
              <div className="relative group">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter your password"
                  className="w-full pl-14 pr-14 py-5 bg-white border-2 border-slate-100 focus:border-indigo-500/20 focus:bg-white rounded-[1.5rem] text-slate-900 placeholder:text-slate-400 font-bold leading-relaxed transition-all outline-none shadow-sm shadow-slate-100 group-hover:border-slate-200"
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

            {error && (
              <div className="p-5 bg-rose-50 border border-rose-100 rounded-[1.25rem] flex items-center gap-4 text-rose-600 animate-fadeIn">
                <ShieldCheck className="w-5 h-5 flex-shrink-0" />
                <p className="font-bold text-xs">{error}</p>
              </div>
            )}

            <div className="flex items-center gap-3 px-1">
              <div className="relative flex items-center">
                <input
                  type="checkbox"
                  id="rememberMe"
                  checked={formData.rememberMe}
                  onChange={(e) => setFormData({ ...formData, rememberMe: e.target.checked })}
                  className="peer appearance-none w-5 h-5 border-2 border-slate-200 rounded-lg checked:bg-indigo-600 checked:border-indigo-600 transition-all cursor-pointer"
                />
                <CheckCircle2 className="absolute w-5 h-5 text-white scale-0 peer-checked:scale-75 transition-transform pointer-events-none" />
              </div>
              <label htmlFor="rememberMe" className="text-xs font-bold text-slate-500 cursor-pointer select-none">
                Remember me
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
                  <span>Signing in...</span>
                </div>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="pt-2 text-center">
            <p className="text-slate-500 font-medium text-sm">
              Don't have an account?{' '}
              <Link to="/signup" className="text-indigo-600 hover:text-indigo-700 font-black uppercase tracking-widest text-xs ml-2 hover:underline transition-all">
                Sign Up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
