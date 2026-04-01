import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { useContractorProfileWithCache } from '../hooks/useContractorProfileWithCache';
import { 
  AlertCircle, CheckCircle, Loader, Edit2, Save, X, Building2, 
  MapPin, Phone, Mail, Calendar, Briefcase, ShieldCheck, 
  Globe, Info, FileText, User, ChevronDown, CheckSquare, Zap, 
  TrendingUp, Lock, ArrowLeft
} from 'lucide-react';
import PageHeader from '../components/PageHeader';

interface ContractorProfile {
  id: string;
  user_id: string;
  company_name: string;
  registration_number: string;
  company_type: string;
  industry_category: string;
  contact_person: string;
  phone: string;
  email: string;
  company_description: string;
  years_in_business: number;
  market_code: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export default function CompanyProfile() {
  const { user } = useAuth();
  const { profile, loading, updateProfile, error: profileError } = useContractorProfileWithCache(user?.id || null);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState<Partial<ContractorProfile>>({});

  useEffect(() => {
    if (profile) {
      setFormData(profile);
    }
  }, [profile]);

  const handleChange = useCallback((
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'years_in_business' ? parseInt(value) || 0 : value,
    }));
  }, []);

  const handleSave = async () => {
    if (!user || !profile) return;

    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const { data, error: updateError } = await supabase
        .from('contractor_profiles')
        .update({
          company_name: formData.company_name,
          registration_number: formData.registration_number,
          company_type: formData.company_type,
          industry_category: formData.industry_category,
          contact_person: formData.contact_person,
          phone: formData.phone,
          email: formData.email,
          company_description: formData.company_description,
          years_in_business: formData.years_in_business,
          market_code: formData.market_code,
        })
        .eq('user_id', user.id)
        .select()
        .single();

      if (updateError) throw updateError;

      updateProfile(data);
      setEditing(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = useCallback(() => {
    setFormData(profile || {});
    setEditing(false);
  }, [profile]);

  const getIndustryLabel = useCallback((category: string) => {
    return category?.replace(/_/g, ' ') || 'Not Specified';
  }, []);

  const getCompanyTypeLabel = useCallback((type: string) => {
    switch (type) {
      case 'works': return 'Infrastructure/Construction (Works)';
      case 'services': return 'Professional Services';
      case 'supplies': return 'Supplies/Products';
      case 'mixed': return 'Mixed Services';
      default: return type || 'Not Specified';
    }
  }, []);

  if (!profile && !loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-8 lg:p-12">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/50 p-20 text-center">
            <div className="w-20 h-20 bg-amber-50 rounded-[2rem] flex items-center justify-center mx-auto border border-amber-100 mb-6">
              <AlertCircle className="w-10 h-10 text-amber-500" />
            </div>
            <h2 className="text-3xl font-black text-slate-950 tracking-tight mb-4">Profile Not Found</h2>
            <p className="text-slate-500 font-medium text-lg max-w-md mx-auto mb-10 leading-relaxed">
              It seems you haven't completed your contractor onboarding yet. Secure your presence in the ecosystem to start bidding.
            </p>
            <button className="px-10 py-4 bg-slate-950 hover:bg-indigo-600 text-white rounded-2xl transition-all duration-300 font-black text-sm shadow-xl shadow-slate-200">
              Complete Onboarding
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (loading && !profile) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-8 lg:p-12">
        <div className="max-w-7xl mx-auto">
          <PageHeader
            icon={Building2}
            subtitle="Corporate Identity"
            title={<>Company <span className="text-indigo-600">Profile</span></>}
            description="Manage your digital corporate identity and professional certifications within the ecosystem."
          />
          <div className="animate-pulse space-y-10">
            <div className="h-96 bg-slate-100 rounded-[2.5rem] border border-slate-200/60 shadow-xl"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              <div className="lg:col-span-2 h-64 bg-slate-100 rounded-[2.5rem] border border-slate-200/60"></div>
              <div className="h-64 bg-slate-100 rounded-[2.5rem] border border-slate-200/60"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-8 lg:p-12">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          icon={Building2}
          subtitle="Corporate Identity"
          title={<>Company <span className="text-indigo-600">Profile</span></>}
          description="Your contractor profile and company information."
        >
          {!editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="group relative flex w-full min-h-[52px] items-center justify-center gap-3 overflow-hidden rounded-[1.5rem] bg-slate-950 px-6 py-4 text-sm font-black text-white shadow-2xl shadow-slate-200 transition-all duration-500 hover:bg-indigo-600 sm:w-auto sm:px-10 sm:py-5"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/0 via-white/10 to-indigo-600/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>
              <Edit2 className="w-5 h-5 group-hover:rotate-12 transition-transform duration-500" />
              <span>Edit Profile</span>
            </button>
          )}
        </PageHeader>

        {/* Status Alerts */}
        {(success || error || profileError) && (
          <div className="mb-10 space-y-4">
            {success && (
              <div className="p-6 bg-emerald-50 border border-emerald-100 rounded-[2rem] flex items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <CheckCircle className="w-6 h-6 text-emerald-600" />
                </div>
                <div>
                  <p className="text-emerald-950 font-black text-sm uppercase tracking-widest">Update Successful</p>
                  <p className="text-emerald-700 font-medium">Company profile updated successfully.</p>
                </div>
              </div>
            )}
            {(error || profileError) && (
              <div className="p-6 bg-rose-50 border border-rose-100 rounded-[2rem] flex items-center gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
                <div className="w-12 h-12 bg-rose-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-6 h-6 text-rose-600" />
                </div>
                <div>
                  <p className="text-rose-950 font-black text-sm uppercase tracking-widest">Synchronization Error</p>
                  <p className="text-rose-700 font-medium">{error || profileError}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {editing ? (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/50 overflow-hidden">
              <div className="p-10 border-b border-slate-100 bg-slate-50/30 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center border border-indigo-100">
                    <Edit2 className="w-6 h-6 text-indigo-600" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-2xl font-black text-slate-950 tracking-tight">Edit Identity</h2>
                    <p className="text-slate-500 text-sm font-medium">Update your company details</p>
                  </div>
                </div>
                <button
                  onClick={handleCancel}
                  className="w-12 h-12 flex items-center justify-center bg-white hover:bg-slate-50 text-slate-400 hover:text-slate-900 rounded-2xl border border-slate-200 transition-all duration-300"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="p-10 space-y-12">
                {/* Company Info Section */}
                <div className="space-y-8">
                  <div className="flex items-center gap-3">
                    <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
                    <h3 className="text-lg font-black text-slate-950 tracking-tight uppercase">Company Information</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Company Name</label>
                      <input
                        type="text"
                        name="company_name"
                        value={formData.company_name || ''}
                        onChange={handleChange}
                        className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Registration Number</label>
                      <input
                        type="text"
                        name="registration_number"
                        value={formData.registration_number || ''}
                        onChange={handleChange}
                        className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Company Type</label>
                      <select
                        name="company_type"
                        value={formData.company_type || ''}
                        onChange={handleChange}
                        className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 font-bold transition-all outline-none appearance-none cursor-pointer"
                      >
                        <option value="works">Infrastructure/Construction (Works)</option>
                        <option value="services">Professional Services</option>
                        <option value="supplies">Supplies/Products</option>
                        <option value="mixed">Mixed Services</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Industry Category</label>
                      <select
                        name="industry_category"
                        value={formData.industry_category || ''}
                        onChange={handleChange}
                        className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-2xl text-slate-900 font-bold transition-all outline-none appearance-none cursor-pointer"
                      >
                        <option value="project_management">Project Management</option>
                        <option value="construction">Construction</option>
                        <option value="logistics">Logistics</option>
                        <option value="it_services">IT Services</option>
                        <option value="medical_supplies">Medical Supplies</option>
                        <option value="equipment_rental">Equipment Rental</option>
                        <option value="consulting">Consulting</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Contact Info Section */}
                <div className="space-y-8">
                  <div className="flex items-center gap-3">
                    <div className="w-1.5 h-6 bg-purple-600 rounded-full"></div>
                    <h3 className="text-lg font-black text-slate-950 tracking-tight uppercase">Contact Information</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Contact Person</label>
                      <input
                        type="text"
                        name="contact_person"
                        value={formData.contact_person || ''}
                        onChange={handleChange}
                        className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-purple-500/20 focus:bg-white rounded-2xl text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone || ''}
                        onChange={handleChange}
                        className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-purple-500/20 focus:bg-white rounded-2xl text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email || ''}
                        onChange={handleChange}
                        className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-purple-500/20 focus:bg-white rounded-2xl text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Years in Business</label>
                      <input
                        type="number"
                        name="years_in_business"
                        value={formData.years_in_business || 0}
                        onChange={handleChange}
                        min="0"
                        className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-purple-500/20 focus:bg-white rounded-2xl text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Additional Info Section */}
                <div className="space-y-8">
                  <div className="flex items-center gap-3">
                    <div className="w-1.5 h-6 bg-emerald-600 rounded-full"></div>
                    <h3 className="text-lg font-black text-slate-950 tracking-tight uppercase">Additional Information</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Operational Market</label>
                      <select
                        name="market_code"
                        value={formData.market_code || ''}
                        onChange={handleChange}
                        className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-emerald-500/20 focus:bg-white rounded-2xl text-slate-900 font-bold transition-all outline-none appearance-none cursor-pointer"
                      >
                        <option value="UGX">Uganda (UGX)</option>
                        <option value="KES">Kenya (KES)</option>
                        <option value="NGN">Nigeria (NGN)</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Company Description</label>
                    <textarea
                      name="company_description"
                      value={formData.company_description || ''}
                      onChange={handleChange}
                      rows={5}
                      placeholder="Detail your company's core competencies and track record..."
                      className="w-full px-6 py-4 bg-slate-50/50 border-2 border-transparent focus:border-emerald-500/20 focus:bg-white rounded-[2rem] text-slate-900 placeholder:text-slate-400 font-bold transition-all outline-none resize-none"
                    />
                  </div>
                </div>
              </div>

              <div className="p-10 bg-slate-50/30 border-t border-slate-100 flex flex-col md:flex-row gap-4">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 py-5 bg-slate-900 hover:bg-indigo-600 text-white rounded-[1.5rem] transition-all duration-500 font-black text-sm shadow-2xl shadow-slate-200 flex items-center justify-center gap-3 disabled:opacity-50"
                >
                  {saving ? (
                    <Loader className="w-5 h-5 animate-spin" />
                  ) : (
                    <Save className="w-5 h-5" />
                  )}
                  <span>Save Changes</span>
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-10 py-5 bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 rounded-[1.5rem] transition-all duration-300 font-black text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Profile Hero Card */}
            <div className="relative bg-white rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/50 overflow-hidden group">
              <div className="absolute top-0 right-0 w-[30rem] h-[30rem] bg-indigo-50/30 rounded-full -mr-48 -mt-48 blur-3xl group-hover:bg-indigo-100/40 transition-colors duration-500"></div>
              
              <div className="relative p-10 md:p-12">
                <div className="flex flex-col md:flex-row items-start justify-between gap-8 mb-12">
                  <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-3">
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border shadow-sm ${
                        profile.is_verified 
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                          : 'bg-amber-50 text-amber-600 border-amber-100'
                      }`}>
                        {profile.is_verified ? 'Verified Partner' : 'Pending Verification - profile under review'}
                      </span>
                      <span className="text-slate-400 font-bold text-sm">ID: {profile.registration_number}</span>
                    </div>
                    <h2 className="text-4xl md:text-5xl font-black text-slate-950 tracking-tight leading-tight">
                      {profile.company_name}
                    </h2>
                    <div className="flex flex-wrap gap-4 pt-2">
                      <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-xl border border-slate-100 text-slate-600 font-bold text-xs">
                        <Briefcase className="w-4 h-4 text-indigo-500" />
                        {getIndustryLabel(profile.industry_category)}
                      </div>
                      <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-xl border border-slate-100 text-slate-600 font-bold text-xs">
                        <ShieldCheck className="w-4 h-4 text-indigo-500" />
                        {profile.years_in_business} Years Experience
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center border border-indigo-100 shadow-inner">
                      <Globe className="w-10 h-10 text-indigo-600" />
                    </div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-right mt-2">Operational in<br/><span className="text-slate-950 text-sm">{profile.market_code} Market</span></p>
                  </div>
                </div>

                {/* Quick Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-8 bg-slate-50/50 rounded-[2rem] border border-slate-100">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-slate-400">
                      <Mail className="w-4 h-4 text-indigo-500" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Primary Email</span>
                    </div>
                    <div className="text-lg font-black text-slate-900 truncate">
                      {profile.email}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-slate-400">
                      <Phone className="w-4 h-4 text-indigo-500" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Phone Number</span>
                    </div>
                    <div className="text-lg font-black text-slate-900">
                      {profile.phone}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-slate-400">
                      <User className="w-4 h-4 text-indigo-500" />
                      <span className="text-[10px] font-black uppercase tracking-widest">Contact Person</span>
                    </div>
                    <div className="text-lg font-black text-slate-900">
                      {profile.contact_person}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Detailed Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
              {/* Main Info */}
              <div className="lg:col-span-2 space-y-10">
                <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/50 p-10 space-y-8">
                  <div className="flex items-center gap-3">
                    <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
                    <h3 className="text-lg font-black text-slate-950 tracking-tight uppercase">Company Description</h3>
                  </div>
                  <p className="text-slate-600 text-lg font-medium leading-relaxed italic">
                    "{profile.company_description || 'No strategic narrative has been defined for this corporate entity yet.'}"
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                    <div className="p-6 bg-slate-50/50 rounded-[1.5rem] border border-slate-100">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Contractor Type</span>
                      <span className="text-sm font-black text-slate-900">{getCompanyTypeLabel(profile.company_type)}</span>
                    </div>
                    <div className="p-6 bg-slate-50/50 rounded-[1.5rem] border border-slate-100">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Industry</span>
                      <span className="text-sm font-black text-slate-900">{getIndustryLabel(profile.industry_category)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar Metadata */}
              <div className="space-y-10">
                <div className="bg-white rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/50 p-10 space-y-8">
                  <div className="flex items-center gap-3">
                    <div className="w-1.5 h-6 bg-indigo-600 rounded-full"></div>
                    <h3 className="text-lg font-black text-slate-950 tracking-tight uppercase">Timeline</h3>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center border border-indigo-100 flex-shrink-0">
                        <Calendar className="w-5 h-5 text-indigo-600" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Member Since</p>
                        <p className="font-bold text-slate-900">
                          {new Date(profile.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center border border-purple-100 flex-shrink-0">
                        <Zap className="w-5 h-5 text-purple-600" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Last Updated</p>
                        <p className="font-bold text-slate-900">
                          {new Date(profile.updated_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-6 border-t border-slate-100">
                    <div className={`p-6 rounded-[1.5rem] border relative overflow-hidden group/verify ${
                      profile.is_verified ? 'bg-emerald-50 border-emerald-100 text-emerald-950' : 'bg-amber-50 border-amber-100 text-amber-950'
                    }`}>
                      <div className="absolute top-0 right-0 p-4 opacity-10">
                        <ShieldCheck className="w-12 h-12" />
                      </div>
                      <p className="text-xs font-black uppercase tracking-widest mb-2 flex items-center gap-2">
                        <Lock className="w-4 h-4" /> Integrity
                      </p>
                      <p className="text-sm font-bold leading-tight">
                        {profile.is_verified 
                          ? 'This profile is fully verified and eligible for premium tenders.' 
                          : 'Profile is scheduled for verification.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

