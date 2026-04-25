import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/components/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { motion } from "framer-motion";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Globe,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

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
        title: "Login successful",
        description: `Welcome back, ${admin.name}!`,
      });

      if (admin.role === "superadmin") {
        navigate("/admin/approvals");
      } else {
        navigate("/admin/dashboard");
      }
    } catch (error: any) {
      const errorMessage =
        error.response?.data?.message || "Login failed. Please try again.";
      toast({
        title: "Login failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{
        background:
          "radial-gradient(ellipse at 30% 20%, hsla(38,55%,60%,0.10) 0%, transparent 55%), radial-gradient(ellipse at 80% 80%, hsla(38,30%,90%,0.25) 0%, transparent 55%), hsl(42,30%,97%)",
      }}
    >
      {/* Subtle decorative lines */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-[20%] w-px h-full bg-gradient-to-b from-transparent via-border to-transparent opacity-60" />
        <div className="absolute top-0 right-[20%] w-px h-full bg-gradient-to-b from-transparent via-border to-transparent opacity-60" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md z-10 px-4"
      >
        {/* Logo block */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 shadow-lg shadow-amber-400/20 mb-5">
            <Globe className="text-white w-7 h-7" />
          </div>
          <h1 className="font-serif text-3xl font-bold text-foreground tracking-tight">
            Estate Luxe{" "}
            <span
              style={{ color: "hsl(38,55%,48%)" }}
            >
              Glow
            </span>
          </h1>
          <p className="font-sans text-[0.6rem] uppercase tracking-[0.35em] text-muted-foreground mt-2 font-semibold">
            Management Suite
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-border shadow-[0_8px_40px_rgba(0,0,0,0.07)] p-8 relative overflow-hidden">
          {/* Top gold accent line */}
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-amber-400 via-amber-500 to-amber-300 rounded-t-2xl" />

          {/* Subtle background decoration */}
          <div className="absolute top-0 right-0 p-5 opacity-[0.04] pointer-events-none">
            <ShieldCheck className="w-28 h-28 text-foreground" />
          </div>

          <div className="relative">
            <h2 className="font-serif text-2xl font-semibold text-foreground mb-1">
              Welcome Back
            </h2>
            <p className="text-sm text-muted-foreground mb-8">
              Authorized access only.
            </p>

            <form onSubmit={handleLogin} className="space-y-5">
              {/* Email */}
              <div className="space-y-1.5 group">
                <label className="block font-sans text-[0.65rem] font-bold uppercase tracking-widest text-muted-foreground">
                  Corporate Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50 group-focus-within:text-amber-500 transition-colors" />
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@company.com"
                    required
                    disabled={loading}
                    className="pl-10 h-12 bg-muted/40 border-border text-foreground placeholder:text-muted-foreground/60 focus:ring-amber-400/30 focus:border-amber-400/60 transition-all"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="space-y-1.5 group">
                <div className="flex items-center justify-between">
                  <label className="block font-sans text-[0.65rem] font-bold uppercase tracking-widest text-muted-foreground">
                    Password
                  </label>
                  <Link
                    to="/admin/forgot-password"
                    className="text-[0.65rem] font-bold uppercase tracking-wide transition-colors"
                    style={{ color: "hsl(38,55%,48%)" }}
                  >
                    Lost Access?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50 group-focus-within:text-amber-500 transition-colors" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    disabled={loading}
                    className="pl-10 pr-10 h-12 bg-muted/40 border-border text-foreground focus:ring-amber-400/30 focus:border-amber-400/60 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground/50 hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Submit */}
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl mt-2 font-sans font-bold text-sm uppercase tracking-widest flex items-center justify-center gap-2 transition-all hover:scale-[1.01] shadow-md"
                style={{
                  background: "hsl(38,55%,48%)",
                  color: "#fff",
                  boxShadow: "0 4px 20px hsla(38,55%,48%,0.30)",
                }}
              >
                {loading ? "Authenticating…" : (
                  <>
                    Enter Workspace <ArrowRight size={15} />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-7 pt-7 border-t border-border text-center">
              <p className="text-sm text-muted-foreground">
                New enterprise?{" "}
                <Link
                  to="/admin/signup"
                  className="font-semibold hover:underline underline-offset-4 transition-colors"
                  style={{ color: "hsl(38,55%,48%)" }}
                >
                  Register Company
                </Link>
              </p>
            </div>
          </div>
        </div>

        <p className="mt-8 text-center font-sans text-[0.6rem] uppercase tracking-[0.35em] text-muted-foreground/50">
          Encrypted Session · Premium Series 2026
        </p>
      </motion.div>
    </div>
  );
}
