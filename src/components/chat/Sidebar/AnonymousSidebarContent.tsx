import {LogInIcon} from "lucide-react";
import {signInWithGoogle} from "@/lib/authorization";

export function AnonymousSidebarContent() {
  return (
    <div className="flex flex-col flex-1 justify-end">
      <div className="p-4 border-t border-gray-700 space-y-3">
        <button
          onClick={signInWithGoogle}
          className="w-full p-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
        >
          <LogInIcon size={20}/>
          Войти через Google
        </button>
      </div>
    </div>
  )
}