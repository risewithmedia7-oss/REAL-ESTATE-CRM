import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import { ArrowRight, MapPin, Phone, Mail, Clock, Send } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";

// ---------------------------------------------------------------------------
// Reusable scroll-reveal wrapper (same pattern as AboutPage)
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
const offices = [
  {
    city: "Los Angeles",
    address: "9201 Sunset Boulevard, Suite 1200",
    region: "West Hollywood, CA 90069",
    phone: "+1 (310) 555 0192",
    email: "la@estate.com",
    hours: "Mon–Sat, 9am – 6pm PST",
  },
  {
    city: "New York",
    address: "432 Park Avenue, 47th Floor",
    region: "New York, NY 10022",
    phone: "+1 (212) 555 0347",
    email: "nyc@estate.com",
    hours: "Mon–Sat, 9am – 6pm EST",
  },
  {
    city: "Paris",
    address: "18 Avenue Montaigne",
    region: "75008 Paris, France",
    phone: "+33 1 55 00 12 34",
    email: "paris@estate.com",
    hours: "Mon–Fri, 9am – 6pm CET",
  },
];

const inquiryTypes = [
  "Buying a Property",
  "Selling a Property",
  "Private Valuation",
  "Investment Advisory",
  "General Enquiry",
];

// ---------------------------------------------------------------------------
// Input component — consistent with homepage glass aesthetic
// ---------------------------------------------------------------------------
const Field = ({
  label,
  type = "text",
  placeholder,
  required = false,
  value,
  onChange,
}: {
  label: string;
  type?: string;
  placeholder: string;
  required?: boolean;
  value: string;
  onChange: (v: string) => void;
}) => (
  <div className="flex flex-col gap-2">
    <label className="font-sans text-[0.6rem] uppercase tracking-[0.3em] text-muted-foreground">
      {label}
      {required && <span className="text-secondary ml-1">*</span>}
    </label>
    <input
      type={type}
      placeholder={placeholder}
      required={required}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="glass-panel-strong bg-transparent border-0 outline-none px-5 py-3.5 font-sans text-sm text-foreground placeholder:text-muted-foreground rounded-sm focus:ring-1 focus:ring-secondary/40 transition-all duration-300"
    />
  </div>
);

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
const ContactPage = () => {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    inquiry: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <main className="bg-background text-foreground overflow-x-hidden">
      <Navbar />

      {/* ------------------------------------------------------------------ */}
      {/* HERO                                                                */}
      {/* ------------------------------------------------------------------ */}
      <section className="relative h-[70vh] min-h-[560px] w-full overflow-hidden pt-20">
        <img
          src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1800&q=80"
          alt="Luxury office interior"
          className="absolute inset-0 w-full h-full object-cover"
          width={1800}
          height={1080}
        />
        <div className="hero-overlay absolute inset-0" />

        <div className="relative z-10 flex flex-col items-center justify-center h-full px-6 text-center">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="font-sans text-sm uppercase tracking-[0.4em] text-secondary mb-6"
          >
            We Are Here · Three Continents
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-primary-foreground leading-[1.05] max-w-4xl"
          >
            Begin the
            <br />
            <span className="italic font-medium">Conversation</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="mt-6 font-sans text-sm text-primary-foreground/60 max-w-md leading-relaxed font-light"
          >
            Every exceptional home begins with a single conversation.
            Our advisors are ready to listen.
          </motion.p>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* OFFICES                                                             */}
      {/* ------------------------------------------------------------------ */}
      <section className="px-8 md:px-16 py-24 border-b border-border">
        <div className="max-w-7xl mx-auto">
          <FadeUp className="mb-14">
            <p className="font-sans text-xs uppercase tracking-[0.45em] text-secondary mb-4">
              Our Offices
            </p>
            <h2 className="font-serif text-4xl md:text-5xl font-light text-foreground leading-[1.1]">
              Find Us <span className="italic">Worldwide</span>
            </h2>
          </FadeUp>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border">
            {offices.map((office, i) => (
              <FadeUp key={office.city} delay={i * 0.15}>
                <div className="group px-0 md:px-10 first:pl-0 last:pr-0 py-8 md:py-0">
                  <p className="font-serif text-2xl text-foreground font-light mb-6">
                    {office.city}
                  </p>

                  <div className="flex flex-col gap-4">
                    <div className="flex items-start gap-3">
                      <MapPin size={14} className="text-secondary mt-0.5 shrink-0" strokeWidth={1.5} />
                      <div>
                        <p className="font-sans text-sm text-foreground/80 font-light leading-relaxed">
                          {office.address}
                        </p>
                        <p className="font-sans text-sm text-muted-foreground font-light">
                          {office.region}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Phone size={14} className="text-secondary shrink-0" strokeWidth={1.5} />
                      <p className="font-sans text-sm text-foreground/80 font-light">
                        {office.phone}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <Mail size={14} className="text-secondary shrink-0" strokeWidth={1.5} />
                      <p className="font-sans text-sm text-foreground/80 font-light">
                        {office.email}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <Clock size={14} className="text-secondary shrink-0" strokeWidth={1.5} />
                      <p className="font-sans text-sm text-muted-foreground font-light">
                        {office.hours}
                      </p>
                    </div>
                  </div>

                  <div className="w-8 h-px bg-secondary/40 mt-8 group-hover:w-16 group-hover:bg-secondary transition-all duration-500" />
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* CONTACT FORM + SIDEBAR                                              */}
      {/* ------------------------------------------------------------------ */}
      <section className="px-8 md:px-16 py-28">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-20 items-start">

          {/* Form */}
          <FadeUp delay={0}>
            <p className="font-sans text-xs uppercase tracking-[0.45em] text-secondary mb-5">
              Send a Message
            </p>
            <h2 className="font-serif text-4xl md:text-5xl font-light text-foreground leading-[1.1] mb-12">
              Tell Us About
              <br />
              <span className="italic">Your Vision</span>
            </h2>

            {submitted ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
                className="glass-panel-strong rounded-sm px-10 py-14 text-center"
              >
                <p className="font-serif text-3xl italic font-light text-secondary mb-4">
                  Thank You
                </p>
                <p className="font-sans text-sm text-muted-foreground font-light leading-relaxed max-w-xs mx-auto">
                  Your message has been received. One of our advisors will be in
                  touch within 24 hours.
                </p>
                <div className="w-10 h-px bg-secondary mx-auto my-8" />
                <Link
                  to="/properties"
                  className="inline-flex items-center gap-3 font-sans text-xs uppercase tracking-widest text-secondary hover:gap-5 transition-all duration-300"
                >
                  Explore Properties <ArrowRight size={14} />
                </Link>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                {/* Name row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <Field
                    label="First Name"
                    placeholder="Alexandra"
                    required
                    value={form.firstName}
                    onChange={(v) => setForm({ ...form, firstName: v })}
                  />
                  <Field
                    label="Last Name"
                    placeholder="Voss"
                    required
                    value={form.lastName}
                    onChange={(v) => setForm({ ...form, lastName: v })}
                  />
                </div>

                {/* Contact row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <Field
                    label="Email Address"
                    type="email"
                    placeholder="you@example.com"
                    required
                    value={form.email}
                    onChange={(v) => setForm({ ...form, email: v })}
                  />
                  <Field
                    label="Phone Number"
                    type="tel"
                    placeholder="+1 (000) 000 0000"
                    value={form.phone}
                    onChange={(v) => setForm({ ...form, phone: v })}
                  />
                </div>

                {/* Inquiry type */}
                <div className="flex flex-col gap-2">
                  <label className="font-sans text-[0.6rem] uppercase tracking-[0.3em] text-muted-foreground">
                    Nature of Enquiry <span className="text-secondary">*</span>
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {inquiryTypes.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setForm({ ...form, inquiry: type })}
                        className={`px-4 py-2 font-sans text-xs uppercase tracking-widest rounded-sm border transition-all duration-200 ${
                          form.inquiry === type
                            ? "border-secondary bg-secondary/10 text-secondary"
                            : "border-border text-muted-foreground hover:border-secondary/50 hover:text-foreground"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Message */}
                <div className="flex flex-col gap-2">
                  <label className="font-sans text-[0.6rem] uppercase tracking-[0.3em] text-muted-foreground">
                    Message <span className="text-secondary">*</span>
                  </label>
                  <textarea
                    rows={5}
                    placeholder="Tell us about the property you're looking for, or share details about what you'd like to discuss..."
                    required
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    className="glass-panel-strong bg-transparent border-0 outline-none px-5 py-3.5 font-sans text-sm text-foreground placeholder:text-muted-foreground rounded-sm focus:ring-1 focus:ring-secondary/40 transition-all duration-300 resize-none"
                  />
                </div>

                <div className="flex items-center justify-between mt-2">
                  <p className="font-sans text-[0.65rem] text-muted-foreground font-light">
                    We respond within 24 hours.
                  </p>
                  <button
                    type="submit"
                    className="px-8 py-4 bg-primary text-primary-foreground font-sans text-sm uppercase tracking-widest font-medium rounded-sm transition-all duration-300 hover:shadow-xl hover:shadow-primary/30 flex items-center gap-3"
                  >
                    Send Message
                    <Send size={14} />
                  </button>
                </div>
              </form>
            )}
          </FadeUp>

          {/* Sidebar */}
          <FadeUp delay={0.3}>
            <div className="flex flex-col gap-6">

              {/* Private consultation card */}
              <div className="glass-panel-strong rounded-sm p-8 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-[2px] bg-secondary" />
                <p className="font-sans text-[0.6rem] uppercase tracking-[0.3em] text-secondary mb-4">
                  Prefer to Speak Directly?
                </p>
                <p className="font-serif text-2xl font-light text-foreground leading-snug mb-4">
                  Book a Private
                  <br />
                  <span className="italic">Consultation</span>
                </p>
                <p className="font-sans text-xs text-muted-foreground leading-relaxed font-light mb-7">
                  Schedule a confidential one-on-one call with one of our senior
                  advisors at a time that suits you.
                </p>
                <button className="w-full px-6 py-3.5 glass-panel text-primary-foreground font-sans text-xs uppercase tracking-widest font-medium rounded-sm transition-all duration-300 hover:bg-primary-foreground/20 flex items-center justify-center gap-3">
                  Schedule a Call
                  <ArrowRight size={14} />
                </button>
              </div>

              {/* WhatsApp / direct contact */}
              <div className="glass-panel rounded-sm p-8">
                <p className="font-sans text-[0.6rem] uppercase tracking-[0.3em] text-muted-foreground mb-5">
                  Direct Lines
                </p>
                <div className="flex flex-col gap-5">
                  <div>
                    <p className="font-sans text-[0.6rem] uppercase tracking-[0.3em] text-secondary mb-1">
                      Global Enquiries
                    </p>
                    <p className="font-serif text-lg text-foreground font-light">
                      +1 (800) 555 0100
                    </p>
                  </div>
                  <div className="w-full h-px bg-border" />
                  <div>
                    <p className="font-sans text-[0.6rem] uppercase tracking-[0.3em] text-secondary mb-1">
                      Email
                    </p>
                    <p className="font-serif text-lg text-foreground font-light">
                      hello@estate.com
                    </p>
                  </div>
                </div>
              </div>

              {/* Confidentiality note */}
              <div className="px-6 py-5 border border-border rounded-sm">
                <p className="font-sans text-[0.6rem] uppercase tracking-[0.3em] text-muted-foreground mb-3">
                  Our Commitment
                </p>
                <p className="font-sans text-xs text-muted-foreground leading-relaxed font-light">
                  All enquiries are handled with the utmost discretion. Your
                  information is never shared with third parties.
                </p>
              </div>

            </div>
          </FadeUp>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* MAP STRIP (decorative placeholder — swap with real map embed)       */}
      {/* ------------------------------------------------------------------ */}
      <FadeUp>
        <div className="relative w-full h-72 overflow-hidden border-t border-border">
          <img
            src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=1800&q=80"
            alt="Map of our offices"
            className="w-full h-full object-cover opacity-40"
            width={1800}
            height={400}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-transparent to-background" />
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="font-sans text-[0.6rem] uppercase tracking-[0.5em] text-muted-foreground">
              Los Angeles · New York · Paris
            </p>
          </div>
        </div>
      </FadeUp>

    </main>
  );
};

export default ContactPage;
