
'use client';

import React, { useState } from 'react';
import { FileText, Plus, Search, Trash2, FileUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { Document } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';

interface DocumentSidebarProps {
  documents: Document[];
  selectedDocId: string | null;
  onSelectDoc: (id: string) => void;
  onAddDoc: (name: string, content: string) => void;
  onDeleteDoc: (id: string) => void;
}

export function DocumentSidebar({
  documents,
  selectedDocId,
  onSelectDoc,
  onAddDoc,
  onDeleteDoc,
}: DocumentSidebarProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [newDocName, setNewDocName] = useState('');
  const [newDocContent, setNewDocContent] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const filteredDocs = documents.filter((doc) =>
    doc.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAdd = () => {
    if (newDocName.trim() && newDocContent.trim()) {
      onAddDoc(newDocName, newDocContent);
      setNewDocName('');
      setNewDocContent('');
      setIsDialogOpen(false);
    }
  };

  return (
    <div className="w-80 border-r h-full flex flex-col bg-card/30 backdrop-blur-sm">
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
            <FileText className="text-accent h-5 w-5" />
            Documents
          </h2>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="icon" variant="outline" className="rounded-full hover:bg-primary/20">
                <Plus className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle>Add New Document</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Document Title</label>
                  <Input 
                    placeholder="Enter document name..." 
                    value={newDocName}
                    onChange={(e) => setNewDocName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Content</label>
                  <Textarea 
                    placeholder="Paste the document content here..." 
                    className="min-h-[200px]"
                    value={newDocContent}
                    onChange={(e) => setNewDocContent(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleAdd} className="bg-primary hover:bg-primary/80">Add Document</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <div className="relative">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search documents..."
            className="pl-8 bg-background/50"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <ScrollArea className="flex-1 px-4 pb-4">
        <div className="space-y-2">
          {filteredDocs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              No documents found.
            </div>
          ) : (
            filteredDocs.map((doc) => (
              <div key={doc.id} className="group relative">
                <Card
                  className={cn(
                    "p-3 cursor-pointer transition-all hover:bg-primary/10 border-transparent",
                    selectedDocId === doc.id ? "bg-primary/20 border-primary/50 shadow-sm shadow-primary/20" : "bg-secondary/20"
                  )}
                  onClick={() => onSelectDoc(doc.id)}
                >
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      "p-2 rounded-lg",
                      selectedDocId === doc.id ? "bg-primary text-white" : "bg-muted text-muted-foreground"
                    )}>
                      <FileUp className="h-4 w-4" />
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <p className="font-medium text-sm truncate">{doc.name}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(doc.uploadDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </Card>
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteDoc(doc.id);
                  }}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
