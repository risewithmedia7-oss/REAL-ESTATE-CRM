import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle, Eye, EyeOff, Lock, ShieldAlert, KeyRound, ChevronLeft, ArrowRight, Loader2 } from 'lucide-react';
import { passwordAPI } from '@/lib/api';

const UserResetPassword = () => {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState('');
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const validateToken = async () => {
      try {
        const tokenParam = searchParams.get('token');
        const emailParam = searchParams.get('email');

        if (!tokenParam || !emailParam) {
          setError('Invalid reset link sequence.');
          setValidating(false);
          return;
        }

        setToken(tokenParam);
        setEmail(emailParam);

        await passwordAPI.validateToken(tokenParam, emailParam);
        setTokenValid(true);
      } catch (err) {
        setError('Security token is invalid or has expired.');
        setTokenValid(false);
      } finally {
        setValidating(false);
      }
    };

    validateToken();
  }, [searchParams]);

  const validatePasswords = () => {
    if (!newPassword || !confirmPassword) {
      setError('All fields are required');
      return false;
    }
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return false;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(newPassword)) {
      setError('Include uppercase, lowercase, and numbers');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validatePasswords()) {
      return;
    }

    setLoading(true);

    try {
      await passwordAPI.resetPassword(token, email, newPassword, confirmPassword);
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 5000);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Verification failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  if (validating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f6f8] font-sans">
        <div className="text-center space-y-4">
            <Loader2 className="w-10 h-10 animate-spin text-[#111111] mx-auto" />
            <p className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-[0.2em]">Verifying Security Token</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#f4f6f8] font-sans px-6">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-white/50 blur-[120px] rounded-full pointer-events-none -mr-48 -mt-48" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#e5e7eb]/30 blur-[100px] rounded-full pointer-events-none -ml-24 -mb-24" />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-[480px] z-10"
      >
        <div className="mb-8 flex justify-between items-center">
            <Link to="/login" className="flex items-center gap-2 text-sm font-medium text-[#6b7280] hover:text-[#111111] transition-colors">
                <ChevronLeft size={16} />
                Back to gateway
            </Link>
            <span className="text-[10px] text-[#9ca3af] font-semibold tracking-widest uppercase">Member Security</span>
        </div>

        <div className="bg-white rounded-[32px] shadow-sm border border-[#f3f4f6] p-10 md:p-12">
            {success ? (
                <div className="text-center py-6 space-y-8 animate-in fade-in zoom-in duration-500">
                    <div className="w-20 h-20 bg-[#111111] rounded-[24px] flex items-center justify-center mx-auto text-white shadow-lg mb-8">
                        <CheckCircle size={32} strokeWidth={1.5} />
                    </div>
                    <div className="space-y-4">
                        <h2 className="text-3xl font-semibold text-[#111111] tracking-tight">Access Restored</h2>
                        <p className="text-[#6b7280] text-sm font-medium leading-relaxed">
                            Your secure cipher has been updated. Redirecting to the portal for login.
                        </p>
                    </div>
                </div>
            ) : !tokenValid ? (
                <div className="text-center py-6 space-y-8">
                    <div className="w-16 h-16 bg-red-50 border border-red-100 rounded-[20px] flex items-center justify-center mx-auto mb-6 text-red-500 shadow-sm">
                        <ShieldAlert size={32} strokeWidth={1.5} />
                    </div>
                    <div className="space-y-4">
                        <h2 className="text-2xl font-semibold text-[#111111] tracking-tight">Invalid Token</h2>
                        <p className="text-[#6b7280] text-sm font-medium leading-relaxed">
                            This security link has expired or is no longer valid.
                        </p>
                    </div>
                    <button
                        onClick={() => navigate('/forgot-password')}
                        className="w-full h-14 bg-[#111111] text-white rounded-full text-[13px] font-semibold flex items-center justify-center gap-3 shadow-md hover:bg-[#2d2d2d] transition-all"
                    >
                        Request New Link
                    </button>
                </div>
            ) : (
                <>
                <div className="text-center mb-10">
                    <div className="w-16 h-16 bg-[#f9fafb] border border-[#f3f4f6] rounded-[20px] flex items-center justify-center mx-auto mb-6 shadow-sm">
                        <KeyRound className="text-[#111111] w-8 h-8" strokeWidth={1.5} />
                    </div>
                    <h1 className="text-3xl font-semibold text-[#111111] tracking-tight mb-2">New Access Cipher</h1>
                    <p className="text-[#6b7280] text-sm font-medium">Re-initialize your secure member credentials</p>
                </div>

                {error && (
                    <div className="mb-8 p-4 bg-red-50 rounded-2xl flex items-center gap-3 border border-red-100">
                        <AlertCircle size={18} className="text-red-500 shrink-0" />
                        <p className="text-xs font-semibold text-red-600">{error}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-[11px] font-bold text-[#6b7280] uppercase tracking-wider pl-4">New Password</label>
                        <div className="relative group">
                            <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-[#9ca3af] group-focus-within:text-[#111111] transition-colors w-4 h-4" />
                            <input
                                type={showPassword ? "text" : "password"}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                className="w-full h-14 pl-12 pr-14 bg-[#f9fafb] border border-transparent rounded-full text-sm font-medium text-[#111111] placeholder:text-[#9ca3af] focus:bg-white focus:border-[#111111] focus:outline-none transition-all"
                                placeholder="Min. 8 characters"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-5 top-1/2 -translate-y-1/2 text-[#9ca3af] hover:text-[#111111] transition-colors"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[11px] font-bold text-[#6b7280] uppercase tracking-wider pl-4">Verify Password</label>
                        <div className="relative group">
                            <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-[#9ca3af] group-focus-within:text-[#111111] transition-colors w-4 h-4" />
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full h-14 pl-12 pr-14 bg-[#f9fafb] border border-transparent rounded-full text-sm font-medium text-[#111111] placeholder:text-[#9ca3af] focus:bg-white focus:border-[#111111] focus:outline-none transition-all"
                                placeholder="Repeat new cipher"
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-5 top-1/2 -translate-y-1/2 text-[#9ca3af] hover:text-[#111111] transition-colors"
                            >
                                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <div className="p-4 bg-[#f9fafb] rounded-2xl border border-[#f3f4f6]">
                        <ul className="text-[9px] font-bold text-[#9ca3af] uppercase tracking-widest space-y-2">
                            <li className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-[#111111]" /> 8 characters minimal</li>
                            <li className="flex items-center gap-2"><div className="w-1 h-1 rounded-full bg-[#111111]" /> Include uppercase & numbers</li>
                        </ul>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-14 bg-[#111111] text-white rounded-full text-[13px] font-semibold flex items-center justify-center gap-3 shadow-md hover:bg-[#2d2d2d] active:scale-[0.98] transition-all disabled:opacity-50"
                    >
                        {loading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <>
                                Update Credentials <ArrowRight size={18} />
                            </>
                        )}
                    </button>
                </form>
                </>
            )}
        </div>

        <div className="mt-12 flex flex-col items-center gap-4">
            <p className="text-[10px] text-[#9ca3af] font-bold uppercase tracking-[0.2em]">Estately Cryptography</p>
            <div className="flex gap-1.5">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-[#e5e7eb]" />
                ))}
            </div>
        </div>
      </motion.div>
    </div>
  );
};

export default UserResetPassword;
