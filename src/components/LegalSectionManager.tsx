import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Plus, Edit, Trash2, Search, BookOpen } from 'lucide-react';
import { LegalSection } from '@/entities';
import { toast } from '@/hooks/use-toast';

export const LegalSectionManager = () => {
  const [sections, setSections] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAct, setSelectedAct] = useState('all');
  const [isAddSectionOpen, setIsAddSectionOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<any>(null);

  const [newSection, setNewSection] = useState({
    section_number: '',
    act_name: '',
    title: '',
    description: '',
    punishment: '',
    keywords: [] as string[],
    related_sections: [] as string[],
    category: '',
    is_cognizable: false,
    is_bailable: false,
  });

  const indianActs = [
    'IPC', 'CrPC', 'IT Act', 'NDPS Act', 'Prevention of Corruption Act',
    'Companies Act', 'Consumer Protection Act', 'Motor Vehicle Act',
    'Negotiable Instruments Act', 'Contract Act'
  ];

  const offenseCategories = [
    'theft', 'assault', 'fraud', 'cybercrime', 'corruption',
    'murder', 'rape', 'kidnapping', 'cheating', 'forgery',
    'defamation', 'trespass', 'breach_of_trust'
  ];

  useEffect(() => {
    loadSections();
  }, []);

  const loadSections = async () => {
    try {
      setIsLoading(true);
      const data = await LegalSection.list('-created_at', 100);
      setSections(data);
    } catch (error) {
      toast({
        title: "Error loading sections",
        description: "Failed to load legal sections",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddSection = async () => {
    try {
      await LegalSection.create(newSection);
      
      toast({
        title: "Section added successfully",
        description: `${newSection.act_name} Section ${newSection.section_number} has been added.`,
      });

      setIsAddSectionOpen(false);
      resetForm();
      loadSections();
    } catch (error) {
      toast({
        title: "Error adding section",
        description: "Failed to add the legal section",
        variant: "destructive",
      });
    }
  };

  const handleEditSection = async () => {
    if (!editingSection) return;

    try {
      await LegalSection.update(editingSection.id, newSection);
      
      toast({
        title: "Section updated successfully",
        description: `${newSection.act_name} Section ${newSection.section_number} has been updated.`,
      });

      setEditingSection(null);
      resetForm();
      loadSections();
    } catch (error) {
      toast({
        title: "Error updating section",
        description: "Failed to update the legal section",
        variant: "destructive",
      });
    }
  };

  const handleDeleteSection = async (sectionId: string) => {
    try {
      await LegalSection.delete(sectionId);
      
      toast({
        title: "Section deleted successfully",
        description: "The legal section has been removed.",
      });

      loadSections();
    } catch (error) {
      toast({
        title: "Error deleting section",
        description: "Failed to delete the legal section",
        variant: "destructive",
      });
    }
  };

  const resetForm = () => {
    setNewSection({
      section_number: '',
      act_name: '',
      title: '',
      description: '',
      punishment: '',
      keywords: [],
      related_sections: [],
      category: '',
      is_cognizable: false,
      is_bailable: false,
    });
  };

  const openEditDialog = (section: any) => {
    setEditingSection(section);
    setNewSection({
      section_number: section.section_number || '',
      act_name: section.act_name || '',
      title: section.title || '',
      description: section.description || '',
      punishment: section.punishment || '',
      keywords: section.keywords || [],
      related_sections: section.related_sections || [],
      category: section.category || '',
      is_cognizable: section.is_cognizable || false,
      is_bailable: section.is_bailable || false,
    });
  };

  const filteredSections = sections.filter(section => {
    const matchesSearch = 
      section.section_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      section.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      section.act_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      section.category?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesAct = selectedAct === 'all' || section.act_name === selectedAct;
    
    return matchesSearch && matchesAct;
  });

  const addKeyword = (keyword: string) => {
    if (keyword && !newSection.keywords.includes(keyword)) {
      setNewSection({
        ...newSection,
        keywords: [...newSection.keywords, keyword]
      });
    }
  };

  const removeKeyword = (keyword: string) => {
    setNewSection({
      ...newSection,
      keywords: newSection.keywords.filter(k => k !== keyword)
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Legal Sections Database</h2>
          <p className="text-muted-foreground">
            Manage Indian legal sections from various acts
          </p>
        </div>
        <Dialog 
          open={isAddSectionOpen || !!editingSection} 
          onOpenChange={(open) => {
            if (!open) {
              setIsAddSectionOpen(false);
              setEditingSection(null);
              resetForm();
            }
          }}
        >
          <DialogTrigger asChild>
            <Button onClick={() => setIsAddSectionOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Section
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingSection ? 'Edit Legal Section' : 'Add New Legal Section'}
              </DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="section_number">Section Number</Label>
                  <Input
                    id="section_number"
                    value={newSection.section_number}
                    onChange={(e) => setNewSection({...newSection, section_number: e.target.value})}
                    placeholder="e.g., 380, 457"
                  />
                </div>
                <div>
                  <Label htmlFor="act_name">Act Name</Label>
                  <Select
                    value={newSection.act_name}
                    onValueChange={(value) => setNewSection({...newSection, act_name: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select act" />
                    </SelectTrigger>
                    <SelectContent>
                      {indianActs.map(act => (
                        <SelectItem key={act} value={act}>{act}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={newSection.title}
                  onChange={(e) => setNewSection({...newSection, title: e.target.value})}
                  placeholder="Brief title of the section"
                />
              </div>
              
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newSection.description}
                  onChange={(e) => setNewSection({...newSection, description: e.target.value})}
                  rows={4}
                  placeholder="Full text of the legal section"
                />
              </div>
              
              <div>
                <Label htmlFor="punishment">Punishment</Label>
                <Textarea
                  id="punishment"
                  value={newSection.punishment}
                  onChange={(e) => setNewSection({...newSection, punishment: e.target.value})}
                  rows={3}
                  placeholder="Prescribed punishment for the offense"
                />
              </div>
              
              <div>
                <Label htmlFor="category">Category</Label>
                <Select
                  value={newSection.category}
                  onValueChange={(value) => setNewSection({...newSection, category: value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {offenseCategories.map(category => (
                      <SelectItem key={category} value={category}>
                        {category.replace('_', ' ').toUpperCase()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="is_cognizable"
                    checked={newSection.is_cognizable}
                    onCheckedChange={(checked) => setNewSection({...newSection, is_cognizable: checked})}
                  />
                  <Label htmlFor="is_cognizable">Cognizable Offense</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="is_bailable"
                    checked={newSection.is_bailable}
                    onCheckedChange={(checked) => setNewSection({...newSection, is_bailable: checked})}
                  />
                  <Label htmlFor="is_bailable">Bailable Offense</Label>
                </div>
              </div>
              
              <div>
                <Label>Keywords</Label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {newSection.keywords.map((keyword, index) => (
                    <Badge key={index} variant="secondary" className="cursor-pointer">
                      {keyword}
                      <button
                        onClick={() => removeKeyword(keyword)}
                        className="ml-2 text-xs"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="Add keyword"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        addKeyword((e.target as HTMLInputElement).value);
                        (e.target as HTMLInputElement).value = '';
                      }
                    }}
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button 
                variant="outline" 
                onClick={() => {
                  setIsAddSectionOpen(false);
                  setEditingSection(null);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button onClick={editingSection ? handleEditSection : handleAddSection}>
                {editingSection ? 'Update Section' : 'Add Section'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-4 items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search sections..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedAct} onValueChange={setSelectedAct}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by act" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Acts</SelectItem>
            {indianActs.map(act => (
              <SelectItem key={act} value={act}>{act}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          {filteredSections.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">No Legal Sections Found</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm || selectedAct !== 'all' 
                  ? 'No sections match your search criteria.' 
                  : 'Start by adding legal sections to the database.'
                }
              </p>
              <Button onClick={() => setIsAddSectionOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add First Section
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Section</TableHead>
                  <TableHead>Act</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Properties</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSections.map((section) => (
                  <TableRow key={section.id}>
                    <TableCell className="font-medium">
                      {section.section_number}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{section.act_name}</Badge>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">
                      {section.title}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">
                        {section.category?.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {section.is_cognizable && (
                          <Badge variant="destructive" className="text-xs">
                            Cognizable
                          </Badge>
                        )}
                        {section.is_bailable && (
                          <Badge variant="default" className="text-xs">
                            Bailable
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openEditDialog(section)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteSection(section.id)}
                        >
                          <Trash2 className="h-4 w-4" />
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
    </div>
  );
};