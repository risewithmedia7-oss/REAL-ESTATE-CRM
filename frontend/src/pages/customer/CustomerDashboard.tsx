import { memo } from 'react';
import { Building2, Calendar, FileText, Heart, TrendingUp } from 'lucide-react';
import PageHeader from '@/components/PageHeader';

const KPICard = memo(({ icon: Icon, label, value, sub, color = 'primary' }: any) => {
  const iconBg: Record<string, string> = {
    primary: 'bg-primary/8 text-primary',
    green:   'bg-emerald-50 text-emerald-600',
    amber:   'bg-amber-50 text-amber-600',
    blue:    'bg-blue-50 text-blue-600',
  };
  return (
    <div className="card p-5 flex items-center gap-4 hover:-translate-y-0.5 transition-transform duration-300">
      <div className={`p-3 rounded-2xl ${iconBg[color]}`}>
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold text-foreground">{value}</p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
    </div>
  );
});
KPICard.displayName = 'KPICard';

export default function CustomerDashboard() {
  // Mock data for the dashboard since we haven't built the customer analytics endpoint yet.
  // In a real scenario, this would be fetched via React Query based on the logged-in customer's ID.

  return (
    <div className="space-y-8 pb-10">
      <PageHeader 
        title="Welcome back, Sarah" 
        subtitle="Here is an overview of your real estate journey." 
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard icon={Heart}       label="Saved Properties" value="3" color="primary" />
        <KPICard icon={Calendar}    label="Upcoming Visits"  value="1" color="amber" sub="Tomorrow at 10 AM" />
        <KPICard icon={TrendingUp}  label="Active Deals"     value="1" color="green" sub="In Negotiation" />
        <KPICard icon={FileText}    label="Documents"        value="2" color="blue" sub="Action required" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <h2 className="text-lg font-semibold mb-4">Your Active Deal</h2>
            <div className="p-4 border border-border rounded-xl bg-muted/30">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-foreground text-lg">The Azure Penthouse</h3>
                  <p className="text-sm text-muted-foreground">Downtown Financial District</p>
                </div>
                <span className="px-3 py-1 bg-amber-100 text-amber-700 text-xs font-semibold rounded-full">
                  Negotiation
                </span>
              </div>
              
              {/* Progress Bar */}
              <div className="relative pt-6 pb-2">
                <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-muted">
                  <div style={{ width: "60%" }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-primary"></div>
                </div>
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Offer Submitted</span>
                  <span className="text-primary font-medium">Negotiating</span>
                  <span>Closing</span>
                </div>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold">Recommended for You</h2>
              <button className="text-sm text-primary hover:underline">View all</button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border border-border rounded-xl overflow-hidden group cursor-pointer">
                <div className="h-32 bg-muted relative overflow-hidden">
                  <img src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=500&q=80" alt="Property" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-3">
                  <p className="font-semibold text-sm truncate">Lakeside Villa</p>
                  <p className="text-primary font-medium text-sm">₹4.5 Cr</p>
                </div>
              </div>
              <div className="border border-border rounded-xl overflow-hidden group cursor-pointer">
                <div className="h-32 bg-muted relative overflow-hidden">
                  <img src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=500&q=80" alt="Property" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-3">
                  <p className="font-semibold text-sm truncate">Modern Duplex</p>
                  <p className="text-primary font-medium text-sm">₹3.2 Cr</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-6 bg-primary/5 border-primary/20">
            <h2 className="text-lg font-semibold mb-4">Your Agent</h2>
            <div className="flex items-center gap-4 mb-4">
              <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xl font-bold">
                JD
              </div>
              <div>
                <p className="font-semibold text-foreground">John Doe</p>
                <p className="text-xs text-muted-foreground">Senior Luxury Consultant</p>
              </div>
            </div>
            <div className="space-y-2">
              <button className="w-full py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
                Contact Agent
              </button>
              <button className="w-full py-2 bg-white dark:bg-black border border-border text-foreground rounded-lg text-sm font-medium hover:bg-muted transition-colors">
                Schedule Meeting
              </button>
            </div>
          </div>

          <div className="card p-6">
            <h2 className="text-lg font-semibold mb-4">Upcoming Schedule</h2>
            <div className="space-y-4">
              <div className="flex gap-3 relative before:absolute before:left-1.5 before:top-6 before:bottom-0 before:w-px before:bg-border pb-4 last:pb-0 last:before:hidden">
                <div className="h-3 w-3 rounded-full bg-amber-500 mt-1 ring-4 ring-background z-10 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-foreground">Site Visit: The Azure Penthouse</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Tomorrow, 10:00 AM</p>
                </div>
              </div>
              <div className="flex gap-3 relative before:absolute before:left-1.5 before:top-6 before:bottom-0 before:w-px before:bg-border pb-4 last:pb-0 last:before:hidden">
                <div className="h-3 w-3 rounded-full bg-blue-500 mt-1 ring-4 ring-background z-10 shrink-0" />
                <div>
                  <p className="text-sm font-medium text-foreground">Sign Offer Document</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Oct 28, 2023</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
