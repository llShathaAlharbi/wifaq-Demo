import React from 'react';
import { X, Type, PauseCircle, PlayCircle, WifiOff, VideoOff, AlertTriangle } from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { TextScale } from '../types/session';

interface AccessibilityModalProps {
  open: boolean;
  onClose: () => void;
}

export const AccessibilityModal: React.FC<AccessibilityModalProps> = ({ open, onClose }) => {
  const {
    language,
    textScale,
    setTextScale,
    reduceMotion,
    setReduceMotion,
    simulationFlags,
    setSimulationFlags,
  } = useSession();

  if (!open) return null;

  const scales: Array<{ id: TextScale; labelAr: string; labelEn: string }> = [
    { id: 'normal', labelAr: 'عادي (18px)', labelEn: 'Normal (18px)' },
    { id: 'large', labelAr: 'كبير (20px)', labelEn: 'Large (20px)' },
    { id: 'xlarge', labelAr: 'كبير جدًا (22px)', labelEn: 'Extra Large (22px)' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="acc-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700 shadow-xl p-6 space-y-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-4">
          <h2 id="acc-modal-title" className="text-xl font-bold text-[#12304A] dark:text-white">
            {language === 'ar' ? 'إعدادات الوصول والعرض' : 'Accessibility & Display Settings'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'ar' ? 'إغلاق الإعدادات' : 'Close settings'}
            className="min-h-[48px] min-w-[48px] rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#12304A] dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Text Scale */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 font-semibold text-[#12304A] dark:text-slate-100">
            <span className="w-8 h-8 rounded-lg bg-[#E4F4F1] dark:bg-[#103235] text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center">
              <Type className="w-4 h-4" aria-hidden="true" />
            </span>
            <span>{language === 'ar' ? 'حجم النص' : 'Text Size'}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {scales.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setTextScale(sc.id)}
                className={`min-h-[48px] px-3 py-2 rounded-xl border-2 text-sm font-semibold transition-colors ${
                  textScale === sc.id
                    ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#2DD4BF] dark:bg-[#14B8A6] dark:text-[#062220]'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#0B1B2B] text-[#12304A] dark:text-slate-200'
                }`}
              >
                {language === 'ar' ? sc.labelAr : sc.labelEn}
              </button>
            ))}
          </div>
        </div>

        {/* Background Motion Control */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-semibold text-[#12304A] dark:text-slate-100">
              <span className="w-8 h-8 rounded-lg bg-[#E4F4F1] dark:bg-[#103235] text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center">
                {reduceMotion ? (
                  <PlayCircle className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <PauseCircle className="w-4 h-4" aria-hidden="true" />
                )}
              </span>
              <span>{language === 'ar' ? 'حركة الخلفية الكنتورية' : 'Background Contour Motion'}</span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {language === 'ar'
                ? 'تثبيت خطوط الخلفية فورًا في مكانها عبر جميع الصفحات (يحترم إعداد الجهاز تلقائيًا من أول تحميل).'
                : 'Immediately pauses background contour lines in place across all screens (respects OS reduced motion on first load).'}
            </p>
          </div>
          <button
            type="button"
            aria-pressed={reduceMotion}
            onClick={() => setReduceMotion(!reduceMotion)}
            className={`min-h-[48px] px-4 rounded-xl font-semibold text-sm shrink-0 transition-colors flex items-center justify-center gap-2 whitespace-nowrap ${
              reduceMotion
                ? 'bg-[#26734D] text-white hover:bg-[#1E5D3E]'
                : 'bg-[#0F766E] text-white hover:bg-[#0B5D57] dark:bg-[#14B8A6] dark:text-[#062220]'
            }`}
          >
            {reduceMotion ? (
              <PlayCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <PauseCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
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
        </div>

        {/* Simulation Edge-Case Testing Controls */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-700 space-y-3">
          <div>
            <h3 className="text-sm font-bold text-[#12304A] dark:text-slate-100">
              {language === 'ar'
                ? 'اختبار حالات التعذّر وانقطاع الاتصال (للنموذج التجريبي)'
                : 'Prototype Error & Offline State Simulation'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {language === 'ar'
                ? 'لتجربة رسائل الخطأ وإعادة المحاولة عند انقطاع الشبكة أو تعذّر الفيديو أو فشل إرسال التنبيه.'
                : 'Toggle to verify offline recovery, failed interpreter video, or failed alert retry flows.'}
            </p>
          </div>

          <div className="space-y-2">
            <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer min-h-[48px]">
              <span className="flex items-center gap-2 text-sm font-medium text-[#12304A] dark:text-slate-200">
                <WifiOff className="w-4 h-4 text-[#8A570F] dark:text-[#FBBF24]" aria-hidden="true" />
                {language === 'ar' ? 'محاكاة انقطاع الاتصال' : 'Simulate Offline Network'}
              </span>
              <input
                type="checkbox"
                checked={simulationFlags.offline}
                onChange={(e) =>
                  setSimulationFlags((prev) => ({ ...prev, offline: e.target.checked }))
                }
                className="w-5 h-5 accent-[#0F766E]"
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer min-h-[48px]">
              <span className="flex items-center gap-2 text-sm font-medium text-[#12304A] dark:text-slate-200">
                <VideoOff className="w-4 h-4 text-[#8A570F] dark:text-[#FBBF24]" aria-hidden="true" />
                {language === 'ar' ? 'محاكاة تعذّر اتصال فيديو المترجم' : 'Simulate Video Call Failure'}
              </span>
              <input
                type="checkbox"
                checked={simulationFlags.videoConnectFail}
                onChange={(e) =>
                  setSimulationFlags((prev) => ({ ...prev, videoConnectFail: e.target.checked }))
                }
                className="w-5 h-5 accent-[#0F766E]"
              />
            </label>

            <label className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer min-h-[48px]">
              <span className="flex items-center gap-2 text-sm font-medium text-[#12304A] dark:text-slate-200">
                <AlertTriangle className="w-4 h-4 text-[#B91C1C] dark:text-[#F87171]" aria-hidden="true" />
                {language === 'ar' ? 'محاكاة فشل إرسال طلب المساعدة' : 'Simulate Help Alert Failure'}
              </span>
              <input
                type="checkbox"
                checked={simulationFlags.helpSendFail}
                onChange={(e) =>
                  setSimulationFlags((prev) => ({ ...prev, helpSendFail: e.target.checked }))
                }
                className="w-5 h-5 accent-[#0F766E]"
              />
            </label>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[48px] rounded-xl bg-[#12304A] text-white font-semibold hover:bg-[#0D2438] dark:bg-[#1D4568] dark:hover:bg-[#255782]"
        >
          {language === 'ar' ? 'حفظ وإغلاق' : 'Done'}
        </button>
      </div>
    </div>
  );
};
