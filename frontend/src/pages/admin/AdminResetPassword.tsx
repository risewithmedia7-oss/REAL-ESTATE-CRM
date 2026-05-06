import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { useToast } from "@/components/ui/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, ChevronLeft, ArrowRight, Loader2, ShieldCheck, CheckCircle, AlertCircle } from "lucide-react";
import axios from "axios";

export default function AdminResetPassword() {
  const [searchParams] = useSearchParams();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const token = searchParams.get("token");
  const email = searchParams.get("email");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast({
        title: "Validation Error",
        description: "Passwords do not match.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      await axios.post("http://localhost:5000/api/password/reset-password", {
        token,
        email,
        newPassword,
        confirmPassword,
      });

      setSubmitted(true);
      toast({
        title: "Password Updated",
        description: "Your password has been successfully reset.",
      });

      setTimeout(() => {
        navigate("/admin/login");
      }, 3000);
    } catch (error: unknown) {
      const errorMessage =
        axios.isAxiosError(error) && error.response?.data?.message
          ? error.response.data.message
          : "Password reset failed. Please try again.";

      toast({
        title: "Update Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!token || !email) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f6f8] px-6 font-sans">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white p-10 md:p-12 rounded-[32px] text-center shadow-sm border border-[#f3f4f6] max-w-[480px] w-full"
        >
          <div className="w-16 h-16 rounded-[20px] bg-red-50 flex items-center justify-center mx-auto mb-6">
            <AlertCircle size={32} className="text-red-500" strokeWidth={1.5} />
          </div>
          <h2 className="text-3xl font-semibold text-[#111111] tracking-tight mb-4">Invalid Link</h2>
          <p className="text-[#6b7280] text-sm font-medium mb-10 leading-relaxed px-4">
            The password reset link is invalid or has expired. Please request a new link from the recovery page.
          </p>

          <Link
            to="/admin/login"
            className="w-full h-14 bg-[#111111] text-white rounded-full text-[13px] font-semibold flex items-center justify-center gap-3 shadow-md hover:bg-[#2d2d2d] transition-all"
          >
            <ChevronLeft size={18} /> Return to Login
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#f4f6f8] font-sans px-6">
      {/* Decorative Atmosphere */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-white/50 blur-[120px] rounded-full pointer-events-none -mr-48 -mt-48" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#e5e7eb]/30 blur-[100px] rounded-full pointer-events-none -ml-24 -mb-24" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-[480px] z-10"
      >
        <AnimatePresence mode="wait">
          {!submitted ? (
            <motion.div
              key="reset"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="bg-white rounded-[32px] shadow-sm border border-[#f3f4f6] p-10 md:p-12"
            >
              <div className="text-center mb-10">
                <div className="w-16 h-16 bg-[#111111] rounded-[20px] flex items-center justify-center mx-auto mb-6 shadow-md">
                    <ShieldCheck className="text-white w-8 h-8" strokeWidth={1.5} />
                </div>
                <h1 className="text-3xl font-semibold text-[#111111] tracking-tight mb-2">New Password</h1>
                <p className="text-[#6b7280] text-sm font-medium">Create a strong password for your account</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                    <label className="text-[11px] font-bold text-[#6b7280] uppercase tracking-wider pl-4">New Password</label>
                    <div className="relative group">
                        <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-[#9ca3af] group-focus-within:text-[#111111] transition-colors w-4 h-4" />
                        <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            className="w-full h-14 pl-12 pr-6 bg-[#f9fafb] border border-transparent rounded-full text-sm font-medium text-[#111111] placeholder:text-[#9ca3af] focus:bg-white focus:border-[#111111] focus:outline-none transition-all"
                            placeholder="••••••••"
                            required
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-[11px] font-bold text-[#6b7280] uppercase tracking-wider pl-4">Confirm New Password</label>
                    <div className="relative group">
                        <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-[#9ca3af] group-focus-within:text-[#111111] transition-colors w-4 h-4" />
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full h-14 pl-12 pr-6 bg-[#f9fafb] border border-transparent rounded-full text-sm font-medium text-[#111111] placeholder:text-[#9ca3af] focus:bg-white focus:border-[#111111] focus:outline-none transition-all"
                            placeholder="••••••••"
                            required
                        />
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={loading || !newPassword || !confirmPassword}
                    className="w-full h-14 bg-[#111111] text-white rounded-full text-[13px] font-semibold flex items-center justify-center gap-3 shadow-md hover:bg-[#2d2d2d] active:scale-[0.98] transition-all disabled:opacity-50"
                >
                    {loading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                        <>
                            Reset Account Password <ArrowRight size={18} />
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
              className="bg-white rounded-[32px] shadow-sm border border-[#f3f4f6] p-10 md:p-14 text-center"
            >
              <div className="w-20 h-20 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center mx-auto mb-8">
                <CheckCircle size={40} className="text-emerald-500" strokeWidth={1.5} />
              </div>
              <h2 className="text-3xl font-semibold text-[#111111] tracking-tight mb-4">Password Updated</h2>
              <p className="text-[#6b7280] text-sm font-medium mb-10 px-4 leading-relaxed">
                Your password has been successfully reset. We're redirecting you back to the login portal.
              </p>
              <div className="w-full h-1.5 bg-[#f3f4f6] rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 3, ease: "linear" }}
                  className="h-full bg-[#111111]"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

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
