import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Calendar, Clock, Loader2, MapPin, MessageSquare, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { visitAPI } from "@/lib/api";
import { queryKeys } from "@/utils/queryConfig";
import { useCompanyId } from "@/hooks/useCompanyId";

interface Visit {
  _id: string;
  propertyId?: { title: string };
  contactId?: { firstName?: string; lastName?: string; name?: string };
  assignedEmployee?: { name: string };
  visitDate: string;
  status: "Scheduled" | "Completed" | "Cancelled";
  notes?: string;
  feedback?: { notes?: string };
}

const statusColors: Record<Visit["status"], string> = {
  Scheduled: "bg-blue-100 text-blue-800",
  Completed: "bg-green-100 text-green-800",
  Cancelled: "bg-red-100 text-red-800",
};

export default function AdminVisits() {
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const companyId = useCompanyId();

  const { data: visitsData, isLoading, error } = useQuery({
    queryKey: queryKeys.visits.all(companyId),
    queryFn: () => visitAPI.getAll({ companyId }),
  });

  const visitPayload = visitsData?.data;
  const visits = Array.isArray(visitPayload?.data)
    ? visitPayload.data
    : Array.isArray(visitPayload)
      ? visitPayload
      : [];

  const visitsByDate = useMemo(
    () =>
      visits.reduce((acc: Record<string, Visit[]>, visit: Visit) => {
        const date = new Date(visit.visitDate).toISOString().split("T")[0];
        if (!acc[date]) acc[date] = [];
        acc[date].push(visit);
        return acc;
      }, {}),
    [visits]
  );

  const todayVisits = visitsByDate[selectedDate] || [];

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading visits...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <AlertCircle className="h-8 w-8 text-red-500" />
          <p className="text-red-600">Failed to load visits</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Site Visits</h1>
          <p className="mt-1 text-muted-foreground">
            Schedule and track {visits.length} on-site property visits
          </p>
        </div>
        <Button className="bg-primary hover:bg-primary/90">
          <Plus className="mr-2 h-4 w-4" />
          Schedule Visit
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-lg border border-border/50 bg-card p-6">
          <div className="mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-foreground">Visit Dates</h3>
          </div>
          <div className="max-h-[32rem] space-y-2 overflow-auto pr-1">
            {Object.keys(visitsByDate)
              .sort()
              .map((date) => (
                <button
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  className={`w-full rounded-lg px-4 py-3 text-left transition-colors ${
                    selectedDate === date
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted/30 hover:bg-muted"
                  }`}
                >
                  <div className="font-medium">{new Date(date).toLocaleDateString()}</div>
                  <div className="text-xs opacity-80">{visitsByDate[date].length} visits</div>
                </button>
              ))}
          </div>
        </div>

        <div className="space-y-4 xl:col-span-2">
          <h3 className="font-semibold text-foreground">
            Visits on {new Date(selectedDate).toLocaleDateString()}
          </h3>

          {todayVisits.length === 0 ? (
            <div className="rounded-lg border border-border/50 bg-card p-8 text-center">
              <p className="text-muted-foreground">No visits scheduled for this date</p>
            </div>
          ) : (
            todayVisits.map((visit: Visit) => {
              const contactName =
                visit.contactId?.name ||
                [visit.contactId?.firstName, visit.contactId?.lastName].filter(Boolean).join(" ") ||
                "Unassigned";

              return (
                <div key={visit._id} className="rounded-lg border border-border/50 bg-card p-4">
                  <div className="mb-3 flex items-start justify-between gap-4">
                    <div>
                      <h4 className="font-semibold text-foreground">
                        {visit.propertyId?.title || "Untitled property"}
                      </h4>
                      <p className="text-sm text-muted-foreground">{contactName}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusColors[visit.status]}`}>
                      {visit.status}
                    </span>
                  </div>

                  <div className="mb-3 grid grid-cols-1 gap-3 border-y border-border/50 py-3 text-sm md:grid-cols-3">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      {new Date(visit.visitDate).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Users className="h-4 w-4" />
                      {visit.assignedEmployee?.name || "Unassigned"}
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      On site
                    </div>
                  </div>

                  {(visit.feedback?.notes || visit.notes) && (
                    <div className="rounded bg-muted/30 p-2 text-sm text-muted-foreground">
                      <div className="flex items-start gap-2">
                        <MessageSquare className="mt-0.5 h-4 w-4 flex-shrink-0" />
                        <p>{visit.feedback?.notes || visit.notes}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
