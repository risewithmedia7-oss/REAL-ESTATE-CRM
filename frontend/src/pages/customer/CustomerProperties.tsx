import { Home } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function CustomerProperties() {
  return (
    <div className="space-y-12 pb-20">
      <header className="flex flex-col gap-2">
        <p className="eyebrow">Personal Collection</p>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-primary-lux leading-tight">
          My Properties
        </h1>
        <p className="text-secondary-lux text-lg max-w-2xl mt-2">
          Properties you've saved or your advisor has recommended.
        </p>
      </header>
      
      <div className="bg-surface border border-border rounded-xl p-16 md:p-24 text-center flex flex-col items-center justify-center min-h-[400px] shadow-xs">
        <div className="w-20 h-20 bg-surface-soft border border-border rounded-full flex items-center justify-center text-gold mb-8">
          <Home size={32} strokeWidth={1.5} />
        </div>
        <div className="space-y-4 max-w-md mx-auto">
          <h3 className="font-display text-2xl font-bold text-primary-lux">Portfolio Empty</h3>
          <p className="text-secondary-lux leading-relaxed">
            Browse our curated collection and save properties you love, or ask your advisor to add recommendations here.
          </p>
        </div>
        <Link to="/properties" className="btn btn-primary mt-8 px-8">
          Browse Collection
        </Link>
      </div>
    </div>
  );
}
