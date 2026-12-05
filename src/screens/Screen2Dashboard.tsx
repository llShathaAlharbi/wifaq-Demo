import React from 'react';
import {
  Play,
  User,
  PersonStanding,
  Activity,
  MessageSquare,
  Video,
  ClipboardList,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { METHOD_LABELS } from '../data/translations';
import { getRegionMeta } from '../data/bodyRegions';
import { ScreenId } from '../types/session';

export const Screen2Dashboard: React.FC = () => {
  const {
    language,
    visitNumber,
    preferredMethod,
    sessionStageAr,
    sessionStageEn,
    lastUpdated,
    painStartRegion,
    painCurrentRegion,
    painRelation,
    painLocationConfirmed,
    allergyStatus,
    triageAnswers,
    summaryVersions,
    navigateTo,
    clarificationPrompts,
    startInterpreterRequest,
  } = useSession();

  const methodMeta = METHOD_LABELS[preferredMethod];
  const startMeta = getRegionMeta(painStartRegion);
  const currMeta = getRegionMeta(painCurrentRegion);

  // Determine smart "continue where I left off" target & preview text
  let continueTarget: ScreenId = 'triage';
  let previewAr = 'ابدأ بتحديد الأعراض أو افتح خريطة الجسم لتوضيح موضع الألم.';
  let previewEn = 'Start by selecting your symptoms or open the Body Map to mark pain location.';

  if (painStartRegion && painCurrentRegion && painStartRegion !== painCurrentRegion && (!painRelation || painRelation === 'uncertain')) {
    continueTarget = 'bodymap';
    previewAr = `حددت ${startMeta?.fullLabelAr} و${currMeta?.fullLabelAr}، وباقي توضيح هل الألم امتد بينهما أم منفصل.`;
    previewEn = `You marked ${startMeta?.fullLabelEn} and ${currMeta?.fullLabelEn}; clarify whether pain spread or is separate.`;
  } else if (painStartRegion && !painLocationConfirmed) {
    continueTarget = 'bodymap';
    previewAr = `تم تحديد (${startMeta?.fullLabelAr}) الآن — أكّد الموضع أو انتقل للمراجعة قبل تسليم الملخص للطبيب.`;
    previewEn = `(${startMeta?.fullLabelEn}) is selected now — confirm this location before sending summary to the doctor.`;
  } else if (painStartRegion && summaryVersions.length === 0) {
    continueTarget = 'confirm';
    previewAr = 'حددت موضع الألم، وباقي مراجعة وتأكيد الملخص لتسليمه للطبيب.';
    previewEn = 'You marked pain location; confirm your description before sending summary to the doctor.';
  } else if (summaryVersions.length > 0) {
    continueTarget = 'confirm';
    previewAr = `تم تسليم الملخص (الإصدار ${summaryVersions.length}). يمكنك المراجعة أو التعديل في أي وقت.`;
    previewEn = `Summary delivered (Version ${summaryVersions.length}). You can review or edit anytime.`;
  }

  const pendingClarifications = clarificationPrompts.filter((c) => !c.resolved);
  const unresolvedTriageCount = triageAnswers.filter((a) => a.status !== 'confirmed').length;
  const hasTwoSpotNeedsClarify = Boolean(
    painStartRegion && painCurrentRegion && painStartRegion !== painCurrentRegion && (!painRelation || painRelation === 'uncertain')
  );
  const needsClarification =
    pendingClarifications.length > 0 ||
    hasTwoSpotNeedsClarify ||
    unresolvedTriageCount > 0 ||
    allergyStatus === 'unanswered';

  const isConfirmedStage =
    (summaryVersions.length > 0 || painLocationConfirmed) && !hasTwoSpotNeedsClarify && pendingClarifications.length === 0;
  const isSelectedNowStage = Boolean(painStartRegion) && !isConfirmedStage;

  let clarificationDescAr = '';
  let clarificationDescEn = '';
  if (pendingClarifications.length > 0) {
    clarificationDescAr = pendingClarifications[0].promptAr;
    clarificationDescEn = pendingClarifications[0].promptEn;
  } else if (hasTwoSpotNeedsClarify) {
    clarificationDescAr = 'تم تحديد موضعين على خريطة الجسم وما زال تحديد هل الألم ممتد أم منفصل غير محسوم.';
    clarificationDescEn = 'Two spots are marked on the Body Map; whether pain spread or is separate still needs clarification.';
  } else if (unresolvedTriageCount > 0) {
    clarificationDescAr = 'توجد إجابة في الفرز ما زالت محددة كـ «يحتاج توضيحًا» بصياغة أبسط.';
    clarificationDescEn = 'A triage answer is still marked as needing clarification.';
  } else if (allergyStatus === 'unanswered') {
    clarificationDescAr = 'سؤال الحساسية الدوائية في «ملفي» لم تتم الإجابة عنه بعد.';
    clarificationDescEn = 'The medication allergy question in My Profile has not been answered yet.';
  }

  const shortcuts: Array<{
    id: string;
    titleAr: string;
    titleEn: string;
    descAr: string;
    descEn: string;
    icon: React.ComponentType<{ className?: string }>;
    isInteractiveTool?: boolean;
    action: () => void;
  }> = [
    {
      id: 'sc_profile',
      titleAr: 'ملفي',
      titleEn: 'My Profile',
      descAr: 'الاسم، اللغة، الحساسية ومشاركة صحتي التجريبية',
      descEn: 'Name, language, allergies & Sehhaty simulation',
      icon: User,
      action: () => navigateTo('profile'),
    },
    {
      id: 'sc_bodymap',
      titleAr: 'خريطة الجسم',
      titleEn: 'Body Map',
      descAr: 'التوأم الرقمي وتحديد موضع الألم ومساره',
      descEn: 'Body Twin & pain path clarification',
      icon: PersonStanding,
      isInteractiveTool: true,
      action: () => navigateTo('bodymap'),
    },
    {
      id: 'sc_triage',
      titleAr: 'أدوات التواصل والفرز',
      titleEn: 'Triage & Sign Language',
      descAr: 'الإشارة السعودية، الكتابة، والبطاقات المصوّرة',
      descEn: 'Saudi Sign Language, writing & picture cards',
      icon: ClipboardList,
      isInteractiveTool: true,
      action: () => navigateTo('triage'),
    },
    {
      id: 'sc_analysis',
      titleAr: 'تحليل الحالة',
      titleEn: 'Case Analysis',
      descAr: 'ما الذي تغيّر والخط الزمني للزيارة',
      descEn: 'What changed & visit timeline',
      icon: Activity,
      action: () => navigateTo('analysis'),
    },
    {
      id: 'sc_confirm',
      titleAr: 'تأكيد المعنى والملخص',
      titleEn: 'Confirm Meaning',
      descAr: 'هل هذا اللي تقصده؟ وتسليم الملخص للطبيب',
      descEn: 'Verify what the doctor will receive',
      icon: CheckCircle2,
      action: () => navigateTo('confirm'),
    },
    {
      id: 'sc_assistant',
      titleAr: 'المساعد',
      titleEn: 'Assistant',
      descAr: 'إرشادات سريعة وتنبيه الممارس عند الحاجة',
      descEn: 'Quick help & practitioner alert',
      icon: MessageSquare,
      action: () => navigateTo('assistant', { fromAssistant: true }),
    },
    {
      id: 'sc_interpreter',
      titleAr: 'طلب مترجم',
      titleEn: 'Request Interpreter',
      descAr: 'مترجم لغة إشارة سعودية عن بُعد (محاكاة)',
      descEn: 'Remote Saudi Sign Language interpreter (simulation)',
      icon: Video,
      isInteractiveTool: true,
      action: () => {
        startInterpreterRequest();
        navigateTo('notifications');
      },
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5 pb-28 sm:pb-10">
      {/* Unresolved / Needs Clarification Banner (Dark Amber #8A570F + Question Icon) */}
      {needsClarification && (
        <div className="rounded-2xl border border-[#8A570F]/35 dark:border-[#FBBF24]/40 bg-[#FEF6E8] dark:bg-[#332308] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <HelpCircle className="w-6 h-6 text-[#8A570F] dark:text-[#FBBF24] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-lg bg-[#8A570F] text-white dark:bg-[#FBBF24] dark:text-[#1F1503]">
                  <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{language === 'ar' ? 'يحتاج توضيحًا' : 'Needs Clarification'}</span>
                </span>
                <p className="font-bold text-[#8A570F] dark:text-[#FDE68A]">
                  {pendingClarifications.length > 0
                    ? language === 'ar'
                      ? 'الممارس طلب توضيحًا إضافيًا'
                      : 'Practitioner requested clarification'
                    : language === 'ar'
                    ? 'بند ما زال غير محسوم في جلستك'
                    : 'An item still needs clarification'}
                </p>
              </div>
              <p className="text-sm text-[#6B4209] dark:text-[#FDE68A]/90 leading-relaxed">
                {language === 'ar' ? clarificationDescAr : clarificationDescEn}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              navigateTo(
                hasTwoSpotNeedsClarify
                  ? 'bodymap'
                  : allergyStatus === 'unanswered' && pendingClarifications.length === 0 && unresolvedTriageCount === 0
                  ? 'profile'
                  : 'triage'
              )
            }
            className="min-h-[48px] px-4 rounded-xl bg-[#8A570F] hover:bg-[#70460B] dark:bg-[#FBBF24] dark:text-[#1F1503] text-white font-semibold text-sm whitespace-nowrap shrink-0 transition-colors"
          >
            {language === 'ar' ? 'وضّح الآن' : 'Clarify Now'}
          </button>
        </div>
      )}

      {/* Session At-a-Glance Card */}
      <section className="rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-4 sm:p-5 shadow-sm space-y-3.5 sm:space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-[#12304A] dark:text-[#E6F0F8] tabular-nums">
              {language === 'ar' ? `رقم الزيارة: ${visitNumber}` : `Visit: ${visitNumber}`}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {language === 'ar'
                ? `الوسيلة: ${methodMeta.titleAr}`
                : `Method: ${methodMeta.titleEn}`}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {language === 'ar' ? `آخر تحديث: ${lastUpdated}` : `Updated: ${lastUpdated}`}
            </span>
          </div>

          {/* Small Semantic Status Chip beside title area */}
          {isConfirmedStage ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#EBF7F0] dark:bg-[#102D20] border border-[#26734D]/35 dark:border-[#4ADE80]/40 text-[#26734D] dark:text-[#4ADE80] text-xs font-bold">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>{language === 'ar' ? 'مؤكّد' : 'Confirmed'}</span>
            </span>
          ) : isSelectedNowStage ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#E4F4F1] dark:bg-[#103235] border border-[#0F766E]/35 dark:border-[#2DD4BF]/40 text-[#0F766E] dark:text-[#5EEAD4] text-xs font-bold">
              <PersonStanding className="w-4 h-4" aria-hidden="true" />
              <span>{language === 'ar' ? 'منطقة محددة الآن' : 'Selected Now'}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FEF6E8] dark:bg-[#332308] border border-[#8A570F]/35 dark:border-[#FBBF24]/40 text-[#8A570F] dark:text-[#FBBF24] text-xs font-bold">
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
              <span>{language === 'ar' ? 'يحتاج توضيحًا' : 'Needs Clarification'}</span>
            </span>
          )}
        </div>

        <div className="space-y-1.5">
          <h2 className="text-xl sm:text-2xl font-bold text-[#12304A] dark:text-[#E6F0F8] leading-snug">
            {language === 'ar' ? sessionStageAr : sessionStageEn}
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            {language === 'ar' ? previewAr : previewEn}
          </p>
        </div>

        {/* Single Prominent Primary CTA — Dominant Navy #12304A with white text */}
        <div>
          <button
            type="button"
            onClick={() => navigateTo(continueTarget)}
            className="w-full sm:w-auto min-h-[52px] px-6 py-2.5 rounded-xl bg-[#12304A] hover:bg-[#0D2438] dark:bg-[#173D5E] dark:hover:bg-[#1D4568] text-white font-semibold text-base sm:text-lg flex items-center justify-center gap-2.5 shadow-sm transition-colors"
          >
            <Play className="w-5 h-5" aria-hidden="true" />
            <span>
              {language === 'ar' ? 'متابعة من حيث توقفت' : 'Continue where I left off'}
            </span>
          </button>
        </div>
      </section>

      {/* Clear Shortcuts Grid */}
      <section aria-label={language === 'ar' ? 'اختصارات الجلسة' : 'Session shortcuts'} className="space-y-2.5">
        <h3 className="text-lg font-bold text-[#12304A] dark:text-[#E6F0F8]">
          {language === 'ar' ? 'أقسام الجلسة' : 'Session Sections'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4">
          {shortcuts.map(({ id, titleAr, titleEn, descAr, descEn, icon: Icon, isInteractiveTool, action }) => (
            <button
              key={id}
              type="button"
              onClick={action}
              className="group text-start rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-4 sm:p-[18px] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] transition-colors flex items-start gap-3 min-h-[48px]"
            >
              <span
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  isInteractiveTool
                    ? 'bg-[#E4F4F1] dark:bg-[#103235] text-[#0F766E] dark:text-[#5EEAD4] group-hover:bg-[#0F766E] group-hover:text-white dark:group-hover:bg-[#2DD4BF] dark:group-hover:text-[#062220]'
                    : 'bg-[#E4F4F1]/80 dark:bg-[#103235]/80 text-[#0F766E] dark:text-[#5EEAD4]'
                }`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1 space-y-0.5">
                <span className="block text-base sm:text-lg font-bold text-[#12304A] dark:text-[#E6F0F8] leading-snug break-words">
                  {language === 'ar' ? titleAr : titleEn}
                </span>
                <span className="block text-sm text-slate-600 dark:text-slate-300 leading-snug break-words">
                  {language === 'ar' ? descAr : descEn}
                </span>
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
