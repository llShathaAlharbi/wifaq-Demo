import React, { useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  HelpCircle,
  Send,
  AlertTriangle,
  RefreshCw,
  LogOut,
  History,
} from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { InteractiveBodyTwin } from '../components/InteractiveBodyTwin';
import { getRegionMeta } from '../data/bodyRegions';

export const Screen7ConfirmSummary: React.FC = () => {
  const {
    language,
    painStartRegion,
    painCurrentRegion,
    painRelation,
    painPrecision,
    painOnsetTimeAr,
    painOnsetTimeEn,
    painLocationConfirmed,
    allergyStatus,
    allergies,
    confirmationStatuses,
    setConfirmationItemStatus,
    summaryVersions,
    confirmAndDeliverSummary,
    hasUpdateAfterReview,
    navigateTo,
    endSessionAndClear,
  } = useSession();

  const [sendError, setSendError] = useState<string | null>(null);
  const [confirmEndModal, setConfirmEndModal] = useState(false);

  const startMeta = getRegionMeta(painStartRegion);
  const currMeta = getRegionMeta(painCurrentRegion);

  let painSummaryAr = 'لم يُحدد موضع الألم بعد';
  let painSummaryEn = 'Pain location not marked yet';
  if (startMeta && currMeta && startMeta.id !== currMeta.id) {
    if (painRelation === 'radiating') {
      painSummaryAr = `الألم بدأ في (${startMeta.fullLabelAr}) وامتد إلى (${currMeta.fullLabelAr})`;
      painSummaryEn = `Pain started in (${startMeta.fullLabelEn}) and radiated to (${currMeta.fullLabelEn})`;
    } else if (painRelation === 'separate') {
      painSummaryAr = `ألم منفصل في (${startMeta.fullLabelAr}) وألم مستقل في (${currMeta.fullLabelAr}) — بدون امتداد`;
      painSummaryEn = `Separate pain in (${startMeta.fullLabelEn}) and independent pain in (${currMeta.fullLabelEn}) — no radiation`;
    } else {
      painSummaryAr = `تحديد موضعين (${startMeta.fullLabelAr}، ${currMeta.fullLabelAr}) — العلاقة غير مؤكدة`;
      painSummaryEn = `Two spots marked (${startMeta.fullLabelEn}, ${currMeta.fullLabelEn}) — relation uncertain`;
    }
  } else if (startMeta) {
    painSummaryAr = `موضع الألم: ${startMeta.fullLabelAr}`;
    painSummaryEn = `Pain location: ${startMeta.fullLabelEn}`;
  }

  const reviewItems = [
    {
      id: 'pain_location',
      labelAr: 'موضع الألم ومساره',
      labelEn: 'Pain Location & Pattern',
      valueAr: painSummaryAr,
      valueEn: painSummaryEn,
      editTarget: 'bodymap' as const,
    },
    {
      id: 'pain_onset',
      labelAr: 'بداية الأعراض',
      labelEn: 'Symptom Onset',
      valueAr: painOnsetTimeAr,
      valueEn: painOnsetTimeEn,
      editTarget: 'bodymap' as const,
    },
    {
      id: 'allergy_status',
      labelAr: 'الحساسية الدوائية',
      labelEn: 'Allergy Status',
      valueAr:
        allergyStatus === 'none_known'
          ? 'لا توجد حساسية معروفة'
          : allergyStatus === 'has_allergy'
          ? allergies.map((a) => a.labelAr).join('، ') || 'توجد حساسية مسجلة'
          : 'لم تتم الإجابة بعد',
      valueEn:
        allergyStatus === 'none_known'
          ? 'No known allergies'
          : allergyStatus === 'has_allergy'
          ? allergies.map((a) => a.labelEn).join(', ') || 'Allergy recorded'
          : 'Not answered yet',
      editTarget: 'profile' as const,
    },
  ];

  const handleDeliver = () => {
    setSendError(null);
    const res = confirmAndDeliverSummary();
    if (!res.ok) {
      setSendError(res.error || 'Error');
    }
  };

  const latestSummary = summaryVersions[summaryVersions.length - 1];
  const twoSpotUnresolved = Boolean(
    painStartRegion && painCurrentRegion && painCurrentRegion !== painStartRegion && (!painRelation || painRelation === 'uncertain')
  );
  const summaryOverallConfirmed =
    Boolean(painStartRegion) &&
    painLocationConfirmed &&
    !twoSpotUnresolved &&
    allergyStatus !== 'unanswered' &&
    confirmationStatuses.pain_location !== 'uncertain' &&
    confirmationStatuses.pain_onset !== 'uncertain';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5 pb-28 sm:pb-10">
      {/* Main Confirmation Header */}
      <section className="rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-4 sm:p-5 space-y-4 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#12304A] dark:text-[#E6F0F8]">
              {language === 'ar' ? 'هل هذا اللي تقصده؟' : 'Is this what you mean?'}
            </h2>
            <p className="text-base text-slate-600 dark:text-slate-300">
              {language === 'ar'
                ? 'هذا هو الرسم والمعنى الدقيق الذي سيفتح أمام الطبيب وممرضة الفرز.'
                : 'This is the exact diagram and meaning the physician and triage nurse will see.'}
            </p>
          </div>

          {summaryOverallConfirmed ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EBF7F0] dark:bg-[#102D20] border border-[#26734D]/35 dark:border-[#4ADE80]/40 text-[#26734D] dark:text-[#4ADE80] text-xs font-bold shrink-0">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>{language === 'ar' ? 'مؤكّد' : 'Confirmed'}</span>
            </span>
          ) : painStartRegion && !twoSpotUnresolved && !painLocationConfirmed ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E4F4F1] dark:bg-[#103235] border border-[#0F766E]/35 dark:border-[#2DD4BF]/40 text-[#0F766E] dark:text-[#5EEAD4] text-xs font-bold shrink-0">
              <span>{language === 'ar' ? 'منطقة محددة الآن' : 'Selected Now'}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FEF6E8] dark:bg-[#332308] border border-[#8A570F]/35 dark:border-[#FBBF24]/40 text-[#8A570F] dark:text-[#FBBF24] text-xs font-bold shrink-0">
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
              <span>{language === 'ar' ? 'يحتاج توضيحًا' : 'Needs Clarification'}</span>
            </span>
          )}
        </div>

        {/* Final Body Twin Visual (Read-only mirror of doctor view) */}
        <InteractiveBodyTwin
          language={language}
          startRegion={painStartRegion}
          currentRegion={painCurrentRegion}
          painRelation={painRelation}
          precisionLevel={painPrecision}
          selectionConfirmed={painLocationConfirmed}
          readOnly
        />

        {/* Reviewable Short Statements */}
        <div className="space-y-3 pt-2">
          {reviewItems.map((item) => {
            const rawStatus = confirmationStatuses[item.id] || 'correct';
            const effectiveStatus: 'correct' | 'edit' | 'uncertain' =
              (item.id === 'allergy_status' && allergyStatus === 'unanswered') ||
              (item.id === 'pain_location' && (!painStartRegion || twoSpotUnresolved))
                ? 'uncertain'
                : rawStatus;

            const isConfirmedItem =
              effectiveStatus === 'correct' &&
              (item.id !== 'pain_location' || painLocationConfirmed);

            return (
              <div
                key={item.id}
                className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                  effectiveStatus === 'uncertain'
                    ? 'border-[#8A570F]/35 dark:border-[#FBBF24]/35 bg-[#FEF6E8]/70 dark:bg-[#332308]/55'
                    : isConfirmedItem
                    ? 'border-[#26734D]/25 dark:border-[#4ADE80]/25 bg-[#EBF7F0]/45 dark:bg-[#102D20]/45'
                    : 'border-[#0F766E]/35 dark:border-[#2DD4BF]/35 bg-[#E4F4F1]/45 dark:bg-[#103235]/45'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                      {language === 'ar' ? item.labelAr : item.labelEn}
                    </span>
                    {effectiveStatus === 'uncertain' ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#8A570F] dark:text-[#FBBF24]">
                        <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{language === 'ar' ? 'يحتاج توضيحًا' : 'Needs Clarification'}</span>
                      </span>
                    ) : isConfirmedItem ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#26734D] dark:text-[#4ADE80]">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{language === 'ar' ? 'مؤكّد' : 'Confirmed'}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0F766E] dark:text-[#5EEAD4]">
                        <span>{language === 'ar' ? 'منطقة محددة الآن' : 'Selected Now'}</span>
                      </span>
                    )}
                  </div>
                  <p className="text-lg font-bold text-[#12304A] dark:text-[#E6F0F8]">
                    {language === 'ar' ? item.valueAr : item.valueEn}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmationItemStatus(item.id, 'correct')}
                    className={`min-h-[48px] px-4 rounded-xl border text-sm font-semibold flex items-center gap-1.5 transition-colors ${
                      isConfirmedItem
                        ? 'border-[#26734D] bg-[#26734D] text-white'
                        : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0B1B2B] text-[#12304A] dark:text-slate-200 hover:border-[#26734D]'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>{language === 'ar' ? 'صحيح' : 'Correct'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setConfirmationItemStatus(item.id, 'edit');
                      navigateTo(item.editTarget);
                    }}
                    className="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0B1B2B] text-[#0F766E] dark:text-[#5EEAD4] hover:border-[#0F766E] text-sm font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Edit3 className="w-4 h-4" aria-hidden="true" />
                    <span>{language === 'ar' ? 'تعديل' : 'Edit'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setConfirmationItemStatus(item.id, 'uncertain')}
                    className={`min-h-[48px] px-4 rounded-xl border text-sm font-semibold flex items-center gap-1.5 transition-colors ${
                      effectiveStatus === 'uncertain'
                        ? 'border-[#8A570F] bg-[#8A570F] dark:border-[#FBBF24] dark:bg-[#FBBF24] text-white dark:text-[#1F1503]'
                        : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0B1B2B] text-[#8A570F] dark:text-[#FBBF24] hover:border-[#8A570F]'
                    }`}
                  >
                    <HelpCircle className="w-4 h-4" aria-hidden="true" />
                    <span>{language === 'ar' ? 'غير متأكد' : 'Uncertain'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Offline / Error State (Reserved Red #B91C1C) */}
        {sendError && (
          <div
            role="alert"
            className="p-4 rounded-xl border border-[#B91C1C]/40 dark:border-[#F87171]/40 bg-[#FEF2F2] dark:bg-[#3A1215] space-y-3"
          >
            <div className="flex items-start gap-2.5 text-[#B91C1C] dark:text-[#FCA5A5]">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-semibold">{sendError}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDeliver}
                className="min-h-[48px] px-4 rounded-xl bg-[#B91C1C] hover:bg-red-800 text-white text-sm font-semibold flex items-center gap-1.5"
              >
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>{language === 'ar' ? 'إعادة المحاولة' : 'Retry'}</span>
              </button>
              <span className="min-h-[48px] px-4 rounded-xl border border-[#B91C1C]/35 dark:border-[#F87171]/40 text-[#B91C1C] dark:text-[#FECACA] text-sm font-medium flex items-center">
                {language === 'ar'
                  ? 'اطلب من الممارس الموجود مساعدتك وأظهر له هذه الشاشة'
                  : 'Ask the practitioner beside you for help and show this screen'}
              </span>
            </div>
          </div>
        )}

        {/* Deliver / Confirm CTA */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={handleDeliver}
            className="min-h-[56px] px-7 py-3 rounded-xl bg-[#26734D] hover:bg-[#1E5D3E] text-white font-bold text-lg flex items-center justify-center gap-2 shadow-sm transition-colors"
          >
            <Send className="w-5 h-5" aria-hidden="true" />
            <span>
              {latestSummary
                ? language === 'ar'
                  ? `تحديث وإرسال الإصدار ${summaryVersions.length + 1}`
                  : `Update & Deliver Version ${summaryVersions.length + 1}`
                : language === 'ar'
                ? 'تأكيد وإرسال ملخص الزيارة'
                : 'Confirm & Deliver Visit Summary'}
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigateTo('dashboard')}
              className="min-h-[52px] px-5 rounded-xl border border-[#12304A]/30 dark:border-slate-600 text-[#12304A] dark:text-[#E6F0F8] hover:border-[#12304A] font-semibold"
            >
              {language === 'ar' ? 'العودة للجلسة' : 'Return to Session'}
            </button>
            <button
              type="button"
              onClick={() => setConfirmEndModal(true)}
              className="min-h-[52px] px-5 rounded-xl border border-[#B91C1C]/40 dark:border-[#F87171]/40 bg-[#FEF2F2]/60 dark:bg-[#3A1215]/50 text-[#B91C1C] dark:text-[#FCA5A5] font-semibold flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>{language === 'ar' ? 'إنهاء الجلسة' : 'End Session'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Version History & Post-Review Update Flag */}
      {summaryVersions.length > 0 && (
        <section className="rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-4 sm:p-5 space-y-3.5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 font-bold text-lg text-[#12304A] dark:text-[#E6F0F8]">
              <span className="w-8 h-8 rounded-lg bg-[#E4F4F1] dark:bg-[#103235] text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center shrink-0">
                <History className="w-4 h-4" aria-hidden="true" />
              </span>
              <span>{language === 'ar' ? 'إصدارات ملخص الزيارة' : 'Visit Summary Versions'}</span>
            </div>
            {hasUpdateAfterReview && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FEF6E8] dark:bg-[#332308] text-xs font-bold text-[#8A570F] dark:text-[#FBBF24]">
                <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {language === 'ar'
                    ? 'يوجد تحديث بعد مراجعتك (ظاهر للطبيب)'
                    : 'Update available after practitioner review'}
                </span>
              </span>
            )}
          </div>

          <div className="space-y-3">
            {[...summaryVersions].reverse().map((ver) => (
              <div
                key={ver.version}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F5F8FB] dark:bg-[#0B1B2B] space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-bold text-[#12304A] dark:text-[#E6F0F8] tabular-nums">
                    {language === 'ar' ? `الإصدار ${ver.version}` : `Version ${ver.version}`}
                  </span>
                  <span className="text-slate-600 dark:text-slate-400 tabular-nums flex items-center gap-1.5">
                    <span>{ver.createdAt}</span>
                    <span aria-hidden="true">·</span>
                    {ver.reviewedByPractitioner ? (
                      <span className="text-[#26734D] dark:text-[#4ADE80] font-semibold">
                        {language === 'ar'
                          ? `مؤكّد — راجعه الممارس (${ver.reviewedAt})`
                          : `Confirmed — Reviewed (${ver.reviewedAt})`}
                      </span>
                    ) : (
                      <span>
                        {language === 'ar' ? 'بانتظار مراجعة الطبيب' : 'Pending doctor review'}
                      </span>
                    )}
                  </span>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300">
                  {ver.confirmedItems
                    .map((ci) => (language === 'ar' ? `${ci.labelAr}: ${ci.valueAr}` : `${ci.labelEn}: ${ci.valueEn}`))
                    .join(' · ')}
                </p>
                {ver.unresolvedItemsAr.length > 0 && (
                  <p className="text-xs font-semibold text-[#8A570F] dark:text-[#FBBF24] flex items-center gap-1">
                    <HelpCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {language === 'ar' ? 'يحتاج توضيحًا: ' : 'Needs clarification: '}
                      {(language === 'ar' ? ver.unresolvedItemsAr : ver.unresolvedItemsEn).join('، ')}
                    </span>
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Confirmation Modal Before Ending Shared Tablet Session */}
      {confirmEndModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700 p-6 space-y-4 shadow-xl">
            <h3 className="text-xl font-bold text-[#12304A] dark:text-[#E6F0F8]">
              {language === 'ar' ? 'تأكيد إنهاء الجلسة' : 'Confirm End Session'}
            </h3>
            <p className="text-base text-slate-600 dark:text-slate-300">
              {language === 'ar'
                ? 'عند إنهاء الجلسة ستُمسح بيانات الزيارة الحالية من الجهاز المشترك وتُحفظ تفضيلات الوصول العامة فقط.'
                : 'Ending the session clears current patient data from this shared tablet while keeping general display preferences.'}
            </p>
            <div className="flex flex-wrap justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmEndModal(false)}
                className="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 text-[#12304A] dark:text-[#E6F0F8] font-semibold"
              >
                {language === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmEndModal(false);
                  endSessionAndClear();
                }}
                className="min-h-[48px] px-5 rounded-xl bg-[#B91C1C] hover:bg-red-800 text-white font-semibold"
              >
                {language === 'ar' ? 'نعم، إنهاء ومسح البيانات' : 'Yes, End & Clear'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
