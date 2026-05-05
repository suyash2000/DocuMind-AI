'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, AlertCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatMessage } from './chat-message';
import { Document, Message } from '@/lib/types';
import { docQAContextualAnswer } from '@/ai/flows/doc-qa-contextual-answer';

interface ChatInterfaceProps {
  selectedDoc: Document | null;
  onUpdateHistory: (docId: string, messages: Message[]) => void;
}

export function ChatInterface({ selectedDoc, onUpdateHistory }: ChatInterfaceProps) {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [selectedDoc?.chatHistory, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || !selectedDoc || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    const newHistory = [...selectedDoc.chatHistory, userMessage];
    onUpdateHistory(selectedDoc.id, newHistory);
    setInput('');
    setIsLoading(true);

    try {
      const response = await docQAContextualAnswer({
        documentContent: selectedDoc.content,
        question: input,
      });

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.answer,
        timestamp: new Date(),
      };

      onUpdateHistory(selectedDoc.id, [...newHistory, aiMessage]);
    } catch (error) {
      console.error("AI Error:", error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm sorry, I encountered an error processing your request. Please try again.",
        timestamp: new Date(),
      };
      onUpdateHistory(selectedDoc.id, [...newHistory, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!selectedDoc) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-background/50">
        <div className="bg-primary/10 p-6 rounded-full mb-6 animate-pulse">
          <Sparkles className="h-12 w-12 text-accent" />
        </div>
        <h3 className="text-2xl font-bold mb-2">Welcome to DocuMind AI</h3>
        <p className="text-muted-foreground max-w-md">
          Select a document from the sidebar or upload a new one to start your interactive analysis session.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-background/30 backdrop-blur-sm overflow-hidden">
      <div className="p-4 border-b flex items-center justify-between bg-card/50">
        <div>
          <h3 className="font-bold flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent" />
            Analyzing: {selectedDoc.name}
          </h3>
          <p className="text-xs text-muted-foreground">Contextual intelligence enabled</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Live Engine</span>
        </div>
      </div>

      <ScrollArea className="flex-1 p-6 chat-scroll-area">
        <div className="max-w-4xl mx-auto">
          {selectedDoc.chatHistory.length === 0 && (
            <div className="bg-secondary/20 rounded-xl p-8 border border-dashed border-border mb-8 text-center space-y-4">
              <AlertCircle className="h-10 w-10 text-primary mx-auto opacity-50" />
              <p className="text-sm text-muted-foreground">
                Ask anything about the content of this document. I'll provide structured, context-aware answers.
              </p>
            </div>
          )}
          {selectedDoc.chatHistory.map((msg) => (
            <ChatMessage key={msg.id} message={msg} />
          ))}
          {isLoading && (
            <div className="flex items-center gap-3 text-muted-foreground animate-in fade-in duration-500">
              <div className="bg-accent/20 p-3 rounded-full">
                <Loader2 className="h-5 w-5 animate-spin text-accent" />
              </div>
              <p className="text-sm font-medium tracking-tight">DocuMind is processing...</p>
            </div>
          )}
          <div ref={scrollRef} />
        </div>
      </ScrollArea>

      <div className="p-6 border-t bg-card/80 backdrop-blur-md">
        <div className="max-w-4xl mx-auto relative group">
          <Textarea
            placeholder="Type your question about the document..."
            className="pr-14 py-4 min-h-[60px] max-h-[200px] resize-none rounded-xl bg-background border-primary/20 focus-visible:ring-accent/50 focus-visible:border-accent transition-all shadow-inner"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <Button
            size="icon"
            className="absolute right-3 bottom-3 rounded-lg bg-primary hover:bg-primary/80 transition-all transform active:scale-95 shadow-lg"
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-[10px] text-center text-muted-foreground mt-3 uppercase tracking-tighter opacity-50">
          AI generated responses may vary. Accuracy is driven by document context.
        </p>
      </div>
    </div>
  );
}
