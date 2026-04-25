import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { ArrowRight, Shield, Eye, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

// ---------------------------------------------------------------------------
// Reusable fade-up wrapper (mirrors the hero animation pattern)
// ---------------------------------------------------------------------------
const FadeUp = ({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

// ---------------------------------------------------------------------------
// Data
// ---------------------------------------------------------------------------
const values = [
  {
    icon: Shield,
    num: "01",
    title: "Discretion",
    desc: "Every transaction is conducted with absolute confidentiality. Your trust is the foundation upon which every relationship we build rests.",
  },
  {
    icon: Eye,
    num: "02",
    title: "Connoisseurship",
    desc: "We don't just know markets — we know beauty, provenance, and the intangible quality that makes a residence truly exceptional.",
  },
  {
    icon: Clock,
    num: "03",
    title: "Longevity",
    desc: "We think in decades, not quarters. Our counsel is oriented toward lasting value — for your estate, your family, your legacy.",
  },
];

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
const AboutPage = () => {
  return (
    <main className="bg-background text-foreground overflow-x-hidden">
      <Navbar />

      {/* ------------------------------------------------------------------ */}
      {/* HERO                                                                */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative h-screen min-h-[700px] w-full overflow-hidden pt-20">
        <img
          src="https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1800&q=80"
          alt="Luxury estate exterior"
          className="absolute inset-0 w-full h-full object-cover"
          width={1800}
          height={1080}
        />
        {/* Same overlay class used on homepage */}
        <div className="hero-overlay absolute inset-0" />

        <div className="relative z-10 flex flex-col items-start justify-end h-full px-8 md:px-16 pb-20">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="font-sans text-xs font-bold uppercase tracking-[0.3em] text-accent mb-6"
          >
            Our Story
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="h1-hero text-white mb-6"
          >
            More Than Property.
            <br />
            <span className="italic font-medium">A Legacy.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="mt-6 font-sans text-sm text-primary-foreground/60 max-w-md leading-relaxed font-light"
          >
            We have guided discerning clients toward extraordinary homes —
            places that don't just shelter life, but shape it.
          </motion.p>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* STORY                                                               */}
      {/* ------------------------------------------------------------------ */}
      <section className="px-8 md:px-16 py-28">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          {/* Images */}
          <FadeUp delay={0}>
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900&q=80"
                alt="Our team"
                className="w-full aspect-[4/5] object-cover"
              />
              <img
                src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=500&q=80"
                alt="Luxury interior"
                className="absolute bottom-[-24px] right-[-24px] w-[45%] aspect-square object-cover border-[6px] border-background"
              />
            </div>
          </FadeUp>

          {/* Text */}
          <FadeUp delay={0.2}>
            <p className="font-sans text-xs font-bold uppercase tracking-[0.3em] text-accent mb-5">
              Our Foundation
            </p>
            <h2 className="h2 mb-8">
              Built on Conviction,
              <br />
              <span className="italic">Defined by Taste</span>
            </h2>
            <p className="font-sans text-sm text-muted-foreground leading-[1.95] font-light mb-5">
              Estate Luxe was founded on a simple but radical belief: that the
              finest homes deserve the finest representation. Not volume. Not
              velocity. Deliberate, personal, unhurried stewardship of the
              properties — and the people — that matter most.
            </p>
            <p className="font-sans text-sm text-muted-foreground leading-[1.95] font-light">
              Every chapter of our growth has been guided by the same
              unwavering standard of integrity and connoisseurship — placing
              client outcomes above all else.
            </p>
          </FadeUp>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* VALUES                                                              */}
      {/* ------------------------------------------------------------------ */}
      <section className="px-8 md:px-16 py-28 border-t border-border">
        <FadeUp className="text-center max-w-xl mx-auto mb-20">
          <p className="font-sans text-xs uppercase tracking-[0.45em] text-secondary mb-5">
            What We Stand For
          </p>
          <h2 className="h2">
            The Principles
            <br />
            <span className="italic">That Guide Us</span>
          </h2>
        </FadeUp>

        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border">
          {values.map((v, i) => (
            <FadeUp key={v.title} delay={i * 0.15}>
              <div className="group px-10 py-12 relative overflow-hidden transition-colors duration-300 hover:bg-secondary/5">
                {/* Top accent bar */}
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-secondary origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />

                <p className="font-serif text-6xl font-light text-secondary/10 group-hover:text-secondary/20 transition-colors duration-300 leading-none mb-6">
                  {v.num}
                </p>
                <v.icon
                  size={20}
                  className="text-secondary mb-4 opacity-70"
                  strokeWidth={1.5}
                />
                <h3 className="font-serif text-2xl font-normal text-foreground mb-4">
                  {v.title}
                </h3>
                <p className="font-sans text-sm text-muted-foreground leading-[1.85] font-light">
                  {v.desc}
                </p>
              </div>
            </FadeUp>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* CTA                                                                 */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden px-6 text-center py-36 border-t border-border">
        <img
          src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1600&q=80"
          alt="Luxury estate"
          className="absolute inset-0 w-full h-full object-cover"
          width={1600}
          height={900}
        />
        <div className="hero-overlay absolute inset-0" />

        <div className="relative z-10 max-w-2xl">
          <FadeUp delay={0}>
            <p className="font-sans text-xs font-bold uppercase tracking-[0.3em] text-accent mb-6">
              Begin the Conversation
            </p>
          </FadeUp>

          <FadeUp delay={0.2}>
            <h2 className="h2 text-white">
              Your Exceptional
              <br />
              <span className="italic font-medium">Home Awaits</span>
            </h2>
          </FadeUp>

          <FadeUp delay={0.4}>
            <p className="mt-6 font-sans text-sm text-primary-foreground/60 max-w-md mx-auto leading-relaxed font-light">
              Whether you are searching for your next residence or entrusting us
              with the sale of a cherished property, our advisors are ready.
            </p>
          </FadeUp>

          <FadeUp delay={0.6}>
            <div className="flex flex-col sm:flex-row gap-4 mt-10 justify-center">
              <Link
                to="/properties"
                className="px-8 py-4 bg-primary text-primary-foreground font-sans text-sm uppercase tracking-widest font-medium rounded-sm transition-all duration-300 hover:shadow-xl hover:shadow-primary/30 flex items-center justify-center gap-3"
              >
                View Properties
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/contact"
                className="px-8 py-4 glass-panel text-primary-foreground font-sans text-sm uppercase tracking-widest font-medium rounded-sm transition-all duration-300 hover:bg-primary-foreground/20"
              >
                Contact Us
              </Link>
            </div>
          </FadeUp>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default AboutPage;
