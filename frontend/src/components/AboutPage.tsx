import { Shield, Eye, Clock, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

const values = [
  {
    icon: Shield, title: "Discretion",
    desc: "Every transaction is conducted with absolute confidentiality. Your trust is the foundation of every relationship we build.",
  },
  {
    icon: Eye, title: "Connoisseurship",
    desc: "We don't just know markets — we know beauty, provenance, and the intangible quality that makes a residence truly exceptional.",
  },
  {
    icon: Clock, title: "Longevity",
    desc: "We think in decades, not quarters. Our counsel is oriented toward lasting value — for your estate, family, and legacy.",
  },
];

const stats = [
  { value: "15+", label: "Years of Excellence" },
  { value: "₹2,400Cr+", label: "Properties Sold" },
  { value: "1,200+", label: "Families Served" },
  { value: "98%", label: "Client Satisfaction" },
];

const AboutPage = () => {
  return (
    <main className="min-h-screen bg-[#F5F0E8]">
      <Navbar />

      {/* ── Hero (Dark Navy) ── */}
      <section className="relative pt-32 pb-20 bg-[#0B0F1A] overflow-hidden">
        <div className="grain-overlay" />
        <div className="relative z-10 max-w-[1280px] mx-auto px-[5vw]">
          <span className="section-label mb-6">Our Philosophy</span>
          <h1 className="font-display text-4xl md:text-6xl font-300 text-[#F5F0E8] leading-[1.1] tracking-[-0.02em] max-w-3xl mb-6">
            More than property —{" "}
            <em className="text-[#C9A96E] italic">a legacy</em> defined by excellence
          </h1>
          <p className="font-body text-base text-[#8A8578] leading-relaxed max-w-2xl">
            We guide discerning clients toward extraordinary homes — places
            that don't just shelter life, but shape it for generations.
          </p>
        </div>
      </section>

      {/* ── Stats strip (Warm Cream) ── */}
      <section className="bg-[#FAF7F2] border-t border-[rgba(201,169,110,0.1)]">
        <div className="site-container">
          <div className="grid grid-cols-2 lg:grid-cols-4">
            {stats.map((s, i) => (
              <div key={s.label} className="stat-block relative">
                <div className="stat-value text-[#1E2235]">{s.value}</div>
                <div className="stat-label text-[#8A8578]">{s.label}</div>
                {i < stats.length - 1 && (
                  <div className="hidden lg:block absolute right-0 top-1/2 -translate-y-1/2 w-[0.5px] h-12 bg-[#C9A96E]/30" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Story (White bg) ── */}
      <section className="site-section bg-white">
        <div className="site-container">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-24">
            <div className="space-y-8">
              <div>
                <span className="section-label mb-4">Our Foundation</span>
                <h2 className="font-display text-3xl md:text-5xl font-300 text-[#1E2235] leading-[1.1] tracking-[-0.02em]">
                  Built on conviction,{" "}
                  <em className="italic text-[#C9A96E]">defined</em> by taste
                </h2>
              </div>
              <div className="space-y-5">
                <p className="font-body text-base text-[#8A8578] leading-relaxed">
                  Estate Luxe was founded on a simple but radical belief: that
                  the finest homes deserve the finest representation. Not volume.
                  Not velocity. Deliberate, personal, unhurried stewardship.
                </p>
                <p className="font-body text-base text-[#8A8578] leading-relaxed">
                  Every chapter of our growth has been guided by the same
                  unwavering standard of integrity — placing client legacies
                  above all else.
                </p>
              </div>
              <Link to="/contact" className="btn-ghost">
                Connect with us
                <ArrowRight size={16} />
              </Link>
            </div>

            <div className="flex flex-col">
              {values.map((v, i) => (
                <div key={v.title}>
                  <div className="py-8">
                    <div className="flex items-start gap-4 mb-3">
                      <v.icon size={20} strokeWidth={1.5} className="text-[#C9A96E] mt-1 shrink-0" />
                      <div>
                        <h4 className="font-body text-[15px] font-500 text-[#1E2235] mb-2">{v.title}</h4>
                        <p className="font-body text-[13px] text-[#8A8578] leading-relaxed">{v.desc}</p>
                      </div>
                    </div>
                  </div>
                  {i < values.length - 1 && (
                    <div className="h-[0.5px] bg-[rgba(201,169,110,0.2)]" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA (Dark Navy) ── */}
      <section className="site-section bg-[#0B0F1A]">
        <div className="site-container text-center">
          <div className="gold-rule mb-8" />
          <h2 className="font-display text-3xl md:text-5xl font-300 text-[#F5F0E8] tracking-[-0.02em] mb-4">
            Your exceptional home awaits
          </h2>
          <p className="font-body text-base text-[#8A8578] mb-10 max-w-xl mx-auto">
            Experience a new standard of real estate service where your vision is our absolute priority.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/properties" className="btn-primary">
              View Collection
              <ArrowRight size={16} />
            </Link>
            <Link to="/contact" className="btn-secondary">
              Private Inquiry
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default AboutPage;
