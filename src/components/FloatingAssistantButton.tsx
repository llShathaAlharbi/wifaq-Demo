import React from 'react';
import { MessageSquare } from 'lucide-react';
import { useSession } from '../context/SessionContext';

export const FloatingAssistantButton: React.FC = () => {
  const { currentScreen, navigateTo, language, practitionerMode } = useSession();

  if (currentScreen === 'assistant' || practitionerMode) {
    return null;
  }

  // Keep well clear of mobile bottom sticky Continue buttons (bottom-20 on mobile, bottom-6 on tablet/desktop)
  return (
    <button
      type="button"
      onClick={() => navigateTo('assistant', { fromAssistant: true })}
      aria-label={language === 'ar' ? 'فتح المساعد التفاعلي' : 'Open Interactive Assistant'}
      className="fixed bottom-24 sm:bottom-6 end-4 sm:end-6 z-40 min-h-[56px] min-w-[56px] px-4 rounded-full bg-[#12304A] dark:bg-[#173D5E] text-white shadow-lg border border-white/20 dark:border-[#2DD4BF]/30 hover:bg-[#0D2438] dark:hover:bg-[#1D4E78] flex items-center justify-center gap-2 transition-transform active:scale-95"
    >
      <MessageSquare className="w-6 h-6 shrink-0" aria-hidden="true" />
      <span className="hidden md:inline text-sm font-semibold whitespace-nowrap">
        {language === 'ar' ? 'المساعد' : 'Assistant'}
      </span>
    </button>
  );
};
