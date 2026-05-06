import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { User, Mail, Phone, Lock, AlertCircle, CheckCircle, ChevronLeft, ArrowRight, Loader2 } from "lucide-react";
import axios from "axios";
import { useUserAuth } from "@/components/UserAuthContext";

const InputField = ({
  label,
  icon: Icon,
  type = "text",
  name,
  value,
  onChange,
  placeholder,
  required = false,
}: {
  label: string;
  icon: React.ElementType;
  type?: string;
  name: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
  required?: boolean;
}) => (
  <div className="space-y-2">
    <label htmlFor={name} className="text-[11px] font-bold text-[#6b7280] uppercase tracking-wider pl-4">
      {label}
    </label>
    <div className="relative group">
      <Icon
        size={16}
        strokeWidth={1.5}
        className="absolute left-5 top-1/2 -translate-y-1/2 text-[#9ca3af] group-focus-within:text-[#111111] transition-colors"
      />
      <input
        id={name}
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        className="w-full h-14 pl-12 pr-6 bg-[#f9fafb] border border-transparent rounded-full text-sm font-medium text-[#111111] placeholder:text-[#9ca3af] focus:bg-white focus:border-[#111111] focus:outline-none transition-all"
      />
    </div>
  </div>
);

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
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(formData.name, formData.email, formData.phone, formData.password, formData.confirmPassword);
      setSuccess(true);
      setTimeout(() => navigate("/customer/dashboard"), 2500);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Registration failed.");
      } else {
        setError("An unexpected error occurred.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f4f6f8] font-sans px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center space-y-8 max-w-sm"
        >
          <div className="w-20 h-20 bg-[#111111] rounded-[24px] flex items-center justify-center mx-auto text-white shadow-lg">
            <CheckCircle size={32} strokeWidth={1.5} />
          </div>
          <div className="space-y-3">
            <h2 className="text-3xl font-semibold text-[#111111] tracking-tight">Access Granted</h2>
            <p className="text-[#6b7280] text-sm font-medium">Welcome to the Estately private collection. Redirecting to your portal...</p>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-[#f4f6f8] font-sans px-6 py-12">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-white/50 blur-[120px] rounded-full pointer-events-none -mr-48 -mt-48" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#e5e7eb]/30 blur-[100px] rounded-full pointer-events-none -ml-24 -mb-24" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-[640px] z-10"
      >
        <div className="mb-8 flex justify-between items-center">
            <Link to="/" className="flex items-center gap-2 text-sm font-medium text-[#6b7280] hover:text-[#111111] transition-colors">
                <ChevronLeft size={16} />
                Back to explore
            </Link>
            <span className="text-[10px] text-[#9ca3af] font-semibold tracking-widest uppercase">New Membership</span>
        </div>

        <div className="bg-white rounded-[32px] shadow-sm border border-[#f3f4f6] p-10 md:p-14">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-semibold text-[#111111] tracking-tight mb-3">Join the Collection</h1>
            <p className="text-[#6b7280] text-sm font-medium">Create your private profile for exclusive estate access</p>
          </div>

          {error && (
            <div className="mb-8 p-4 bg-red-50 rounded-2xl flex items-center gap-3 border border-red-100">
              <AlertCircle size={18} className="text-red-500 shrink-0" />
              <p className="text-xs font-semibold text-red-600">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputField
                label="Full Name"
                icon={User}
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                required
              />
              <InputField
                label="Registry Email"
                icon={Mail}
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="name@email.com"
                required
              />
            </div>

            <InputField
              label="Contact Number"
              icon={Phone}
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+1 (555) 000-0000"
              required
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputField
                label="Create Cipher"
                icon={Lock}
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
              />
              <InputField
                label="Verify Cipher"
                icon={Lock}
                type="password"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                required
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full h-14 bg-[#111111] text-white rounded-full text-[13px] font-semibold flex items-center justify-center gap-3 shadow-md hover:bg-[#2d2d2d] active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    Initialize Membership <ArrowRight size={18} />
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="mt-10 pt-8 border-t border-[#f3f4f6] text-center">
            <p className="text-sm text-[#6b7280] font-medium">
              Already have a profile?{" "}
              <Link to="/login" className="text-[#111111] font-bold hover:underline">
                Sign in to portal
              </Link>
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center gap-4">
            <p className="text-[10px] text-[#9ca3af] font-bold uppercase tracking-[0.2em]">Estately Secure Enrollment</p>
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

export default UserRegister;
