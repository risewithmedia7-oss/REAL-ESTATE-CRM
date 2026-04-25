import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Mail, Lock, AlertCircle, Eye, EyeOff, ShieldCheck } from "lucide-react";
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
      // 1. Try Admin Login first (to catch Super Admins)
      try {
        const admin = await adminLogin(email, password);
        toast({
          title: "Admin Login Successful",
          description: `Welcome back, ${admin.name}!`,
        });
        
        if (admin.role === 'superadmin') {
          navigate("/admin/approvals");
        } else {
          navigate("/admin/dashboard");
        }
        return; // Success, stop here
      } catch (adminErr: any) {
        // If not an admin, proceed to try User Login
        if (adminErr.response?.status === 401 || adminErr.response?.status === 404) {
          // Fallback to user login
        } else {
          throw adminErr; // Other error (e.g. server down)
        }
      }

      // 2. Try Normal User Login
      await userLogin(email, password);
      toast({
        title: "Login Successful",
        description: "Welcome to Estate Luxe Glow!",
      });
      navigate("/customer/dashboard");
      
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        if (!err.response) {
          setError("Cannot connect to server. Make sure backend is running on port 5000.");
        } else if (err.response.status === 429) {
          setError("Too many login attempts. Please wait a few minutes and try again.");
        } else {
          setError(err.response.data?.message || "Login failed. Please check your credentials.");
        }
      } else {
        setError("Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen page-gradient-bg flex items-center justify-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="glass-panel-strong rounded-sm p-8">
          <div className="flex justify-center mb-4">
             <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                <ShieldCheck size={24} />
             </div>
          </div>
          
          <h1 className="font-serif text-3xl font-bold text-foreground text-center mb-2">
            Sign In
          </h1>
          <p className="font-sans text-sm text-muted-foreground text-center mb-8">
            Access your account to manage properties and inquiries
          </p>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-sm flex items-start gap-3">
              <AlertCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
              <p className="font-sans text-sm text-red-400">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-sm font-sans text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-primary transition"
              />
            </div>

            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                required
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full pl-10 pr-10 py-3 bg-muted/50 border border-border rounded-sm font-sans text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-primary transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-primary text-primary-foreground font-sans text-sm uppercase tracking-widest font-medium rounded-sm transition-all duration-300 hover:shadow-lg hover:shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>

            <Link
              to="/forgot-password"
              className="mt-2 block text-sm text-muted-foreground hover:text-foreground transition-colors text-center"
            >
              Forgot password?
            </Link>
          </form>

          <div className="mt-6 pt-6 border-t border-border">
            <p className="font-sans text-sm text-muted-foreground text-center">
              Don't have an account?{" "}
              <Link to="/register" className="text-primary hover:text-primary/80 font-medium">
                Create one
              </Link>
            </p>
          </div>

          <div className="mt-4">
            <Link to="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors text-center block">
              {"<- Back to Home"}
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default UserLogin;
