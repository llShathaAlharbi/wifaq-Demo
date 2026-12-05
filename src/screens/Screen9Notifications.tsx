import React from 'react';
import {
  Bell,
  Video,
  VideoOff,
  CheckCircle2,
  Loader2,
  RefreshCw,
  XCircle,
  Check,
  Lock,
} from 'lucide-react';
import { useSession } from '../context/SessionContext';

export const Screen9Notifications: React.FC = () => {
  const {
    language,
    sessionActive,
    practitionerMode,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    navigateTo,
    interpreterStatus,
    startInterpreterRequest,
    cancelInterpreterRequest,
    retryInterpreterRequest,
  } = useSession();

  // Sort by priority (high > medium > normal) then newest
  const priorityOrder = { high: 0, medium: 1, normal: 2 };
  const sortedNotifications = [...notifications].sort(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5 pb-28 sm:pb-10">
      {/* Interpreter Request Flow Card */}
      <section className="rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-4 sm:p-5 space-y-3.5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-xl bg-[#E4F4F1] dark:bg-[#103235] text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center shrink-0">
              <Video className="w-5 h-5" aria-hidden="true" />
            </span>
            <h2 className="text-xl font-bold text-[#12304A] dark:text-[#E6F0F8]">
              {language === 'ar'
                ? 'طلب مترجم لغة إشارة عن بُعد'
                : 'Remote Sign Language Interpreter Request'}
            </h2>
          </div>

          {/* Explicit Status Text + Icon */}
          <span
            className={`text-sm font-bold flex items-center gap-1.5 ${
              interpreterStatus === 'connected'
                ? 'text-[#26734D] dark:text-[#4ADE80]'
                : interpreterStatus === 'failed'
                ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                : interpreterStatus === 'searching' || interpreterStatus === 'confirming'
                ? 'text-[#8A570F] dark:text-[#FBBF24]'
                : 'text-[#12304A] dark:text-slate-200'
            }`}
          >
            {interpreterStatus === 'idle' && (language === 'ar' ? 'جاهز للطلب' : 'Ready')}
            {interpreterStatus === 'confirming' && (language === 'ar' ? 'تأكيد الطلب' : 'Confirming Request')}
            {interpreterStatus === 'searching' && (language === 'ar' ? 'جارٍ البحث عن مترجم' : 'Searching')}
            {interpreterStatus === 'connected' && (language === 'ar' ? 'مؤكّد — انضم المترجم (محاكاة)' : 'Confirmed — Interpreter Joined (Simulation)')}
            {interpreterStatus === 'failed' && (language === 'ar' ? 'تعذّر الاتصال' : 'Connection Failed')}
            {interpreterStatus === 'cancelled' && (language === 'ar' ? 'تم إلغاء الطلب' : 'Cancelled')}
          </span>
        </div>

        {/* Status-Specific Views */}
        {(interpreterStatus === 'idle' || interpreterStatus === 'cancelled') && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
            <p className="text-base text-slate-600 dark:text-slate-300">
              {language === 'ar'
                ? 'سيتم الاتصال بمترجم لغة إشارة سعودية عبر مكالمة فيديو تجريبية، ويمكنك المتابعة بالكتابة أو خريطة الجسم في أي وقت.'
                : 'Connects to a Saudi Sign Language interpreter via a simulated video call. You can switch to writing or Body Map anytime.'}
            </p>
            <button
              type="button"
              onClick={startInterpreterRequest}
              className="min-h-[52px] px-6 rounded-xl bg-[#0F766E] hover:bg-[#0B5D57] dark:bg-[#14B8A6] dark:text-[#062220] text-white font-semibold whitespace-nowrap shrink-0 transition-colors"
            >
              {language === 'ar' ? 'تأكيد طلب مترجم' : 'Confirm Interpreter Request'}
            </button>
          </div>
        )}

        {(interpreterStatus === 'confirming' || interpreterStatus === 'searching') && (
          <div className="p-5 rounded-xl bg-[#E4F4F1] dark:bg-[#103235] border border-[#0F766E]/35 dark:border-[#2DD4BF]/35 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Loader2 className="w-6 h-6 text-[#0F766E] dark:text-[#2DD4BF] animate-spin shrink-0" aria-hidden="true" />
              <div>
                <p className="font-bold text-[#12304A] dark:text-[#E6F0F8]">
                  {interpreterStatus === 'confirming'
                    ? language === 'ar'
                      ? 'تأكيد الطلب...'
                      : 'Confirming request...'
                    : language === 'ar'
                    ? 'جارٍ البحث عن مترجم لغة إشارة متاح...'
                    : 'Searching for available sign language interpreter...'}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {language === 'ar'
                    ? 'يمكنك مواصلة التواصل بالكتابة أو خريطة الجسم أثناء الانتظار.'
                    : 'You can continue via writing or Body Map while waiting.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={cancelInterpreterRequest}
              className="min-h-[48px] px-4 rounded-xl border border-[#B91C1C]/40 dark:border-[#F87171]/40 bg-white dark:bg-[#0B1B2B] text-[#B91C1C] dark:text-[#FCA5A5] font-semibold text-sm whitespace-nowrap"
            >
              {language === 'ar' ? 'إلغاء الطلب' : 'Cancel Request'}
            </button>
          </div>
        )}

        {interpreterStatus === 'connected' && (
          <div className="rounded-2xl bg-[#0B1F30] text-white p-5 space-y-4 border border-[#26734D]/60">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[#4ADE80] font-bold">
                <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                <span>
                  {language === 'ar'
                    ? 'انضم المترجم — مكالمة فيديو تجريبية (محاكاة)'
                    : 'Interpreter Joined — Simulated Video Call'}
                </span>
              </div>
              <button
                type="button"
                onClick={cancelInterpreterRequest}
                className="min-h-[44px] px-4 rounded-xl bg-[#B91C1C] hover:bg-red-800 text-white text-sm font-semibold"
              >
                {language === 'ar' ? 'إنهاء المكالمة' : 'End Call'}
              </button>
            </div>
            <div className="h-44 rounded-xl bg-[#0F2336] border border-[#2DD4BF]/30 flex flex-col items-center justify-center text-center p-4 space-y-2">
              <Video className="w-10 h-10 text-[#5EEAD4]" aria-hidden="true" />
              <p className="font-semibold">
                {language === 'ar'
                  ? 'نافذة فيديو مترجم لغة الإشارة السعودية (محاكاة للعرض فقط)'
                  : 'Saudi Sign Language Interpreter Video Frame (Simulated Preview)'}
              </p>
            </div>
          </div>
        )}

        {interpreterStatus === 'failed' && (
          <div
            role="alert"
            className="p-5 rounded-xl bg-[#FEF2F2] dark:bg-[#3A1215] border border-[#B91C1C]/40 dark:border-[#F87171]/40 space-y-3"
          >
            <div className="flex items-start gap-3 text-[#B91C1C] dark:text-[#FCA5A5]">
              <VideoOff className="w-6 h-6 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-bold">
                  {language === 'ar'
                    ? 'تعذّر الاتصال بمكالمة الفيديو مع المترجم'
                    : 'Failed to connect interpreter video call'}
                </p>
                <p className="text-sm text-[#991B1B] dark:text-[#FECACA]">
                  {language === 'ar'
                    ? 'يمكنك إعادة المحاولة، أو إلغاء الطلب ومواصلة الشرح فورًا بالكتابة أو خريطة الجسم.'
                    : 'You can retry, or cancel and continue immediately with Writing or the Body Map.'}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={retryInterpreterRequest}
                className="min-h-[48px] px-4 rounded-xl bg-[#B91C1C] hover:bg-red-800 text-white text-sm font-semibold flex items-center gap-1.5"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>{language === 'ar' ? 'إعادة المحاولة' : 'Retry'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  cancelInterpreterRequest();
                  navigateTo(sessionActive ? 'triage' : 'home');
                }}
                className="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0B1B2B] text-[#12304A] dark:text-[#E6F0F8] text-sm font-semibold flex items-center gap-1.5"
              >
                <XCircle className="w-4 h-4" aria-hidden="true" />
                <span>
                  {language === 'ar' ? 'المتابعة بالكتابة أو الخريطة' : 'Continue via Writing / Map'}
                </span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Notifications List */}
      <section className="rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-4 sm:p-5 space-y-3.5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#E4F4F1] dark:bg-[#103235] text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4" aria-hidden="true" />
            </span>
            <h3 className="text-lg font-bold text-[#12304A] dark:text-[#E6F0F8]">
              {language === 'ar' ? 'الإشعارات حسب الأولوية والوقت' : 'Notifications by Priority & Time'}
            </h3>
          </div>

          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#0F766E]/35 dark:border-[#2DD4BF]/35 text-sm font-semibold text-[#0F766E] dark:text-[#5EEAD4] hover:bg-[#E4F4F1] dark:hover:bg-[#103235] flex items-center gap-1.5 transition-colors"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>{language === 'ar' ? 'تعليم الكل كمقروء' : 'Mark all read'}</span>
          </button>
        </div>

        {!sessionActive && !practitionerMode && (
          <div className="p-3 rounded-xl bg-[#EBF7F0]/70 dark:bg-[#102D20]/60 border border-[#26734D]/25 dark:border-[#4ADE80]/25 flex items-center gap-2 text-sm text-[#12304A] dark:text-[#E6F0F8]">
            <Lock className="w-4 h-4 text-[#26734D] dark:text-[#4ADE80] shrink-0" aria-hidden="true" />
            <span>
              {language === 'ar'
                ? 'الجهاز في وضع الخصوصية قبل بدء الجلسة — تظهر الإشعارات العامة فقط.'
                : 'Privacy lock active before session start — showing general notices only.'}
            </span>
          </div>
        )}

        <div className="space-y-2.5">
          {sortedNotifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                n.read
                  ? 'border-slate-200 dark:border-slate-700 bg-[#F5F8FB] dark:bg-[#0B1B2B]'
                  : n.priority === 'high'
                  ? 'border-[#B91C1C]/40 dark:border-[#F87171]/40 bg-[#FEF2F2]/75 dark:bg-[#3A1215]/45'
                  : 'border-[#0F766E]/40 dark:border-[#2DD4BF]/40 bg-[#E4F4F1]/55 dark:bg-[#103235]/45'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  markNotificationRead(n.id);
                  navigateTo(n.targetScreen);
                }}
                className="text-start space-y-1 flex-1"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[#12304A] dark:text-[#E6F0F8]">
                    {language === 'ar' ? n.titleAr : n.titleEn}
                  </span>
                  {!n.read && (
                    <span
                      className={`text-xs font-bold ${
                        n.priority === 'high'
                          ? 'text-[#B91C1C] dark:text-[#FCA5A5]'
                          : 'text-[#0F766E] dark:text-[#5EEAD4]'
                      }`}
                    >
                      · {language === 'ar' ? 'جديد' : 'New'}
                    </span>
                  )}
                  <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    · {n.timestamp}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {language === 'ar' ? n.bodyAr : n.bodyEn}
                </p>
              </button>

              {!n.read && (
                <button
                  type="button"
                  onClick={() => markNotificationRead(n.id)}
                  className="min-h-[44px] px-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0F2336] text-xs font-semibold text-[#12304A] dark:text-slate-200 shrink-0"
                >
                  {language === 'ar' ? 'تعليم كمقروء' : 'Mark Read'}
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
