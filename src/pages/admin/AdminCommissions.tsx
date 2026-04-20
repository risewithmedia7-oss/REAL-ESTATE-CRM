import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, CheckCircle, Clock, IndianRupee, Loader2, Send, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { commissionAPI } from "@/lib/api";
import { queryKeys } from "@/utils/queryConfig";
import { useCompanyId } from "@/hooks/useCompanyId";

interface Commission {
  _id: string;
  agentId?: { name: string };
  employeeId?: { name: string };
  dealId?: { dealName: string };
  dealValue: number;
  commissionRate?: number;
  commissionPercentage?: number;
  commissionAmount: number;
  status: "Pending" | "Approved" | "Paid" | "Disputed";
  createdAt: string;
}

const statusColors: Record<Commission["status"], string> = {
  Pending: "bg-yellow-100 text-yellow-800",
  Approved: "bg-blue-100 text-blue-800",
  Paid: "bg-green-100 text-green-800",
  Disputed: "bg-red-100 text-red-800",
};

export default function AdminCommissions() {
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 20;
  const companyId = useCompanyId();

  const { data: commissionsData, isLoading, error, isFetching } = useQuery({
    queryKey: queryKeys.commissions.list({ status: statusFilter, page, limit, companyId }),
    queryFn: () =>
      commissionAPI.getAll({
        companyId,
        status: statusFilter === "all" ? undefined : statusFilter,
        page,
        limit,
      }),
  });

  const commissions = Array.isArray(commissionsData?.data) ? commissionsData.data : [];
  const pagination = commissionsData?.pagination || { total: 0, totalPages: 1, page: 1, limit };
  const commissionStats = useMemo(() => {
    const totalPending = commissions
      .filter((commission: Commission) => commission.status === "Pending")
      .reduce((sum, commission: Commission) => sum + (commission.commissionAmount || 0), 0);
    const totalPaid = commissions
      .filter((commission: Commission) => commission.status === "Paid")
      .reduce((sum, commission: Commission) => sum + (commission.commissionAmount || 0), 0);

    return {
      totalPending,
      totalPaid,
      totalAll: totalPending + totalPaid,
    };
  }, [commissions]);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading commissions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <AlertCircle className="h-8 w-8 text-red-500" />
          <p className="text-red-600">Failed to load commissions</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Commissions</h1>
          <p className="mt-1 text-muted-foreground">
            Track commission approval and payout progress ({pagination.total} total)
            {isFetching ? " • refreshing" : ""}
          </p>
        </div>
        <Button className="bg-primary hover:bg-primary/90">
          <Send className="mr-2 h-4 w-4" />
          Process Payout
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-lg border border-border/50 bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Commissions</p>
              <p className="mt-1 text-2xl font-bold text-foreground">
                ₹{commissionStats.totalAll.toLocaleString("en-IN")}
              </p>
            </div>
            <IndianRupee className="h-8 w-8 text-primary/20" />
          </div>
        </div>
        <div className="rounded-lg border border-border/50 bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Pending Payout</p>
              <p className="mt-1 text-2xl font-bold text-yellow-600">
                ₹{commissionStats.totalPending.toLocaleString("en-IN")}
              </p>
            </div>
            <Clock className="h-8 w-8 text-yellow-600/20" />
          </div>
        </div>
        <div className="rounded-lg border border-border/50 bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Paid Out</p>
              <p className="mt-1 text-2xl font-bold text-green-600">
                ₹{commissionStats.totalPaid.toLocaleString("en-IN")}
              </p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-600/20" />
          </div>
        </div>
        <div className="rounded-lg border border-border/50 bg-card p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Records</p>
              <p className="mt-1 text-2xl font-bold text-blue-600">{pagination.total}</p>
            </div>
            <TrendingUp className="h-8 w-8 text-blue-600/20" />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {["all", "Pending", "Approved", "Paid", "Disputed"].map((status) => (
          <Button
            key={status}
            variant={statusFilter === status ? "default" : "outline"}
            onClick={() => {
              setStatusFilter(status);
              setPage(1);
            }}
          >
            {status === "all" ? "All" : status}
          </Button>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border border-border/50 bg-card">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-muted/30">
                <th className="px-6 py-4 text-left font-semibold text-foreground">Agent</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Deal</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Deal Value</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Rate</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Commission</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Status</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Date</th>
              </tr>
            </thead>
            <tbody>
              {commissions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-muted-foreground">
                    No commissions found
                  </td>
                </tr>
              ) : (
                commissions.map((commission: Commission) => (
                  <tr key={commission._id} className="border-b border-border/50 transition-colors hover:bg-muted/20">
                    <td className="px-6 py-4 font-medium text-foreground">
                      {commission.employeeId?.name || commission.agentId?.name || "Unassigned"}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {commission.dealId?.dealName || "Untitled deal"}
                    </td>
                    <td className="px-6 py-4 font-medium text-foreground">
                      ₹{(commission.dealValue || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {commission.commissionRate ?? commission.commissionPercentage ?? 0}%
                    </td>
                    <td className="px-6 py-4 font-semibold text-primary">
                      ₹{(commission.commissionAmount || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColors[commission.status]}`}>
                        {commission.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {new Date(commission.createdAt).toLocaleDateString()}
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
            Page {pagination.page} of {pagination.totalPages} • {pagination.total} total commissions
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(Math.max(1, page - 1))}
              disabled={page === 1 || isFetching}
              className="rounded-lg border border-border/50 bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() => setPage(Math.min(pagination.totalPages, page + 1))}
              disabled={page === pagination.totalPages || isFetching}
              className="rounded-lg border border-border/50 bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
