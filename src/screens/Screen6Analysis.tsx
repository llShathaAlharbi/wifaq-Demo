import React from 'react';
import {
  CheckCircle2,
  HelpCircle,
  Clock,
  Activity,
  Moon,
  MessageCircleQuestion,
} from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { getRegionMeta } from '../data/bodyRegions';

export const Screen6Analysis: React.FC = () => {
  const {
    language,
    painStartRegion,
    painCurrentRegion,
    painRelation,
    painOnsetTimeAr,
    painOnsetTimeEn,
    painSeverity,
    sleepNotes,
    timeline,
    allergyStatus,
    allergies,
    triageAnswers,
    practitionerMode,
    requestPatientClarification,
    navigateTo,
  } = useSession();

  const startMeta = getRegionMeta(painStartRegion);
  const currMeta = getRegionMeta(painCurrentRegion);

  // Build plain descriptive summary without diagnoses or invented health scores
  let narrativeAr = 'لم يقم المريض بتحديد موضع الألم أو إدخال ملاحظات كافية حتى الآن.';
  let narrativeEn = 'Patient has not marked a pain location or entered enough notes yet.';

  if (startMeta && currMeta && startMeta.id !== currMeta.id) {
    if (painRelation === 'radiating') {
      narrativeAr = `عند الوصول حدّد المريض (${startMeta.fullLabelAr}). وفي التحديث اللاحق أوضح أن الألم امتد إلى (${currMeta.fullLabelAr}) منذ (${painOnsetTimeAr}).`;
      narrativeEn = `At arrival, patient marked (${startMeta.fullLabelEn}). In the follow-up update, patient confirmed pain radiated to (${currMeta.fullLabelEn}) starting (${painOnsetTimeEn}).`;
    } else if (painRelation === 'separate') {
      narrativeAr = `حدّد المريض موضعين: (${startMeta.fullLabelAr}) و(${currMeta.fullLabelAr})، وأكّد أنهما ألمان منفصلان دون امتداد بينهما.`;
      narrativeEn = `Patient marked two locations: (${startMeta.fullLabelEn}) and (${currMeta.fullLabelEn}), and confirmed they are two separate pains without radiation.`;
    } else {
      narrativeAr = `حدّد المريض موضعين: (${startMeta.fullLabelAr}) و(${currMeta.fullLabelAr})، وما زالت العلاقة (امتداد أم ألم منفصل) بحاجة إلى توضيح.`;
      narrativeEn = `Patient marked two locations: (${startMeta.fullLabelEn}) and (${currMeta.fullLabelEn}); whether pain radiated or is separate still needs clarification.`;
    }
  } else if (startMeta) {
    narrativeAr = `حدّد المريض موضع (${startMeta.fullLabelAr}) كبداية للألم (${painOnsetTimeAr}).`;
    narrativeEn = `Patient marked (${startMeta.fullLabelEn}) as pain onset location (${painOnsetTimeEn}).`;
  }

  // Confirmed items linked to notes & timestamps
  const confirmedList: Array<{ ar: string; en: string; sourceTime: string }> = [];
  if (startMeta) {
    confirmedList.push({
      ar: `موضع البداية: ${startMeta.fullLabelAr}`,
      en: `Start spot: ${startMeta.fullLabelEn}`,
      sourceTime: timeline[timeline.length - 1]?.timestamp || '—',
    });
  }
  if (currMeta && startMeta && currMeta.id !== startMeta.id && painRelation === 'radiating') {
    confirmedList.push({
      ar: `أكّد المريض امتداد الألم من ${startMeta.fullLabelAr} إلى ${currMeta.fullLabelAr}`,
      en: `Patient confirmed pain radiated from ${startMeta.fullLabelEn} to ${currMeta.fullLabelEn}`,
      sourceTime: timeline[timeline.length - 1]?.timestamp || '—',
    });
  }
  if (currMeta && startMeta && currMeta.id !== startMeta.id && painRelation === 'separate') {
    confirmedList.push({
      ar: `أكّد المريض وجود ألمين منفصلين في ${startMeta.fullLabelAr} و${currMeta.fullLabelAr}`,
      en: `Patient confirmed two separate pains in ${startMeta.fullLabelEn} and ${currMeta.fullLabelEn}`,
      sourceTime: timeline[timeline.length - 1]?.timestamp || '—',
    });
  }
  if (allergyStatus === 'none_known') {
    confirmedList.push({
      ar: 'الحساسية: لا توجد حساسية معروفة (إفادة المريض)',
      en: 'Allergy: No known allergies (patient-reported)',
      sourceTime: 'ملف الزيارة',
    });
  } else if (allergyStatus === 'has_allergy' && allergies.length > 0) {
    allergies.forEach((a) => {
      confirmedList.push({
        ar: `حساسية مسجلة: ${a.labelAr}`,
        en: `Recorded allergy: ${a.labelEn}`,
        sourceTime: a.timestamp,
      });
    });
  }
  triageAnswers
    .filter((a) => a.status === 'confirmed')
    .forEach((a) => {
      confirmedList.push({
        ar: `${a.questionAr} ← ${a.answerAr}`,
        en: `${a.questionEn} -> ${a.answerEn}`,
        sourceTime: a.timestamp,
      });
    });

  // Unresolved / needs clarification list
  const unclearList: Array<{ ar: string; en: string; promptAr: string; promptEn: string }> = [];
  if (!startMeta) {
    unclearList.push({
      ar: 'لم يتم تحديد موضع الألم على خريطة الجسم بعد',
      en: 'Pain location has not been marked on Body Map yet',
      promptAr: 'هل يمكنك تحديد مكان الألم على خريطة الجسم؟',
      promptEn: 'Could you mark where your pain is on the Body Map?',
    });
  }
  if (startMeta && currMeta && startMeta.id !== currMeta.id && (!painRelation || painRelation === 'uncertain')) {
    unclearList.push({
      ar: 'هل الألم امتد بين الموضعين أم أنه ألم منفصل؟',
      en: 'Did the pain spread between the two spots or feel separate?',
      promptAr: 'وضّح لنا: هل الألم امتد بين المكانين أم تشعر بألم منفصل في كل مكان؟',
      promptEn: 'Please clarify: did pain spread between the two spots or feel separate?',
    });
  }
  if (allergyStatus === 'unanswered') {
    unclearList.push({
      ar: 'سؤال الحساسية الدوائية لم تتم الإجابة عنه',
      en: 'Medication allergy question not answered yet',
      promptAr: 'هل لديك أي حساسية تجاه دواء معين؟',
      promptEn: 'Do you have any allergy to a medication?',
    });
  }
  triageAnswers
    .filter((a) => a.status !== 'confirmed')
    .forEach((a) => {
      unclearList.push({
        ar: `${a.questionAr} (${a.answerAr})`,
        en: `${a.questionEn} (${a.answerEn})`,
        promptAr: `نحتاج توضيحًا بسيطًا حول: ${a.questionAr}`,
        promptEn: `We need a quick clarification about: ${a.questionEn}`,
      });
    });

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5 pb-28 sm:pb-10">
      {/* Descriptive Summary Header */}
      <section className="rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-4 sm:p-5 space-y-2.5 shadow-sm">
        <div className="flex items-center gap-2.5 text-sm font-semibold text-[#0F766E] dark:text-[#5EEAD4]">
          <span className="w-8 h-8 rounded-lg bg-[#E4F4F1] dark:bg-[#103235] flex items-center justify-center shrink-0">
            <Activity className="w-4 h-4" aria-hidden="true" />
          </span>
          <span>
            {language === 'ar' ? 'ملخص وصفي من إدخالات المريض (ليس تشخيصًا طبيًا)' : 'Descriptive Summary from Patient Inputs (Not a Diagnosis)'}
          </span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#12304A] dark:text-[#E6F0F8] leading-relaxed">
          {language === 'ar' ? narrativeAr : narrativeEn}
        </h2>
      </section>

      {/* Two Cards: Confirmed vs Needs Clarification */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Confirmed by Patient */}
        <section className="rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-4 sm:p-5 space-y-3.5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#26734D] dark:text-[#4ADE80] font-bold text-lg">
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              <h3>{language === 'ar' ? 'معلومات أكّدها المريض' : 'Confirmed by Patient'}</h3>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#EBF7F0] dark:bg-[#102D20] border border-[#26734D]/35 dark:border-[#4ADE80]/40 text-[#26734D] dark:text-[#4ADE80] text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{language === 'ar' ? 'مؤكّد' : 'Confirmed'}</span>
            </span>
          </div>
          {confirmedList.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {language === 'ar' ? 'لم تُسجّل بيانات مؤكدة بعد.' : 'No confirmed details recorded yet.'}
            </p>
          ) : (
            <ul className="space-y-3">
              {confirmedList.map((item, idx) => (
                <li
                  key={idx}
                  className="p-3 rounded-xl bg-[#EBF7F0]/55 dark:bg-[#102D20]/65 border border-[#26734D]/25 dark:border-[#4ADE80]/25 space-y-1"
                >
                  <p className="font-medium text-[#12304A] dark:text-[#E6F0F8]">
                    {language === 'ar' ? item.ar : item.en}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                    {language === 'ar' ? `المرجع: ملاحظة (${item.sourceTime})` : `Source note (${item.sourceTime})`}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Needs Clarification */}
        <section className="rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-4 sm:p-5 space-y-3.5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[#8A570F] dark:text-[#FBBF24] font-bold text-lg">
              <HelpCircle className="w-5 h-5" aria-hidden="true" />
              <h3>{language === 'ar' ? 'أمور تحتاج توضيحًا' : 'Items Needing Clarification'}</h3>
            </div>
            {unclearList.length > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#FEF6E8] dark:bg-[#332308] border border-[#8A570F]/35 dark:border-[#FBBF24]/40 text-[#8A570F] dark:text-[#FBBF24] text-xs font-bold">
                <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{language === 'ar' ? 'يحتاج توضيحًا' : 'Needs Clarification'}</span>
              </span>
            )}
          </div>
          {unclearList.length === 0 ? (
            <p className="text-sm text-[#26734D] dark:text-[#4ADE80] font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {language === 'ar'
                  ? 'مؤكّد — جميع البنود الأساسية واضحة ومحددة.'
                  : 'Confirmed — all primary items are clear and specified.'}
              </span>
            </p>
          ) : (
            <ul className="space-y-3">
              {unclearList.map((item, idx) => (
                <li
                  key={idx}
                  className="p-3 rounded-xl bg-[#FEF6E8] dark:bg-[#332308] border border-[#8A570F]/35 dark:border-[#FBBF24]/35 space-y-2"
                >
                  <p className="font-medium text-[#8A570F] dark:text-[#FDE68A] flex items-start gap-2">
                    <HelpCircle className="w-4 h-4 shrink-0 mt-1" aria-hidden="true" />
                    <span>{language === 'ar' ? item.ar : item.en}</span>
                  </p>
                  {practitionerMode && (
                    <button
                      type="button"
                      onClick={() => requestPatientClarification(item.promptAr, item.promptEn)}
                      className="min-h-[44px] px-3 py-1.5 rounded-lg bg-[#8A570F] hover:bg-[#70460B] dark:bg-[#FBBF24] dark:text-[#1F1503] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <MessageCircleQuestion className="w-4 h-4" aria-hidden="true" />
                      <span>{language === 'ar' ? 'اطلب توضيحًا' : 'Request Clarification'}</span>
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Optional Patient-Reported Indicators (Never invent data; show "لم يُسجّل" when absent) */}
      <section className="rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-4 sm:p-5 space-y-3.5 shadow-sm">
        <h3 className="text-lg font-bold text-[#12304A] dark:text-[#E6F0F8]">
          {language === 'ar' ? 'مؤشرات وصفها المريض (اختيارية)' : 'Optional Patient-Reported Indicators'}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[#F5F8FB] dark:bg-[#0B1B2B] border border-slate-200 dark:border-slate-700 space-y-1">
            <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {language === 'ar' ? 'شدة الألم المبلّغ عنها' : 'Reported Pain Severity'}
            </span>
            <p className="text-xl font-bold text-[#12304A] dark:text-[#E6F0F8] tabular-nums">
              {painSeverity !== null
                ? `${painSeverity} / 10`
                : language === 'ar'
                ? 'لم يُسجّل'
                : 'Not recorded'}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#F5F8FB] dark:bg-[#0B1B2B] border border-slate-200 dark:border-slate-700 space-y-1">
            <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300">
              <Moon className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
              <span>{language === 'ar' ? 'مدة النوم وجودته كما وصفهما المريض' : 'Sleep Duration & Quality (Patient Note)'}</span>
            </span>
            {sleepNotes.length === 0 ? (
              <p className="text-xl font-bold text-slate-500 dark:text-slate-400">
                {language === 'ar' ? 'لم يُسجّل' : 'Not recorded'}
              </p>
            ) : sleepNotes.length === 1 ? (
              <p className="text-base font-semibold text-[#12304A] dark:text-[#E6F0F8]">
                {sleepNotes[0].durationHours} ·{' '}
                {language === 'ar' ? sleepNotes[0].qualityAr : sleepNotes[0].qualityEn}
              </p>
            ) : (
              <div className="space-y-1 text-sm text-[#12304A] dark:text-[#E6F0F8]">
                <p>
                  {language === 'ar' ? 'الملاحظة الأولى:' : 'First note:'}{' '}
                  {sleepNotes[0].durationHours} ({sleepNotes[0].qualityAr})
                </p>
                <p className="font-bold">
                  {language === 'ar' ? 'الملاحظة الأحدث:' : 'Latest note:'}{' '}
                  {sleepNotes[sleepNotes.length - 1].durationHours} (
                  {sleepNotes[sleepNotes.length - 1].qualityAr})
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Chronological Timeline */}
      <section className="rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-4 sm:p-5 space-y-3.5 shadow-sm">
        <div className="flex items-center gap-2.5 font-bold text-lg text-[#12304A] dark:text-[#E6F0F8]">
          <span className="w-8 h-8 rounded-lg bg-[#E4F4F1] dark:bg-[#103235] text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center shrink-0">
            <Clock className="w-4 h-4" aria-hidden="true" />
          </span>
          <h3>{language === 'ar' ? 'الخط الزمني للزيارة' : 'Visit Timeline'}</h3>
        </div>

        {timeline.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {language === 'ar' ? 'لم تُسجّل أحداث في الخط الزمني بعد.' : 'No timeline events yet.'}
          </p>
        ) : (
          <ol className="space-y-3">
            {timeline.map((entry) => (
              <li
                key={entry.id}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F5F8FB] dark:bg-[#0B1B2B] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <p className="font-bold text-[#12304A] dark:text-[#E6F0F8]">
                    {language === 'ar' ? entry.titleAr : entry.titleEn}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {language === 'ar' ? entry.detailAr : entry.detailEn}
                  </p>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0 flex items-center gap-2">
                  <span>
                    {entry.source === 'patient'
                      ? language === 'ar'
                        ? 'كلام المريض'
                        : 'Patient'
                      : language === 'ar'
                      ? 'الممارس'
                      : 'Practitioner'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{entry.timestamp}</span>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={() => navigateTo('bodymap')}
          className="min-h-[52px] px-5 rounded-xl border border-[#0F766E] dark:border-[#2DD4BF] text-[#0F766E] dark:text-[#5EEAD4] hover:bg-[#E4F4F1] dark:hover:bg-[#103235] font-semibold transition-colors"
        >
          {language === 'ar' ? 'تعديل خريطة الجسم' : 'Edit Body Map'}
        </button>
        <button
          type="button"
          onClick={() => navigateTo('confirm')}
          className="min-h-[52px] px-6 rounded-xl bg-[#26734D] hover:bg-[#1E5D3E] text-white font-semibold transition-colors"
        >
          {language === 'ar' ? 'الانتقال لتأكيد المعنى' : 'Proceed to Confirm Meaning'}
        </button>
      </div>
    </div>
  );
};
