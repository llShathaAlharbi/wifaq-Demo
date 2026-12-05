import React, { useState } from 'react';
import {
  Stethoscope,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  MessageCircleQuestion,
  Lock,
  Clock,
  User,
  BellRing,
  Video,
  Plus,
} from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { InteractiveBodyTwin } from '../components/InteractiveBodyTwin';
import { METHOD_LABELS } from '../data/translations';
import { getRegionMeta } from '../data/bodyRegions';

export const Screen10Practitioner: React.FC = () => {
  const {
    language,
    allCases,
    selectedCaseId,
    setSelectedCaseId,
    acknowledgeHelpAlert,
    requestPatientClarification,
    markCaseReviewedByPractitioner,
    exitPractitionerModeToPatient,
    addPractitionerNote,
    hasUpdateAfterReview,
    summaryVersions,
    allergies,
    markAllergyReviewedByPractitioner,
    painLocationConfirmed,
  } = useSession();

  const [clarifyInput, setClarifyInput] = useState('');
  const [noteInput, setNoteInput] = useState('');

  const selectedCase =
    allCases.find((c) => c.id === selectedCaseId) || allCases[0];

  const startMeta = getRegionMeta(selectedCase.startRegion);
  const currMeta = getRegionMeta(selectedCase.currentRegion);

  const selectedCaseBodyConfirmed = selectedCase.isLiveSession
    ? painLocationConfirmed ||
      selectedCase.summaryStatus === 'confirmed' ||
      selectedCase.summaryStatus === 'reviewed'
    : selectedCase.summaryStatus === 'confirmed' ||
      selectedCase.summaryStatus === 'reviewed';

  const selectedCaseHasUnresolved =
    selectedCase.unresolvedPointsAr.length > 0 ||
    selectedCase.summaryStatus === 'updated_after_review';

  const handleSendClarification = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clarifyInput.trim()) return;
    requestPatientClarification(clarifyInput.trim(), clarifyInput.trim());
    setClarifyInput('');
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    addPractitionerNote(noteInput);
    setNoteInput('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-5 space-y-4 pb-10">
      {/* Practitioner Mode Banner — Dominant Navy #12304A */}
      <div className="rounded-2xl bg-[#12304A] dark:bg-[#102C46] text-white p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-xl bg-[#103235] border border-[#2DD4BF]/35 flex items-center justify-center shrink-0">
            <Stethoscope className="w-6 h-6 text-[#5EEAD4]" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-xl font-bold">
              {language === 'ar'
                ? 'لوحة الممارس الصحي — الفرز والطبيب'
                : 'Practitioner Dashboard — Triage & Physician'}
            </h2>
            <p className="text-sm text-slate-300">
              {language === 'ar'
                ? 'بيانات اصطناعية محلية متزامنة مباشرة مع جلسة المريض الحالية.'
                : 'Local synthetic cases synchronized live with the active patient session.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={exitPractitionerModeToPatient}
          className="min-h-[48px] px-5 rounded-xl bg-[#26734D] hover:bg-[#1E5D3E] text-white font-semibold flex items-center gap-2 whitespace-nowrap transition-colors"
        >
          <Lock className="w-4 h-4" aria-hidden="true" />
          <span>
            {language === 'ar'
              ? 'العودة إلى وضع المريض (قفل القائمة)'
              : 'Return to Patient Mode (Lock List)'}
          </span>
        </button>
      </div>

      {/* Desktop / Landscape Tablet Master-Detail Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
        {/* Cases List (4 cols on desktop) */}
        <aside
          aria-label={language === 'ar' ? 'قائمة الحالات' : 'Cases List'}
          className="lg:col-span-4 space-y-3"
        >
          <h3 className="text-base font-bold text-[#12304A] dark:text-[#E6F0F8]">
            {language === 'ar' ? 'الحالات المسجلة' : 'Active & Demo Cases'}
          </h3>

          <div className="space-y-2.5">
            {allCases.map((c) => {
              const active = c.id === selectedCase.id;
              const methodMeta = METHOD_LABELS[c.preferredMethod];
              const caseConfirmed = c.isLiveSession
                ? (painLocationConfirmed || c.summaryStatus === 'confirmed' || c.summaryStatus === 'reviewed') &&
                  c.unresolvedPointsAr.length === 0
                : (c.summaryStatus === 'confirmed' || c.summaryStatus === 'reviewed') &&
                  c.unresolvedPointsAr.length === 0;

              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCaseId(c.id)}
                  className={`w-full text-start rounded-2xl border p-3.5 sm:p-4 space-y-1.5 transition-colors ${
                    active
                      ? 'border-[#0F766E] bg-[#E4F4F1]/65 dark:border-[#2DD4BF] dark:bg-[#103235]/60 ring-2 ring-[#0F766E]/20 dark:ring-[#2DD4BF]/25'
                      : 'border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#0F2336] hover:border-[#0F766E] dark:hover:border-[#2DD4BF]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                    <span className="font-bold text-[#12304A] dark:text-[#E6F0F8]">
                      {c.visitNumber}
                    </span>
                    <span>{c.lastUpdated}</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-[#12304A] dark:text-[#E6F0F8]">
                      {language === 'ar' ? c.patientLabelAr : c.patientLabelEn}
                    </p>
                    {caseConfirmed ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#EBF7F0] dark:bg-[#102D20] text-[#26734D] dark:text-[#4ADE80] text-[11px] font-bold">
                        <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                        <span>{language === 'ar' ? 'مؤكّد' : 'Confirmed'}</span>
                      </span>
                    ) : c.unresolvedPointsAr.length > 0 ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FEF6E8] dark:bg-[#332308] text-[#8A570F] dark:text-[#FBBF24] text-[11px] font-bold">
                        <HelpCircle className="w-3 h-3" aria-hidden="true" />
                        <span>{language === 'ar' ? 'يحتاج توضيحًا' : 'Needs Clarification'}</span>
                      </span>
                    ) : null}
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {language === 'ar' ? methodMeta.titleAr : methodMeta.titleEn} ·{' '}
                    {language === 'ar' ? c.stageAr : c.stageEn}
                  </p>

                  {/* Semantic Status Lines (Icon + Text) */}
                  <div className="flex flex-wrap gap-3 text-xs font-semibold pt-1">
                    {c.summaryStatus === 'updated_after_review' && (
                      <span className="flex items-center gap-1 text-[#8A570F] dark:text-[#FBBF24]">
                        <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        {language === 'ar' ? 'يوجد تحديث بعد مراجعتك' : 'Updated after review'}
                      </span>
                    )}
                    {c.hasHelpRequest && (
                      <span className="flex items-center gap-1 text-[#B91C1C] dark:text-[#FCA5A5]">
                        <BellRing className="w-3.5 h-3.5" aria-hidden="true" />
                        {language === 'ar' ? 'طلب مساعدة فورية' : 'Help requested'}
                      </span>
                    )}
                    {c.interpreterStatus === 'searching' && (
                      <span className="flex items-center gap-1 text-[#0F766E] dark:text-[#5EEAD4]">
                        <Video className="w-3.5 h-3.5" aria-hidden="true" />
                        {language === 'ar' ? 'بانتظار مترجم' : 'Interpreter pending'}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Case Detail View (8 cols on desktop) */}
        <section className="lg:col-span-8 space-y-4">
          {/* Post-Review Update Flag (Dark Amber #8A570F) */}
          {selectedCase.isLiveSession && hasUpdateAfterReview && (
            <div className="rounded-2xl border border-[#8A570F]/45 dark:border-[#FBBF24]/45 bg-[#FEF6E8] dark:bg-[#332308] p-3.5 sm:p-4 flex items-center gap-3 text-[#8A570F] dark:text-[#FDE68A] font-bold">
              <HelpCircle className="w-6 h-6 text-[#8A570F] dark:text-[#FBBF24] shrink-0" aria-hidden="true" />
              <span>
                {language === 'ar'
                  ? `يوجد تحديث بعد مراجعتك — أحدث إصدار من المريض: الإصدار ${summaryVersions.length}`
                  : `Update available after your review — Latest patient version: v${summaryVersions.length}`}
              </span>
            </div>
          )}

          {/* Case Summary & Actions Card */}
          <div className="rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-4 sm:p-5 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-700/80 pb-4">
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-[#0F766E] dark:text-[#5EEAD4] tabular-nums">
                  {selectedCase.visitNumber} ·{' '}
                  {language === 'ar' ? selectedCase.stageAr : selectedCase.stageEn} ·{' '}
                  {language === 'ar'
                    ? `دقة التحديد: ${
                        selectedCase.precisionLevel === 'detailed' ||
                        startMeta?.precision === 'detailed' ||
                        currMeta?.precision === 'detailed'
                          ? 'مفصّل'
                          : 'عام'
                      }`
                    : `Precision: ${
                        selectedCase.precisionLevel === 'detailed' ||
                        startMeta?.precision === 'detailed' ||
                        currMeta?.precision === 'detailed'
                          ? 'Detailed'
                          : 'General'
                      }`}
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="text-xl font-bold text-[#12304A] dark:text-[#E6F0F8]">
                    {language === 'ar' ? selectedCase.patientLabelAr : selectedCase.patientLabelEn}
                  </h3>
                  {selectedCase.hasHelpRequest ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#FEF2F2] dark:bg-[#3A1215] border border-[#B91C1C]/40 dark:border-[#F87171]/40 text-[#B91C1C] dark:text-[#FCA5A5] text-xs font-bold">
                      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{language === 'ar' ? 'تنبيه عاجل' : 'Urgent Alert'}</span>
                    </span>
                  ) : selectedCaseBodyConfirmed && !selectedCaseHasUnresolved ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#EBF7F0] dark:bg-[#102D20] border border-[#26734D]/35 dark:border-[#4ADE80]/40 text-[#26734D] dark:text-[#4ADE80] text-xs font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{language === 'ar' ? 'مؤكّد' : 'Confirmed'}</span>
                    </span>
                  ) : selectedCaseHasUnresolved ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#FEF6E8] dark:bg-[#332308] border border-[#8A570F]/35 dark:border-[#FBBF24]/40 text-[#8A570F] dark:text-[#FBBF24] text-xs font-bold">
                      <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{language === 'ar' ? 'يحتاج توضيحًا' : 'Needs Clarification'}</span>
                    </span>
                  ) : selectedCase.startRegion ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#E4F4F1] dark:bg-[#103235] border border-[#0F766E]/35 dark:border-[#2DD4BF]/40 text-[#0F766E] dark:text-[#5EEAD4] text-xs font-bold">
                      <span>{language === 'ar' ? 'منطقة محددة الآن' : 'Selected Now'}</span>
                    </span>
                  ) : null}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {startMeta && currMeta && startMeta.id !== currMeta.id
                    ? selectedCase.painRelation === 'radiating'
                      ? language === 'ar'
                        ? `كلام المريض: الألم بدأ في ${startMeta.fullLabelAr} وامتد إلى ${currMeta.fullLabelAr}.`
                        : `Patient report: Pain started in ${startMeta.fullLabelEn} and radiated to ${currMeta.fullLabelEn}.`
                      : selectedCase.painRelation === 'separate'
                      ? language === 'ar'
                        ? `كلام المريض: ألم منفصل في ${startMeta.fullLabelAr} وألم مستقل في ${currMeta.fullLabelAr} (دون امتداد).`
                        : `Patient report: Separate pain in ${startMeta.fullLabelEn} and independent pain in ${currMeta.fullLabelEn} (no radiation).`
                      : language === 'ar'
                      ? `موضعان محددان (${startMeta.fullLabelAr}، ${currMeta.fullLabelAr}) — العلاقة غير محسومة.`
                      : `Two spots marked (${startMeta.fullLabelEn}, ${currMeta.fullLabelEn}) — relation unresolved.`
                    : startMeta
                    ? language === 'ar'
                      ? `كلام المريض: موضع الألم في ${startMeta.fullLabelAr}.`
                      : `Patient report: Pain in ${startMeta.fullLabelEn}.`
                    : language === 'ar'
                    ? 'لم يحدد المريض موضع الألم على الخريطة بعد.'
                    : 'Patient has not marked pain location on map yet.'}
                </p>
              </div>

              {/* Practitioner Action Buttons */}
              <div className="flex flex-wrap gap-2">
                {selectedCase.hasHelpRequest && (
                  <button
                    type="button"
                    onClick={acknowledgeHelpAlert}
                    className="min-h-[48px] px-4 rounded-xl bg-[#B91C1C] hover:bg-red-800 text-white text-sm font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <BellRing className="w-4 h-4" aria-hidden="true" />
                    <span>{language === 'ar' ? 'استلمت طلب المساعدة' : 'Acknowledge Help'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => markCaseReviewedByPractitioner(selectedCase.id)}
                  className="min-h-[48px] px-4 rounded-xl bg-[#26734D] hover:bg-[#1E5D3E] text-white text-sm font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {selectedCase.summaryStatus === 'reviewed'
                      ? language === 'ar'
                        ? 'مؤكّد — تمت مراجعة الملخص'
                        : 'Confirmed — Summary Reviewed'
                      : language === 'ar'
                      ? 'راجعت الملخص'
                      : 'Mark Summary Reviewed'}
                  </span>
                </button>
              </div>
            </div>

            {/* Identical Body Twin Visual as Seen by Patient */}
            <InteractiveBodyTwin
              language={language}
              startRegion={selectedCase.startRegion}
              currentRegion={selectedCase.currentRegion}
              painRelation={selectedCase.painRelation}
              precisionLevel={selectedCase.precisionLevel || 'general'}
              selectionConfirmed={selectedCaseBodyConfirmed}
              readOnly
            />

            {/* Source-Attributed Answers & Unresolved Points */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F5F8FB] dark:bg-[#0B1B2B] space-y-2.5">
                <div className="flex items-center gap-2 font-bold text-[#12304A] dark:text-[#E6F0F8] text-sm">
                  <span className="w-7 h-7 rounded-lg bg-[#E4F4F1] dark:bg-[#103235] text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center shrink-0">
                    <User className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span>{language === 'ar' ? 'إجابات المريض (كلام المريض)' : 'Patient Answers (Patient-Entered)'}</span>
                </div>
                {selectedCase.triageAnswers.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    {language === 'ar' ? 'لا توجد إجابات نصية أو بطاقات مسجلة بعد.' : 'No triage answers recorded yet.'}
                  </p>
                ) : (
                  <ul className="space-y-2 text-sm">
                    {selectedCase.triageAnswers.map((ans) => (
                      <li key={ans.questionId} className="space-y-0.5">
                        <p className="text-slate-600 dark:text-slate-400 text-xs flex items-center gap-1.5">
                          <span>{language === 'ar' ? ans.questionAr : ans.questionEn}</span>
                          {ans.status === 'confirmed' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#26734D] dark:text-[#4ADE80] shrink-0" aria-hidden="true" />
                          ) : (
                            <HelpCircle className="w-3.5 h-3.5 text-[#8A570F] dark:text-[#FBBF24] shrink-0" aria-hidden="true" />
                          )}
                        </p>
                        <p className="font-semibold text-[#12304A] dark:text-[#E6F0F8]">
                          {language === 'ar' ? ans.answerAr : ans.answerEn}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="p-4 rounded-xl border border-[#8A570F]/35 dark:border-[#FBBF24]/35 bg-[#FEF6E8] dark:bg-[#332308] space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-bold text-[#8A570F] dark:text-[#FBBF24] text-sm">
                    <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{language === 'ar' ? 'النقاط غير المحسومة' : 'Unresolved Items'}</span>
                  </div>
                  {selectedCase.unresolvedPointsAr.length > 0 && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-[#8A570F] text-white dark:bg-[#FBBF24] dark:text-[#1F1503]">
                      {language === 'ar' ? 'يحتاج توضيحًا' : 'Needs Clarification'}
                    </span>
                  )}
                </div>
                {selectedCase.unresolvedPointsAr.length === 0 ? (
                  <p className="text-sm text-[#26734D] dark:text-[#4ADE80] font-medium flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{language === 'ar' ? 'مؤكّد — لا توجد نقاط معلّقة.' : 'Confirmed — no unresolved items.'}</span>
                  </p>
                ) : (
                  <ul className="space-y-1.5 text-sm text-[#6B4209] dark:text-[#FDE68A] list-disc ps-4">
                    {(language === 'ar'
                      ? selectedCase.unresolvedPointsAr
                      : selectedCase.unresolvedPointsEn
                    ).map((pt, idx) => (
                      <li key={idx}>{pt}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Live Session Allergy Review Action */}
            {selectedCase.isLiveSession && allergies.length > 0 && (
              <div className="p-4 rounded-xl border border-[#B91C1C]/35 dark:border-[#F87171]/35 bg-[#FEF2F2]/60 dark:bg-[#3A1215]/40 space-y-2">
                <p className="text-sm font-bold text-[#B91C1C] dark:text-[#FCA5A5] flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{language === 'ar' ? 'الحساسيات المدخلة من المريض:' : 'Patient-Entered Allergies:'}</span>
                </p>
                {allergies.map((alg) => (
                  <div key={alg.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-[#12304A] dark:text-[#E6F0F8] font-medium">
                      {language === 'ar' ? alg.labelAr : alg.labelEn}
                    </span>
                    {alg.reviewedByPractitioner ? (
                      <span className="text-[#26734D] dark:text-[#4ADE80] font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>{language === 'ar' ? 'مؤكّد — راجعها الممارس' : 'Confirmed — Reviewed'}</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => markAllergyReviewedByPractitioner(alg.id)}
                        className="min-h-[40px] px-3 rounded-lg bg-[#0F766E] hover:bg-[#0B5D57] dark:bg-[#14B8A6] dark:text-[#062220] text-white text-xs font-semibold transition-colors"
                      >
                        {language === 'ar' ? 'تأكيد مراجعة الحساسية' : 'Confirm Allergy Review'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Request Clarification Form (Sends simplified question back to patient) */}
            {selectedCase.isLiveSession && (
              <form onSubmit={handleSendClarification} className="pt-3 border-t border-slate-200 dark:border-slate-700/80 space-y-2">
                <label className="block text-sm font-bold text-[#12304A] dark:text-[#E6F0F8]">
                  {language === 'ar'
                    ? 'اطلب توضيحًا من المريض (يُرسل سؤالًا ميسّرًا وإشعارًا للجلسة):'
                    : 'Request clarification from patient (sends simplified prompt & alert):'}
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={clarifyInput}
                    onChange={(e) => setClarifyInput(e.target.value)}
                    placeholder={
                      language === 'ar'
                        ? 'مثال: هل بدأ الألم فجأة أم تدريجيًا؟'
                        : 'Example: Did the pain start suddenly or gradually?'
                    }
                    className="flex-1 min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F5F8FB] dark:bg-[#0B1B2B] text-[#12304A] dark:text-[#E6F0F8]"
                  />
                  <button
                    type="submit"
                    className="min-h-[48px] px-5 rounded-xl bg-[#8A570F] hover:bg-[#70460B] dark:bg-[#FBBF24] dark:text-[#1F1503] text-white font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    <MessageCircleQuestion className="w-4 h-4" aria-hidden="true" />
                    <span>{language === 'ar' ? 'اطلب توضيحًا' : 'Request Clarification'}</span>
                  </button>
                </div>
              </form>
            )}

            {/* Practitioner Clinical Notes (Clearly separated from patient speech) */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-700/80 space-y-3">
              <div className="flex items-center gap-2 font-bold text-sm text-[#26734D] dark:text-[#4ADE80]">
                <Stethoscope className="w-4 h-4" aria-hidden="true" />
                <span>{language === 'ar' ? 'ملاحظات الممارس الصحي (مصدر سريري)' : 'Practitioner Notes (Clinical Source)'}</span>
              </div>

              {selectedCase.practitionerNotes.map((pn) => (
                <div
                  key={pn.id}
                  className="p-3 rounded-xl bg-[#EBF7F0]/70 dark:bg-[#102D20]/65 border border-[#26734D]/25 dark:border-[#4ADE80]/25 text-sm"
                >
                  <p className="text-[#12304A] dark:text-[#E6F0F8]">
                    {language === 'ar' ? pn.textAr : pn.textEn}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 tabular-nums">
                    {pn.author} · {pn.timestamp}
                  </p>
                </div>
              ))}

              {selectedCase.isLiveSession && (
                <form onSubmit={handleAddNote} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    placeholder={
                      language === 'ar'
                        ? 'إضافة ملاحظة ممارس (مفصولة عن كلام المريض)...'
                        : 'Add practitioner note (attributed separately from patient)...'
                    }
                    className="flex-1 min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F5F8FB] dark:bg-[#0B1B2B] text-[#12304A] dark:text-[#E6F0F8]"
                  />
                  <button
                    type="submit"
                    className="min-h-[48px] px-4 rounded-xl bg-[#12304A] hover:bg-[#0D2438] dark:bg-[#173D5E] dark:hover:bg-[#1D4568] text-white font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>{language === 'ar' ? 'إضافة ملاحظة' : 'Add Note'}</span>
                  </button>
                </form>
              )}
            </div>

            {/* Timeline */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-700/80 space-y-2">
              <div className="flex items-center gap-2 font-bold text-sm text-[#12304A] dark:text-[#E6F0F8]">
                <span className="w-7 h-7 rounded-lg bg-[#E4F4F1] dark:bg-[#103235] text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                </span>
                <span>{language === 'ar' ? 'الخط الزمني' : 'Timeline'}</span>
              </div>
              {selectedCase.timeline.length === 0 ? (
                <p className="text-sm text-slate-500">
                  {language === 'ar' ? 'لا توجد تحديثات زمنية بعد.' : 'No timeline entries yet.'}
                </p>
              ) : (
                <ul className="space-y-1.5 text-sm">
                  {selectedCase.timeline.map((t) => (
                    <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 text-slate-700 dark:text-slate-300">
                      <span>
                        <strong className="text-[#12304A] dark:text-[#E6F0F8]">
                          {language === 'ar' ? t.titleAr : t.titleEn}:
                        </strong>{' '}
                        {language === 'ar' ? t.detailAr : t.detailEn}
                      </span>
                      <span className="text-xs text-slate-500 tabular-nums">{t.timestamp}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
