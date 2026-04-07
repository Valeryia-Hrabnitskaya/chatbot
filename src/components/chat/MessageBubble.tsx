'use client';

import ReactMarkdown from 'react-markdown';
import { UserIcon, BotIcon } from 'lucide-react';
import {Message} from "@/types";

export function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';

  return (
    <div className={`flex gap-3 p-4 ${isUser ? 'bg-white' : 'bg-gray-50'}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
        isUser ? 'bg-blue-500' : 'bg-green-500'
      }`}>
        {isUser ? (
          <UserIcon size={18} className="text-white" />
        ) : (
          <BotIcon size={18} className="text-white" />
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="font-medium mb-1">
          {isUser ? 'Вы' : 'AI Ассистент'}
        </div>
        <div className="prose prose-sm max-w-none break-words">
          <ReactMarkdown>{message.content}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}