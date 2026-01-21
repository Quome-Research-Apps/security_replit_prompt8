import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  FileText,
  Plus,
  Calendar,
  DollarSign,
  MoreHorizontal,
  Pencil,
  Trash2,
  Search,
  Building2,
  User,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { formatCurrency, formatDate, getStatusColor } from "@/lib/utils";
import type { Lease, Property, Tenant, InsertLease } from "@shared/schema";
import { insertLeaseSchema } from "@shared/schema";

const leaseFormSchema = insertLeaseSchema.extend({
  monthlyRent: z.string().min(1, "Monthly rent is required"),
  securityDeposit: z.string().optional(),
});

type LeaseFormValues = z.infer<typeof leaseFormSchema>;

function LeaseForm({
  lease,
  properties,
  tenants,
  onSuccess,
  onCancel,
}: {
  lease?: Lease;
  properties: Property[];
  tenants: Tenant[];
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const { toast } = useToast();
  const isEditing = !!lease;

  const form = useForm<LeaseFormValues>({
    resolver: zodResolver(leaseFormSchema),
    defaultValues: {
      propertyId: lease?.propertyId || "",
      tenantId: lease?.tenantId || "",
      unitNumber: lease?.unitNumber || "",
      monthlyRent: lease?.monthlyRent?.toString() || "",
      securityDeposit: lease?.securityDeposit?.toString() || "",
      startDate: lease?.startDate || new Date().toISOString().split("T")[0],
      endDate: lease?.endDate || "",
      status: lease?.status || "active",
      notes: lease?.notes || "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: LeaseFormValues) => {
      const payload = {
        ...data,
        monthlyRent: data.monthlyRent,
        securityDeposit: data.securityDeposit || null,
      };
      return apiRequest("POST", "/api/leases", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leases"] });
      toast({ title: "Lease created successfully" });
      onSuccess();
    },
    onError: () => {
      toast({ title: "Failed to create lease", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: LeaseFormValues) => {
      const payload = {
        ...data,
        monthlyRent: data.monthlyRent,
        securityDeposit: data.securityDeposit || null,
      };
      return apiRequest("PATCH", `/api/leases/${lease!.id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leases"] });
      toast({ title: "Lease updated successfully" });
      onSuccess();
    },
    onError: () => {
      toast({ title: "Failed to update lease", variant: "destructive" });
    },
  });

  const onSubmit = (data: LeaseFormValues) => {
    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="propertyId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Property</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-lease-property">
                      <SelectValue placeholder="Select property" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {properties.map((property) => (
                      <SelectItem key={property.id} value={property.id}>
                        {property.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="tenantId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tenant</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-lease-tenant">
                      <SelectValue placeholder="Select tenant" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {tenants.map((tenant) => (
                      <SelectItem key={tenant.id} value={tenant.id}>
                        {tenant.firstName} {tenant.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="unitNumber"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Unit Number (Optional)</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., 101" {...field} value={field.value || ""} data-testid="input-lease-unit" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="monthlyRent"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Monthly Rent</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="1500" {...field} data-testid="input-lease-rent" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="securityDeposit"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Security Deposit</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="1500" {...field} value={field.value || ""} data-testid="input-lease-deposit" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-lease-status">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                    <SelectItem value="terminated">Terminated</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="startDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Start Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} data-testid="input-lease-start-date" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="endDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>End Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} data-testid="input-lease-end-date" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem className="col-span-2">
                <FormLabel>Notes (Optional)</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Add any notes about this lease..."
                    className="resize-none"
                    {...field}
                    value={field.value || ""}
                    data-testid="input-lease-notes"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onCancel} data-testid="button-cancel">
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={createMutation.isPending || updateMutation.isPending}
            data-testid="button-save-lease"
          >
            {createMutation.isPending || updateMutation.isPending
              ? "Saving..."
              : isEditing
              ? "Update Lease"
              : "Create Lease"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

function LeaseCard({
  lease,
  properties,
  tenants,
  onEdit,
  onDelete,
}: {
  lease: Lease;
  properties: Property[];
  tenants: Tenant[];
  onEdit: () => void;
  onDelete: () => void;
}) {
  const property = properties.find((p) => p.id === lease.propertyId);
  const tenant = tenants.find((t) => t.id === lease.tenantId);

  const daysRemaining = Math.ceil(
    (new Date(lease.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
  );

  return (
    <Card className="hover-elevate" data-testid={`lease-card-${lease.id}`}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 flex-shrink-0">
              <FileText className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h3 className="font-semibold">
                {property?.name || "Unknown Property"}
                {lease.unitNumber && ` - Unit ${lease.unitNumber}`}
              </h3>
              <p className="text-sm text-muted-foreground">
                {tenant ? `${tenant.firstName} ${tenant.lastName}` : "Unknown Tenant"}
              </p>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" data-testid={`button-lease-menu-${lease.id}`}>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit} data-testid={`button-edit-lease-${lease.id}`}>
                <Pencil className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDelete} className="text-destructive" data-testid={`button-delete-lease-${lease.id}`}>
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            <DollarSign className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Monthly Rent</p>
              <p className="font-semibold">{formatCurrency(lease.monthlyRent)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <div>
              <p className="text-xs text-muted-foreground">Duration</p>
              <p className="font-semibold text-sm">
                {formatDate(lease.startDate)} - {formatDate(lease.endDate)}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <Badge className={getStatusColor(lease.status)} variant="secondary">
            {lease.status.charAt(0).toUpperCase() + lease.status.slice(1)}
          </Badge>
          {lease.status === "active" && (
            <span
              className={`text-xs font-medium ${
                daysRemaining <= 30
                  ? "text-red-600 dark:text-red-400"
                  : daysRemaining <= 90
                  ? "text-amber-600 dark:text-amber-400"
                  : "text-muted-foreground"
              }`}
            >
              {daysRemaining > 0 ? `${daysRemaining} days remaining` : "Expired"}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export default function Leases() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingLease, setEditingLease] = useState<Lease | undefined>();
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  const { data: leases = [], isLoading: leasesLoading } = useQuery<Lease[]>({
    queryKey: ["/api/leases"],
  });

  const { data: properties = [], isLoading: propertiesLoading } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  const { data: tenants = [], isLoading: tenantsLoading } = useQuery<Tenant[]>({
    queryKey: ["/api/tenants"],
  });

  const isLoading = leasesLoading || propertiesLoading || tenantsLoading;

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/leases/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/leases"] });
      toast({ title: "Lease deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete lease", variant: "destructive" });
    },
  });

  const filteredLeases = leases.filter((l) => {
    const property = properties.find((p) => p.id === l.propertyId);
    const tenant = tenants.find((t) => t.id === l.tenantId);
    const searchLower = searchQuery.toLowerCase();
    return (
      property?.name.toLowerCase().includes(searchLower) ||
      `${tenant?.firstName} ${tenant?.lastName}`.toLowerCase().includes(searchLower) ||
      l.unitNumber?.toLowerCase().includes(searchLower)
    );
  });

  const handleEdit = (lease: Lease) => {
    setEditingLease(lease);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingLease(undefined);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-24" />
            <Skeleton className="h-4 w-40 mt-1" />
          </div>
          <Skeleton className="h-10 w-28" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  <Skeleton className="h-12 w-12 rounded-lg" />
                  <div>
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-24 mt-1" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const canCreateLease = properties.length > 0 && tenants.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Leases</h1>
          <p className="text-muted-foreground">
            Manage tenant lease agreements
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => setEditingLease(undefined)}
              disabled={!canCreateLease}
              data-testid="button-add-lease"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Lease
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingLease ? "Edit Lease" : "Create New Lease"}
              </DialogTitle>
            </DialogHeader>
            <LeaseForm
              lease={editingLease}
              properties={properties}
              tenants={tenants}
              onSuccess={handleCloseDialog}
              onCancel={handleCloseDialog}
            />
          </DialogContent>
        </Dialog>
      </div>

      {!canCreateLease && (
        <Card className="border-amber-500/20 bg-amber-500/5">
          <CardContent className="p-4">
            <p className="text-sm text-amber-600 dark:text-amber-400">
              You need to add at least one property and one tenant before creating a lease.
            </p>
          </CardContent>
        </Card>
      )}

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search leases..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
          data-testid="input-search-leases"
        />
      </div>

      {filteredLeases.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">No leases found</h3>
            <p className="mt-1 text-sm text-muted-foreground text-center max-w-sm">
              {searchQuery
                ? "No leases match your search criteria."
                : "Create your first lease to start tracking rental agreements."}
            </p>
            {!searchQuery && canCreateLease && (
              <Button className="mt-4" onClick={() => setIsDialogOpen(true)} data-testid="button-add-first-lease">
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Lease
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredLeases.map((lease) => (
            <LeaseCard
              key={lease.id}
              lease={lease}
              properties={properties}
              tenants={tenants}
              onEdit={() => handleEdit(lease)}
              onDelete={() => deleteMutation.mutate(lease.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
