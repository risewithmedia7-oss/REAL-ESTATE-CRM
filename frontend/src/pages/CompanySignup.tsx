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
  ArrowLeft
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
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className="text-center mb-16"
      >
        <p className="ui-label text-[10px] tracking-[0.6em] opacity-40 uppercase mb-6">
           Digital Infrastructure for Elite Real Estate
        </p>
        <h1 className="text-5xl md:text-8xl font-serif tracking-tighter mb-4 leading-tight">
          Establish Your <span className="italic opacity-60">Legacy</span>
        </h1>
      </motion.div>

      <div className="w-full max-w-xl mb-16 flex items-center justify-between px-8 relative">
        <div className="absolute top-7 left-8 right-8 h-px bg-black/5 z-0" />
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex flex-col items-center gap-4 relative z-10">
            <div className={`w-14 h-14 flex items-center justify-center border transition-all duration-1000 ${
              step >= i ? "bg-foreground border-foreground text-background" : "bg-white border-black/5 text-black/20"
            }`}>
              {step > i ? <Check size={20} strokeWidth={1.5} /> : <span className="text-sm font-light tracking-widest">{i}</span>}
            </div>
            <span className={`ui-label text-[8px] tracking-[0.3em] uppercase transition-colors duration-700 ${step >= i ? "text-accent" : "opacity-20"}`}>
              {i === 1 ? 'FOUNDATION' : i === 2 ? 'LIAISON' : 'DEPLOYMENT'}
            </span>
          </div>
        ))}
      </div>

      <motion.div layout className="w-full max-w-xl">
        <div className="bg-white p-12 md:p-16 shadow-xl border border-black/5 relative overflow-hidden">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-12"
              >
                <div className="space-y-3">
                  <h2 className="font-serif text-3xl tracking-tight">Entity Identity</h2>
                  <p className="ui-label text-[10px] opacity-40 tracking-[0.3em] uppercase">Base infrastructure configuration</p>
                </div>

                <div className="space-y-10">
                  <div className="space-y-3">
                    <label className="ui-label text-[9px] tracking-[0.3em] opacity-40 uppercase">Corporation Name</label>
                    <div className="relative">
                      <Building2 size={16} className="absolute left-0 top-1/2 -translate-y-1/2 text-accent/40" strokeWidth={1.5} />
                      <input
                        type="text"
                        name="companyName"
                        value={formData.companyName}
                        onChange={handleInputChange}
                        className="w-full bg-transparent border-b border-black/10 pl-10 py-4 text-sm focus:border-accent outline-none transition-all font-light"
                        placeholder="Ex: Obsidian Estates Global"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="ui-label text-[9px] tracking-[0.3em] opacity-40 uppercase">Institutional Email</label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-0 top-1/2 -translate-y-1/2 text-accent/40" strokeWidth={1.5} />
                      <input
                        type="email"
                        name="companyEmail"
                        value={formData.companyEmail}
                        onChange={handleInputChange}
                        className="w-full bg-transparent border-b border-black/10 pl-10 py-4 text-sm focus:border-accent outline-none transition-all font-light"
                        placeholder="hq@yourlegacy.com"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="ui-label text-[9px] tracking-[0.3em] opacity-40 uppercase">Liaison Terminal</label>
                    <div className="relative">
                      <Phone size={16} className="absolute left-0 top-1/2 -translate-y-1/2 text-accent/40" strokeWidth={1.5} />
                      <input
                        type="tel"
                        name="phoneNumber"
                        value={formData.phoneNumber}
                        onChange={handleInputChange}
                        className="w-full bg-transparent border-b border-black/10 pl-10 py-4 text-sm focus:border-accent outline-none transition-all font-light"
                        placeholder="+1 (212) 555-0000"
                      />
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => validateStep1() && setStep(2)}
                  className="luxury-button w-full"
                >
                  <span className="flex items-center justify-center gap-4">
                    Continue to Liaison <ArrowRight size={16} />
                  </span>
                </button>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-12"
              >
                <div className="space-y-3">
                  <h2 className="font-serif text-3xl tracking-tight">Primary Principal</h2>
                  <p className="ui-label text-[10px] opacity-40 tracking-[0.3em] uppercase">Administrative access credentials</p>
                </div>

                <div className="space-y-10">
                  <div className="space-y-3">
                    <label className="ui-label text-[9px] tracking-[0.3em] opacity-40 uppercase">Principal Name</label>
                    <div className="relative">
                      <User size={16} className="absolute left-0 top-1/2 -translate-y-1/2 text-accent/40" strokeWidth={1.5} />
                      <input
                        type="text"
                        name="adminName"
                        value={formData.adminName}
                        onChange={handleInputChange}
                        className="w-full bg-transparent border-b border-black/10 pl-10 py-4 text-sm focus:border-accent outline-none transition-all font-light"
                        placeholder="Full Name"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="ui-label text-[9px] tracking-[0.3em] opacity-40 uppercase">Liaison Email</label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-0 top-1/2 -translate-y-1/2 text-accent/40" strokeWidth={1.5} />
                      <input
                        type="email"
                        name="adminEmail"
                        value={formData.adminEmail}
                        onChange={handleInputChange}
                        className="w-full bg-transparent border-b border-black/10 pl-10 py-4 text-sm focus:border-accent outline-none transition-all font-light"
                        placeholder="name@nexus.corp"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-3">
                      <label className="ui-label text-[9px] tracking-[0.3em] opacity-40 uppercase">Cipher</label>
                      <div className="relative">
                        <Lock size={16} className="absolute left-0 top-1/2 -translate-y-1/2 text-accent/40" strokeWidth={1.5} />
                        <input
                          type={showPassword ? "text" : "password"}
                          name="adminPassword"
                          value={formData.adminPassword}
                          onChange={handleInputChange}
                          className="w-full bg-transparent border-b border-black/10 pl-10 py-4 text-sm focus:border-accent outline-none transition-all font-light"
                          placeholder="••••••••"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-0 top-1/2 -translate-y-1/2 text-black/20 hover:text-accent transition-colors"
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="ui-label text-[9px] tracking-[0.3em] opacity-40 uppercase">Verify</label>
                      <div className="relative">
                        <Lock size={16} className="absolute left-0 top-1/2 -translate-y-1/2 text-accent/40" strokeWidth={1.5} />
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleInputChange}
                          className="w-full bg-transparent border-b border-black/10 pl-10 py-4 text-sm focus:border-accent outline-none transition-all font-light"
                          placeholder="••••••••"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-0 top-1/2 -translate-y-1/2 text-black/20 hover:text-accent transition-colors"
                        >
                          {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-6 pt-6">
                  <button
                    onClick={() => setStep(1)}
                    className="w-20 h-16 bg-secondary border border-black/5 flex items-center justify-center text-black/40 hover:text-black transition-all"
                  >
                    <ArrowLeft size={20} />
                  </button>
                  <button
                    onClick={() => validateStep2() && setStep(3)}
                    className="luxury-button flex-1"
                  >
                    Preview Deployment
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
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-12"
              >
                <div className="space-y-3">
                  <h2 className="font-serif text-3xl tracking-tight">Final Deployment</h2>
                  <p className="ui-label text-[10px] opacity-40 tracking-[0.3em] uppercase">Infrastructure verification</p>
                </div>

                <div className="space-y-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left">
                    <div className="p-8 bg-secondary/50 border border-black/5">
                      <p className="ui-label text-[9px] opacity-40 tracking-[0.3em] mb-3 uppercase">CORPORATION</p>
                      <p className="text-sm font-light truncate">{formData.companyName}</p>
                    </div>
                    <div className="p-8 bg-secondary/50 border border-black/5">
                      <p className="ui-label text-[9px] opacity-40 tracking-[0.3em] mb-3 uppercase">PRINCIPAL</p>
                      <p className="text-sm font-light truncate">{formData.adminName}</p>
                    </div>
                  </div>
                  <div className="p-8 bg-background border border-black/5 flex items-center gap-6">
                    <div className="w-12 h-12 bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                      <ShieldCheck size={20} strokeWidth={1.5} />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium uppercase tracking-wider">Encryption Active</p>
                      <p className="ui-label text-[10px] opacity-20 uppercase">End-to-end liaison privacy</p>
                    </div>
                  </div>
                </div>

                {apiError && (
                  <div className="p-4 bg-red-50 text-red-500 text-xs tracking-wider flex items-center gap-3">
                    <AlertCircle size={16} />
                    {apiError}
                  </div>
                )}

                <div className="flex gap-6 pt-6">
                  <button
                    onClick={() => setStep(2)}
                    className="w-20 h-16 bg-secondary border border-black/5 flex items-center justify-center text-black/40 hover:text-black transition-all"
                  >
                    <ArrowLeft size={20} />
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="luxury-button flex-1 h-16"
                  >
                    {loading ? <Loader2 className="animate-spin w-5 h-5" /> : 'Deploy Infrastructure'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="mt-12 text-center"
        >
           <Link to="/admin/login" className="ui-label text-[10px] tracking-[0.4em] opacity-40 hover:opacity-100 transition-all uppercase">
              Already hold membership? <span className="text-accent ml-2">Authenticate</span>
           </Link>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default CompanySignup;
