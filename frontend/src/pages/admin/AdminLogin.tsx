import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/components/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { motion } from "framer-motion";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2, ChevronLeft } from "lucide-react";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const admin = await login(email, password);
      toast({
        title: "Access Granted",
        description: `Welcome back, ${admin.name}.`,
      });
      if (admin.role === "superadmin") {
        navigate("/admin/approvals");
      } else {
        navigate("/admin/dashboard");
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Login failed. Please try again.";
      toast({
        title: "Authentication Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#0B0F1A]">
      {/* Left: Form */}
      <div className="flex-1 flex items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-[420px]"
        >
          <Link to="/" className="inline-flex items-center gap-2 font-body text-sm text-[#8A8578] hover:text-[#C9A96E] mb-12 transition-colors">
            <ChevronLeft size={16} /> Return to site
          </Link>

          <div className="mb-12">
            <span className="section-label mb-4">Workspace Access</span>
            <h1 className="font-display text-4xl text-[#F5F0E8] tracking-[-0.02em] mb-2">
              Enter workspace
            </h1>
            <p className="font-body text-sm text-[#8A8578]">
              Authenticate with your broker credentials
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <label className="lux-label">Work Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#8A8578] w-4 h-4" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="lux-input-dark pl-11"
                  placeholder="name@company.com"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="lux-label">Password</label>
                <Link to="/admin/forgot-password" className="font-body text-[11px] text-[#C9A96E] hover:underline">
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
              className="btn-primary w-full justify-center"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Sign In <ArrowRight size={14} /></>}
            </button>
          </form>

          <div className="mt-10 pt-6 border-t border-[rgba(201,169,110,0.1)] flex items-center justify-between">
            <p className="font-body text-[12px] text-[#8A8578]">No account?</p>
            <Link to="/admin/signup" className="font-body text-[12px] text-[#C9A96E] hover:underline">
              Register Agency
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Right: Visual */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=2070"
          alt="Luxury property"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-[rgba(11,15,26,0.6)] to-transparent" />
        <div className="absolute bottom-12 right-12 text-right z-10">
          <h2 className="font-display text-5xl font-300 text-[#F5F0E8] tracking-[-0.02em] mb-2">
            Perspective driven
          </h2>
          <p className="font-body text-sm text-[#C9A96E] uppercase tracking-[0.2em]">Global Luxury CRM</p>
        </div>
      </div>
    </div>
  );
}
