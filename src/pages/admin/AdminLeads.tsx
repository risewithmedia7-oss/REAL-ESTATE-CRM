import { useMemo, useState, useCallback } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, CheckCircle, Edit2, Loader2, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { leadAPI } from "@/lib/api";
import { queryKeys } from "@/utils/queryConfig";
import { useToast } from "@/components/ui/use-toast";
import { useCompanyId } from "@/hooks/useCompanyId";

interface Lead {
  _id: string;
  leadName: string;
  leadEmail: string;
  leadPhone: string;
  leadStage: string;
  priority: string;
  assignedTo?: { name: string; _id: string };
  propertyId?: { title: string };
  outcome: string;
  createdAt: string;
}

const stageColors: Record<string, string> = {
  "Initial Interest": "bg-blue-100 text-blue-800",
  Contacted: "bg-purple-100 text-purple-800",
  "Site Visit Scheduled": "bg-yellow-100 text-yellow-800",
  "Site Visit Completed": "bg-orange-100 text-orange-800",
  Negotiation: "bg-pink-100 text-pink-800",
  "Deal Created": "bg-green-100 text-green-800",
  Closed: "bg-gray-100 text-gray-800",
};

const priorityColors: Record<string, string> = {
  Hot: "bg-red-100 text-red-800",
  Warm: "bg-yellow-100 text-yellow-800",
  Cold: "bg-blue-100 text-blue-800",
};

const outcomeColors: Record<string, string> = {
  Pending: "bg-gray-100 text-gray-800",
  Won: "bg-green-100 text-green-800",
  Lost: "bg-red-100 text-red-800",
  Abandoned: "bg-orange-100 text-orange-800",
};

const stages = [
  "Initial Interest",
  "Contacted",
  "Site Visit Scheduled",
  "Site Visit Completed",
  "Negotiation",
  "Deal Created",
  "Closed",
];

export default function AdminLeads() {
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 20;
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const companyId = useCompanyId();

  const { data: leadsData, isLoading, error, isFetching } = useQuery({
    queryKey: queryKeys.leads.list({ search, stage: stageFilter, priority: priorityFilter, page, limit, companyId }),
    queryFn: () =>
      leadAPI.getAll({
        companyId,
        search: search || undefined,
        stage: stageFilter === "all" ? undefined : stageFilter,
        priority: priorityFilter === "all" ? undefined : priorityFilter,
        page,
        limit,
      }),
  });

  const leads = Array.isArray(leadsData?.data) ? leadsData.data : [];
  const pagination = leadsData?.pagination || { total: 0, totalPages: 1, page: 1, limit };
  const leadStats = useMemo(
    () => ({
      hot: leads.filter((lead: Lead) => lead.priority === "Hot").length,
      pending: leads.filter((lead: Lead) => lead.outcome === "Pending").length,
      won: leads.filter((lead: Lead) => lead.outcome === "Won").length,
    }),
    [leads]
  );

  const deleteMutation = useMutation({
    mutationFn: (id: string) => leadAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.leads.all });
      toast({
        title: "Success",
        description: "Lead deleted successfully",
      });
    },
    onError: (mutationError: any) => {
      toast({
        title: "Error",
        description: mutationError.response?.data?.message || "Failed to delete lead",
        variant: "destructive",
      });
    },
  });

  const updateStageMutation = useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: string }) => leadAPI.updateStage(id, stage),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.leads.all });
      toast({
        title: "Success",
        description: "Lead stage updated",
      });
    },
    onError: (mutationError: any) => {
      toast({
        title: "Error",
        description: mutationError.response?.data?.message || "Failed to update stage",
        variant: "destructive",
      });
    },
  });

  const qualifyMutation = useMutation({
    mutationFn: (id: string) => leadAPI.qualify(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.leads.all });
      toast({
        title: "Success",
        description: "Lead qualified",
      });
    },
    onError: (mutationError: any) => {
      toast({
        title: "Error",
        description: mutationError.response?.data?.message || "Failed to qualify lead",
        variant: "destructive",
      });
    },
  });

  // Memoize event handlers to prevent re-renders
  const handleSearchChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(event.target.value);
    setPage(1);
  }, []);

  const handleStageFilterChange = useCallback((event: React.ChangeEvent<HTMLSelectElement>) => {
    setStageFilter(event.target.value);
    setPage(1);
  }, []);

  const handlePriorityFilterChange = useCallback((event: React.ChangeEvent<HTMLSelectElement>) => {
    setPriorityFilter(event.target.value);
    setPage(1);
  }, []);

  const handlePageChange = useCallback((newPage: number) => {
    setPage(newPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleDelete = useCallback(
    (id: string) => {
      if (window.confirm("Are you sure you want to delete this lead?")) {
        deleteMutation.mutate(id);
      }
    },
    [deleteMutation]
  );

  const handleUpdateStage = useCallback(
    (id: string, stage: string) => {
      updateStageMutation.mutate({ id, stage });
    },
    [updateStageMutation]
  );

  const handleQualify = useCallback(
    (id: string) => {
      qualifyMutation.mutate(id);
    },
    [qualifyMutation]
  );

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading leads...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <AlertCircle className="h-8 w-8 text-red-500" />
          <p className="text-red-600">Failed to load leads</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Leads</h1>
          <p className="mt-1 text-muted-foreground">
            Manage {pagination.total} leads across your pipeline
            {isFetching ? " • refreshing" : ""}
          </p>
        </div>
        <Button className="bg-primary hover:bg-primary/90">
          <Plus className="mr-2 h-4 w-4" />
          New Lead
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={handleSearchChange}
            className="pl-10"
          />
        </div>

        <select
          value={stageFilter}
          onChange={handleStageFilterChange}
          className="rounded-lg border border-border/50 bg-background px-4 py-2 transition-colors hover:border-border focus:border-primary focus:outline-none"
        >
          <option value="all">All Stages</option>
          {stages.map((stage) => (
            <option key={stage} value={stage}>
              {stage}
            </option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={handlePriorityFilterChange}
          className="rounded-lg border border-border/50 bg-background px-4 py-2 transition-colors hover:border-border focus:border-primary focus:outline-none"
        >
          <option value="all">All Priorities</option>
          <option value="Hot">Hot</option>
          <option value="Warm">Warm</option>
          <option value="Cold">Cold</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-lg border border-border/50">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="border-b border-border/50 bg-muted/50">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Lead Name</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Email</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Phone</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Stage</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Priority</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Outcome</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-muted-foreground">
                    No leads found
                  </td>
                </tr>
              ) : (
                leads.map((lead: Lead) => (
                  <tr key={lead._id} className="border-t border-border/50 transition-colors hover:bg-muted/50">
                    <td className="px-6 py-3 text-sm font-medium text-foreground">{lead.leadName}</td>
                    <td className="px-6 py-3 text-sm text-muted-foreground">{lead.leadEmail}</td>
                    <td className="px-6 py-3 text-sm text-muted-foreground">{lead.leadPhone}</td>
                    <td className="px-6 py-3 text-sm">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${stageColors[lead.leadStage] || "bg-gray-100"}`}>
                        {lead.leadStage}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-sm">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${priorityColors[lead.priority] || "bg-gray-100"}`}>
                        {lead.priority}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-sm">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${outcomeColors[lead.outcome] || "bg-gray-100"}`}>
                        {lead.outcome}
                      </span>
                    </td>
                    <td className="px-6 py-3 text-sm">
                      <div className="flex gap-2">
                        {lead.outcome === "Pending" && lead.leadStage !== "Closed" && (
                          <button
                            onClick={() => handleUpdateStage(lead._id, "Negotiation")}
                            disabled={updateStageMutation.isPending}
                            className="rounded p-2 transition-colors hover:bg-blue-100 disabled:opacity-50"
                            title="Move to Negotiation"
                          >
                            <CheckCircle className="h-4 w-4 text-blue-600" />
                          </button>
                        )}
                        {lead.leadStage !== "Closed" && (
                          <button
                            onClick={() => handleQualify(lead._id)}
                            disabled={qualifyMutation.isPending}
                            className="rounded p-2 transition-colors hover:bg-green-100 disabled:opacity-50"
                            title="Qualify"
                          >
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          </button>
                        )}
                        <button className="rounded p-2 transition-colors hover:bg-gray-100" title="Edit">
                          <Edit2 className="h-4 w-4 text-gray-600" />
                        </button>
                        <button
                          onClick={() => handleDelete(lead._id)}
                          disabled={deleteMutation.isPending}
                          className="rounded p-2 transition-colors hover:bg-red-100 disabled:opacity-50"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex flex-col gap-3 rounded-lg border border-border/50 bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages} • {pagination.total} total leads
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handlePageChange(Math.max(1, page - 1))}
              disabled={page === 1 || isFetching}
              className="rounded-lg border border-border/50 bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              ← Previous
            </button>
            <button
              onClick={() => handlePageChange(Math.min(pagination.totalPages, page + 1))}
              disabled={page === pagination.totalPages || isFetching}
              className="rounded-lg border border-border/50 bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next →
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="rounded-lg border border-border/50 bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Leads</p>
          <p className="text-2xl font-bold text-foreground">{pagination.total}</p>
        </div>
        <div className="rounded-lg border border-border/50 bg-card p-4">
          <p className="text-sm text-muted-foreground">Hot Leads</p>
          <p className="text-2xl font-bold text-red-600">{leadStats.hot}</p>
        </div>
        <div className="rounded-lg border border-border/50 bg-card p-4">
          <p className="text-sm text-muted-foreground">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">{leadStats.pending}</p>
        </div>
        <div className="rounded-lg border border-border/50 bg-card p-4">
          <p className="text-sm text-muted-foreground">Won</p>
          <p className="text-2xl font-bold text-green-600">{leadStats.won}</p>
        </div>
      </div>
    </div>
  );
}
