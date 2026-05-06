import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle, Mail, ChevronLeft, Send, Loader2 } from 'lucide-react';
import { passwordAPI } from '@/lib/api';

const UserForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await passwordAPI.forgotPassword(email);
      setSuccess(true);
      
      setTimeout(() => {
        navigate('/login');
      }, 5000);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Recovery request failed. Please check connectivity.');
      }
    } finally {
      setLoading(false);
    }
  };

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
                Back to login
            </Link>
            <span className="text-[10px] text-[#9ca3af] font-semibold tracking-widest uppercase">Security</span>
        </div>

        <div className="bg-white rounded-[32px] shadow-sm border border-[#f3f4f6] p-10 md:p-12">
            {success ? (
                <div className="text-center py-6 space-y-8 animate-in fade-in zoom-in duration-500">
                    <div className="w-20 h-20 bg-[#111111] rounded-[24px] flex items-center justify-center mx-auto text-white shadow-lg mb-8">
                        <CheckCircle size={32} strokeWidth={1.5} />
                    </div>
                    <div className="space-y-4">
                        <h2 className="text-3xl font-semibold text-[#111111] tracking-tight">Recovery Sent</h2>
                        <p className="text-[#6b7280] text-sm font-medium leading-relaxed">
                            Instructions for resetting your access cipher have been dispatched to: <br/>
                            <span className="text-[#111111] font-bold">{email}</span>
                        </p>
                    </div>
                    <p className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-[0.2em] pt-8">
                        Redirecting to Portal Gateway...
                    </p>
                </div>
            ) : (
                <>
                <div className="text-center mb-10">
                    <div className="w-16 h-16 bg-[#f9fafb] border border-[#f3f4f6] rounded-[20px] flex items-center justify-center mx-auto mb-6 shadow-sm">
                        <Send className="text-[#111111] w-8 h-8" strokeWidth={1.5} />
                    </div>
                    <h1 className="text-3xl font-semibold text-[#111111] tracking-tight mb-2">Access Recovery</h1>
                    <p className="text-[#6b7280] text-sm font-medium">Reset your secure member portal password</p>
                </div>

                {error && (
                    <div className="mb-8 p-4 bg-red-50 rounded-2xl flex items-center gap-3 border border-red-100">
                        <AlertCircle size={18} className="text-red-500 shrink-0" />
                        <p className="text-xs font-semibold text-red-600">{error}</p>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-8">
                    <div className="space-y-2">
                        <label className="text-[11px] font-bold text-[#6b7280] uppercase tracking-wider pl-4">Registry Email</label>
                        <div className="relative group">
                            <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-[#9ca3af] group-focus-within:text-[#111111] transition-colors w-4 h-4" />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full h-14 pl-12 pr-6 bg-[#f9fafb] border border-transparent rounded-full text-sm font-medium text-[#111111] placeholder:text-[#9ca3af] focus:bg-white focus:border-[#111111] focus:outline-none transition-all"
                                placeholder="Enter your registered email"
                                required
                            />
                        </div>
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
                                Dispatch Recovery Link
                            </>
                        )}
                    </button>
                </form>
                </>
            )}
        </div>

        <div className="mt-12 flex flex-col items-center gap-4">
            <p className="text-[10px] text-[#9ca3af] font-bold uppercase tracking-[0.2em]">Estately Secure Protocol</p>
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

export default UserForgotPassword;
