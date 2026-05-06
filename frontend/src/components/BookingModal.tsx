import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, Clock, AlertCircle, Calendar, ShieldCheck, Loader2 } from "lucide-react";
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
  const [date, setDate] = useState("");
  const { isAuthenticated, user } = useUserAuth();
  const navigate = useNavigate();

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
        setError("Missing property identification.");
        return;
      }
      if (!selectedSlot) {
        setError("Please select a preferred viewing time.");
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
        onClose();
      }, 4000);
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        setError(err.response?.data?.message || "Connectivity issue. Please try again.");
      } else {
        setError("An unexpected error occurred during reservation.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#111111]/40 backdrop-blur-md"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative bg-white w-full max-w-xl overflow-hidden rounded-[32px] shadow-2xl z-10 border border-[#f3f4f6]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              onClick={onClose}
              className="absolute top-6 right-6 w-10 h-10 rounded-full bg-[#f9fafb] flex items-center justify-center text-[#111111] hover:bg-[#f3f4f6] transition-all z-20"
            >
              <X size={20} strokeWidth={2} />
            </button>

            {submitted ? (
              <div className="p-12 md:p-16 text-center space-y-8">
                <div className="w-24 h-24 bg-[#111111] rounded-[32px] flex items-center justify-center mx-auto text-white shadow-xl">
                   <CheckCircle2 size={40} strokeWidth={1.5} />
                </div>
                <div className="space-y-4">
                  <h3 className="text-3xl font-semibold text-[#111111] tracking-tight">Viewing Requested</h3>
                  <p className="text-[#6b7280] text-sm font-medium leading-relaxed max-w-xs mx-auto">
                    Your request has been logged. An advisor will contact you to finalize the private showing details.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex flex-col">
                <div className="p-10 md:p-12 bg-white">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="w-12 h-12 bg-[#f9fafb] rounded-[16px] flex items-center justify-center border border-[#f3f4f6]">
                            <Calendar className="text-[#111111]" size={20} strokeWidth={1.5} />
                        </div>
                        <div>
                            <h3 className="text-2xl font-semibold text-[#111111] tracking-tight">Reserve viewing</h3>
                            <p className="text-[10px] font-bold text-[#9ca3af] uppercase tracking-widest mt-0.5">
                                {propertyTitle || "Premium Real Estate"}
                            </p>
                        </div>
                    </div>

                    {error && (
                    <div className="mb-8 p-4 bg-red-50 rounded-2xl flex items-center gap-3 border border-red-100">
                        <AlertCircle size={18} className="text-red-500 shrink-0" />
                        <p className="text-xs font-semibold text-red-600">{error}</p>
                    </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-10">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-[11px] font-bold text-[#6b7280] uppercase tracking-wider pl-4">Preferred Date</label>
                                <div className="relative">
                                    <Calendar size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-[#9ca3af]" />
                                    <input
                                        required
                                        value={date}
                                        onChange={(e) => setDate(e.target.value)}
                                        type="date"
                                        className="w-full h-14 pl-12 pr-6 bg-[#f9fafb] border border-transparent rounded-full text-sm font-medium text-[#111111] focus:bg-white focus:border-[#111111] focus:outline-none transition-all"
                                    />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[11px] font-bold text-[#6b7280] uppercase tracking-wider pl-4">Assigned Advisor</label>
                                <div className="relative">
                                    <ShieldCheck size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-[#9ca3af]" />
                                    <input
                                        readOnly
                                        value={phone || "Senior Liaison"}
                                        className="w-full h-14 pl-12 pr-6 bg-[#f9fafb]/50 border border-transparent rounded-full text-sm font-medium text-[#111111] opacity-60 cursor-not-allowed"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-5">
                            <div className="flex items-center gap-3 px-4">
                                <Clock size={16} className="text-[#111111]" />
                                <span className="text-[11px] font-bold text-[#111111] uppercase tracking-wider">Select Time Preference</span>
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                {timeSlots.map((slot) => (
                                    <button
                                        key={slot}
                                        type="button"
                                        onClick={() => setSelectedSlot(slot)}
                                        className={`h-12 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all border ${
                                            selectedSlot === slot
                                            ? "bg-[#111111] text-white border-[#111111] shadow-md"
                                            : "bg-[#f9fafb] text-[#6b7280] border-transparent hover:border-[#e5e7eb] hover:bg-white"
                                        }`}
                                    >
                                        {slot}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full h-16 bg-[#111111] text-white rounded-full text-[13px] font-bold uppercase tracking-widest flex items-center justify-center gap-3 shadow-lg hover:bg-[#2d2d2d] active:scale-[0.98] transition-all disabled:opacity-50"
                            >
                                {loading ? (
                                    <Loader2 className="w-6 h-6 animate-spin" />
                                ) : (
                                    "Confirm Viewing Request"
                                )}
                            </button>
                            {!isAuthenticated && (
                                <p className="text-center mt-6 text-[10px] font-bold text-[#9ca3af] uppercase tracking-[0.2em]">
                                    Membership Sign-in required to finalize
                                </p>
                            )}
                        </div>
                    </form>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default BookingModal;
