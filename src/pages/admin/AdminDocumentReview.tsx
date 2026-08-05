import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CheckCircle, XCircle, ExternalLink, Loader2, Shield } from "lucide-react";

interface PendingDocument {
  id: string;
  user_id: string;
  document_type: string;
  file_path: string;
  bucket_name: string;
  original_filename: string | null;
  uploaded_at: string;
}

const AdminDocumentReview = () => {
  const navigate = useNavigate();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [documents, setDocuments] = useState<PendingDocument[]>([]);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    checkAdminAndLoadDocuments();
  }, []);

  const checkAdminAndLoadDocuments = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        navigate("/dashboard");
        return;
      }

      // Check if user has admin role using the has_role function
      const { data: hasAdminRole, error: roleError } = await supabase
        .rpc('has_role', { _user_id: user.id, _role: 'admin' });

      if (roleError) {
        console.error('Error checking admin role:', roleError);
        toast.error("Access denied");
        navigate("/dashboard");
        return;
      }

      if (!hasAdminRole) {
        toast.error("Access denied", {
          description: "You don't have permission to access this page"
        });
        navigate("/dashboard");
        return;
      }

      setIsAdmin(true);
      await loadPendingDocuments();
    } catch (error) {
      console.error('Error in admin check:', error);
      navigate("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  const loadPendingDocuments = async () => {
    const { data, error } = await supabase
      .from('user_documents')
      .select('id, user_id, document_type, file_path, bucket_name, original_filename, uploaded_at')
      .eq('status', 'pending')
      .order('uploaded_at', { ascending: true });

    if (error) {
      console.error('Error loading documents:', error);
      toast.error("Failed to load documents");
      return;
    }

    setDocuments(data || []);
  };

  const getPublicUrl = (bucketName: string, filePath: string) => {
    const { data } = supabase.storage.from(bucketName).getPublicUrl(filePath);
    return data.publicUrl;
  };

  const handleApprove = async (docId: string) => {
    setActionLoading(docId);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('user_documents')
        .update({ 
          status: 'approved',
          reviewed_at: new Date().toISOString(),
          reviewed_by: user?.id
        })
        .eq('id', docId);

      if (error) throw error;

      toast.success("Document approved");
      setDocuments(docs => docs.filter(d => d.id !== docId));
    } catch (error) {
      console.error('Error approving document:', error);
      toast.error("Failed to approve document");
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (docId: string) => {
    setActionLoading(docId);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      const { error } = await supabase
        .from('user_documents')
        .update({ 
          status: 'rejected',
          reviewed_at: new Date().toISOString(),
          reviewed_by: user?.id
        })
        .eq('id', docId);

      if (error) throw error;

      toast.success("Document rejected");
      setDocuments(docs => docs.filter(d => d.id !== docId));
    } catch (error) {
      console.error('Error rejecting document:', error);
      toast.error("Failed to reject document");
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="mt-2 text-muted-foreground">Verifying access...</p>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold">Admin Document Review</h1>
          </div>
          <Button variant="outline" onClick={() => navigate("/dashboard")}>
            Back to Dashboard
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Pending Verifications</CardTitle>
            <CardDescription>
              Review and approve or reject user identity documents
            </CardDescription>
          </CardHeader>
          <CardContent>
            {documents.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-500" />
                <p className="text-lg font-medium">All caught up!</p>
                <p>No pending documents to review.</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User ID</TableHead>
                    <TableHead>Document Type</TableHead>
                    <TableHead>Filename</TableHead>
                    <TableHead>Uploaded</TableHead>
                    <TableHead>View</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {documents.map((doc) => (
                    <TableRow key={doc.id}>
                      <TableCell className="font-mono text-xs">
                        {doc.user_id.slice(0, 8)}...
                      </TableCell>
                      <TableCell className="capitalize">
                        {doc.document_type.replace('_', ' ')}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate">
                        {doc.original_filename || 'Unknown'}
                      </TableCell>
                      <TableCell>
                        {new Date(doc.uploaded_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => window.open(getPublicUrl(doc.bucket_name, doc.file_path), '_blank')}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-green-600 hover:text-green-700 hover:bg-green-50"
                            onClick={() => handleApprove(doc.id)}
                            disabled={actionLoading === doc.id}
                          >
                            {actionLoading === doc.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <>
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Approve
                              </>
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleReject(doc.id)}
                            disabled={actionLoading === doc.id}
                          >
                            {actionLoading === doc.id ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <>
                                <XCircle className="h-4 w-4 mr-1" />
                                Reject
                              </>
                            )}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default AdminDocumentReview;
