import PageHeader from '@/components/PageHeader';

export default function CustomerProperties() {
  return (
    <div className="space-y-6 pb-10">
      <PageHeader 
        title="My Properties" 
        subtitle="Properties you've saved or your agent has recommended." 
      />
      
      <div className="card p-10 text-center flex flex-col items-center justify-center min-h-[400px]">
        <div className="bg-primary/10 text-primary p-4 rounded-full mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        </div>
        <h3 className="text-lg font-semibold text-foreground">No properties yet</h3>
        <p className="text-muted-foreground mt-2 max-w-sm">
          Browse our collection and save properties you love, or ask your agent to add recommendations here.
        </p>
        <button className="mt-6 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
          Browse Collection
        </button>
      </div>
    </div>
  );
}
