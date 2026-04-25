import { motion, useInView } from "framer-motion";
import { useRef, useState } from "react";
import { ArrowRight, Mail, Send } from "lucide-react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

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
            className="font-sans text-xs font-bold uppercase tracking-[0.3em] text-accent mb-6"
          >
            Get In Touch
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="h1-hero text-white"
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
      {/* CONTACT FORM + SIDEBAR                                              */}
      {/* ------------------------------------------------------------------ */}
      <section className="px-8 md:px-16 py-28">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-20 items-start">

          {/* Form */}
          <FadeUp delay={0}>
            <p className="font-sans text-xs font-bold uppercase tracking-[0.3em] text-accent mb-5">
              Send a Message
            </p>
            <h2 className="h2 mb-12">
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
                    placeholder="Your first name"
                    required
                    value={form.firstName}
                    onChange={(v) => setForm({ ...form, firstName: v })}
                  />
                  <Field
                    label="Last Name"
                    placeholder="Your last name"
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

              {/* Email contact */}
              <div className="glass-panel rounded-sm p-8">
                <p className="font-sans text-[0.6rem] uppercase tracking-[0.3em] text-muted-foreground mb-5">
                  Email Us
                </p>
                <div className="flex items-center gap-3">
                  <Mail size={14} className="text-secondary shrink-0" strokeWidth={1.5} />
                  <p className="font-sans text-sm text-foreground/80 font-light">
                    Use the form to send us a message and we'll get back to you shortly.
                  </p>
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

      <Footer />
    </main>
  );
};

export default ContactPage;
