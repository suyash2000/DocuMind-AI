
'use client';

import React, { useState, useEffect } from 'react';
import { DocumentSidebar } from '@/components/docs/document-sidebar';
import { ChatInterface } from '@/components/chat/chat-interface';
import { Document, Message } from '@/lib/types';
import { SidebarProvider } from '@/components/ui/sidebar';

// Initial sample data to demonstrate features
const INITIAL_DOCS: Document[] = [
  {
    id: '1',
    name: 'Project Proposal.txt',
    content: 'This project proposal outlines the development of a Smart Document Q&A system named DocuMind AI. The goal is to leverage LLMs for contextual understanding of private documents. Key features include document chunking, retry logic, and secure key management.',
    uploadDate: new Date(),
    chatHistory: [],
  },
  {
    id: '2',
    name: 'Research Paper - AI Ethics.pdf',
    content: 'Ethical considerations in AI development are paramount. We must focus on bias mitigation, transparency in decision-making, and robust safety protocols to ensure AI serves humanity positively.',
    uploadDate: new Date(Date.now() - 86400000),
    chatHistory: [],
  }
];

export default function Home() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);

  useEffect(() => {
    // Load initial data
    setDocuments(INITIAL_DOCS);
  }, []);

  const handleAddDoc = (name: string, content: string) => {
    const newDoc: Document = {
      id: Date.now().toString(),
      name,
      content,
      uploadDate: new Date(),
      chatHistory: [],
    };
    setDocuments([newDoc, ...documents]);
    setSelectedDocId(newDoc.id);
  };

  const handleDeleteDoc = (id: string) => {
    setDocuments(documents.filter((doc) => doc.id !== id));
    if (selectedDocId === id) {
      setSelectedDocId(null);
    }
  };

  const handleUpdateHistory = (docId: string, messages: Message[]) => {
    setDocuments(prevDocs => 
      prevDocs.map(doc => 
        doc.id === docId ? { ...doc, chatHistory: messages } : doc
      )
    );
  };

  const selectedDoc = documents.find((doc) => doc.id === selectedDocId) || null;

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden selection:bg-accent/30 selection:text-accent-foreground">
      {/* Background Decor */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accent rounded-full blur-[120px]" />
      </div>

      <SidebarProvider>
        <div className="flex w-full h-full relative z-10">
          <DocumentSidebar
            documents={documents}
            selectedDocId={selectedDocId}
            onSelectDoc={setSelectedDocId}
            onAddDoc={handleAddDoc}
            onDeleteDoc={handleDeleteDoc}
          />
          <ChatInterface 
            selectedDoc={selectedDoc} 
            onUpdateHistory={handleUpdateHistory}
          />
        </div>
      </SidebarProvider>
    </div>
  );
}
