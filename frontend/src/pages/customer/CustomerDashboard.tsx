import { memo } from 'react';
import { Building2, Calendar, FileText, Heart, TrendingUp, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

const KPICard = memo(({ icon: Icon, label, value, sub }: any) => {
  return (
    <div className="bg-surface border border-border p-6 rounded-xl hover:shadow-sm transition-all duration-300 group flex flex-col gap-5">
      <div className="flex justify-between items-start">
        <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-gold-soft transition-colors duration-300 group-hover:bg-gold">
          <Icon size={18} strokeWidth={1.5} className="text-gold group-hover:text-white transition-colors" />
        </div>
        {sub && <span className="text-[10px] font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-md uppercase tracking-wider">{sub}</span>}
      </div>
      <div>
        <p className="text-xs font-semibold text-secondary-lux uppercase tracking-wider mb-1">{label}</p>
        <p className="font-display text-3xl font-bold text-primary-lux">{value}</p>
      </div>
    </div>
  );
});
KPICard.displayName = 'KPICard';

export default function CustomerDashboard() {
  return (
    <div className="space-y-12 pb-20">
      <header className="flex flex-col gap-2">
        <p className="eyebrow">Personal Portfolio</p>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-lux leading-tight">
          Welcome back, Sarah
        </h1>
      </header>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard icon={Heart}       label="Saved Properties" value="3" />
        <KPICard icon={Calendar}    label="Upcoming Visits"  value="1" sub="Tomorrow" />
        <KPICard icon={TrendingUp}  label="Active Deals"     value="1" sub="In Negotiation" />
        <KPICard icon={FileText}    label="Documents"        value="2" sub="Action needed" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Main Content */}
        <div className="lg:col-span-8 space-y-12">
          
          {/* Active Engagement */}
          <section className="space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h2 className="font-display text-xl font-bold text-primary-lux">Active Engagement</h2>
              <button className="text-xs font-semibold text-gold uppercase tracking-wider flex items-center gap-1 group">
                Full Details <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
            
            <div className="bg-surface border border-border rounded-xl p-8 shadow-xs space-y-10">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                <div className="space-y-3">
                  <h3 className="font-display text-3xl font-bold text-primary-lux">The Azure Penthouse</h3>
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-surface-soft border border-border rounded-md w-fit">
                    <Building2 size={14} className="text-gold" />
                    <p className="text-xs font-medium text-secondary-lux uppercase tracking-wider">Downtown Financial District</p>
                  </div>
                </div>
                <div className="px-4 py-2 border border-gold-light bg-gold-bg text-gold text-xs font-bold uppercase tracking-wider rounded-md">
                  Negotiation Stage
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex justify-between text-xs font-semibold text-secondary-lux uppercase tracking-wider">
                  <span>Acquisition Progress</span>
                  <span className="text-gold">60%</span>
                </div>
                <div className="h-1.5 bg-surface-soft rounded-full overflow-hidden relative border border-border">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: "60%" }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="absolute top-0 left-0 h-full bg-gold rounded-full"
                  />
                </div>
                <div className="flex justify-between text-[10px] font-bold text-muted-lux uppercase tracking-widest pt-1">
                  <span>Offer Submitted</span>
                  <span className="text-primary-lux">Liaison Response</span>
                  <span>Final Closing</span>
                </div>
              </div>
            </div>
          </section>

          {/* Curated Recommendations */}
          <section className="space-y-6">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h2 className="font-display text-xl font-bold text-primary-lux">Curated Recommendations</h2>
              <button className="text-xs font-semibold text-gold uppercase tracking-wider flex items-center gap-1 group">
                Browse All <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { title: 'Lakeside Villa', price: '₹4.5 Cr', img: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80' },
                { title: 'Modern Duplex', price: '₹3.2 Cr', img: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80' }
              ].map((prop, i) => (
                <div key={i} className="group bg-surface border border-border rounded-xl overflow-hidden cursor-pointer hover:shadow-sm transition-all duration-300">
                  <div className="aspect-[16/9] overflow-hidden bg-surface-soft">
                    <img src={prop.img} alt={prop.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  </div>
                  <div className="p-5 flex justify-between items-center">
                    <div>
                      <p className="text-xs font-semibold text-secondary-lux uppercase tracking-wider mb-1">{prop.title}</p>
                      <p className="font-display text-xl font-bold text-primary-lux">{prop.price}</p>
                    </div>
                    <div className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-secondary-lux group-hover:border-gold group-hover:text-gold transition-colors">
                      <ChevronRight size={14} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-8">
          
          <section className="bg-surface border border-border rounded-xl p-8 shadow-xs space-y-8">
            <h2 className="font-display text-lg font-bold text-primary-lux border-b border-border pb-4">Dedicated Liaison</h2>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl bg-gold-bg border border-gold-light flex items-center justify-center text-gold font-display text-xl font-bold">
                JD
              </div>
              <div>
                <p className="font-display text-lg font-bold text-primary-lux">John Doe</p>
                <p className="text-xs font-medium text-secondary-lux uppercase tracking-wider mt-0.5">Senior Advisor</p>
              </div>
            </div>
            <div className="space-y-3 pt-2">
              <button className="btn btn-primary w-full">
                Direct Inquiry
              </button>
              <button className="btn btn-secondary w-full">
                Schedule Call
              </button>
            </div>
          </section>

          <section className="bg-surface border border-border rounded-xl p-8 shadow-xs space-y-6">
            <h2 className="font-display text-lg font-bold text-primary-lux border-b border-border pb-4">Liaison Schedule</h2>
            <div className="space-y-6">
              {[
                { title: 'Site Visit: Azure Penthouse', date: 'Tomorrow, 10:00 AM', status: 'Upcoming' },
                { title: 'Acquisition Document Signing', date: 'Oct 28, 2023', status: 'Pending' }
              ].map((item, i) => (
                <div key={i} className="flex gap-4 group">
                  <div className="flex flex-col items-center shrink-0 pt-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-gold shrink-0" />
                    {i === 0 && <div className="w-px h-full bg-border mt-2" />}
                  </div>
                  <div className="pb-4">
                    <p className="text-sm font-semibold text-primary-lux mb-1">{item.title}</p>
                    <p className="text-xs text-secondary-lux font-medium">{item.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
