import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, Users, Building2, Handshake, UserRound, X, ArrowRight, Loader2 } from 'lucide-react';
import { searchAPI } from '@/lib/api';

interface SearchResult {
  leads: any[];
  properties: any[];
  deals: any[];
  contacts: any[];
}

const PRIORITY_COLOR: Record<string, string> = {
  Hot: 'text-red-600 bg-red-50',
  Warm: 'text-amber-600 bg-amber-50',
  Cold: 'text-blue-600 bg-blue-50',
};

export default function GlobalSearch() {
  const [open, setOpen]   = useState(false);
  const [query, setQuery] = useState('');
  const inputRef          = useRef<HTMLInputElement>(null);
  const navigate          = useNavigate();

  // Keyboard shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(prev => !prev);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
    else setQuery('');
  }, [open]);

  const { data, isLoading } = useQuery<SearchResult>({
    queryKey: ['global-search', query],
    queryFn: () => searchAPI.global(query).then(r => r.data),
    enabled: query.trim().length >= 2,
    staleTime: 10_000,
  });

  const hasResults = data && (
    data.leads.length + data.properties.length + data.deals.length + data.contacts.length > 0
  );

  const go = useCallback((path: string) => {
    navigate(path);
    setOpen(false);
  }, [navigate]);

  if (!open) return (
    <button
      onClick={() => setOpen(true)}
      className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border text-xs text-muted-foreground hover:border-primary/40 hover:text-foreground transition-all"
    >
      <Search className="h-3.5 w-3.5" />
      <span>Search…</span>
      <kbd className="ml-1 px-1.5 py-0.5 text-[10px] rounded bg-muted font-mono">⌘K</kbd>
    </button>
  );

  return (
    <div className="fixed inset-0 z-[200] flex items-start justify-center pt-20 px-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={() => setOpen(false)}
      />

      {/* Modal */}
      <div className="relative w-full max-w-xl bg-card rounded-2xl shadow-xl border border-border overflow-hidden">
        {/* Input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          {isLoading
            ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground shrink-0" />
            : <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          }
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search leads, properties, deals, contacts…"
            className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-none"
          />
          <button onClick={() => setOpen(false)} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[440px] overflow-y-auto">
          {query.trim().length < 2 ? (
            <div className="px-4 py-8 text-center">
              <Search className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Type at least 2 characters to search</p>
            </div>
          ) : !hasResults && !isLoading ? (
            <div className="px-4 py-8 text-center">
              <p className="text-sm text-muted-foreground">No results for "<strong>{query}</strong>"</p>
            </div>
          ) : (
            <div className="py-2">
              {/* Leads */}
              {data?.leads && data.leads.length > 0 && (
                <Section title="Leads" icon={Users}>
                  {data.leads.map(lead => (
                    <ResultRow
                      key={lead._id}
                      onClick={() => go(`/admin/leads/${lead._id}`)}
                      primary={lead.leadName}
                      secondary={lead.leadEmail}
                      badge={lead.priority}
                      badgeClass={PRIORITY_COLOR[lead.priority] ?? ''}
                      meta={lead.leadStage}
                    />
                  ))}
                </Section>
              )}

              {/* Properties */}
              {data?.properties && data.properties.length > 0 && (
                <Section title="Properties" icon={Building2}>
                  {data.properties.map(p => (
                    <ResultRow
                      key={p._id}
                      onClick={() => go(`/admin/properties`)}
                      primary={p.title}
                      secondary={p.location}
                      meta={p.status}
                    />
                  ))}
                </Section>
              )}

              {/* Deals */}
              {data?.deals && data.deals.length > 0 && (
                <Section title="Deals" icon={Handshake}>
                  {data.deals.map(d => (
                    <ResultRow
                      key={d._id}
                      onClick={() => go('/admin/deals')}
                      primary={d.dealName}
                      secondary={`₹${(d.dealValue / 100000).toFixed(1)}L`}
                      meta={d.dealStage}
                    />
                  ))}
                </Section>
              )}

              {/* Contacts */}
              {data?.contacts && data.contacts.length > 0 && (
                <Section title="Contacts" icon={UserRound}>
                  {data.contacts.map(c => (
                    <ResultRow
                      key={c._id}
                      onClick={() => go('/admin/contacts')}
                      primary={`${c.firstName} ${c.lastName}`}
                      secondary={c.email}
                      meta={c.phone}
                    />
                  ))}
                </Section>
              )}
            </div>
          )}
        </div>

        {/* Footer hint */}
        <div className="px-4 py-2 border-t border-border flex items-center justify-between text-[10px] text-muted-foreground">
          <span>Press <kbd className="px-1 py-0.5 rounded bg-muted font-mono">↵</kbd> to navigate</span>
          <span>Press <kbd className="px-1 py-0.5 rounded bg-muted font-mono">Esc</kbd> to close</span>
        </div>
      </div>
    </div>
  );
}

function Section({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) {
  return (
    <div className="mb-1">
      <div className="flex items-center gap-2 px-4 py-1.5">
        <Icon className="h-3 w-3 text-muted-foreground" />
        <span className="text-[10px] uppercase tracking-widest font-semibold text-muted-foreground">{title}</span>
      </div>
      {children}
    </div>
  );
}

function ResultRow({ onClick, primary, secondary, meta, badge, badgeClass }: {
  onClick: () => void;
  primary: string;
  secondary?: string;
  meta?: string;
  badge?: string;
  badgeClass?: string;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-muted/60 transition-colors text-left group"
    >
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{primary}</p>
        {secondary && <p className="text-xs text-muted-foreground truncate">{secondary}</p>}
      </div>
      <div className="flex items-center gap-2 shrink-0">
        {badge && <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${badgeClass}`}>{badge}</span>}
        {meta && <span className="text-[10px] text-muted-foreground hidden sm:block">{meta}</span>}
        <ArrowRight className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
    </button>
  );
}
