import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { motion } from 'framer-motion';
import { AlertCircle, Eye, EyeOff, CheckCircle } from 'lucide-react';
import axios from 'axios';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { authAPI } from '@/lib/api';

interface FormData {
  companyName: string;
  companyEmail: string;
  phoneNumber: string;
  adminName: string;
  adminEmail: string;
  adminPassword: string;
  confirmPassword: string;
}

interface Errors {
  [key: string]: string;
}

const CompanySignup = () => {
  const [formData, setFormData] = useState<FormData>({
    companyName: '',
    companyEmail: '',
    phoneNumber: '',
    adminName: '',
    adminEmail: '',
    adminPassword: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState<Errors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [apiError, setApiError] = useState('');
  
  const navigate = useNavigate();

  // Validation Logic
  const validateForm = (): boolean => {
    const newErrors: Errors = {};

    // Company Name
    if (!formData.companyName.trim()) {
      newErrors.companyName = 'Company name is required';
    }

    // Company Email
    if (!formData.companyEmail.trim()) {
      newErrors.companyEmail = 'Company email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.companyEmail)) {
      newErrors.companyEmail = 'Please enter a valid company email';
    }

    // Phone Number
    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
    }

    // Admin Name
    if (!formData.adminName.trim()) {
      newErrors.adminName = 'Admin name is required';
    }

    // Admin Email
    if (!formData.adminEmail.trim()) {
      newErrors.adminEmail = 'Admin email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.adminEmail)) {
      newErrors.adminEmail = 'Please enter a valid admin email';
    }

    // Password
    if (!formData.adminPassword) {
      newErrors.adminPassword = 'Password is required';
    } else if (formData.adminPassword.length < 6) {
      newErrors.adminPassword = 'Password must be at least 6 characters';
    }

    // Confirm Password
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.adminPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError('');
    setSuccessMessage('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const response = await authAPI.signupCompany({
        companyName: formData.companyName,
        companyEmail: formData.companyEmail,
        phoneNumber: formData.phoneNumber,
        adminName: formData.adminName,
        adminEmail: formData.adminEmail,
        adminPassword: formData.adminPassword,
      });

      // Store JWT token and user info
      const { token, admin, company } = response.data;
      
      localStorage.setItem('adminToken', token);
      localStorage.setItem('adminUser', JSON.stringify({
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        companyId: company.id,
      }));

      setSuccessMessage('Company registered successfully! Redirecting...');
      
      // Redirect to admin dashboard after 2 seconds
      setTimeout(() => {
        navigate('/admin/dashboard');
      }, 2000);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const validationMessage = err.response?.data?.errors?.[0]?.message;
        const serverMessage = err.response?.data?.message;
        const message =
          validationMessage ||
          serverMessage ||
          (err.request
            ? 'Cannot connect to server. Make sure backend is running on port 5000.'
            : 'Registration failed. Please try again.');
        setApiError(message);
      } else {
        setApiError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800 px-4 py-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl"
      >
        <Card className="p-8 bg-slate-800 border-slate-700 backdrop-blur-md bg-opacity-80">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">Create Your Company CRM</h1>
            <p className="text-slate-400">Set up your company and admin account to get started</p>
          </div>

          {/* Success Message */}
          {successMessage && (
            <Alert className="mb-6 border-green-500 bg-green-950">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <AlertDescription className="text-green-200">{successMessage}</AlertDescription>
            </Alert>
          )}

          {/* Error Message */}
          {apiError && (
            <Alert className="mb-6 border-red-500 bg-red-950">
              <AlertCircle className="h-4 w-4 text-red-500" />
              <AlertDescription className="text-red-200">{apiError}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Company Information Section */}
            <div className="border-b border-slate-600 pb-6">
              <h2 className="text-lg font-semibold text-white mb-4">Company Information</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Company Name */}
                <div className="md:col-span-1">
                  <Label htmlFor="companyName" className="text-slate-300">
                    Company Name
                  </Label>
                  <Input
                    id="companyName"
                    name="companyName"
                    type="text"
                    value={formData.companyName}
                    onChange={handleInputChange}
                    placeholder="Your Company Inc."
                    className={`bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 ${
                      errors.companyName ? 'border-red-500' : ''
                    }`}
                  />
                  {errors.companyName && (
                    <p className="text-red-400 text-sm mt-1">{errors.companyName}</p>
                  )}
                </div>

                {/* Company Email */}
                <div className="md:col-span-1">
                  <Label htmlFor="companyEmail" className="text-slate-300">
                    Company Email
                  </Label>
                  <Input
                    id="companyEmail"
                    name="companyEmail"
                    type="email"
                    value={formData.companyEmail}
                    onChange={handleInputChange}
                    placeholder="company@example.com"
                    className={`bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 ${
                      errors.companyEmail ? 'border-red-500' : ''
                    }`}
                  />
                  {errors.companyEmail && (
                    <p className="text-red-400 text-sm mt-1">{errors.companyEmail}</p>
                  )}
                </div>

                {/* Phone Number */}
                <div className="md:col-span-2">
                  <Label htmlFor="phoneNumber" className="text-slate-300">
                    Phone Number
                  </Label>
                  <Input
                    id="phoneNumber"
                    name="phoneNumber"
                    type="tel"
                    value={formData.phoneNumber}
                    onChange={handleInputChange}
                    placeholder="+1 (555) 123-4567"
                    className={`bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 ${
                      errors.phoneNumber ? 'border-red-500' : ''
                    }`}
                  />
                  {errors.phoneNumber && (
                    <p className="text-red-400 text-sm mt-1">{errors.phoneNumber}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Admin Account Section */}
            <div className="pb-6">
              <h2 className="text-lg font-semibold text-white mb-4">Admin Account</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Admin Name */}
                <div className="md:col-span-1">
                  <Label htmlFor="adminName" className="text-slate-300">
                    Admin Name
                  </Label>
                  <Input
                    id="adminName"
                    name="adminName"
                    type="text"
                    value={formData.adminName}
                    onChange={handleInputChange}
                    placeholder="John Doe"
                    className={`bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 ${
                      errors.adminName ? 'border-red-500' : ''
                    }`}
                  />
                  {errors.adminName && (
                    <p className="text-red-400 text-sm mt-1">{errors.adminName}</p>
                  )}
                </div>

                {/* Admin Email */}
                <div className="md:col-span-1">
                  <Label htmlFor="adminEmail" className="text-slate-300">
                    Admin Email
                  </Label>
                  <Input
                    id="adminEmail"
                    name="adminEmail"
                    type="email"
                    value={formData.adminEmail}
                    onChange={handleInputChange}
                    placeholder="admin@company.com"
                    className={`bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 ${
                      errors.adminEmail ? 'border-red-500' : ''
                    }`}
                  />
                  {errors.adminEmail && (
                    <p className="text-red-400 text-sm mt-1">{errors.adminEmail}</p>
                  )}
                </div>

                {/* Password */}
                <div className="md:col-span-1">
                  <Label htmlFor="adminPassword" className="text-slate-300">
                    Password
                  </Label>
                  <div className="relative">
                    <Input
                      id="adminPassword"
                      name="adminPassword"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.adminPassword}
                      onChange={handleInputChange}
                      placeholder="Minimum 6 characters"
                      className={`bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 pr-12 ${
                        errors.adminPassword ? 'border-red-500' : ''
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {errors.adminPassword && (
                    <p className="text-red-400 text-sm mt-1">{errors.adminPassword}</p>
                  )}
                </div>

                {/* Confirm Password */}
                <div className="md:col-span-1">
                  <Label htmlFor="confirmPassword" className="text-slate-300">
                    Confirm Password
                  </Label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      placeholder="Re-enter your password"
                      className={`bg-slate-700 border-slate-600 text-white placeholder:text-slate-500 pr-12 ${
                        errors.confirmPassword ? 'border-red-500' : ''
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition"
                    >
                      {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-red-400 text-sm mt-1">{errors.confirmPassword}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary/90 text-white py-2 text-lg font-semibold"
            >
              {loading ? 'Creating Company...' : 'Create Company & Admin Account'}
            </Button>
          </form>

          {/* Footer */}
          <div className="mt-6 text-center border-t border-slate-600 pt-6">
            <p className="text-slate-400 mb-2">
              Already have a company?
              <Link
                to="/admin/login"
                className="text-primary hover:text-primary/90 font-semibold ml-2 transition"
              >
                Login here
              </Link>
            </p>
          </div>
        </Card>

        {/* Additional Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-6 text-center text-slate-400 text-sm"
        >
          <p>✨ Experience a professional SaaS CRM built for real estate excellence</p>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default CompanySignup;
