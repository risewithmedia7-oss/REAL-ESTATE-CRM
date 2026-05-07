import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  AlertCircle, 
  Eye, 
  EyeOff, 
  CheckCircle, 
  Building2, 
  User, 
  Mail, 
  Phone, 
  Lock, 
  ArrowRight,
  ShieldCheck,
  Check,
  Loader2,
  ArrowLeft,
  ChevronLeft
} from 'lucide-react';
import { authAPI } from '@/lib/api';

interface FormData {
  companyName: string;
  companyEmail: string;
  phoneNumber: string;
  adminName: string;
  adminEmail: string;
  adminPassword: string;
  confirmPassword: string;
}

interface Errors {
  [key: string]: string;
}

const CompanySignup = () => {
  const [formData, setFormData] = useState<FormData>({
    companyName: '',
    companyEmail: '',
    phoneNumber: '',
    adminName: '',
    adminEmail: '',
    adminPassword: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState<Errors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [step, setStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  const navigate = useNavigate();

  const validateStep1 = (): boolean => {
    const newErrors: Errors = {};
    if (!formData.companyName.trim()) newErrors.companyName = 'NAME_REQUIRED';
    if (!formData.companyEmail.trim()) {
      newErrors.companyEmail = 'EMAIL_REQUIRED';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.companyEmail)) {
      newErrors.companyEmail = 'INVALID_FORMAT';
    }
    if (!formData.phoneNumber.trim()) newErrors.phoneNumber = 'PHONE_REQUIRED';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const newErrors: Errors = {};
    if (!formData.adminName.trim()) newErrors.adminName = 'ADMIN_NAME_REQUIRED';
    if (!formData.adminEmail.trim()) {
      newErrors.adminEmail = 'ADMIN_EMAIL_REQUIRED';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.adminEmail)) {
      newErrors.adminEmail = 'INVALID_FORMAT';
    }
    if (!formData.adminPassword) {
      newErrors.adminPassword = 'KEY_REQUIRED';
    } else if (formData.adminPassword.length < 6) {
      newErrors.adminPassword = 'MIN_6_CHARS';
    }
    if (formData.adminPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'PARITY_FAILURE';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setApiError('');

    try {
      await authAPI.companySignup({
        companyName: formData.companyName,
        companyEmail: formData.companyEmail,
        phoneNumber: formData.phoneNumber,
        adminName: formData.adminName,
        adminEmail: formData.adminEmail,
        adminPassword: formData.adminPassword,
      });

      setIsSubmitted(true);
      setTimeout(() => navigate('/admin/login'), 5000);
    } catch (err: any) {
      setApiError(err.response?.data?.message || 'Deployment failed. Please check parameters.');
    } finally {
      setLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="bg-white p-12 md:p-24 shadow-xl border border-black/5 max-w-3xl w-full"
        >
          <div className="w-24 h-24 bg-secondary flex items-center justify-center mx-auto mb-12 text-accent">
            <CheckCircle size={40} strokeWidth={1} />
          </div>
          
          <h2 className="text-4xl md:text-6xl font-serif tracking-tighter mb-6">
            Deployment <span className="italic opacity-60">Initiated</span>
          </h2>
          <p className="ui-label text-[10px] tracking-[0.4em] opacity-40 uppercase mb-12 max-w-md mx-auto leading-relaxed">
            Infrastructure provisioning complete. Establishing administrative liaisons.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12 text-left">
            {[
              { label: 'INSTITUTION', value: formData.companyName },
              { label: 'PRINCIPAL', value: formData.adminName }
            ].map((item, i) => (
              <div key={i} className="p-8 bg-secondary/50 border border-black/5">
                <p className="ui-label text-[8px] opacity-40 tracking-widest mb-3 uppercase">{item.label}</p>
                <p className="text-sm font-light tracking-wide truncate">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="p-8 bg-background border border-black/5 mb-12">
            <div className="flex items-center justify-center gap-4">
              <Loader2 className="animate-spin text-accent w-4 h-4" />
              <p className="ui-label text-[10px] opacity-40 tracking-widest uppercase">Synchronizing Nexus Portal...</p>
            </div>
          </div>

          <p className="ui-label text-[9px] opacity-20 tracking-[0.2em] uppercase">
            Redirecting to terminal in approximately 5 seconds.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-[#0B0F1A]">
      {/* Left: Form Area */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[520px]"
        >
          <Link to="/admin/login" className="inline-flex items-center gap-2 font-body text-[11px] uppercase tracking-[0.2em] text-[#8A8578] hover:text-[#C9A96E] mb-12 transition-colors">
            <ChevronLeft size={14} /> Return to login
          </Link>

          <div className="mb-10">
            <span className="section-label mb-4">Workspace Registration</span>
            <h1 className="font-display text-4xl text-[#F5F0E8] tracking-[-0.02em] mb-2">
              Establish Your <span className="italic font-light opacity-60">Legacy</span>
            </h1>
            <p className="font-body text-sm text-[#8A8578]">
              Digital Infrastructure for Elite Real Estate Agencies
            </p>
          </div>

          {/* Cinematic Step Indicator */}
          <div className="mb-12 flex items-center justify-between relative px-4">
            <div className="absolute top-[21px] left-10 right-10 h-[1px] bg-[#C9A96E]/10 z-0" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex flex-col items-center gap-3 relative z-10">
                <div className={`w-10 h-10 flex items-center justify-center border transition-all duration-700 ${
                  step >= i 
                    ? "bg-[#C9A96E] border-[#C9A96E] text-[#0B0F1A] shadow-[0_0_15px_rgba(201,169,110,0.2)]" 
                    : "bg-[#0B0F1A] border-[#C9A96E]/20 text-[#C9A96E]/30"
                }`}>
                  {step > i ? <Check size={16} strokeWidth={2} /> : <span className="font-display text-xs tracking-widest">{i}</span>}
                </div>
                <span className={`font-body text-[7px] tracking-[0.3em] uppercase transition-colors duration-700 ${step >= i ? "text-[#C9A96E]" : "text-[#8A8578]/30"}`}>
                  {i === 1 ? 'FOUNDATION' : i === 2 ? 'LIAISON' : 'DEPLOYMENT'}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-8">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-8"
                >
                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2">
                      <label className="lux-label">Corporation Name</label>
                      <div className="relative">
                        <Building2 size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A8578] w-4 h-4 z-10" />
                        <input
                          type="text"
                          name="companyName"
                          value={formData.companyName}
                          onChange={handleInputChange}
                          className="lux-input pl-11 !bg-white !text-[#0B0F1A]"
                          placeholder="Ex: Obsidian Estates Global"
                        />
                      </div>
                      {errors.companyName && <p className="text-[10px] text-red-400 mt-1 uppercase tracking-widest">Required Field</p>}
                    </div>

                    <div className="space-y-2">
                      <label className="lux-label">Institutional Email</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A8578] w-4 h-4 z-10" />
                        <input
                          type="email"
                          name="companyEmail"
                          value={formData.companyEmail}
                          onChange={handleInputChange}
                          className="lux-input pl-11 !bg-white !text-[#0B0F1A]"
                          placeholder="hq@yourlegacy.com"
                        />
                      </div>
                      {errors.companyEmail && <p className="text-[10px] text-red-400 mt-1 uppercase tracking-widest">Valid Institutional Email Required</p>}
                    </div>

                    <div className="space-y-2">
                      <label className="lux-label">Liaison Terminal</label>
                      <div className="relative">
                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A8578] w-4 h-4 z-10" />
                        <input
                          type="tel"
                          name="phoneNumber"
                          value={formData.phoneNumber}
                          onChange={handleInputChange}
                          className="lux-input pl-11 !bg-white !text-[#0B0F1A]"
                          placeholder="+1 (212) 555-0000"
                        />
                      </div>
                      {errors.phoneNumber && <p className="text-[10px] text-red-400 mt-1 uppercase tracking-widest">Phone Contact Required</p>}
                    </div>
                  </div>

                  <button
                    onClick={() => validateStep1() && setStep(2)}
                    className="btn-primary w-full justify-center group"
                  >
                    Continue to Liaison 
                    <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-8"
                >
                  <div className="grid grid-cols-1 gap-6">
                    <div className="space-y-2">
                      <label className="lux-label">Principal Name</label>
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A8578] w-4 h-4 z-10" />
                        <input
                          type="text"
                          name="adminName"
                          value={formData.adminName}
                          onChange={handleInputChange}
                          className="lux-input pl-11 !bg-white !text-[#0B0F1A]"
                          placeholder="Full Name"
                        />
                      </div>
                      {errors.adminName && <p className="text-[10px] text-red-400 mt-1 uppercase tracking-widest">Principal Name Required</p>}
                    </div>

                    <div className="space-y-2">
                      <label className="lux-label">Liaison Email</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A8578] w-4 h-4 z-10" />
                        <input
                          type="email"
                          name="adminEmail"
                          value={formData.adminEmail}
                          onChange={handleInputChange}
                          className="lux-input pl-11 !bg-white !text-[#0B0F1A]"
                          placeholder="name@nexus.corp"
                        />
                      </div>
                      {errors.adminEmail && <p className="text-[10px] text-red-400 mt-1 uppercase tracking-widest">Valid Personal Liaison Email Required</p>}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="lux-label">Cipher</label>
                        <div className="relative">
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A8578] w-4 h-4 z-10" />
                          <input
                            type={showPassword ? "text" : "password"}
                            name="adminPassword"
                            value={formData.adminPassword}
                            onChange={handleInputChange}
                            className="lux-input pl-11 pr-11 !bg-white !text-[#0B0F1A]"
                            placeholder="••••••••"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8A8578] hover:text-[#C9A96E] transition-colors z-20"
                          >
                            {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                        {errors.adminPassword && <p className="text-[10px] text-red-400 mt-1 uppercase tracking-widest">Minimum 6 Characters</p>}
                      </div>

                      <div className="space-y-2">
                        <label className="lux-label">Verify</label>
                        <div className="relative">
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A8578] w-4 h-4 z-10" />
                          <input
                            type={showConfirmPassword ? "text" : "password"}
                            name="confirmPassword"
                            value={formData.confirmPassword}
                            onChange={handleInputChange}
                            className="lux-input pl-11 pr-11 !bg-white !text-[#0B0F1A]"
                            placeholder="••••••••"
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8A8578] hover:text-[#C9A96E] transition-colors z-20"
                          >
                            {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                        </div>
                        {errors.confirmPassword && <p className="text-[10px] text-red-400 mt-1 uppercase tracking-widest">Ciphers Do Not Match</p>}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <button
                      onClick={() => setStep(1)}
                      className="w-16 h-[52px] bg-[#1E2235] border border-[rgba(201,169,110,0.1)] flex items-center justify-center text-[#8A8578] hover:text-[#C9A96E] transition-all"
                    >
                      <ArrowLeft size={18} />
                    </button>
                    <button
                      onClick={() => validateStep2() && setStep(3)}
                      className="btn-primary flex-1 justify-center"
                    >
                      Review Deployment
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-8"
                >
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                      <div className="p-5 bg-[rgba(255,255,255,0.03)] border border-[rgba(201,169,110,0.1)]">
                        <p className="font-body text-[9px] text-[#C9A96E] tracking-[0.3em] mb-2 uppercase">CORPORATION</p>
                        <p className="text-sm font-light text-[#F5F0E8] truncate">{formData.companyName}</p>
                      </div>
                      <div className="p-5 bg-[rgba(255,255,255,0.03)] border border-[rgba(201,169,110,0.1)]">
                        <p className="font-body text-[9px] text-[#C9A96E] tracking-[0.3em] mb-2 uppercase">PRINCIPAL</p>
                        <p className="text-sm font-light text-[#F5F0E8] truncate">{formData.adminName}</p>
                      </div>
                    </div>
                    <div className="p-5 bg-[rgba(255,255,255,0.03)] border border-[rgba(201,169,110,0.1)] flex items-center gap-5">
                      <div className="w-10 h-10 bg-[#C9A96E]/10 border border-[#C9A96E]/20 flex items-center justify-center text-[#C9A96E]">
                        <ShieldCheck size={20} strokeWidth={1} />
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs font-medium text-[#F5F0E8] uppercase tracking-wider">Encryption Protocol Ready</p>
                        <p className="font-body text-[9px] text-[#8A8578] uppercase">Secure Agency Infrastructure</p>
                      </div>
                    </div>
                  </div>

                  {apiError && (
                    <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs tracking-wider flex items-center gap-3">
                      <AlertCircle size={16} />
                      {apiError}
                    </div>
                  )}

                  <div className="flex gap-4">
                    <button
                      onClick={() => setStep(2)}
                      className="w-16 h-[52px] bg-[rgba(30,34,53,0.4)] border border-[rgba(201,169,110,0.1)] flex items-center justify-center text-[#8A8578] hover:text-[#C9A96E] transition-all"
                    >
                      <ArrowLeft size={18} />
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={loading}
                      className="btn-primary flex-1 justify-center h-[52px]"
                    >
                      {loading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Deploy Infrastructure'}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="mt-12 pt-8 border-t border-[rgba(201,169,110,0.1)] flex items-center justify-between">
            <p className="font-body text-[12px] text-[#8A8578]">Already hold membership?</p>
            <Link to="/admin/login" className="font-body text-[12px] text-[#C9A96E] hover:underline uppercase tracking-widest">
              Authenticate
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Right: Visual */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=2070"
          alt="Luxury infrastructure"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-[rgba(11,15,26,0.6)] to-transparent" />
        <div className="absolute bottom-12 right-12 text-right z-10">
          <h2 className="font-display text-5xl font-300 text-[#F5F0E8] tracking-[-0.02em] mb-2 leading-tight">
            Institutional <br /> <span className="italic font-light opacity-60">Foundation</span>
          </h2>
          <p className="font-body text-sm text-[#C9A96E] uppercase tracking-[0.2em]">Scale your agency globally</p>
        </div>
      </div>
    </div>
  );
};

export default CompanySignup;
