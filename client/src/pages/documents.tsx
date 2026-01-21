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
  FolderOpen,
  Plus,
  FileText,
  MoreHorizontal,
  Pencil,
  Trash2,
  Search,
  File,
  FileCheck,
  FileClock,
  FileWarning,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { formatDate } from "@/lib/utils";
import type { Document as DocType, Property, Tenant, Lease, InsertDocument } from "@shared/schema";
import { insertDocumentSchema } from "@shared/schema";

const documentFormSchema = insertDocumentSchema;

type DocumentFormValues = z.infer<typeof documentFormSchema>;

const documentTypes = [
  { value: "lease", label: "Lease Agreement", icon: FileText },
  { value: "insurance", label: "Insurance", icon: FileCheck },
  { value: "deed", label: "Deed", icon: File },
  { value: "tax", label: "Tax Document", icon: FileClock },
  { value: "inspection", label: "Inspection Report", icon: FileWarning },
  { value: "contract", label: "Contract", icon: FileText },
  { value: "other", label: "Other", icon: File },
];

function getDocumentIcon(type: string) {
  const docType = documentTypes.find((dt) => dt.value === type);
  return docType?.icon || File;
}

function getDocumentTypeLabel(type: string) {
  const docType = documentTypes.find((dt) => dt.value === type);
  return docType?.label || type;
}

function DocumentForm({
  document,
  properties,
  tenants,
  leases,
  onSuccess,
  onCancel,
}: {
  document?: DocType;
  properties: Property[];
  tenants: Tenant[];
  leases: Lease[];
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const { toast } = useToast();
  const isEditing = !!document;

  const form = useForm<DocumentFormValues>({
    resolver: zodResolver(documentFormSchema),
    defaultValues: {
      name: document?.name || "",
      type: document?.type || "lease",
      propertyId: document?.propertyId || "",
      tenantId: document?.tenantId || "",
      leaseId: document?.leaseId || "",
      url: document?.url || "",
      notes: document?.notes || "",
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: DocumentFormValues) => {
      const payload = {
        ...data,
        propertyId: data.propertyId || null,
        tenantId: data.tenantId || null,
        leaseId: data.leaseId || null,
      };
      return apiRequest("POST", "/api/documents", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      toast({ title: "Document added successfully" });
      onSuccess();
    },
    onError: () => {
      toast({ title: "Failed to add document", variant: "destructive" });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: DocumentFormValues) => {
      const payload = {
        ...data,
        propertyId: data.propertyId || null,
        tenantId: data.tenantId || null,
        leaseId: data.leaseId || null,
      };
      return apiRequest("PATCH", `/api/documents/${document!.id}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      toast({ title: "Document updated successfully" });
      onSuccess();
    },
    onError: () => {
      toast({ title: "Failed to update document", variant: "destructive" });
    },
  });

  const onSubmit = (data: DocumentFormValues) => {
    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Document Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g., Lease Agreement - Unit 101" {...field} data-testid="input-document-name" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Document Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-document-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {documentTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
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
            name="propertyId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Property (Optional)</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value || ""}>
                  <FormControl>
                    <SelectTrigger data-testid="select-document-property">
                      <SelectValue placeholder="Select property" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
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
                <FormLabel>Tenant (Optional)</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value || ""}>
                  <FormControl>
                    <SelectTrigger data-testid="select-document-tenant">
                      <SelectValue placeholder="Select tenant" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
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
            name="leaseId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Lease (Optional)</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value || ""}>
                  <FormControl>
                    <SelectTrigger data-testid="select-document-lease">
                      <SelectValue placeholder="Select lease" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="">None</SelectItem>
                    {leases.map((lease) => {
                      const property = properties.find((p) => p.id === lease.propertyId);
                      return (
                        <SelectItem key={lease.id} value={lease.id}>
                          {property?.name} - Unit {lease.unitNumber || "N/A"}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Document URL (Optional)</FormLabel>
              <FormControl>
                <Input
                  type="url"
                  placeholder="https://..."
                  {...field}
                  value={field.value || ""}
                  data-testid="input-document-url"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes (Optional)</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Add any notes about this document..."
                  className="resize-none"
                  {...field}
                  value={field.value || ""}
                  data-testid="input-document-notes"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onCancel} data-testid="button-cancel">
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={createMutation.isPending || updateMutation.isPending}
            data-testid="button-save-document"
          >
            {createMutation.isPending || updateMutation.isPending
              ? "Saving..."
              : isEditing
              ? "Update Document"
              : "Add Document"}
          </Button>
        </div>
      </form>
    </Form>
  );
}

function DocumentCard({
  document,
  properties,
  tenants,
  onEdit,
  onDelete,
}: {
  document: DocType;
  properties: Property[];
  tenants: Tenant[];
  onEdit: () => void;
  onDelete: () => void;
}) {
  const Icon = getDocumentIcon(document.type);
  const property = properties.find((p) => p.id === document.propertyId);
  const tenant = tenants.find((t) => t.id === document.tenantId);

  return (
    <Card className="hover-elevate" data-testid={`document-card-${document.id}`}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 flex-shrink-0">
              <Icon className="h-6 w-6 text-primary" />
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold truncate">{document.name}</h3>
              <Badge variant="secondary" className="text-xs mt-1">
                {getDocumentTypeLabel(document.type)}
              </Badge>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" data-testid={`button-document-menu-${document.id}`}>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit} data-testid={`button-edit-document-${document.id}`}>
                <Pencil className="h-4 w-4 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDelete} className="text-destructive" data-testid={`button-delete-document-${document.id}`}>
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="mt-4 space-y-2">
          {property && (
            <p className="text-sm text-muted-foreground">
              Property: <span className="text-foreground">{property.name}</span>
            </p>
          )}
          {tenant && (
            <p className="text-sm text-muted-foreground">
              Tenant: <span className="text-foreground">{tenant.firstName} {tenant.lastName}</span>
            </p>
          )}
          {document.notes && (
            <p className="text-sm text-muted-foreground line-clamp-2">{document.notes}</p>
          )}
        </div>
        <div className="mt-4 flex items-center justify-between">
          {document.url ? (
            <a
              href={document.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-primary hover:underline"
              data-testid={`link-document-${document.id}`}
            >
              View Document
            </a>
          ) : (
            <span className="text-sm text-muted-foreground">No file attached</span>
          )}
          <span className="text-xs text-muted-foreground">
            Added {formatDate(document.uploadedAt!)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Documents() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDocument, setEditingDocument] = useState<DocType | undefined>();
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all");
  const { toast } = useToast();

  const { data: documents = [], isLoading: documentsLoading } = useQuery<DocType[]>({
    queryKey: ["/api/documents"],
  });

  const { data: properties = [], isLoading: propertiesLoading } = useQuery<Property[]>({
    queryKey: ["/api/properties"],
  });

  const { data: tenants = [], isLoading: tenantsLoading } = useQuery<Tenant[]>({
    queryKey: ["/api/tenants"],
  });

  const { data: leases = [], isLoading: leasesLoading } = useQuery<Lease[]>({
    queryKey: ["/api/leases"],
  });

  const isLoading = documentsLoading || propertiesLoading || tenantsLoading || leasesLoading;

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/documents/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      toast({ title: "Document deleted successfully" });
    },
    onError: () => {
      toast({ title: "Failed to delete document", variant: "destructive" });
    },
  });

  const filteredDocuments = documents
    .filter((d) => filterType === "all" || d.type === filterType)
    .filter((d) => {
      const searchLower = searchQuery.toLowerCase();
      const property = properties.find((p) => p.id === d.propertyId);
      const tenant = tenants.find((t) => t.id === d.tenantId);
      return (
        d.name.toLowerCase().includes(searchLower) ||
        property?.name.toLowerCase().includes(searchLower) ||
        `${tenant?.firstName} ${tenant?.lastName}`.toLowerCase().includes(searchLower)
      );
    });

  const handleEdit = (document: DocType) => {
    setEditingDocument(document);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingDocument(undefined);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-4 w-48 mt-1" />
          </div>
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <Skeleton className="h-12 w-12 rounded-lg" />
                  <div>
                    <Skeleton className="h-5 w-32" />
                    <Skeleton className="h-4 w-20 mt-1" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Documents</h1>
          <p className="text-muted-foreground">
            Store and organize important documents
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingDocument(undefined)} data-testid="button-add-document">
              <Plus className="h-4 w-4 mr-2" />
              Add Document
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingDocument ? "Edit Document" : "Add New Document"}
              </DialogTitle>
            </DialogHeader>
            <DocumentForm
              document={editingDocument}
              properties={properties}
              tenants={tenants}
              leases={leases}
              onSuccess={handleCloseDialog}
              onCancel={handleCloseDialog}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
            data-testid="input-search-documents"
          />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-[180px]" data-testid="select-filter-type">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {documentTypes.map((type) => (
              <SelectItem key={type.value} value={type.value}>
                {type.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {filteredDocuments.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <FolderOpen className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">No documents found</h3>
            <p className="mt-1 text-sm text-muted-foreground text-center max-w-sm">
              {searchQuery || filterType !== "all"
                ? "No documents match your search criteria."
                : "Store important documents like leases, insurance policies, and more."}
            </p>
            {!searchQuery && filterType === "all" && (
              <Button className="mt-4" onClick={() => setIsDialogOpen(true)} data-testid="button-add-first-document">
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Document
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredDocuments.map((document) => (
            <DocumentCard
              key={document.id}
              document={document}
              properties={properties}
              tenants={tenants}
              onEdit={() => handleEdit(document)}
              onDelete={() => deleteMutation.mutate(document.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
