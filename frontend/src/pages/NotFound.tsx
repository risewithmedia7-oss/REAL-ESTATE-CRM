import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import Navbar from "@/components/Navbar";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="flex min-h-[80vh] items-center justify-center px-6">
        <div className="text-center glass-panel-strong rounded-sm p-16 max-w-md">
          <h1 className="mb-4 font-serif text-7xl font-bold text-primary">404</h1>
          <p className="mb-6 font-sans text-lg text-muted-foreground">
            This page could not be found
          </p>
          <Link
            to="/"
            className="inline-block px-8 py-3.5 bg-primary text-primary-foreground font-sans text-sm uppercase tracking-widest font-medium rounded-sm transition-all duration-300 hover:shadow-lg hover:shadow-primary/20"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
