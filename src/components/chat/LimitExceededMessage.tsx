'use client';

import {AlertCircle} from 'lucide-react';
import {signInWithGoogle} from "@/lib/authorization";

export function LimitExceededMessage() {
  return (
    <div className="max-w-2xl mx-auto my-8">
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <AlertCircle className="text-red-600" size={24}/>
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-red-900 mb-2">
              Лимит запросов исчерпан
            </h3>
            <p className="text-red-800 mb-4">
              Вы использовали все 3 бесплатных вопроса.
              Чтобы продолжить общение без ограничений, войдите в аккаунт.
            </p>
            <button
              onClick={signInWithGoogle}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
            >
              Войти через Google
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

