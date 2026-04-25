import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
  Globe,
  Check
} from 'lucide-react';
import axios from 'axios';
import { Alert, AlertDescription } from '@/components/ui/alert';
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
  const [successMessage, setSuccessMessage] = useState('');
  const [apiError, setApiError] = useState('');
  const [step, setStep] = useState(1);
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  const navigate = useNavigate();

  const validateStep1 = (): boolean => {
    const newErrors: Errors = {};
    if (!formData.companyName.trim()) newErrors.companyName = 'Company name is required';
    if (!formData.companyEmail.trim()) {
      newErrors.companyEmail = 'Company email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.companyEmail)) {
      newErrors.companyEmail = 'Invalid email format';
    }
    if (!formData.phoneNumber.trim()) newErrors.phoneNumber = 'Phone number is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const newErrors: Errors = {};
    if (!formData.adminName.trim()) newErrors.adminName = 'Admin name is required';
    if (!formData.adminEmail.trim()) {
      newErrors.adminEmail = 'Admin email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.adminEmail)) {
      newErrors.adminEmail = 'Invalid email format';
    }
    if (!formData.adminPassword) {
      newErrors.adminPassword = 'Password is required';
    } else if (formData.adminPassword.length < 6) {
      newErrors.adminPassword = 'Minimum 6 characters';
    }
    if (formData.adminPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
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
    e.preventDefault();
    if (!validateStep2()) return;

    setLoading(true);
    setApiError('');

    try {
      await authAPI.signupCompany({
        companyName: formData.companyName,
        companyEmail: formData.companyEmail,
        phoneNumber: formData.phoneNumber,
        adminName: formData.adminName,
        adminEmail: formData.adminEmail,
        adminPassword: formData.adminPassword,
      });

      setIsSubmitted(true);
      setSuccessMessage('Registration successful! Awaiting Super Admin approval.');
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setApiError(err.response?.data?.message || 'Registration failed. Please try again.');
      } else {
        setApiError('An unexpected error occurred.');
      }
    } finally {
      setLoading(false);
    }
  };

  const AMBER_COLOR = "hsl(38,55%,48%)";

  return (
    <div 
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{
        background: "radial-gradient(ellipse at 30% 20%, hsla(38,55%,60%,0.10) 0%, transparent 55%), radial-gradient(ellipse at 80% 80%, hsla(38,30%,90%,0.25) 0%, transparent 55%), hsl(42,30%,97%)"
      }}
    >
      {/* Subtle decorative background elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-[20%] w-px h-full bg-gradient-to-b from-transparent via-border/50 to-transparent" />
        <div className="absolute top-0 right-[20%] w-px h-full bg-gradient-to-b from-transparent via-border/50 to-transparent" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 z-10 mx-4 bg-white/70 backdrop-blur-xl shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] rounded-[2.5rem] overflow-hidden border border-white"
      >
        {/* Left Side: Branding/Value Prop */}
        <div 
          className="lg:col-span-5 p-12 flex flex-col justify-between relative overflow-hidden text-white"
          style={{ background: "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)" }}
        >
          <div className="absolute inset-0 opacity-10 pointer-events-none">
            <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-amber-500 rounded-full blur-[120px]" />
          </div>

          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-16">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-xl shadow-amber-500/20">
                <Globe className="text-white w-7 h-7" />
              </div>
              <span className="text-2xl font-bold tracking-tight font-serif">
                Estate Luxe <span style={{ color: AMBER_COLOR }}>Glow</span>
              </span>
            </div>

            <h2 className="text-4xl font-serif font-bold leading-tight mb-8">
              Transform Your <br />
              <span style={{ color: AMBER_COLOR }} className="italic font-medium">Real Estate</span> Future
            </h2>
            
            <div className="space-y-6">
              {[
                { icon: ShieldCheck, title: "Enterprise Ready", text: "Multi-tenant architecture with high security." },
                { icon: Building2, title: "Unified Management", text: "Properties, leads, and deals in one place." },
                { icon: Check, title: "Automated Workflow", text: "Scale your business with smart automation." }
              ].map((item, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className="flex gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                    <item.icon className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider mb-1">{item.title}</h3>
                    <p className="text-white/60 text-xs leading-relaxed">{item.text}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="relative z-10 pt-12 border-t border-white/10">
            <p className="text-white/30 text-[0.6rem] uppercase tracking-[0.4em] font-bold">The Gold Standard in Real Estate SaaS</p>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="lg:col-span-7 p-8 lg:p-14 bg-white/50 backdrop-blur-sm relative">
          <div className="max-w-md mx-auto h-full flex flex-col">
            {/* Header */}
            <div className="mb-12 text-center lg:text-left">
              <h1 className="font-serif text-4xl font-bold text-foreground mb-3">Initialize Workspace</h1>
              <p className="text-muted-foreground text-sm font-sans tracking-tight">Complete the setup to launch your CRM instance.</p>
              
              {/* Step Indicator */}
              <div className="flex items-center gap-2 mt-8">
                <div className={`h-1 flex-1 rounded-full transition-all duration-700 ${step >= 1 ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]' : 'bg-muted'}`} />
                <div className={`h-1 flex-1 rounded-full transition-all duration-700 ${step >= 2 ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]' : 'bg-muted'}`} />
              </div>
            </div>

            {/* Messages */}
            <AnimatePresence mode="wait">
              {successMessage && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <Alert className="mb-6 border-emerald-500/20 bg-emerald-50/50 text-emerald-700">
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription className="font-medium">{successMessage}</AlertDescription>
                  </Alert>
                </motion.div>
              )}
              {apiError && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  <Alert variant="destructive" className="mb-6 bg-red-50/50 border-red-500/20 text-red-700">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="font-medium">{apiError}</AlertDescription>
                  </Alert>
                </motion.div>
              )}
            </AnimatePresence>

            {isSubmitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex-1 flex flex-col items-center justify-center text-center space-y-6 py-10"
              >
                <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
                  <CheckCircle className="w-10 h-10 text-emerald-600" />
                </div>
                <div>
                  <h2 className="font-serif text-3xl font-bold text-foreground mb-3">Registration Received</h2>
                  <p className="text-muted-foreground text-sm leading-relaxed max-w-sm mx-auto">
                    Your request to initialize a new CRM workspace has been submitted successfully. 
                    <br /><br />
                    For security and quality assurance, all new tenants must be reviewed by our Super Admin team. 
                    You will receive access once your account is approved.
                  </p>
                </div>
                <div className="pt-6 w-full">
                  <Button
                    onClick={() => navigate('/admin/login')}
                    className="w-full h-14 rounded-xl font-bold text-sm uppercase tracking-widest shadow-lg"
                    style={{ background: AMBER_COLOR, color: '#fff' }}
                  >
                    Return to Login
                  </Button>
                </div>
              </motion.div>
            ) : (
              <>
                <form onSubmit={handleSubmit} className="space-y-6 flex-1">
                  <AnimatePresence mode="wait">
                    {step === 1 ? (
                      <motion.div
                        key="step1"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                      >
                        <div className="space-y-5">
                          <div className="space-y-2 group">
                            <Label className="text-[0.65rem] font-bold uppercase tracking-widest text-muted-foreground ml-1">Company Identity</Label>
                            <div className="relative">
                              <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-amber-500 transition-colors" />
                              <Input
                                name="companyName"
                                placeholder="Empire Real Estate Ltd."
                                value={formData.companyName}
                                onChange={handleInputChange}
                                className="pl-10 h-12 bg-muted/30 border-border focus:ring-amber-500/20 focus:border-amber-500/50 transition-all rounded-xl"
                              />
                            </div>
                            {errors.companyName && <p className="text-red-500 text-[10px] font-bold uppercase tracking-tight mt-1 ml-1">{errors.companyName}</p>}
                          </div>

                          <div className="space-y-2 group">
                            <Label className="text-[0.65rem] font-bold uppercase tracking-widest text-muted-foreground ml-1">Corporate Email</Label>
                            <div className="relative">
                              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-amber-500 transition-colors" />
                              <Input
                                name="companyEmail"
                                type="email"
                                placeholder="hq@empire.com"
                                value={formData.companyEmail}
                                onChange={handleInputChange}
                                className="pl-10 h-12 bg-muted/30 border-border focus:ring-amber-500/20 focus:border-amber-500/50 transition-all rounded-xl"
                              />
                            </div>
                            {errors.companyEmail && <p className="text-red-500 text-[10px] font-bold uppercase tracking-tight mt-1 ml-1">{errors.companyEmail}</p>}
                          </div>

                          <div className="space-y-2 group">
                            <Label className="text-[0.65rem] font-bold uppercase tracking-widest text-muted-foreground ml-1">Primary Contact</Label>
                            <div className="relative">
                              <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-amber-500 transition-colors" />
                              <Input
                                name="phoneNumber"
                                placeholder="+1 234 567 890"
                                value={formData.phoneNumber}
                                onChange={handleInputChange}
                                className="pl-10 h-12 bg-muted/30 border-border focus:ring-amber-500/20 focus:border-amber-500/50 transition-all rounded-xl"
                              />
                            </div>
                            {errors.phoneNumber && <p className="text-red-500 text-[10px] font-bold uppercase tracking-tight mt-1 ml-1">{errors.phoneNumber}</p>}
                          </div>
                        </div>

                        <Button
                          type="button"
                          onClick={() => validateStep1() && setStep(2)}
                          className="w-full h-14 rounded-xl mt-4 font-bold text-sm uppercase tracking-widest gap-2 shadow-lg hover:scale-[1.01] transition-all"
                          style={{ background: AMBER_COLOR, color: '#fff', boxShadow: `0 8px 24px ${AMBER_COLOR}40` }}
                        >
                          Next Step <ArrowRight className="w-4 h-4" />
                        </Button>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="step2"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-6"
                      >
                        <div className="space-y-5">
                          <div className="space-y-2 group">
                            <Label className="text-[0.65rem] font-bold uppercase tracking-widest text-muted-foreground ml-1">Super Admin Name</Label>
                            <div className="relative">
                              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-amber-500 transition-colors" />
                              <Input
                                name="adminName"
                                placeholder="John Wick"
                                value={formData.adminName}
                                onChange={handleInputChange}
                                className="pl-10 h-12 bg-muted/30 border-border focus:ring-amber-500/20 focus:border-amber-500/50 transition-all rounded-xl"
                              />
                            </div>
                            {errors.adminName && <p className="text-red-500 text-[10px] font-bold uppercase tracking-tight mt-1 ml-1">{errors.adminName}</p>}
                          </div>

                          <div className="space-y-2 group">
                            <Label className="text-[0.65rem] font-bold uppercase tracking-widest text-muted-foreground ml-1">Admin Login Email</Label>
                            <div className="relative">
                              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-amber-500 transition-colors" />
                              <Input
                                name="adminEmail"
                                type="email"
                                placeholder="john@empire.com"
                                value={formData.adminEmail}
                                onChange={handleInputChange}
                                className="pl-10 h-12 bg-muted/30 border-border focus:ring-amber-500/20 focus:border-amber-500/50 transition-all rounded-xl"
                              />
                            </div>
                            {errors.adminEmail && <p className="text-red-500 text-[10px] font-bold uppercase tracking-tight mt-1 ml-1">{errors.adminEmail}</p>}
                          </div>

                          <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2 group">
                              <Label className="text-[0.65rem] font-bold uppercase tracking-widest text-muted-foreground ml-1">Password</Label>
                              <div className="relative">
                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-amber-500 transition-colors" />
                                <Input
                                  name="adminPassword"
                                  type={showPassword ? "text" : "password"}
                                  value={formData.adminPassword}
                                  onChange={handleInputChange}
                                  className="pl-10 pr-10 h-12 bg-muted/30 border-border transition-all rounded-xl"
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/40 hover:text-foreground">
                                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                              </div>
                            </div>
                            <div className="space-y-2 group">
                              <Label className="text-[0.65rem] font-bold uppercase tracking-widest text-muted-foreground ml-1">Confirm</Label>
                              <div className="relative">
                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/40 group-focus-within:text-amber-500 transition-colors" />
                                <Input
                                  name="confirmPassword"
                                  type={showConfirmPassword ? "text" : "password"}
                                  value={formData.confirmPassword}
                                  onChange={handleInputChange}
                                  className="pl-10 pr-10 h-12 bg-muted/30 border-border transition-all rounded-xl"
                                />
                                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/40 hover:text-foreground">
                                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                              </div>
                            </div>
                          </div>
                          {(errors.adminPassword || errors.confirmPassword) && <p className="text-red-500 text-[10px] font-bold uppercase tracking-tight ml-1">{errors.adminPassword || errors.confirmPassword}</p>}
                        </div>

                        <div className="flex gap-4 mt-6">
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => setStep(1)}
                            className="flex-1 h-14 rounded-xl border border-border hover:bg-muted text-muted-foreground font-bold text-xs uppercase tracking-widest"
                          >
                            Back
                          </Button>
                          <Button
                            type="submit"
                            disabled={loading}
                            className="flex-[2] h-14 rounded-xl font-bold text-sm uppercase tracking-widest shadow-lg hover:scale-[1.01] transition-all disabled:opacity-50"
                            style={{ background: AMBER_COLOR, color: '#fff', boxShadow: `0 8px 24px ${AMBER_COLOR}40` }}
                          >
                            {loading ? "Registering..." : "Finalize Registration"}
                          </Button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </form>

                <div className="mt-auto pt-8 border-t border-border text-center">
                  <p className="text-muted-foreground text-sm font-sans">
                    Already registered? <Link to="/admin/login" className="font-bold hover:underline underline-offset-8 transition-all" style={{ color: AMBER_COLOR }}>Login to Dashboard</Link>
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </motion.div>

      {/* Footer Decoration */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-muted-foreground/30 text-[0.6rem] uppercase tracking-[0.5em] font-bold z-10 text-center">
        Professional Series · Estate Luxe Glow v2.0 · Premium CRM
      </div>
    </div>
  );
};

export default CompanySignup;
