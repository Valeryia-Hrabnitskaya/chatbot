'use client';

import type {User} from '@supabase/supabase-js';
import {AnonymousSidebarContent} from "@/components/chat/Sidebar/AnonymousSidebarContent";
import {AuthorizedSidebarContent} from "@/components/chat/Sidebar/AuthorizedSidebarContent";

export function Sidebar({user}: { user?: User | null }) {
  return (
    <aside className="w-64 bg-gray-900 text-white flex flex-col h-screen">
      <div className="p-4 border-b border-gray-700 h-[64px]">
        <h1 className="text-xl font-bold">ChatBot</h1>
      </div>

      <div className="flex-1 flex flex-col overflow-hidden">
        {user ? (
          <AuthorizedSidebarContent user={user}/>
        ) : (
          <AnonymousSidebarContent/>
        )}
      </div>
    </aside>
  );
}