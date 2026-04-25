import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle, Calendar, Clock, User, Phone, Mail, AlertCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { bookingAPI } from "@/lib/api";
import { useUserAuth } from "@/components/UserAuthContext";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  propertyId?: string;
  propertyTitle?: string;
  phone?: string;
}

const timeSlots = [
  "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM",
];

const BookingModal = ({ isOpen, onClose, propertyId, propertyTitle, phone }: BookingModalProps) => {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [date, setDate] = useState("");
  const { isAuthenticated, user } = useUserAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated && user) {
      setName(user.name || "");
      setEmail(user.email || "");
      setPhoneNumber(user.phone || "");
    }
  }, [isAuthenticated, user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      navigate("/login");
      onClose();
      return;
    }

    setError("");
    setLoading(true);

    try {
      if (!propertyId) {
        setError("Property information is missing");
        return;
      }
      if (!selectedSlot) {
        setError("Please select a time slot.");
        return;
      }

      await bookingAPI.create({
        propertyId,
        date,
        timeSlot: selectedSlot,
      });

      setSubmitted(true);
      setTimeout(() => {
        setSubmitted(false);
        setName("");
        setEmail("");
        setPhoneNumber("");
        setDate("");
        setSelectedSlot("");
        onClose();
      }, 2500);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Failed to create request. Please try again.");
      } else {
        setError("Failed to create request. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" />

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="relative glass-panel-strong rounded-sm w-full max-w-lg p-8 z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X size={20} />
            </button>

            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12"
              >
                <CheckCircle size={56} className="mx-auto text-primary mb-4" />
                <h3 className="font-serif text-2xl font-bold text-foreground mb-2">
                  Request Sent
                </h3>
                <p className="font-sans text-sm text-muted-foreground">
                  A Property Manager will contact you shortly to confirm the appointment.
                </p>
              </motion.div>
            ) : (
              <>
                <h3 className="font-serif text-2xl font-bold text-foreground mb-1">
                  Request a Visit
                </h3>
                {propertyTitle && (
                  <p className="font-sans text-sm text-muted-foreground mb-1">
                    Regarding: {propertyTitle}
                  </p>
                )}
                {phone && (
                  <p className="font-sans text-xs text-primary mb-6">
                    Direct: {phone}
                  </p>
                )}

                {error && (
                  <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-sm flex items-start gap-2">
                    <AlertCircle size={16} className="text-red-500 mt-0.5 flex-shrink-0" />
                    <p className="font-sans text-sm text-red-400">{error}</p>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="relative">
                    <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      required={!isAuthenticated}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-sm font-sans text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-primary transition"
                    />
                  </div>

                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      required={!isAuthenticated}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email Address"
                      type="email"
                      className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-sm font-sans text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-primary transition"
                    />
                  </div>

                  <div className="relative">
                    <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      required={!isAuthenticated}
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="Phone Number"
                      type="tel"
                      className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-sm font-sans text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-primary transition"
                    />
                  </div>

                  <div className="relative">
                    <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      type="date"
                      className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-sm font-sans text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-primary transition"
                    />
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 mb-3">
                      <Clock size={14} className="text-muted-foreground" />
                      <span className="font-sans text-xs uppercase tracking-wider text-muted-foreground">
                        Select a Preferred Time
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {timeSlots.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedSlot(slot)}
                          className={`py-2 font-sans text-xs rounded-sm border transition-all duration-200 ${
                            selectedSlot === slot
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-muted/30 text-muted-foreground border-border hover:border-primary/50"
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 bg-primary text-primary-foreground font-sans text-sm uppercase tracking-widest font-medium rounded-sm transition-all duration-300 hover:shadow-lg hover:shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? "Sending Request..." : "Send Request"}
                  </button>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default BookingModal;
