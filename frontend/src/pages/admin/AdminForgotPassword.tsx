import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, ChevronLeft, ArrowRight, Loader2, ShieldAlert, CheckCircle } from "lucide-react";
import axios from "axios";

export default function AdminForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await axios.post("http://localhost:5000/api/password/forgot-password", {
        email,
      });

      setSubmitted(true);
      toast({
        title: "Instructions Sent",
        description: "Recovery instructions have been sent to your email.",
      });
    } catch (error: unknown) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.message
          ? error.response.data.message
          : "Could not process request. Please try again later.";

      toast({
        title: "Request Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#f4f6f8] font-sans">
      {/* Decorative Atmosphere */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-white/50 blur-[120px] rounded-full pointer-events-none -mr-48 -mt-48" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#e5e7eb]/30 blur-[100px] rounded-full pointer-events-none -ml-24 -mb-24" />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-[480px] z-10 px-6"
      >
        <div className="mb-8">
            <Link to="/admin/login" className="flex items-center gap-2 text-sm font-medium text-[#6b7280] hover:text-[#111111] transition-colors">
                <ChevronLeft size={16} />
                Back to login
            </Link>
        </div>

        <div className="bg-white rounded-[32px] shadow-sm border border-[#f3f4f6] p-10 md:p-12">
            <AnimatePresence mode="wait">
                {!submitted ? (
                    <motion.div
                        key="request"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="relative"
                    >
                        <div className="text-center mb-10">
                            <div className="w-16 h-16 bg-[#111111] rounded-[20px] flex items-center justify-center mx-auto mb-6 shadow-md">
                                <ShieldAlert className="text-white w-8 h-8" strokeWidth={1.5} />
                            </div>
                            <h1 className="text-3xl font-semibold text-[#111111] tracking-tight mb-2">Password Recovery</h1>
                            <p className="text-[#6b7280] text-sm font-medium">We'll send instructions to your work email</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div className="space-y-2">
                                <label className="text-[11px] font-bold text-[#6b7280] uppercase tracking-wider pl-4">Work Email</label>
                                <div className="relative group">
                                    <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-[#9ca3af] group-focus-within:text-[#111111] transition-colors w-4 h-4" />
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full h-14 pl-12 pr-6 bg-[#f9fafb] border border-transparent rounded-full text-sm font-medium text-[#111111] placeholder:text-[#9ca3af] focus:bg-white focus:border-[#111111] focus:outline-none transition-all"
                                        placeholder="name@company.com"
                                        required
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading || !email}
                                className="w-full h-14 bg-[#111111] text-white rounded-full text-[13px] font-semibold flex items-center justify-center gap-3 shadow-md hover:bg-[#2d2d2d] active:scale-[0.98] transition-all disabled:opacity-50"
                            >
                                {loading ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <>
                                        Send Recovery Link <ArrowRight size={18} />
                                    </>
                                )}
                            </button>
                        </form>
                    </motion.div>
                ) : (
                    <motion.div
                        key="success"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center py-4"
                    >
                        <div className="w-20 h-20 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center mx-auto mb-8">
                            <CheckCircle size={40} className="text-emerald-500" strokeWidth={1.5} />
                        </div>
                        <h2 className="text-3xl font-semibold text-[#111111] tracking-tight mb-4">Email Dispatched</h2>
                        <p className="text-[#6b7280] text-sm font-medium leading-relaxed mb-10 px-4">
                            We've sent a recovery link to <span className="text-[#111111] font-bold">{email}</span>. Please check your inbox and follow the instructions.
                        </p>
                        <Link
                            to="/admin/login"
                            className="w-full h-14 bg-[#111111] text-white rounded-full text-[13px] font-semibold flex items-center justify-center gap-3 shadow-md hover:bg-[#2d2d2d] active:scale-[0.98] transition-all"
                        >
                            Return to Login <ArrowRight size={18} />
                        </Link>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>

        <div className="mt-12 text-center">
            <p className="text-[10px] text-[#9ca3af] font-semibold tracking-widest uppercase mb-4">
                Estately Security Systems
            </p>
            <div className="flex justify-center gap-8 text-[#9ca3af]">
                <div className="w-1.5 h-1.5 rounded-full bg-[#e5e7eb]" />
                <div className="w-1.5 h-1.5 rounded-full bg-[#e5e7eb]" />
                <div className="w-1.5 h-1.5 rounded-full bg-[#e5e7eb]" />
            </div>
        </div>
      </motion.div>
    </div>
  );
}
