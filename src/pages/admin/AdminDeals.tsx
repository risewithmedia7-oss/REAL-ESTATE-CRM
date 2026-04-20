import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Loader2, AlertCircle, IndianRupee, Calendar, User, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { dealAPI } from "@/lib/api";
import { queryKeys } from "@/utils/queryConfig";
import { useToast } from "@/components/ui/use-toast";
import { useCompanyId } from "@/hooks/useCompanyId";

interface Deal {
  _id: string;
  dealName: string;
  dealValue: number;
  dealStage: string;
  leadId?: { leadName: string };
  propertyId?: { title: string };
  outcome: string;
  expectedClosingDate?: string;
  assignedTo?: { name: string };
  createdAt: string;
}

const dealStages = [
  "New",
  "Contacted",
  "Site Visit Scheduled",
  "Site Visit Completed",
  "Negotiation",
  "Closed",
];

const stageColors: Record<string, string> = {
  New: "bg-blue-100 text-blue-800",
  Contacted: "bg-purple-100 text-purple-800",
  "Site Visit Scheduled": "bg-yellow-100 text-yellow-800",
  "Site Visit Completed": "bg-orange-100 text-orange-800",
  Negotiation: "bg-pink-100 text-pink-800",
  Closed: "bg-green-100 text-green-800",
};

const outcomeColors: Record<string, string> = {
  Pending: "bg-gray-100 text-gray-800",
  Won: "bg-green-100 text-green-800",
  Lost: "bg-red-100 text-red-800",
};

export default function AdminDeals() {
  const [search, setSearch] = useState("");
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const companyId = useCompanyId();

  // ════════════════════════════════════════════════════════════
  // QUERIES
  // ════════════════════════════════════════════════════════════

  const { data: dealsData, isLoading, error } = useQuery({
    queryKey: queryKeys.deals.list({ search, companyId }),
    queryFn: () => dealAPI.getAll({ companyId, search: search || undefined }),
  });

  const deals = Array.isArray(dealsData?.data) ? dealsData.data : [];

  const groupedDeals = useMemo(() => {
    const grouped: Record<string, Deal[]> = {};
    dealStages.forEach((stage) => {
      grouped[stage] = deals.filter((d: Deal) => d.dealStage === stage);
    });
    return grouped;
  }, [deals]);


  // ════════════════════════════════════════════════════════════
  // MUTATIONS
  // ════════════════════════════════════════════════════════════

  const updateStageMutation = useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: string }) =>
      dealAPI.updateStage(id, stage),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.deals.all });
      toast({ title: "Success", description: "Deal stage updated" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to update deal",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => dealAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.deals.all });
      toast({ title: "Success", description: "Deal deleted" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to delete deal",
        variant: "destructive",
      });
    },
  });

  // ════════════════════════════════════════════════════════════
  // RENDER
  // ════════════════════════════════════════════════════════════

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading deals...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex flex-col items-center gap-3">
          <AlertCircle className="w-8 h-8 text-red-500" />
          <p className="text-red-600">Failed to load deals</p>
        </div>
      </div>
    );
  }

  const totalDealValue = deals.reduce((sum: number, d: Deal) => sum + (d.dealValue || 0), 0);
  const closedDeals = deals.filter((d: Deal) => d.dealStage === "Closed");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Deals Pipeline</h1>
          <p className="text-muted-foreground mt-1">
            Manage {deals.length} deals across your pipeline
          </p>
        </div>
        <Button className="bg-primary hover:bg-primary/90">
          <Plus className="w-4 h-4 mr-2" />
          New Deal
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Input
          type="text"
          placeholder="Search deals by name, property, or lead..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-4"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card rounded-lg p-4 border border-border/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm">Total Deal Value</p>
              <p className="text-2xl font-bold text-primary">₹{totalDealValue.toLocaleString("en-IN")}</p>
            </div>
            <IndianRupee className="w-8 h-8 text-primary opacity-50" />
          </div>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm">Active Deals</p>
              <p className="text-2xl font-bold text-blue-600">{deals.filter((d: Deal) => d.dealStage !== "Closed").length}</p>
            </div>
            <Calendar className="w-8 h-8 text-blue-600 opacity-50" />
          </div>
        </div>
        <div className="bg-card rounded-lg p-4 border border-border/50">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-muted-foreground text-sm">Closed Deals</p>
              <p className="text-2xl font-bold text-green-600">{closedDeals.length}</p>
            </div>
            <User className="w-8 h-8 text-green-600 opacity-50" />
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-6 w-full min-w-max">
          {dealStages.map((stage) => (
            <div
              key={stage}
              className="flex-shrink-0 w-80 bg-muted/30 rounded-lg border border-border/50 p-4"
            >
              {/* Stage Header */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-foreground">{stage}</h3>
                <span className="bg-muted text-muted-foreground text-xs font-semibold px-2 py-1 rounded">
                  {groupedDeals[stage]?.length || 0}
                </span>
              </div>

              {/* Deal Cards */}
              <div className="space-y-3 min-h-[300px]">
                {groupedDeals[stage]?.length === 0 ? (
                  <div className="text-center text-muted-foreground text-sm py-8">
                    No deals in this stage
                  </div>
                ) : (
                  groupedDeals[stage]?.map((deal: Deal) => (
                    <div
                      key={deal._id}
                      className="bg-background rounded-lg p-3 border border-border/50 hover:border-border transition-all cursor-move hover:shadow-md"
                      draggable={false}
                    >
                      {/* Deal Header */}
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h4 className="font-semibold text-sm text-foreground truncate">
                            {deal.dealName}
                          </h4>
                          {deal.leadId && (
                            <p className="text-xs text-muted-foreground truncate">
                              {deal.leadId.leadName}
                            </p>
                          )}
                        </div>
                        <span className={`text-xs font-semibold px-2 py-1 rounded ${outcomeColors[deal.outcome] || 'bg-gray-100'}`}>
                          {deal.outcome}
                        </span>
                      </div>

                      {/* Deal Body */}
                      {deal.propertyId && (
                        <p className="text-xs text-muted-foreground mb-2 truncate">
                          {deal.propertyId.title}
                        </p>
                      )}

                      {/* Deal Value */}
                      <div className="flex items-center justify-between mb-3 bg-muted/50 rounded p-2">
                        <span className="text-xs text-muted-foreground">Value</span>
                        <span className="text-sm font-bold text-primary">
                          ₹{deal.dealValue.toLocaleString("en-IN")}
                        </span>
                      </div>

                      {/* Deal Actions */}
                      <div className="flex gap-2 text-xs">
                        {stage !== "Closed" && (
                          <button
                            onClick={() => {
                              const nextStageIndex = dealStages.indexOf(stage) + 1;
                              if (nextStageIndex < dealStages.length) {
                                updateStageMutation.mutate({
                                  id: deal._id,
                                  stage: dealStages[nextStageIndex],
                                });
                              }
                            }}
                            disabled={updateStageMutation.isPending}
                            className="flex-1 bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 px-2 py-1 rounded transition-colors disabled:opacity-50"
                          >
                            Move
                          </button>
                        )}
                        <button
                          onClick={() => {
                            if (window.confirm("Delete this deal?")) {
                              deleteMutation.mutate(deal._id);
                            }
                          }}
                          disabled={deleteMutation.isPending}
                          className="flex-1 bg-red-500/10 hover:bg-red-500/20 text-red-600 px-2 py-1 rounded transition-colors disabled:opacity-50"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Stage Transition Legend */}
      <div className="bg-muted/30 rounded-lg p-4 border border-border/50">
        <p className="text-sm font-semibold text-foreground mb-3">Pipeline Stages:</p>
        <div className="flex flex-wrap gap-2">
          {dealStages.map((stage) => (
            <span key={stage} className={`text-xs px-3 py-1 rounded-full ${stageColors[stage]}`}>
              {stage}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
