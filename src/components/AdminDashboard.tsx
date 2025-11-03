import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Upload, 
  FileText, 
  Database, 
  BarChart3, 
  Settings, 
  Plus,
  Edit,
  Trash2,
  Eye,
  Search
} from 'lucide-react';
import { LegalDocument, LegalSection, ChatSession } from '@/entities';
import { uploadFile, invokeLLM } from '@/integrations/core';
import { toast } from '@/hooks/use-toast';

export const AdminDashboard = () => {
  const [documents, setDocuments] = useState<any[]>([]);
  const [sections, setSections] = useState<any[]>([]);
  const [chatSessions, setChatSessions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDocument, setSelectedDocument] = useState<any>(null);
  const [isAddDocumentOpen, setIsAddDocumentOpen] = useState(false);

  // Form states
  const [newDocument, setNewDocument] = useState({
    title: '',
    document_type: '',
    content: '',
    summary: '',
    sections: [] as string[],
    court: '',
    date_issued: '',
    citation: '',
    parties: [] as string[],
    keywords: [] as string[],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [docsData, sectionsData, sessionsData] = await Promise.all([
        LegalDocument.list('-created_at', 50),
        LegalSection.list('-created_at', 50),
        ChatSession.list('-created_at', 50),
      ]);
      
      setDocuments(docsData);
      setSections(sectionsData);
      setChatSessions(sessionsData);
    } catch (error) {
      toast({
        title: "Error loading data",
        description: "Failed to load dashboard data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setIsLoading(true);
      const { file_url } = await uploadFile({ file });
      
      // Process document with AI
      const analysisPrompt = `
Analyze this legal document and extract:
1. Document type (case_law, statute, judgment, bare_act)
2. Key legal sections mentioned
3. Court name (if applicable)
4. Parties involved
5. Keywords for categorization
6. Brief summary

Document title: ${file.name}
Please provide structured output for database storage.
`;

      const analysis = await invokeLLM({
        prompt: analysisPrompt,
        response_json_schema: {
          type: "object",
          properties: {
            document_type: { type: "string" },
            sections: { type: "array", items: { type: "string" } },
            court: { type: "string" },
            parties: { type: "array", items: { type: "string" } },
            keywords: { type: "array", items: { type: "string" } },
            summary: { type: "string" }
          }
        }
      });

      // Create document record
      await LegalDocument.create({
        title: file.name,
        document_type: analysis.document_type || 'unknown',
        content: 'File uploaded - content extraction pending',
        summary: analysis.summary || '',
        sections: analysis.sections || [],
        court: analysis.court || '',
        date_issued: new Date().toISOString().split('T')[0],
        citation: '',
        parties: analysis.parties || [],
        keywords: analysis.keywords || [],
        embedding_vector: '',
        file_url,
        status: 'processed'
      });

      toast({
        title: "Document uploaded successfully",
        description: `${file.name} has been processed and added to the database.`,
      });

      loadData();
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to process the document",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddDocument = async () => {
    try {
      await LegalDocument.create({
        ...newDocument,
        embedding_vector: '',
        file_url: '',
        status: 'processed'
      });

      toast({
        title: "Document added successfully",
        description: "New legal document has been added to the database.",
      });

      setIsAddDocumentOpen(false);
      setNewDocument({
        title: '',
        document_type: '',
        content: '',
        summary: '',
        sections: [],
        court: '',
        date_issued: '',
        citation: '',
        parties: [],
        keywords: [],
      });
      loadData();
    } catch (error) {
      toast({
        title: "Error adding document",
        description: "Failed to add the document",
        variant: "destructive",
      });
    }
  };

  const filteredDocuments = documents.filter(doc =>
    doc.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.document_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.court?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">JURIS A.I - Legal Knowledge Base Admin</h1>
        <p className="text-muted-foreground">
          Manage legal documents, sections, and monitor system performance
        </p>
      </div>

      <Tabs defaultValue="documents" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="documents" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Documents
          </TabsTrigger>
          <TabsTrigger value="sections" className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            Legal Sections
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Settings
          </TabsTrigger>
        </TabsList>

        {/* ... keep existing code (all the TabsContent sections and other components remain the same) ... */}

        <TabsContent value="documents" className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search documents..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <input
                type="file"
                id="file-upload"
                onChange={handleFileUpload}
                accept=".pdf,.doc,.docx,.txt"
                className="hidden"
              />
              <Button
                variant="outline"
                onClick={() => document.getElementById('file-upload')?.click()}
                disabled={isLoading}
              >
                <Upload className="h-4 w-4 mr-2" />
                Upload Document
              </Button>
              <Dialog open={isAddDocumentOpen} onOpenChange={setIsAddDocumentOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Document
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add New Legal Document</DialogTitle>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="title">Title</Label>
                        <Input
                          id="title"
                          value={newDocument.title}
                          onChange={(e) => setNewDocument({...newDocument, title: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="document_type">Document Type</Label>
                        <Select
                          value={newDocument.document_type}
                          onValueChange={(value) => setNewDocument({...newDocument, document_type: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="case_law">Case Law</SelectItem>
                            <SelectItem value="statute">Statute</SelectItem>
                            <SelectItem value="judgment">Judgment</SelectItem>
                            <SelectItem value="bare_act">Bare Act</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="content">Content</Label>
                      <Textarea
                        id="content"
                        value={newDocument.content}
                        onChange={(e) => setNewDocument({...newDocument, content: e.target.value})}
                        rows={6}
                      />
                    </div>
                    <div>
                      <Label htmlFor="summary">Summary</Label>
                      <Textarea
                        id="summary"
                        value={newDocument.summary}
                        onChange={(e) => setNewDocument({...newDocument, summary: e.target.value})}
                        rows={3}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="court">Court</Label>
                        <Input
                          id="court"
                          value={newDocument.court}
                          onChange={(e) => setNewDocument({...newDocument, court: e.target.value})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="citation">Citation</Label>
                        <Input
                          id="citation"
                          value={newDocument.citation}
                          onChange={(e) => setNewDocument({...newDocument, citation: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setIsAddDocumentOpen(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleAddDocument}>
                      Add Document
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Court</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDocuments.map((doc) => (
                    <TableRow key={doc.id}>
                      <TableCell className="font-medium">{doc.title}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{doc.document_type}</Badge>
                      </TableCell>
                      <TableCell>{doc.court || 'N/A'}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={doc.status === 'processed' ? 'default' : 'secondary'}
                        >
                          {doc.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(doc.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedDocument(doc)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sections" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Legal Sections Database</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Manage Indian legal sections from various acts (IPC, CrPC, IT Act, etc.)
              </p>
              <div className="text-center py-8">
                <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground">Legal sections management coming soon...</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Total Documents</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{documents.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Chat Sessions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{chatSessions.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Legal Sections</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{sections.length}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Recent Chat Sessions</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Query</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Confidence</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {chatSessions.slice(0, 10).map((session) => (
                    <TableRow key={session.id}>
                      <TableCell className="max-w-md truncate">
                        {session.user_query}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{session.case_category}</Badge>
                      </TableCell>
                      <TableCell>
                        {session.confidence_score ? 
                          `${(session.confidence_score * 100).toFixed(0)}%` : 
                          'N/A'
                        }
                      </TableCell>
                      <TableCell>
                        {new Date(session.created_at).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>System Settings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <Label>AI Model Configuration</Label>
                  <p className="text-sm text-muted-foreground mb-2">
                    Configure the AI model parameters for legal analysis
                  </p>
                  <div className="text-center py-8">
                    <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="text-muted-foreground">Settings panel coming soon...</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Document Preview Dialog */}
      {selectedDocument && (
        <Dialog open={!!selectedDocument} onOpenChange={() => setSelectedDocument(null)}>
          <DialogContent className="max-w-4xl max-h-[80vh]">
            <DialogHeader>
              <DialogTitle>{selectedDocument.title}</DialogTitle>
            </DialogHeader>
            <ScrollArea className="max-h-[60vh]">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Document Type</Label>
                    <p className="text-sm">{selectedDocument.document_type}</p>
                  </div>
                  <div>
                    <Label>Court</Label>
                    <p className="text-sm">{selectedDocument.court || 'N/A'}</p>
                  </div>
                </div>
                <div>
                  <Label>Summary</Label>
                  <p className="text-sm">{selectedDocument.summary}</p>
                </div>
                <div>
                  <Label>Content</Label>
                  <div className="text-sm bg-muted p-4 rounded-lg max-h-64 overflow-y-auto">
                    {selectedDocument.content}
                  </div>
                </div>
                {selectedDocument.sections && selectedDocument.sections.length > 0 && (
                  <div>
                    <Label>Legal Sections</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {selectedDocument.sections.map((section: string, index: number) => (
                        <Badge key={index} variant="outline">{section}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};