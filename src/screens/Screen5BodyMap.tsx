import React, { useState } from 'react';
import {
  ArrowRight,
  CircleDot,
  HelpCircle,
  CheckCircle2,
  Edit3,
  Clock,
  Plus,
} from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { InteractiveBodyTwin } from '../components/InteractiveBodyTwin';
import { getRegionMeta } from '../data/bodyRegions';

export const Screen5BodyMap: React.FC = () => {
  const {
    language,
    visitNumber,
    lastUpdated,
    timeline,
    painStartRegion,
    painCurrentRegion,
    painRelation,
    painPrecision,
    setPainPrecision,
    painSelectionMode,
    setPainSelectionMode,
    painOnsetTimeAr,
    painOnsetTimeEn,
    setPainOnsetTime,
    painSeverity,
    setPainSeverity,
    painDescription,
    setPainDescription,
    painLocationConfirmed,
    selectBodyRegion,
    undoBodySelection,
    clearBodySelection,
    setPainRelation,
    addBodyTimelineSnapshot,
    bodyMapReturnScreen,
    completeBodyMapStep,
    addSleepNote,
  } = useSession();

  const [activeSlot, setActiveSlot] = useState<'auto' | 'start' | 'current'>('auto');
  const [sleepHours, setSleepHours] = useState('');
  const [sleepQuality, setSleepQuality] = useState('');
  const [updateSavedFeedback, setUpdateSavedFeedback] = useState(false);

  const startMeta = getRegionMeta(painStartRegion);
  const currentMeta = getRegionMeta(painCurrentRegion);
  const hasTwoDifferentSpots = Boolean(
    startMeta && currentMeta && startMeta.id !== currentMeta.id
  );

  // Guided step prompt
  let stepTitleAr = '١. وين بدأ الألم؟ اضغط على الموضع في الرسم أو من القائمة النصية';
  let stepTitleEn = '1. Where did the pain start? Tap the body or choose from the text list';

  if (painStartRegion && !hasTwoDifferentSpots) {
    stepTitleAr = '٢. وين تحس فيه الآن؟ (اضغط موضعًا ثانيًا إذا انتقل أو وجود ألم آخر)';
    stepTitleEn = '2. Where do you feel it now? (Tap a second spot if it moved or another pain exists)';
  } else if (hasTwoDifferentSpots && !painRelation) {
    stepTitleAr = '٣. وضّح العلاقة بين الموضعين حتى يفهم الطبيب المعنى الصحيح:';
    stepTitleEn = '3. Clarify the relation between the two spots so the doctor gets the exact meaning:';
  } else if (hasTwoDifferentSpots && painRelation) {
    stepTitleAr = 'تحديث الرسم مباشر — راجع التفاصيل بالأسفل ثم أكّد المعنى';
    stepTitleEn = 'Body Twin updated — review details below and confirm your meaning';
  }

  const onsetPresets = [
    { ar: 'قبل أقل من ساعة', en: 'Less than 1 hour ago' },
    { ar: 'قبل ساعتين تقريبًا', en: 'About 2 hours ago' },
    { ar: 'منذ الصباح', en: 'Since this morning' },
    { ar: 'أكثر من يوم', en: 'More than a day' },
  ];

  const handleSaveTimelineUpdate = () => {
    addBodyTimelineSnapshot();
    if (sleepHours.trim()) {
      addSleepNote(
        sleepHours.trim(),
        sleepQuality.trim() || 'حسب وصف المريض',
        sleepQuality.trim() || 'Patient-reported'
      );
      setSleepHours('');
      setSleepQuality('');
    }
    setUpdateSavedFeedback(true);
    setTimeout(() => setUpdateSavedFeedback(false), 2500);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-5 space-y-4 pb-28 sm:pb-10">
      {/* Top Status Strip */}
      <section className="rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 px-4 py-3 flex flex-wrap items-center justify-between gap-2.5 shadow-sm">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600 dark:text-slate-300">
          <span className="font-bold text-[#12304A] dark:text-[#E6F0F8] tabular-nums">
            {language === 'ar' ? `رقم الزيارة: ${visitNumber}` : `Visit: ${visitNumber}`}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {language === 'ar' ? `آخر تحديث: ${lastUpdated}` : `Updated: ${lastUpdated}`}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {language === 'ar'
              ? `الملاحظات المؤكدة: ${timeline.length}`
              : `Confirmed notes: ${timeline.length}`}
          </span>
        </div>

        {/* Target slot selector so patient can explicitly adjust Start (1) or Current (2) */}
        <div className="flex items-center gap-1.5 bg-[#F5F8FB] dark:bg-[#0B1B2B] border border-slate-200 dark:border-slate-700 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setActiveSlot('start')}
            className={`min-h-[48px] px-3.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              activeSlot === 'start' || (!painStartRegion && activeSlot === 'auto')
                ? 'bg-[#0F766E] text-white dark:bg-[#14B8A6] dark:text-[#062220]'
                : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            {language === 'ar' ? 'تحديد البداية (١)' : 'Set Start (1)'}
          </button>
          <button
            type="button"
            onClick={() => setActiveSlot('current')}
            className={`min-h-[48px] px-3.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
              activeSlot === 'current' || (painStartRegion && activeSlot === 'auto')
                ? 'bg-[#12304A] text-white dark:bg-[#173D5E]'
                : 'text-slate-700 dark:text-slate-300'
            }`}
          >
            {language === 'ar' ? 'تحديد الآن (٢)' : 'Set Now (2)'}
          </button>
        </div>
      </section>

      {/* Guided Question Banner */}
      <div className="rounded-2xl bg-[#12304A] dark:bg-[#102C46] text-white px-4 py-3 sm:px-5 sm:py-3.5 shadow-sm">
        <h2 className="text-lg sm:text-xl font-bold leading-snug">
          {language === 'ar' ? stepTitleAr : stepTitleEn}
        </h2>
      </div>

      {/* Main Anatomical Twin Card */}
      <section className="rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-2.5 sm:p-4 shadow-sm">
        <InteractiveBodyTwin
          language={language}
          startRegion={painStartRegion}
          currentRegion={painCurrentRegion}
          painRelation={painRelation}
          precisionLevel={painPrecision}
          onChangePrecisionLevel={setPainPrecision}
          selectionMode={painSelectionMode}
          onChangeSelectionMode={setPainSelectionMode}
          onSelectRegion={selectBodyRegion}
          onUndo={undoBodySelection}
          onClear={clearBodySelection}
          activeSelectionTarget={activeSlot}
          selectionConfirmed={painLocationConfirmed}
        />
      </section>

      {/* THE SIGNATURE DISAMBIGUATION MOMENT: Two Side-by-Side Visuals when 2 locations are selected */}
      {hasTwoDifferentSpots && startMeta && currentMeta && (
        <section
          aria-label={language === 'ar' ? 'توضيح العلاقة بين الموضعين' : 'Clarify pain relationship'}
          className="rounded-2xl border-2 border-[#0F766E] dark:border-[#2DD4BF] bg-white dark:bg-[#0F2336] p-4 sm:p-5 space-y-3.5 shadow-md"
        >
          <div className="space-y-1">
            <h3 className="text-lg sm:text-xl font-bold text-[#12304A] dark:text-[#E6F0F8]">
              {language === 'ar'
                ? `اخترت موضعين: (${startMeta.fullLabelAr}) و(${currentMeta.fullLabelAr}). أيهما تقصد؟`
                : `You selected two spots: (${startMeta.fullLabelEn}) & (${currentMeta.fullLabelEn}). Which do you mean?`}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {language === 'ar'
                ? 'سيتغيّر الرسم الرئيسي وملخص الطبيب فورًا بناءً على اختيارك.'
                : 'The main Body Twin and doctor summary update immediately based on your choice.'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {/* Option A: Radiating Pain (Arrowhead drawn in Petrol) */}
            <button
              type="button"
              onClick={() => setPainRelation('radiating')}
              aria-pressed={painRelation === 'radiating'}
              className={`text-start rounded-2xl border-2 p-3.5 sm:p-4 transition-all space-y-2.5 ${
                painRelation === 'radiating'
                  ? 'border-[#0F766E] bg-[#E4F4F1]/75 dark:border-[#2DD4BF] dark:bg-[#103235]/80'
                  : 'border-slate-200 dark:border-slate-700 hover:border-[#0F766E]'
              }`}
            >
              {/* Side-by-side Diagram A */}
              <div className="h-24 rounded-xl bg-[#F5F8FB] dark:bg-[#0B1B2B] border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                <svg viewBox="0 0 180 80" className="w-40 h-20" aria-hidden="true">
                  <defs>
                    <marker id="miniArrow" markerWidth="8" markerHeight="8" refX="6" refY="3.5" orient="auto">
                      <polygon points="0 0, 7 3.5, 0 7" fill="#0F766E" />
                    </marker>
                  </defs>
                  <circle cx="42" cy="40" r="12" fill="#0F766E" />
                  <text x="42" y="44" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">1</text>
                  <path
                    d="M 56 40 Q 90 22 121 40"
                    fill="none"
                    stroke="#0F766E"
                    strokeWidth="3.5"
                    markerEnd="url(#miniArrow)"
                  />
                  <rect x="126" y="28" width="24" height="24" rx="5" fill="#12304A" stroke="#0F766E" strokeWidth="2" />
                  <text x="138" y="44" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">2</text>
                </svg>
              </div>
              <div className="flex items-center gap-2 font-bold text-[#12304A] dark:text-[#E6F0F8]">
                <ArrowRight className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF] shrink-0" aria-hidden="true" />
                <span>
                  {language === 'ar' ? 'الألم امتد بين المكانين' : 'The pain spread between them'}
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {language === 'ar'
                  ? `بدأ في ${startMeta.fullLabelAr} ثم امتد إلى ${currentMeta.fullLabelAr} (يُظهر سهم الامتداد).`
                  : `Started in ${startMeta.fullLabelEn} and traveled to ${currentMeta.fullLabelEn} (shows arrow).`}
              </p>
            </button>

            {/* Option B: Separate Pains (Circle 1 vs Square 2, NO arrow) */}
            <button
              type="button"
              onClick={() => setPainRelation('separate')}
              aria-pressed={painRelation === 'separate'}
              className={`text-start rounded-2xl border-2 p-3.5 sm:p-4 transition-all space-y-2.5 ${
                painRelation === 'separate'
                  ? 'border-[#12304A] bg-[#F5F8FB] dark:border-[#5EEAD4] dark:bg-[#173D5E]/40'
                  : 'border-slate-200 dark:border-slate-700 hover:border-[#12304A]'
              }`}
            >
              {/* Side-by-side Diagram B */}
              <div className="h-24 rounded-xl bg-[#F5F8FB] dark:bg-[#0B1B2B] border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                <svg viewBox="0 0 180 80" className="w-40 h-20" aria-hidden="true">
                  <circle cx="42" cy="40" r="12" fill="#0F766E" />
                  <text x="42" y="44" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">1</text>
                  <line x1="88" y1="22" x2="88" y2="58" stroke="#64748B" strokeWidth="2" strokeDasharray="4 4" />
                  <rect x="126" y="28" width="24" height="24" rx="5" fill="#12304A" stroke="#0F766E" strokeWidth="2" />
                  <text x="138" y="44" textAnchor="middle" fill="#fff" fontSize="11" fontWeight="700">2</text>
                </svg>
              </div>
              <div className="flex items-center gap-2 font-bold text-[#12304A] dark:text-[#E6F0F8]">
                <CircleDot className="w-5 h-5 text-[#12304A] dark:text-[#5EEAD4] shrink-0" aria-hidden="true" />
                <span>
                  {language === 'ar'
                    ? 'أشعر بألم منفصل في كل مكان'
                    : 'Separate pain in each place'}
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {language === 'ar'
                  ? `ألمان مستقلان برمزين مختلفين في ${startMeta.fullLabelAr} و${currentMeta.fullLabelAr} (بدون سهم).`
                  : `Two independent pains with distinct markers in ${startMeta.fullLabelEn} and ${currentMeta.fullLabelEn} (no arrow).`}
              </p>
            </button>

            {/* Option C: Uncertain (Dark Amber #8A570F + HelpCircle + «يحتاج توضيحًا») */}
            <button
              type="button"
              onClick={() => setPainRelation('uncertain')}
              aria-pressed={painRelation === 'uncertain'}
              className={`text-start rounded-2xl border-2 p-3.5 sm:p-4 transition-all space-y-2.5 ${
                painRelation === 'uncertain'
                  ? 'border-[#8A570F] bg-[#FEF6E8] dark:border-[#FBBF24] dark:bg-[#332308]'
                  : 'border-slate-200 dark:border-slate-700 hover:border-[#8A570F]'
              }`}
            >
              <div className="h-24 rounded-xl bg-[#FEF6E8]/70 dark:bg-[#0B1B2B] border border-[#8A570F]/25 dark:border-slate-700 flex items-center justify-center">
                <HelpCircle className="w-10 h-10 text-[#8A570F] dark:text-[#FBBF24]" aria-hidden="true" />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-[#12304A] dark:text-[#E6F0F8]">
                  <HelpCircle className="w-5 h-5 text-[#8A570F] dark:text-[#FBBF24] shrink-0" aria-hidden="true" />
                  <span>{language === 'ar' ? 'غير متأكد' : 'Not sure'}</span>
                </div>
                <span className="text-xs font-bold text-[#8A570F] dark:text-[#FBBF24]">
                  {language === 'ar' ? 'يحتاج توضيحًا' : 'Needs Clarification'}
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {language === 'ar'
                  ? 'سيرى الطبيب أن العلاقة ما زالت تحتاج توضيحًا وجهًا لوجه.'
                  : 'Doctor will see this relationship still needs face-to-face clarification.'}
              </p>
            </button>
          </div>
        </section>
      )}

      {/* Short Editable Details Below Map */}
      <section className="rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-4 sm:p-5 space-y-4 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Approximate Onset Time */}
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-bold text-[#12304A] dark:text-slate-100">
              <Clock className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
              <span>{language === 'ar' ? 'وقت البدء التقريبي' : 'Approximate Onset Time'}</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {onsetPresets.map((p) => (
                <button
                  key={p.ar}
                  type="button"
                  onClick={() => setPainOnsetTime(p.ar, p.en)}
                  className={`min-h-[48px] px-3 py-2 rounded-xl border text-sm font-medium transition-colors ${
                    painOnsetTimeAr === p.ar
                      ? 'border-[#0F766E] bg-[#0F766E] dark:border-[#2DD4BF] dark:bg-[#14B8A6] text-white dark:text-[#062220]'
                      : 'border-slate-200 dark:border-slate-700 bg-[#F5F8FB] dark:bg-[#0B1B2B] text-[#12304A] dark:text-slate-200 hover:border-[#0F766E]'
                  }`}
                >
                  {language === 'ar' ? p.ar : p.en}
                </button>
              ))}
            </div>
          </div>

          {/* Patient-Reported Severity (Optional 1-10) */}
          <div className="space-y-2">
            <span className="block text-sm font-bold text-[#12304A] dark:text-slate-100">
              {language === 'ar'
                ? 'شدة الألم حسب وصف المريض (اختياري 1–10)'
                : 'Patient-Reported Pain Severity (Optional 1–10)'}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPainSeverity(painSeverity === num ? null : num)}
                  className={`min-h-[48px] min-w-[48px] rounded-xl border font-bold tabular-nums text-sm transition-colors ${
                    painSeverity === num
                      ? 'border-[#0F766E] bg-[#0F766E] dark:border-[#2DD4BF] dark:bg-[#14B8A6] text-white dark:text-[#062220]'
                      : 'border-slate-200 dark:border-slate-700 bg-[#F5F8FB] dark:bg-[#0B1B2B] text-[#12304A] dark:text-slate-200 hover:border-[#0F766E]'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {/* Patient Description */}
          <label className="block space-y-1.5 md:col-span-2">
            <span className="text-sm font-bold text-[#12304A] dark:text-slate-100">
              {language === 'ar' ? 'وصف المريض (اختياري)' : 'Patient Description (Optional)'}
            </span>
            <input
              type="text"
              value={painDescription}
              onChange={(e) => setPainDescription(e.target.value)}
              placeholder={
                language === 'ar'
                  ? 'مثال: ألم حاد يزداد عند تحريك الذراع...'
                  : 'Example: Sharp pain that increases when raising arm...'
              }
              className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F5F8FB] dark:bg-[#0B1B2B] text-[#12304A] dark:text-[#E6F0F8]"
            />
          </label>

          {/* Optional Sleep Note */}
          <div className="md:col-span-2 pt-2 border-t border-slate-200 dark:border-slate-700 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={sleepHours}
              onChange={(e) => setSleepHours(e.target.value)}
              placeholder={
                language === 'ar'
                  ? 'ملاحظة النوم (اختياري): مثل 4 ساعات'
                  : 'Optional sleep duration (e.g. 4 hours)'
              }
              className="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F5F8FB] dark:bg-[#0B1B2B] text-[#12304A] dark:text-[#E6F0F8] text-sm"
            />
            <input
              type="text"
              value={sleepQuality}
              onChange={(e) => setSleepQuality(e.target.value)}
              placeholder={
                language === 'ar'
                  ? 'جودة النوم كما يصفها المريض (اختياري)'
                  : 'Optional sleep quality as described by patient'
              }
              className="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F5F8FB] dark:bg-[#0B1B2B] text-[#12304A] dark:text-[#E6F0F8] text-sm"
            />
          </div>
        </div>

        {/* Add Timeline Snapshot & Final Action Buttons */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-700/80 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleSaveTimelineUpdate}
            className="min-h-[48px] px-4 py-2 rounded-xl border border-[#0F766E] dark:border-[#2DD4BF] text-[#0F766E] dark:text-[#5EEAD4] hover:bg-[#E4F4F1] dark:hover:bg-[#103235] font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>
              {updateSavedFeedback
                ? language === 'ar'
                  ? 'تم حفظ التحديث في الخط الزمني'
                  : 'Update saved to timeline'
                : language === 'ar'
                ? 'إضافة تحديث الآن'
                : 'Add Update Now'}
            </span>
          </button>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveSlot('start')}
              className="min-h-[52px] px-5 rounded-xl border border-slate-300 dark:border-slate-600 text-[#12304A] dark:text-[#E6F0F8] font-semibold flex items-center gap-2"
            >
              <Edit3 className="w-4 h-4" aria-hidden="true" />
              <span>{language === 'ar' ? 'أبغى أعدّل' : 'I want to edit'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                completeBodyMapStep(bodyMapReturnScreen === 'triage' ? 'triage' : 'confirm')
              }
              className="min-h-[52px] px-6 rounded-xl bg-[#26734D] hover:bg-[#1E5D3E] text-white font-semibold flex items-center justify-center gap-2 shadow-sm transition-colors"
            >
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
              <span>
                {bodyMapReturnScreen === 'triage'
                  ? language === 'ar'
                    ? 'حفظ والعودة للفرز'
                    : 'Save & Return to Triage'
                  : language === 'ar'
                  ? 'هذا اللي أقصده'
                  : 'This is what I mean'}
              </span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
