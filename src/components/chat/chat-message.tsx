
'use client';

import React from 'react';
import { User, Bot } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Message } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <div className={cn(
      "flex w-full gap-4 mb-6 group animate-in fade-in slide-in-from-bottom-2 duration-300",
      isUser ? "flex-row-reverse" : "flex-row"
    )}>
      <Avatar className={cn(
        "h-10 w-10 border-2",
        isUser ? "border-primary/50" : "border-accent/50"
      )}>
        {isUser ? (
          <AvatarFallback className="bg-primary text-white"><User className="h-5 w-5" /></AvatarFallback>
        ) : (
          <AvatarFallback className="bg-accent text-accent-foreground"><Bot className="h-5 w-5" /></AvatarFallback>
        )}
      </Avatar>
      
      <div className={cn(
        "max-w-[80%] space-y-2",
        isUser ? "text-right" : "text-left"
      )}>
        <div className={cn(
          "inline-block px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-lg",
          isUser 
            ? "bg-primary text-primary-foreground rounded-tr-none" 
            : "bg-secondary text-secondary-foreground rounded-tl-none border border-border/50"
        )}>
          {message.content}
        </div>
        <p className="text-[10px] text-muted-foreground px-1 uppercase tracking-wider font-semibold">
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </div>
  );
}
