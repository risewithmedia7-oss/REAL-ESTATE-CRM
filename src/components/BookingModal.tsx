import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle, Calendar, Clock, User, Phone } from "lucide-react";

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  propertyTitle?: string;
  phone?: string;
}

const timeSlots = [
  "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM",
];

const BookingModal = ({ isOpen, onClose, propertyTitle, phone }: BookingModalProps) => {
  const [submitted, setSubmitted] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [date, setDate] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setName("");
      setPhoneNumber("");
      setDate("");
      setSelectedSlot("");
      onClose();
    }, 2500);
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
                  Booking Confirmed
                </h3>
                <p className="font-sans text-sm text-muted-foreground">
                  We'll contact you shortly to confirm your appointment.
                </p>
              </motion.div>
            ) : (
              <>
                <h3 className="font-serif text-2xl font-bold text-foreground mb-1">
                  Book a Call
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

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="relative">
                    <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full pl-10 pr-4 py-3 bg-muted/50 border border-border rounded-sm font-sans text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-1 focus:ring-primary transition"
                    />
                  </div>

                  <div className="relative">
                    <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <input
                      required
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
                        Select a Time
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
                    className="w-full py-3.5 bg-primary text-primary-foreground font-sans text-sm uppercase tracking-widest font-medium rounded-sm transition-all duration-300 hover:shadow-lg hover:shadow-primary/20"
                  >
                    Confirm Booking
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
