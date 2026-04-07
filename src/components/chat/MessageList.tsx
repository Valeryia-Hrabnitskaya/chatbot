'use client';

import {useEffect, useRef} from 'react';
import {BotIcon} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import type {Message} from '@/types';
import {MessageBubble} from "@/components/chat/MessageBubble";

interface MessageListProps {
  messages: Message[];
  streamingMessage?: string;
}

export function MessageList({messages, streamingMessage}: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({behavior: 'smooth'});
  }, [messages, streamingMessage]);

  if (messages.length === 0 && !streamingMessage) {
    return (
      <div className="flex flex-1 items-center justify-center h-full text-gray-500">
        Начните диалог с AI ассистентом
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto border-b">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message}/>
      ))}

      {streamingMessage && (
        <div className="flex gap-3 p-4 bg-gray-50">
          <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
            <BotIcon size={18} className="text-white"/>
          </div>
          <div className="flex-1">
            <div className="font-medium mb-1">AI Ассистент</div>
            <div className="prose prose-sm max-w-none">
              <ReactMarkdown>{streamingMessage}</ReactMarkdown>
            </div>
          </div>
        </div>
      )}

      <div ref={bottomRef}/>
    </div>
  );
}