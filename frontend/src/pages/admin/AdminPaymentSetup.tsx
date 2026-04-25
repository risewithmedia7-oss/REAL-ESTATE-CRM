import { useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, CheckCircle, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import apiClient from '@/lib/api';
import { useAuth } from '@/components/AuthContext';
import { useToast } from '@/components/ui/use-toast';

// To use Razorpay, we normally load the script.
const RAZORPAY_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

export default function AdminPaymentSetup() {
  const { admin } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const loadScript = (src: string) => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = src;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePayment = async () => {
    setLoading(true);
    
    try {
      const res = await loadScript(RAZORPAY_SCRIPT);
      if (!res) {
        toast({ title: 'Error', description: 'Failed to load Razorpay SDK', variant: 'destructive' });
        return;
      }

      // 1. Create order on backend
      const { data: orderData } = await apiClient.post('/payments/create-order', {
        amount: 4999, // INR 4,999.00
        companyId: admin?.companyId
      });

      // 2. Open Razorpay Checkout
      const options = {
        key: 'rzp_test_ShHsp11tIcfjHK',
        amount: orderData.data.amount,
        currency: orderData.data.currency,
        name: 'Estate Luxe Glow',
        description: 'SaaS CRM Subscription',
        order_id: orderData.data.orderId,
        handler: async function (response: any) {
          // 3. Verify payment on backend
          try {
            await apiClient.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              companyId: admin?.companyId
            });

            // 4. Update local state to unlock CRM
            const storedAdmin = JSON.parse(localStorage.getItem('adminUser') || '{}');
            if (storedAdmin.company) {
              storedAdmin.company.isActive = true;
              localStorage.setItem('adminUser', JSON.stringify(storedAdmin));
            }

            toast({ title: 'Payment Successful', description: 'Your CRM is now active!' });
            window.location.href = '/admin/dashboard';
          } catch (err) {
            toast({ title: 'Verification Failed', description: 'Please contact support', variant: 'destructive' });
          }
        },
        prefill: {
          name: admin?.name,
          email: admin?.email,
        },
        theme: {
          color: '#1a1a1a',
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      toast({ 
        title: 'Payment Error', 
        description: err.response?.data?.message || 'Failed to initialize payment',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-muted/30 flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white rounded-3xl border border-border shadow-xl overflow-hidden"
      >
        <div className="bg-foreground p-8 text-white text-center">
          <div className="h-16 w-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <CreditCard size={32} />
          </div>
          <h1 className="font-serif text-2xl font-bold mb-2">Activate Your CRM</h1>
          <p className="font-sans text-sm text-white/60">Complete your subscription to unlock all features</p>
        </div>

        <div className="p-8 space-y-6">
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="mt-1 h-5 w-5 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                <CheckCircle size={14} />
              </div>
              <p className="font-sans text-sm text-muted-foreground">Unlimited property listings & leads</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1 h-5 w-5 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                <CheckCircle size={14} />
              </div>
              <p className="font-sans text-sm text-muted-foreground">Multi-tenant agent management</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="mt-1 h-5 w-5 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                <CheckCircle size={14} />
              </div>
              <p className="font-sans text-sm text-muted-foreground">Advanced analytics & automated reports</p>
            </div>
          </div>

          <div className="bg-muted/50 rounded-2xl p-5 border border-border">
            <div className="flex justify-between items-center mb-1">
              <p className="font-sans text-sm font-medium text-foreground">Pro Plan</p>
              <p className="font-sans text-sm font-bold text-foreground">₹4,999/mo</p>
            </div>
            <p className="font-sans text-xs text-muted-foreground">Billed monthly. Cancel anytime.</p>
          </div>

          <button
            onClick={handlePayment}
            disabled={loading}
            className="w-full py-4 bg-foreground text-white font-sans text-sm font-bold uppercase tracking-widest rounded-xl hover:opacity-90 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : (
              <>
                Pay & Activate
                <ArrowRight size={18} />
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-2 text-[10px] text-muted-foreground font-sans">
            <ShieldCheck size={12} />
            Secure payment powered by Razorpay
          </div>
        </div>
      </motion.div>
    </div>
  );
}
