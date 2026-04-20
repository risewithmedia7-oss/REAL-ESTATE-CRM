import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Edit2, Loader2, Mail, Phone, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { contactAPI } from "@/lib/api";
import { queryKeys } from "@/utils/queryConfig";
import { useToast } from "@/components/ui/use-toast";
import { useCompanyId } from "@/hooks/useCompanyId";

interface Contact {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  contactType: string;
  company?: string;
  createdAt: string;
}

const typeColors: Record<string, string> = {
  Buyer: "bg-blue-100 text-blue-800",
  Seller: "bg-green-100 text-green-800",
  Investor: "bg-purple-100 text-purple-800",
  Agent: "bg-orange-100 text-orange-800",
  Other: "bg-gray-100 text-gray-800",
};

export default function AdminContacts() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 20;
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const companyId = useCompanyId();

  const { data: contactsData, isLoading, error, isFetching } = useQuery({
    queryKey: queryKeys.contacts.list({ search, type: typeFilter, page, limit, companyId }),
    queryFn: () =>
      contactAPI.getAll({
        companyId,
        search: search || undefined,
        contactType: typeFilter === "all" ? undefined : typeFilter,
        page,
        limit,
      }),
  });

  const contacts = Array.isArray(contactsData?.data) ? contactsData.data : [];
  const pagination = contactsData?.pagination || { total: 0, totalPages: 1, page: 1, limit };
  const contactStats = useMemo(
    () => ({
      buyers: contacts.filter((contact: Contact) => contact.contactType === "Buyer").length,
      sellers: contacts.filter((contact: Contact) => contact.contactType === "Seller").length,
    }),
    [contacts]
  );

  const deleteMutation = useMutation({
    mutationFn: (id: string) => contactAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.contacts.all });
      toast({ title: "Success", description: "Contact deleted" });
    },
    onError: (mutationError: any) => {
      toast({
        title: "Error",
        description: mutationError.response?.data?.message || "Failed to delete contact",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading contacts...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <AlertCircle className="h-8 w-8 text-red-500" />
          <p className="text-red-600">Failed to load contacts</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Contacts</h1>
          <p className="mt-1 text-muted-foreground">
            Manage {pagination.total} contacts in your database
            {isFetching ? " • refreshing" : ""}
          </p>
        </div>
        <Button className="bg-primary hover:bg-primary/90">
          <Plus className="mr-2 h-4 w-4" />
          New Contact
        </Button>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search by name, email, or phone..."
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            className="pl-10"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(event) => {
            setTypeFilter(event.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-border/50 bg-background px-4 py-2 transition-colors hover:border-border focus:border-primary focus:outline-none"
        >
          <option value="all">All Types</option>
          <option value="Buyer">Buyer</option>
          <option value="Seller">Seller</option>
          <option value="Investor">Investor</option>
          <option value="Agent">Agent</option>
          <option value="Other">Other</option>
        </select>
      </div>

      <div className="overflow-hidden rounded-lg border border-border/50 bg-card">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-border/50 bg-muted/30">
                <th className="px-6 py-4 text-left font-semibold text-foreground">Name</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Email</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Phone</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Type</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Company</th>
                <th className="px-6 py-4 text-left font-semibold text-foreground">Date Added</th>
                <th className="px-6 py-4 text-right font-semibold text-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {contacts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-muted-foreground">
                    No contacts found
                  </td>
                </tr>
              ) : (
                contacts.map((contact: Contact) => (
                  <tr key={contact._id} className="border-b border-border/50 transition-colors hover:bg-muted/20">
                    <td className="px-6 py-4 font-medium text-foreground">
                      {contact.firstName} {contact.lastName}
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        <span className="truncate">{contact.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4" />
                        {contact.phone}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${typeColors[contact.contactType] || typeColors.Other}`}>
                        {contact.contactType}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground">{contact.company || "-"}</td>
                    <td className="px-6 py-4 text-muted-foreground">
                      {new Date(contact.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button size="sm" variant="ghost" className="text-primary hover:bg-primary/10">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-destructive hover:bg-destructive/10"
                          onClick={() => {
                            if (window.confirm("Delete this contact?")) {
                              deleteMutation.mutate(contact._id);
                            }
                          }}
                          disabled={deleteMutation.isPending}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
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
            Page {pagination.page} of {pagination.totalPages} • {pagination.total} total contacts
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

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-lg border border-border/50 bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Contacts</p>
          <p className="text-2xl font-bold text-foreground">{pagination.total}</p>
        </div>
        <div className="rounded-lg border border-border/50 bg-card p-4">
          <p className="text-sm text-muted-foreground">Buyers</p>
          <p className="text-2xl font-bold text-blue-600">{contactStats.buyers}</p>
        </div>
        <div className="rounded-lg border border-border/50 bg-card p-4">
          <p className="text-sm text-muted-foreground">Sellers</p>
          <p className="text-2xl font-bold text-green-600">{contactStats.sellers}</p>
        </div>
      </div>
    </div>
  );
}
