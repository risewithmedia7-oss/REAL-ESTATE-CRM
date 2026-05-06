import { useState } from "react";
import { Mail, MapPin, Phone, ArrowRight } from "lucide-react";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { contactAPI } from "@/lib/api";

const ContactPage = () => {
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const [firstName, ...lastNameParts] = formData.name.split(' ');
      const lastName = lastNameParts.join(' ') || 'Unknown';
      await contactAPI.create({ 
        firstName, 
        lastName, 
        email: formData.email, 
        phone: formData.phone,
        contactType: 'Other',
        company: formData.message.substring(0, 50)
      });
      setSuccess(true);
      setFormData({ name: "", email: "", phone: "", message: "" });
    } catch {
      alert("Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF7F2] flex flex-col">
      <Navbar />

      {/* Dark Hero Header */}
      <section className="relative pt-32 pb-16 bg-[#0B0F1A]">
        <div className="grain-overlay" />
        <div className="relative z-10 max-w-[1400px] mx-auto px-6 md:px-12">
          <span className="section-label mb-6">Contact</span>
          <h1 className="font-display text-4xl md:text-6xl font-300 text-[#F5F0E8] tracking-[-0.02em] mb-4">
            Let's discuss your next residence
          </h1>
          <p className="font-body text-base text-[#8A8578] max-w-xl">
            Reach out to our advisory team for private inquiries, viewings, or to discuss listing your extraordinary property.
          </p>
        </div>
      </section>

      {/* Light Content Section */}
      <section className="flex-1 py-20 bg-[#FAF7F2]">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
            
            {/* Information Side */}
            <div className="space-y-10">
              <div className="space-y-8">
                {[
                  { icon: MapPin, title: "Global Headquarters", lines: ["124 Luxury Avenue, Suite 400", "Beverly Hills, CA 90210"] },
                  { icon: Mail, title: "Email Inquiries", lines: ["advisory@estately.com", "press@estately.com"] },
                  { icon: Phone, title: "Private Line", lines: ["+1 (310) 555-0198", "Mon–Fri, 9am–6pm PST"] },
                ].map((item) => (
                  <div key={item.title} className="flex items-start gap-4">
                    <div className="w-10 h-10 flex items-center justify-center shrink-0">
                      <item.icon size={20} strokeWidth={1.5} className="text-[#C9A96E]" />
                    </div>
                    <div>
                      <h4 className="font-body text-sm font-500 text-[#1E2235] mb-1">{item.title}</h4>
                      {item.lines.map((line, i) => (
                        <p key={i} className="font-body text-sm text-[#8A8578]">{line}</p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Form Side — White card on cream bg */}
            <div className="bg-white p-8 md:p-12 border border-[rgba(201,169,110,0.12)]">
              {success ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
                  <div className="w-12 h-12 border border-[#C9A96E] flex items-center justify-center mb-2">
                    <svg className="w-6 h-6 text-[#C9A96E]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="font-display text-2xl text-[#1E2235]">Message received</h3>
                  <p className="font-body text-sm text-[#8A8578]">An advisor will be in touch shortly.</p>
                  <button onClick={() => setSuccess(false)} className="btn-ghost mt-4">
                    Send another
                    <ArrowRight size={16} />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <h3 className="font-display text-2xl text-[#1E2235] mb-8">Send an inquiry</h3>
                  
                  <div className="space-y-2">
                    <label className="lux-label">Full Name</label>
                    <input
                      required
                      type="text"
                      className="lux-input"
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="lux-label">Email</label>
                      <input
                        required
                        type="email"
                        className="lux-input"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="lux-label">Phone</label>
                      <input
                        type="tel"
                        className="lux-input"
                        placeholder="+1 (555) 000-0000"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="lux-label">Message</label>
                    <textarea
                      required
                      className="lux-input min-h-[120px] resize-y"
                      placeholder="How can we assist you?"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full justify-center mt-4"
                  >
                    {loading ? "Sending..." : "Submit Inquiry"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default ContactPage;
