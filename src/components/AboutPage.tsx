import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { ArrowRight, Award, Shield, Eye, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";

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
const stats = [
  { num: "20+", label: "Years of Excellence" },
  { num: "1,400", label: "Estates Curated" },
  { num: "$8.2B", label: "Portfolio Value" },
  { num: "98%", label: "Client Retention" },
];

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

const team = [
  {
    name: "Alexandra Voss",
    role: "Founder & Principal",
    detail:
      "20 years guiding ultra-high-net-worth clients across Malibu, Aspen and the Côte d'Azur.",
    img: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=600&q=80",
  },
  {
    name: "James Harlow",
    role: "Director, Acquisitions",
    detail:
      "Specialist in off-market estates with an unrivalled network spanning six global markets.",
    img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80",
  },
  {
    name: "Camille Renaud",
    role: "Senior Advisor, Europe",
    detail:
      "Paris and Riviera market authority. Former curator at Christie's International Real Estate.",
    img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&q=80",
  },
  {
    name: "Marcus Reid",
    role: "Head of Architecture",
    detail:
      "RIBA-accredited, advises on structural value, renovation potential and architectural provenance.",
    img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&q=80",
  },
];

const awards = [
  { year: "2024", name: "Luxury Brokerage of the Year", org: "The Property Awards" },
  { year: "2023", name: "Best Boutique Agency, Americas", org: "Christie's International" },
  { year: "2022", name: "Top 1% Global Sales Volume", org: "Forbes Global Properties" },
  { year: "2021", name: "Excellence in Client Experience", org: "Robb Report Homes" },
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
            className="font-sans text-sm uppercase tracking-[0.4em] text-secondary mb-6"
          >
            Our Story · Est. 2004
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-primary-foreground leading-[1.05] max-w-4xl"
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
            For two decades we have guided discerning clients toward
            extraordinary homes — places that don't just shelter life, but shape it.
          </motion.p>
        </div>

        {/* Floating stat strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.1 }}
          className="absolute bottom-0 left-0 right-0 z-10 grid grid-cols-2 md:grid-cols-4"
        >
          {stats.map((s) => (
            <div
              key={s.label}
              className="glass-panel-strong px-8 py-6 border-r border-white/10 last:border-r-0"
            >
              <p className="font-serif text-3xl font-light text-secondary">{s.num}</p>
              <p className="font-sans text-[0.6rem] uppercase tracking-[0.3em] text-muted-foreground mt-1">
                {s.label}
              </p>
            </div>
          ))}
        </motion.div>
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
                alt="Founders"
                className="w-full aspect-[4/5] object-cover"
              />
              <img
                src="https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=500&q=80"
                alt="Luxury interior"
                className="absolute bottom-[-24px] right-[-24px] w-[45%] aspect-square object-cover border-[6px] border-background"
              />
              {/* Badge */}
              <div className="absolute top-[-20px] left-[-20px] bg-secondary text-background font-sans text-[0.65rem] uppercase tracking-[0.2em] px-4 py-3 [writing-mode:vertical-rl] [text-orientation:mixed] rotate-180">
                Since 2004
              </div>
            </div>
          </FadeUp>

          {/* Text */}
          <FadeUp delay={0.2}>
            <p className="font-sans text-xs uppercase tracking-[0.45em] text-secondary mb-5">
              Our Foundation
            </p>
            <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl font-light text-foreground leading-[1.1] mb-8">
              Built on Conviction,
              <br />
              <span className="italic">Defined by Taste</span>
            </h2>
            <p className="font-sans text-sm text-muted-foreground leading-[1.95] font-light mb-5">
              Estate was founded on a simple but radical belief: that the finest
              homes deserve the finest representation. Not volume. Not velocity.
              Deliberate, personal, unhurried stewardship of the properties — and
              the people — that matter most.
            </p>
            <p className="font-sans text-sm text-muted-foreground leading-[1.95] font-light">
              From a single office in the hills of Malibu to a global network
              spanning three continents, every chapter of our growth has been
              guided by the same unwavering standard of integrity and
              connoisseurship.
            </p>
            <div className="w-10 h-px bg-secondary my-9" />
            <p className="font-serif text-2xl italic font-light text-secondary">
              Alexandra Voss
            </p>
            <p className="font-sans text-[0.6rem] uppercase tracking-[0.3em] text-muted-foreground mt-1">
              Founder &amp; Principal Advisor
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
          <h2 className="font-serif text-4xl md:text-5xl font-light text-foreground leading-[1.1]">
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
      {/* TEAM                                                                */}
      {/* ------------------------------------------------------------------ */}
      <section className="px-8 md:px-16 py-28 border-t border-border">
        <div className="max-w-7xl mx-auto">
          <FadeUp className="mb-16">
            <p className="font-sans text-xs uppercase tracking-[0.45em] text-secondary mb-5">
              Our People
            </p>
            <h2 className="font-serif text-4xl md:text-5xl font-light text-foreground leading-[1.1]">
              The Advisors
              <br />
              <span className="italic">Behind Every Door</span>
            </h2>
          </FadeUp>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {team.map((member, i) => (
              <FadeUp key={member.name} delay={i * 0.1}>
                <div className="group relative overflow-hidden cursor-pointer">
                  <img
                    src={member.img}
                    alt={member.name}
                    className="w-full aspect-[3/4] object-cover grayscale-[30%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                  />
                  {/* Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent translate-y-4 group-hover:translate-y-0 transition-transform duration-500" />
                  <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                    <p className="font-serif text-xl text-primary-foreground">
                      {member.name}
                    </p>
                    <p className="font-sans text-[0.6rem] uppercase tracking-[0.3em] text-secondary mt-1">
                      {member.role}
                    </p>
                    <p className="font-sans text-xs text-primary-foreground/50 mt-3 leading-relaxed font-light max-h-0 overflow-hidden group-hover:max-h-20 transition-all duration-500">
                      {member.detail}
                    </p>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* AWARDS                                                              */}
      {/* ------------------------------------------------------------------ */}
      <section className="px-8 md:px-16 py-16 border-t border-border">
        <FadeUp>
          <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center gap-12">
            <div className="flex items-center gap-3 shrink-0">
              <Award size={16} className="text-secondary" strokeWidth={1.5} />
              <p className="font-sans text-[0.6rem] uppercase tracking-[0.4em] text-muted-foreground">
                Recognition
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-0 flex-1 divide-y sm:divide-y-0 sm:divide-x divide-border">
              {awards.map((a) => (
                <div key={a.year} className="px-8 py-4 first:pl-0">
                  <p className="font-sans text-[0.6rem] uppercase tracking-[0.3em] text-secondary mb-2">
                    {a.year}
                  </p>
                  <p className="font-serif text-base text-foreground font-light leading-snug">
                    {a.name}
                  </p>
                  <p className="font-sans text-[0.65rem] text-muted-foreground mt-1">
                    {a.org}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </FadeUp>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* CTA                                                                 */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative min-h-[600px] flex items-center justify-center overflow-hidden px-6 text-center py-36">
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
            <p className="font-sans text-sm uppercase tracking-[0.4em] text-secondary mb-6">
              Begin the Conversation
            </p>
          </FadeUp>

          <FadeUp delay={0.2}>
            <h2 className="font-serif text-5xl md:text-6xl lg:text-7xl font-bold text-primary-foreground leading-[1.05]">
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
              <button className="px-8 py-4 glass-panel text-primary-foreground font-sans text-sm uppercase tracking-widest font-medium rounded-sm transition-all duration-300 hover:bg-primary-foreground/20">
                Book a Call
              </button>
            </div>
          </FadeUp>
        </div>
      </section>

    </main>
  );
};

export default AboutPage;
