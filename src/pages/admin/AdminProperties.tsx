import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Edit2,
  Home,
  IndianRupee,
  Loader2,
  MapPin,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { propertyAPI } from "@/lib/api";
import { queryKeys } from "@/utils/queryConfig";
import { useToast } from "@/components/ui/use-toast";
import { useCompanyId } from "@/hooks/useCompanyId";

interface Property {
  _id: string;
  title: string;
  location: string;
  price: number | string;
  bedrooms: number;
  bathrooms: number;
  sqft: string;
  type: string;
  status: string;
  images?: string[];
}

const initialFormState = {
  title: "",
  description: "",
  price: "",
  type: "House",
  bedrooms: "0",
  bathrooms: "0",
  sqft: "",
  location: "",
  phone: "",
  status: "Available",
};

export default function AdminProperties() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState(initialFormState);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const companyId = useCompanyId();

  const { data: propertiesData, isLoading, error, isFetching } = useQuery({
    queryKey: queryKeys.properties.list({ search, type: typeFilter, companyId }),
    queryFn: () =>
      propertyAPI.getAll({
        companyId,
        search: search || undefined,
        type: typeFilter === "all" ? undefined : typeFilter,
      }),
  });

  const propertyPayload = propertiesData?.data;
  const properties = Array.isArray(propertyPayload) ? propertyPayload : [];

  const propertyStats = useMemo(() => {
    const totalValue = properties.reduce(
      (sum, property: Property) => sum + Number(property.price || 0),
      0
    );

    return {
      totalValue,
      averageValue: properties.length ? totalValue / properties.length : 0,
    };
  }, [properties]);

  const resetCreateForm = () => {
    setCreateForm(initialFormState);
  };

  const createMutation = useMutation({
    mutationFn: () =>
      propertyAPI.create({
        companyId,
        title: createForm.title.trim(),
        description: createForm.description.trim(),
        price: createForm.price.trim(),
        type: createForm.type,
        bedrooms: Number(createForm.bedrooms || 0),
        bathrooms: Number(createForm.bathrooms || 0),
        sqft: createForm.sqft.trim(),
        location: createForm.location.trim(),
        phone: createForm.phone.trim(),
        status: createForm.status,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      toast({ title: "Success", description: "Property added successfully" });
      setShowCreateModal(false);
      resetCreateForm();
    },
    onError: (mutationError: any) => {
      const validationErrors = mutationError.response?.data?.errors;
      const message =
        Array.isArray(validationErrors) && validationErrors.length > 0
          ? validationErrors[0].message
          : mutationError.response?.data?.message || "Failed to add property";

      toast({
        title: "Error",
        description: message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => propertyAPI.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.properties.all });
      toast({ title: "Success", description: "Property deleted" });
    },
    onError: (mutationError: any) => {
      toast({
        title: "Error",
        description: mutationError.response?.data?.message || "Failed to delete property",
        variant: "destructive",
      });
    },
  });

  const handleCreateProperty = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    createMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading properties...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <AlertCircle className="h-8 w-8 text-red-500" />
          <p className="text-red-600">Failed to load properties</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Properties</h1>
          <p className="mt-1 text-muted-foreground">
            Manage {properties.length} property listings
            {isFetching ? " • refreshing" : ""}
          </p>
        </div>
        <Button className="bg-primary hover:bg-primary/90" onClick={() => setShowCreateModal(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Property
        </Button>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-card p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Add Property</h2>
                <p className="text-sm text-muted-foreground">
                  Create a new property for your company.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowCreateModal(false);
                  resetCreateForm();
                }}
                className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form className="space-y-4" onSubmit={handleCreateProperty}>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-foreground">Title</label>
                  <Input
                    value={createForm.title}
                    onChange={(event) => setCreateForm((prev) => ({ ...prev, title: event.target.value }))}
                    placeholder="Property title"
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-foreground">Description</label>
                  <textarea
                    value={createForm.description}
                    onChange={(event) =>
                      setCreateForm((prev) => ({ ...prev, description: event.target.value }))
                    }
                    placeholder="Describe the property"
                    className="min-h-28 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground outline-none ring-offset-background placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">Type</label>
                  <select
                    value={createForm.type}
                    onChange={(event) => setCreateForm((prev) => ({ ...prev, type: event.target.value }))}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
                  >
                    <option value="House">House</option>
                    <option value="Apartment">Apartment</option>
                    <option value="Land">Land</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Villa">Villa</option>
                    <option value="Townhouse">Townhouse</option>
                    <option value="Office">Office</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">Status</label>
                  <select
                    value={createForm.status}
                    onChange={(event) => setCreateForm((prev) => ({ ...prev, status: event.target.value }))}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
                  >
                    <option value="Available">Available</option>
                    <option value="Pending">Pending</option>
                    <option value="Sold">Sold</option>
                    <option value="Rented">Rented</option>
                    <option value="Under Maintenance">Under Maintenance</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">Price</label>
                  <Input
                    value={createForm.price}
                    onChange={(event) => setCreateForm((prev) => ({ ...prev, price: event.target.value }))}
                    placeholder="e.g. 5500000"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">Area / Sq Ft</label>
                  <Input
                    value={createForm.sqft}
                    onChange={(event) => setCreateForm((prev) => ({ ...prev, sqft: event.target.value }))}
                    placeholder="e.g. 2400"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">Bedrooms</label>
                  <Input
                    type="number"
                    min="0"
                    value={createForm.bedrooms}
                    onChange={(event) =>
                      setCreateForm((prev) => ({ ...prev, bedrooms: event.target.value }))
                    }
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">Bathrooms</label>
                  <Input
                    type="number"
                    min="0"
                    value={createForm.bathrooms}
                    onChange={(event) =>
                      setCreateForm((prev) => ({ ...prev, bathrooms: event.target.value }))
                    }
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">Location</label>
                  <Input
                    value={createForm.location}
                    onChange={(event) =>
                      setCreateForm((prev) => ({ ...prev, location: event.target.value }))
                    }
                    placeholder="Property location"
                    required
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">Phone</label>
                  <Input
                    value={createForm.phone}
                    onChange={(event) => setCreateForm((prev) => ({ ...prev, phone: event.target.value }))}
                    placeholder="Contact number"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowCreateModal(false);
                    resetCreateForm();
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" className="bg-primary hover:bg-primary/90" disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Adding..." : "Create Property"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-4 lg:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by title or location..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-10"
          />
        </div>
        <select
          value={typeFilter}
          onChange={(event) => setTypeFilter(event.target.value)}
          className="rounded-lg border border-border bg-card px-4 py-2 text-sm text-foreground outline-none focus:ring-1 focus:ring-primary"
        >
          <option value="all">All Types</option>
          <option value="House">House</option>
          <option value="Apartment">Apartment</option>
          <option value="Land">Land</option>
          <option value="Commercial">Commercial</option>
        </select>
      </div>

      {properties.length === 0 ? (
        <div className="flex h-64 flex-col items-center justify-center text-center">
          <Home className="mb-4 h-12 w-12 text-muted-foreground/30" />
          <p className="text-muted-foreground">No properties found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {properties.map((property: Property) => (
            <div
              key={property._id}
              className="overflow-hidden rounded-lg border border-border/50 bg-card transition-colors hover:border-primary/50"
            >
              {property.images && property.images.length > 0 && (
                <div className="h-40 overflow-hidden bg-muted">
                  <img
                    src={property.images[0]}
                    alt={property.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="space-y-3 p-4">
                <h3 className="line-clamp-2 font-semibold text-foreground">{property.title}</h3>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  {property.location}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    {property.bedrooms} bed • {property.bathrooms} bath
                  </span>
                  <span className="rounded bg-primary/10 px-2 py-1 text-xs text-primary">
                    {property.type}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-lg font-bold text-primary">
                  <IndianRupee className="h-5 w-5" />
                  {Number(property.price).toLocaleString("en-IN")}
                </div>

                <div className="flex gap-2 pt-2">
                  <Button variant="outline" size="sm" className="flex-1">
                    <Edit2 className="mr-1 h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-red-500 hover:text-red-600"
                    onClick={() => {
                      if (window.confirm("Delete this property?")) {
                        deleteMutation.mutate(property._id);
                      }
                    }}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="mr-1 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 border-t border-border pt-6 md:grid-cols-3">
        <div className="rounded-lg bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Properties</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{properties.length}</p>
        </div>
        <div className="rounded-lg bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Value</p>
          <p className="mt-1 text-2xl font-bold text-foreground">
            ₹{propertyStats.totalValue.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="rounded-lg bg-card p-4">
          <p className="text-sm text-muted-foreground">Avg Price</p>
          <p className="mt-1 text-2xl font-bold text-foreground">
            ₹{propertyStats.averageValue.toLocaleString("en-IN")}
          </p>
        </div>
      </div>
    </div>
  );
}
