import { useCallback, useEffect, useRef, useState } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, Building2, Handshake, Loader2, Search, UserRound, Users, X } from 'lucide-react';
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
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
    else setQuery('');
  }, [open]);

  const { data, isLoading } = useQuery<SearchResult>({
    queryKey: ['global-search', query],
    queryFn: () => searchAPI.global(query).then((r) => r.data),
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

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground transition-all hover:border-primary/40 hover:text-foreground md:flex"
      >
        <Search className="h-3.5 w-3.5" />
        <span>Search...</span>
        <kbd className="ml-1 rounded bg-muted px-1.5 py-0.5 font-mono text-[10px]">Ctrl K</kbd>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-[2200] flex items-start justify-center px-4 pt-20">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={() => setOpen(false)}
      />

      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-card shadow-xl">
        <div className="flex items-center gap-3 border-b border-border px-4 py-3">
          {isLoading ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-muted-foreground" />
          ) : (
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          )}
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search leads, properties, deals, contacts..."
            className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
          <button type="button" onClick={() => setOpen(false)} className="text-muted-foreground transition-colors hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[440px] overflow-y-auto">
          {query.trim().length < 2 ? (
            <div className="px-4 py-8 text-center">
              <Search className="mx-auto mb-2 h-8 w-8 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">Type at least 2 characters to search</p>
            </div>
          ) : !hasResults && !isLoading ? (
            <div className="px-4 py-8 text-center">
              <p className="text-sm text-muted-foreground">No results for "<strong>{query}</strong>"</p>
            </div>
          ) : (
            <div className="py-2">
              {data?.leads && data.leads.length > 0 && (
                <Section title="Leads" icon={Users}>
                  {data.leads.map((lead) => (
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

              {data?.properties && data.properties.length > 0 && (
                <Section title="Properties" icon={Building2}>
                  {data.properties.map((property) => (
                    <ResultRow
                      key={property._id}
                      onClick={() => go('/admin/properties')}
                      primary={property.title}
                      secondary={property.location}
                      meta={property.status}
                    />
                  ))}
                </Section>
              )}

              {data?.deals && data.deals.length > 0 && (
                <Section title="Deals" icon={Handshake}>
                  {data.deals.map((deal) => (
                    <ResultRow
                      key={deal._id}
                      onClick={() => go('/admin/deals')}
                      primary={deal.dealName}
                      secondary={`Rs ${(deal.dealValue / 100000).toFixed(1)}L`}
                      meta={deal.dealStage}
                    />
                  ))}
                </Section>
              )}

              {data?.contacts && data.contacts.length > 0 && (
                <Section title="Contacts" icon={UserRound}>
                  {data.contacts.map((contact) => (
                    <ResultRow
                      key={contact._id}
                      onClick={() => go('/admin/contacts')}
                      primary={`${contact.firstName} ${contact.lastName}`}
                      secondary={contact.email}
                      meta={contact.phone}
                    />
                  ))}
                </Section>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border px-4 py-2 text-[10px] text-muted-foreground">
          <span>Open a result to navigate</span>
          <span>Press <kbd className="rounded bg-muted px-1 py-0.5 font-mono">Esc</kbd> to close</span>
        </div>
      </div>
    </div>
  );
}

function Section({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: ComponentType<{ className?: string }>;
  children: ReactNode;
}) {
  return (
    <div className="mb-1">
      <div className="flex items-center gap-2 px-4 py-1.5">
        <Icon className="h-3 w-3 text-muted-foreground" />
        <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{title}</span>
      </div>
      {children}
    </div>
  );
}

function ResultRow({
  onClick,
  primary,
  secondary,
  meta,
  badge,
  badgeClass,
}: {
  onClick: () => void;
  primary: string;
  secondary?: string;
  meta?: string;
  badge?: string;
  badgeClass?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-muted/60"
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{primary}</p>
        {secondary && <p className="truncate text-xs text-muted-foreground">{secondary}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {badge && <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${badgeClass}`}>{badge}</span>}
        {meta && <span className="hidden text-[10px] text-muted-foreground sm:block">{meta}</span>}
        <ArrowRight className="h-3 w-3 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
      </div>
    </button>
  );
}
