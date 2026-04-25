import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { User, Mail, Phone, Lock, AlertCircle, CheckCircle } from "lucide-react";
import axios from "axios";
import { useUserAuth } from "@/components/UserAuthContext";

const UserRegister = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const { register } = useUserAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await register(
        formData.name,
        formData.email,
        formData.phone,
        formData.password,
        formData.confirmPassword
      );
      setSuccess(true);
      setTimeout(() => navigate("/customer/dashboard"), 2000);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Registration failed. Please try again.");
      } else {
        setError("Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen page-gradient-bg flex items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <CheckCircle size={64} className="mx-auto text-primary mb-4" />
          <h2 className="font-serif text-3xl font-bold text-foreground mb-2">
            Registration Successful
          </h2>
          <p className="font-sans text-muted-foreground">
            Redirecting you to browse properties...
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen page-gradient-bg flex items-center justify-center px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="glass-panel-strong rounded-sm p-8">
          <h1 className="font-serif text-3xl font-bold text-foreground text-center mb-2">
            Create Account
          </h1>
          <p className="font-sans text-sm text-muted-foreground text-center mb-8">
            Join us to explore luxury properties and book consultations
          </p>

          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-sm flex items-start gap-3">
              <AlertCircle size={18} className="text-red-500 flex-shrink-0 mt-0.5" />
              <p className="font-sans text-sm text-red-400">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                required
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Full Name"
                className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-sm font-sans text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-primary transition"
              />
            </div>

            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                required
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Email Address"
                className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-sm font-sans text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-primary transition"
              />
            </div>

            <div className="relative">
              <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                required
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Phone Number"
                className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-sm font-sans text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-primary transition"
              />
            </div>

            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                required
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Password"
                className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-sm font-sans text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-primary transition"
              />
            </div>

            <div className="relative">
              <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                required
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm Password"
                className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-sm font-sans text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-primary transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-primary text-primary-foreground font-sans text-sm uppercase tracking-widest font-medium rounded-sm transition-all duration-300 hover:shadow-lg hover:shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed mt-6"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-border">
            <p className="font-sans text-sm text-muted-foreground text-center">
              Already have an account?{" "}
              <Link to="/login" className="text-primary hover:text-primary/80 font-medium">
                Sign in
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

export default UserRegister;

