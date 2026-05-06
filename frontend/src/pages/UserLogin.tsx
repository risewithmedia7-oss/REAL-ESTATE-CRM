import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, AlertCircle, Eye, EyeOff, ArrowRight, Loader2, ChevronLeft } from "lucide-react";
import axios from "axios";
import { useUserAuth } from "@/components/UserAuthContext";
import { useAuth } from "@/components/AuthContext";
import { useToast } from "@/components/ui/use-toast";

const UserLogin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login: userLogin } = useUserAuth();
  const { login: adminLogin } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Try admin login first
      try {
        const admin = await adminLogin(email, password);
        toast({ title: "Welcome back", description: `Signed in as ${admin.name}.` });
        navigate(admin.role === "superadmin" ? "/admin/approvals" : "/admin/dashboard");
        return;
      } catch (adminErr: any) {
        if (adminErr.response?.status !== 401 && adminErr.response?.status !== 404) {
          throw adminErr;
        }
      }

      // Try user login
      await userLogin(email, password);
      toast({ title: "Welcome back", description: "Your collection is ready." });
      navigate("/customer/dashboard");
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(!err.response ? "Connection issue." : err.response.data?.message || "Invalid credentials.");
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#0B0F1A]">
      {/* Left: Image Panel */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=80"
          alt="Luxury interior"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[rgba(11,15,26,0.7)] to-transparent" />
        <div className="absolute bottom-12 left-12 z-10">
          <Link to="/" className="font-display text-3xl text-[#F5F0E8]">
            Estately<span className="text-[#C9A96E]">.</span>
          </Link>
          <p className="font-body text-sm text-[#8A8578] mt-2 max-w-xs">
            Access your private real estate portfolio and curated collection.
          </p>
        </div>
      </div>

      {/* Right: Form */}
      <div className="flex-1 flex items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[420px]"
        >
          <div className="mb-8">
            <Link to="/" className="inline-flex items-center gap-2 font-body text-sm text-[#8A8578] hover:text-[#C9A96E] transition-colors mb-8">
              <ChevronLeft size={16} /> Back to site
            </Link>
            <h1 className="font-display text-4xl text-[#F5F0E8] tracking-[-0.02em] mb-2">
              Welcome back
            </h1>
            <p className="font-body text-sm text-[#8A8578]">
              Sign in to access your account
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-[rgba(224,91,75,0.1)] border border-[rgba(224,91,75,0.3)] flex items-center gap-3">
              <AlertCircle size={16} className="text-[#E05B4B] shrink-0" />
              <p className="font-body text-[13px] text-[#E05B4B]">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label className="lux-label">Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A8578] w-4 h-4" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="lux-input-dark pl-11"
                  placeholder="name@email.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="lux-label">Password</label>
                <Link to="/forgot-password" className="font-body text-[11px] text-[#C9A96E] hover:underline">
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A8578] w-4 h-4" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="lux-input-dark pl-11 pr-11"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#8A8578] hover:text-[#F5F0E8] transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full justify-center mt-2"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>Sign In <ArrowRight size={16} /></>
              )}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-[rgba(201,169,110,0.1)] text-center">
            <p className="font-body text-sm text-[#8A8578]">
              New to Estately?{" "}
              <Link to="/register" className="text-[#C9A96E] hover:underline font-500">
                Create account
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default UserLogin;
