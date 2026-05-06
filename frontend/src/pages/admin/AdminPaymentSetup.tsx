import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, CheckCircle, ShieldCheck, ArrowRight, Loader2, Sparkles, Zap, Globe, Lock } from 'lucide-react';
import apiClient from '@/lib/api';
import { useAuth } from '@/components/AuthContext';
import { useToast } from '@/components/ui/use-toast';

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
        toast({ title: 'PROTOCOL_ERROR', description: 'Failed to initialize encryption layer (Razorpay SDK)', variant: 'destructive' });
        return;
      }

      const { data: orderData } = await apiClient.post('/payments/create-order', {
        amount: 4999,
        companyId: admin?.companyId
      });

      const options = {
        key: 'rzp_test_ShHsp11tIcfjHK',
        amount: orderData.data.amount,
        currency: orderData.data.currency,
        name: 'ESTATE LUXE GLOW',
        description: 'PROTOCOL_ACTIVATION_SUBSCRIPTION',
        order_id: orderData.data.orderId,
        handler: async function (response: any) {
          try {
            await apiClient.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              companyId: admin?.companyId
            });

            const storedAdmin = JSON.parse(localStorage.getItem('adminUser') || '{}');
            if (storedAdmin.company) {
              storedAdmin.company.isActive = true;
              localStorage.setItem('adminUser', JSON.stringify(storedAdmin));
            }

            toast({ title: 'PROTOCOL_ACTIVE', description: 'Nexus synchronization established. Welcome to the elite tier.' });
            window.location.href = '/admin/dashboard';
          } catch (err) {
            toast({ title: 'VERIFICATION_FAILURE', description: 'Security audit failed. Contact Nexus support.', variant: 'destructive' });
          }
        },
        prefill: {
          name: admin?.name,
          email: admin?.email,
        },
        theme: {
          color: '#000000',
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      toast({ 
        title: 'INITIALIZATION_FAILED', 
        description: err.response?.data?.message || 'Transaction handshake aborted.',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-8 overflow-hidden relative">
      {/* Cinematic Atmosphere */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-accent/10 blur-[150px] rounded-full -mr-64 -mt-64 animate-pulse" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-accent/5 blur-[150px] rounded-full -ml-64 -mb-64" />
      
      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-4xl w-full grid grid-cols-1 md:grid-cols-2 rounded-[3rem] border border-white/5 overflow-hidden relative z-10 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]"
      >
        {/* Visual Brand Side */}
        <div className="bg-zinc-900/50 backdrop-blur-3xl p-16 text-white flex flex-col justify-between relative overflow-hidden border-r border-white/5">
          <div className="space-y-12 relative z-10">
            <div className="w-20 h-20 rounded-[2rem] bg-zinc-950 border border-white/10 flex items-center justify-center shadow-2xl group transition-transform duration-700 hover:scale-110">
              <Sparkles size={32} className="text-accent" />
            </div>
            <div className="space-y-6">
              <h1 className="font-serif text-5xl leading-tight tracking-tighter text-white">
                Nexus<br />
                <span className="italic text-accent">Evolution</span>
              </h1>
              <p className="ui-label text-[10px] text-white/20 tracking-[0.4em] uppercase font-bold">Activate core protocol synchronization</p>
            </div>
          </div>

          <div className="space-y-8 relative z-10 pt-16">
            {[
              { icon: Zap, text: 'Massive Records Sync' },
              { icon: Globe, text: 'Multi-Tenant Isolation' },
              { icon: ShieldCheck, text: 'Encrypted Logistics' }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + (i * 0.1), duration: 0.8 }}
                className="flex items-center gap-5 text-white/40"
              >
                <div className="w-10 h-10 rounded-[24px] bg-zinc-950 border border-white/5 flex items-center justify-center text-accent">
                  <feature.icon size={16} strokeWidth={1.5} />
                </div>
                <span className="ui-label text-[10px] font-bold tracking-[0.3em] uppercase">{feature.text}</span>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Action Side */}
        <div className="p-16 flex flex-col justify-center bg-zinc-950/80 backdrop-blur-3xl">
          <div className="space-y-12">
            <div className="space-y-4">
              <h4 className="ui-label text-[10px] tracking-[0.4em] text-white/20 uppercase font-bold ml-2">Selected Protocol</h4>
              <div className="luxury-card p-8 bg-zinc-900/50 border-white/5 flex justify-between items-end group hover:border-accent/30 transition-all duration-700">
                <div className="space-y-2">
                  <p className="font-serif text-2xl text-white">Elite Tier</p>
                  <p className="ui-label text-[9px] text-white/20 tracking-[0.3em] uppercase font-bold">Monthly Billing Cycle</p>
                </div>
                <div className="text-right space-y-1">
                  <p className="font-serif text-4xl text-white tracking-tighter">₹4,999</p>
                  <p className="ui-label text-[9px] text-accent font-bold tracking-[0.3em] uppercase">Billed_INR</p>
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <p className="ui-label text-[10px] text-white/10 leading-relaxed tracking-[0.3em] uppercase font-bold">
                By proceeding, you authorize the initialization of transactional protocols. Data sovereignty retained.
              </p>
              
              <button
                onClick={handlePayment}
                disabled={loading}
                className="luxury-button w-full h-20 text-[11px] flex items-center justify-center gap-5 disabled:opacity-20"
              >
                {loading ? <Loader2 className="animate-spin" size={24} /> : (
                  <>
                    INITIALIZE PAYMENT
                    <ArrowRight size={20} className="group-hover:translate-x-2 transition-transform duration-700" />
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-col items-center gap-6 pt-6">
              <div className="flex items-center gap-4 text-white/10">
                <Lock size={14} />
                <span className="ui-label text-[9px] tracking-[0.3em] uppercase font-bold">AES_256_SECURED_BY_RAZORPAY</span>
              </div>
              <div className="flex gap-8 opacity-20 text-white">
                <CreditCard size={24} strokeWidth={1.5} />
                <Globe size={24} strokeWidth={1.5} />
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
