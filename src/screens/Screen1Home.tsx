import React from 'react';
import {
  Hand,
  PenLine,
  LayoutGrid,
  PersonStanding,
  Video,
  Stethoscope,
  PauseCircle,
  PlayCircle,
  ShieldCheck,
} from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { CommunicationMethod } from '../types/session';
import { METHOD_LABELS } from '../data/translations';

export const Screen1Home: React.FC = () => {
  const {
    language,
    startSessionWithMethod,
    navigateTo,
    startInterpreterRequest,
    enterPractitionerMode,
    reduceMotion,
    setReduceMotion,
  } = useSession();

  const methods: Array<{
    id: CommunicationMethod;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'sign', icon: Hand },
    { id: 'writing', icon: PenLine },
    { id: 'cards', icon: LayoutGrid },
    { id: 'bodymap', icon: PersonStanding },
  ];

  const handleInterpreterClick = () => {
    startInterpreterRequest();
    navigateTo('notifications');
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)]">
      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-6 space-y-5 sm:space-y-6 pb-20 sm:pb-8">
        {/* Hero Prompt */}
        <section className="text-center max-w-3xl mx-auto space-y-1.5 sm:space-y-2">
          <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300">
            {language === 'ar'
              ? 'قسم الطوارئ · تواصل مباشر بدون حساب أو رقم هاتف'
              : 'Emergency Department · Direct communication without account or phone'}
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#12304A] dark:text-[#E6F0F8] leading-tight [text-wrap:balance]">
            {language === 'ar'
              ? 'كيف تفضّل نتواصل معك؟'
              : 'How do you prefer to communicate?'}
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300">
            {language === 'ar'
              ? 'تقدر تغيّر طريقتك في أي وقت'
              : 'You can change your method at any time'}
          </p>
        </section>

        {/* 4 Communication Method Cards */}
        <section
          aria-label={language === 'ar' ? 'وسائل التواصل المتاحة' : 'Available communication methods'}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4"
        >
          {methods.map(({ id, icon: Icon }) => {
            const meta = METHOD_LABELS[id];
            const isPrimaryToolIcon = id === 'sign' || id === 'bodymap';
            return (
              <button
                key={id}
                type="button"
                onClick={() => startSessionWithMethod(id)}
                className="group text-start rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-4 sm:p-[18px] shadow-sm hover:border-[#0F766E] dark:hover:border-[#2DD4BF] hover:shadow-md transition-all flex items-start gap-3.5 min-h-[48px]"
              >
                <span
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isPrimaryToolIcon
                      ? 'bg-[#E4F4F1] dark:bg-[#103235] text-[#0F766E] dark:text-[#5EEAD4] group-hover:bg-[#0F766E] group-hover:text-white dark:group-hover:bg-[#2DD4BF] dark:group-hover:text-[#062220]'
                      : 'bg-[#E4F4F1]/75 dark:bg-[#103235]/70 text-[#12304A] dark:text-[#5EEAD4] group-hover:bg-[#0F766E] group-hover:text-white dark:group-hover:bg-[#2DD4BF] dark:group-hover:text-[#062220]'
                  }`}
                >
                  <Icon className="w-6 h-6" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="block text-lg sm:text-xl font-bold text-[#12304A] dark:text-[#E6F0F8] leading-snug break-words">
                    {language === 'ar' ? meta.titleAr : meta.titleEn}
                  </span>
                  <span className="block text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed break-words">
                    {language === 'ar' ? meta.previewAr : meta.previewEn}
                  </span>
                </span>
              </button>
            );
          })}
        </section>

        {/* Primary Independent Interpreter CTA & Secondary Controls */}
        <section className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={handleInterpreterClick}
            className="min-h-[52px] px-6 py-2.5 rounded-xl bg-[#12304A] hover:bg-[#0D2438] dark:bg-[#173D5E] dark:hover:bg-[#1D4568] text-white font-semibold text-base sm:text-lg flex items-center justify-center gap-2.5 shadow-sm transition-colors"
          >
            <Video className="w-5 h-5 shrink-0 text-[#5EEAD4]" aria-hidden="true" />
            <span>{language === 'ar' ? 'أحتاج مترجمًا' : 'I need an interpreter'}</span>
          </button>

          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setReduceMotion(!reduceMotion)}
              className="min-h-[48px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F2336] text-[#12304A] dark:text-slate-200 hover:border-[#0F766E] dark:hover:border-[#2DD4BF] text-sm font-medium flex items-center gap-2 whitespace-nowrap transition-colors"
            >
              {reduceMotion ? (
                <PlayCircle className="w-4 h-4 text-[#26734D] dark:text-[#4ADE80]" aria-hidden="true" />
              ) : (
                <PauseCircle className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
              )}
              <span>
                {reduceMotion
                  ? language === 'ar'
                    ? 'تشغيل حركة الخلفية'
                    : 'Enable background motion'
                  : language === 'ar'
                  ? 'إيقاف حركة الخلفية'
                  : 'Stop background motion'}
              </span>
            </button>

            <button
              type="button"
              onClick={enterPractitionerMode}
              className="min-h-[48px] px-4 py-2 rounded-xl border border-[#12304A]/25 dark:border-slate-600 bg-white/70 dark:bg-[#0F2336]/80 text-[#12304A] dark:text-[#E6F0F8] hover:border-[#12304A] dark:hover:border-[#2DD4BF] text-sm font-semibold flex items-center gap-2 whitespace-nowrap transition-colors"
            >
              <Stethoscope className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
              <span>{language === 'ar' ? 'دخول الممارس الصحي' : 'Practitioner Access'}</span>
            </button>
          </div>
        </section>

        {/* Quiet Shared-Tablet Privacy Note */}
        <p className="flex items-center justify-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400 text-center">
          <ShieldCheck className="w-4 h-4 text-[#26734D] dark:text-[#4ADE80] shrink-0" aria-hidden="true" />
          <span>
            {language === 'ar'
              ? 'جهاز مشترك داخل الطوارئ — تُحفظ إجابات جلستك الحالية فقط حتى إنهاء الزيارة.'
              : 'Shared emergency tablet — only current visit answers stay active until session end.'}
          </span>
        </p>
      </div>
    </div>
  );
};
