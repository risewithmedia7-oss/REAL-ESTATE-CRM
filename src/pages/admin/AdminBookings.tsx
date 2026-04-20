import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Clock,
  Eye,
  Home,
  Loader2,
  Mail,
  Phone,
  PhoneCall,
  Plus,
  Search,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { bookingAPI } from "@/lib/api";
import { queryKeys } from "@/utils/queryConfig";
import { useToast } from "@/components/ui/use-toast";
import { useCompanyId } from "@/hooks/useCompanyId";

interface Booking {
  _id: string;
  propertyId?: { title?: string };
  propertyTitle?: string;
  userName?: string;
  userEmail?: string;
  userPhone?: string;
  date?: string;
  timeSlot?: string;
  notes?: string;
  calledAt?: string;
  status: "Pending" | "Confirmed" | "Completed" | "Cancelled";
  createdAt: string;
}

const statusColors: Record<Booking["status"], string> = {
  Pending: "bg-blue-100 text-blue-800",
  Confirmed: "bg-yellow-100 text-yellow-800",
  Completed: "bg-green-100 text-green-800",
  Cancelled: "bg-red-100 text-red-800",
};

export default function AdminBookings() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const limit = 20;
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const companyId = useCompanyId();

  const { data: bookingsData, isLoading, error, isFetching } = useQuery({
    queryKey: queryKeys.bookings.list({ search, status: statusFilter, page, limit, companyId }),
    queryFn: () =>
      bookingAPI.getAll({
        companyId,
        search: search || undefined,
        status: statusFilter === "all" ? undefined : statusFilter,
        page,
        limit,
      }),
  });

  const bookingPayload = bookingsData?.data;
  const bookings = Array.isArray(bookingPayload?.data) ? bookingPayload.data : [];
  const pagination = bookingPayload?.pagination || { total: 0, totalPages: 1, page: 1, limit };

  const bookingStats = useMemo(
    () => ({
      pending: bookings.filter((booking: Booking) => booking.status === "Pending").length,
      confirmed: bookings.filter((booking: Booking) => booking.status === "Confirmed").length,
      completed: bookings.filter((booking: Booking) => booking.status === "Completed").length,
    }),
    [bookings]
  );

  const markCalledMutation = useMutation({
    mutationFn: (bookingId: string) => bookingAPI.markAsCalled(bookingId, "Called from admin bookings"),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.bookings.all });
      const updatedBooking = response?.data;
      if (updatedBooking?._id) {
        setSelectedBooking(updatedBooking);
      }
      toast({
        title: "Call status updated",
        description: "Booking marked as called and confirmed.",
      });
    },
    onError: (mutationError: any) => {
      toast({
        title: "Error",
        description: mutationError.response?.data?.message || "Failed to mark booking as called",
        variant: "destructive",
      });
    },
  });

  const handleEmailClient = async (booking: Booking) => {
    if (!booking.userEmail) {
      toast({
        title: "No email available",
        description: "This booking does not have a client email address.",
        variant: "destructive",
      });
      return;
    }

    const subject = encodeURIComponent(
      `Regarding your booking for ${booking.propertyId?.title || booking.propertyTitle || "the property"}`
    );
    const body = encodeURIComponent(
      `Hi ${booking.userName || "there"},\n\nThis is regarding your booking scheduled on ${new Date(
        booking.date || booking.createdAt
      ).toLocaleDateString("en-GB")}${booking.timeSlot ? ` at ${booking.timeSlot}` : ""}.\n\nThanks.`
    );
    const mailtoUrl = `mailto:${booking.userEmail}?subject=${subject}&body=${body}`;

    try {
      window.location.href = mailtoUrl;
      toast({
        title: "Opening email app",
        description: `Composing email to ${booking.userEmail}`,
      });
    } catch (error) {
      try {
        await navigator.clipboard.writeText(booking.userEmail);
        toast({
          title: "Email copied",
          description: "No mail app opened, so the email address was copied instead.",
        });
      } catch {
        toast({
          title: "Email action failed",
          description: booking.userEmail,
          variant: "destructive",
        });
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading bookings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <AlertCircle className="h-8 w-8 text-red-500" />
          <p className="text-red-600">Failed to load bookings</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Bookings</h1>
          <p className="mt-1 text-muted-foreground">
            Manage {pagination.total} property bookings
            {isFetching ? " • refreshing" : ""}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            New call requests from the property pages appear here automatically.
          </p>
        </div>
        <Button className="bg-primary hover:bg-primary/90">
          <Plus className="mr-2 h-4 w-4" />
          New Booking
        </Button>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by property, client, email, or phone..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            className="pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(event) => {
            setStatusFilter(event.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-border bg-card px-4 py-2 text-sm text-foreground outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="all">All Status</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      {bookings.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center rounded-lg border border-border/50 bg-card text-center">
          <Clock className="mb-4 h-12 w-12 text-muted-foreground/30" />
          <p className="text-muted-foreground">No bookings found</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-border/50 bg-card">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="border-b border-border bg-muted/20">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold text-foreground">Property</th>
                  <th className="px-6 py-4 text-left font-semibold text-foreground">Client</th>
                  <th className="px-6 py-4 text-left font-semibold text-foreground">Contact</th>
                  <th className="px-6 py-4 text-left font-semibold text-foreground">Status</th>
                  <th className="px-6 py-4 text-left font-semibold text-foreground">Date</th>
                  <th className="px-6 py-4 text-left font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking: Booking) => (
                  <tr key={booking._id} className="border-b border-border/50 transition-colors hover:bg-muted/20">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Home className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium text-foreground">
                          {booking.propertyId?.title || booking.propertyTitle || "N/A"}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span className="text-foreground">{booking.userName || "N/A"}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      <div className="mb-1 flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        <span className="truncate">{booking.userEmail || "N/A"}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Phone className="h-3 w-3" />
                        <span>{booking.userPhone || "N/A"}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusColors[booking.status]}`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {new Date(booking.date || booking.createdAt).toLocaleDateString("en-GB")}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm" onClick={() => setSelectedBooking(booking)}>
                          <Eye className="mr-1 h-4 w-4" />
                          View
                        </Button>
                        {booking.userPhone ? (
                          <a href={`tel:${booking.userPhone}`}>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => markCalledMutation.mutate(booking._id)}
                              disabled={markCalledMutation.isPending}
                            >
                              <PhoneCall className="mr-1 h-4 w-4" />
                              Call
                            </Button>
                          </a>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex flex-col gap-3 rounded-lg border border-border/50 bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages} • {pagination.total} total bookings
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

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="rounded-lg border border-border/50 bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Bookings</p>
          <p className="text-2xl font-bold text-foreground">{pagination.total}</p>
        </div>
        <div className="rounded-lg border border-border/50 bg-card p-4">
          <p className="text-sm text-muted-foreground">Pending</p>
          <p className="text-2xl font-bold text-blue-600">{bookingStats.pending}</p>
        </div>
        <div className="rounded-lg border border-border/50 bg-card p-4">
          <p className="text-sm text-muted-foreground">Confirmed</p>
          <p className="text-2xl font-bold text-yellow-600">{bookingStats.confirmed}</p>
        </div>
        <div className="rounded-lg border border-border/50 bg-card p-4">
          <p className="text-sm text-muted-foreground">Completed</p>
          <p className="text-2xl font-bold text-green-600">{bookingStats.completed}</p>
        </div>
      </div>

      {selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-2xl rounded-xl bg-card p-6 shadow-2xl">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Booking Details</h2>
                <p className="text-sm text-muted-foreground">
                  Review and contact this client from here.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBooking(null)}
                className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-border/50 bg-muted/20 p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Property</p>
                <p className="mt-1 text-lg font-semibold text-foreground">
                  {selectedBooking.propertyId?.title || selectedBooking.propertyTitle || "N/A"}
                </p>
              </div>

              <div className="rounded-lg border border-border/50 bg-muted/20 p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Status</p>
                <p className="mt-1 text-lg font-semibold text-foreground">{selectedBooking.status}</p>
              </div>

              <div className="rounded-lg border border-border/50 bg-muted/20 p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Client Name</p>
                <p className="mt-1 text-lg font-semibold text-foreground">{selectedBooking.userName || "N/A"}</p>
              </div>

              <div className="rounded-lg border border-border/50 bg-muted/20 p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Phone</p>
                <p className="mt-1 text-lg font-semibold text-foreground">{selectedBooking.userPhone || "N/A"}</p>
              </div>

              <div className="rounded-lg border border-border/50 bg-muted/20 p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Email</p>
                <p className="mt-1 break-all text-lg font-semibold text-foreground">
                  {selectedBooking.userEmail || "N/A"}
                </p>
              </div>

              <div className="rounded-lg border border-border/50 bg-muted/20 p-4">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">Appointment</p>
                <p className="mt-1 text-lg font-semibold text-foreground">
                  {new Date(selectedBooking.date || selectedBooking.createdAt).toLocaleDateString("en-GB")}
                  {selectedBooking.timeSlot ? ` at ${selectedBooking.timeSlot}` : ""}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              {selectedBooking.userPhone ? (
                <a href={`tel:${selectedBooking.userPhone}`}>
                  <Button
                    type="button"
                    className="bg-primary hover:bg-primary/90"
                    onClick={() => markCalledMutation.mutate(selectedBooking._id)}
                    disabled={markCalledMutation.isPending}
                  >
                    <PhoneCall className="mr-2 h-4 w-4" />
                    {markCalledMutation.isPending ? "Calling..." : "Call Client"}
                  </Button>
                </a>
              ) : null}

              {selectedBooking.userEmail ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => handleEmailClient(selectedBooking)}
                >
                  <Mail className="mr-2 h-4 w-4" />
                  Email Client
                </Button>
              ) : null}

              <Button type="button" variant="outline" onClick={() => setSelectedBooking(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
