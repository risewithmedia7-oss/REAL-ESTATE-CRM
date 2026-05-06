import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const NotFound = () => {
  return (
    <div className="min-h-screen bg-[#0B0F1A] flex flex-col items-center justify-center px-6">
      <div className="grain-overlay" />
      <div className="relative z-10 text-center">
        <span className="font-display text-[120px] font-300 text-[rgba(201,169,110,0.15)] leading-none block mb-4">
          404
        </span>
        <h1 className="font-display text-4xl text-[#F5F0E8] tracking-[-0.02em] mb-4">
          Page not found
        </h1>
        <p className="font-body text-sm text-[#8A8578] mb-10 max-w-sm mx-auto">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/" className="btn-primary">
          Return Home
          <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
