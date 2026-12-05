import React, { useState } from 'react';
import {
  User,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ShieldCheck,
  Plus,
  Eye,
} from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { METHOD_LABELS } from '../data/translations';
import { SEHHATY_SIMULATION_RECORDS } from '../data/mockCases';
import { CommunicationMethod, TextScale } from '../types/session';

export const Screen3Profile: React.FC = () => {
  const {
    language,
    setLanguage,
    visitNumber,
    patientDisplayName,
    setPatientDisplayName,
    preferredMethod,
    setPreferredMethod,
    textScale,
    setTextScale,
    allergyStatus,
    setAllergyStatus,
    allergies,
    addPatientAllergy,
    sehhatySharedIds,
    sehhatyConfirmed,
    confirmSehhatyShare,
    navigateTo,
  } = useSession();

  const [newAllergyInput, setNewAllergyInput] = useState('');
  const [selectedSehhatyIds, setSelectedSehhatyIds] = useState<string[]>(
    sehhatySharedIds.length > 0 ? sehhatySharedIds : ['seh_blood', 'seh_allergy']
  );
  const [showSehhatyPreview, setShowSehhatyPreview] = useState(false);

  const handleAddAllergy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAllergyInput.trim()) return;
    addPatientAllergy(newAllergyInput.trim(), newAllergyInput.trim());
    setNewAllergyInput('');
  };

  const toggleSehhatyItem = (id: string) => {
    setSelectedSehhatyIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const selectedRecords = SEHHATY_SIMULATION_RECORDS.filter((r) =>
    selectedSehhatyIds.includes(r.id)
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5 pb-28 sm:pb-10">
      {/* Visit Profile Basics */}
      <section className="rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-4 sm:p-5 space-y-4 shadow-sm">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-700/80 pb-3.5">
          <div className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-xl bg-[#E4F4F1] dark:bg-[#103235] text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center">
              <User className="w-6 h-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-xl font-bold text-[#12304A] dark:text-[#E6F0F8]">
                {language === 'ar' ? 'ملف الزيارة وتفضيلات التواصل' : 'Visit Profile & Preferences'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 tabular-nums">
                {language === 'ar'
                  ? `رقم الزيارة التجريبي: ${visitNumber}`
                  : `Demo Visit Number: ${visitNumber}`}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Preferred Name */}
          <label className="block space-y-1.5">
            <span className="text-sm font-semibold text-[#12304A] dark:text-slate-200">
              {language === 'ar'
                ? 'الاسم التجريبي أو الاسم المفضّل للمناداة'
                : 'Demo or Preferred Name'}
            </span>
            <input
              type="text"
              value={patientDisplayName}
              onChange={(e) => setPatientDisplayName(e.target.value)}
              className="w-full min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F5F8FB] dark:bg-[#0B1B2B] text-[#12304A] dark:text-[#E6F0F8]"
            />
          </label>

          {/* Language Preference */}
          <div className="space-y-1.5">
            <span className="block text-sm font-semibold text-[#12304A] dark:text-slate-200">
              {language === 'ar' ? 'لغة الواجهة' : 'Interface Language'}
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setLanguage('ar')}
                className={`min-h-[48px] rounded-xl border font-semibold transition-colors ${
                  language === 'ar'
                    ? 'border-[#0F766E] bg-[#0F766E] dark:border-[#2DD4BF] dark:bg-[#14B8A6] text-white dark:text-[#062220]'
                    : 'border-slate-200 dark:border-slate-700 bg-[#F5F8FB] dark:bg-[#0B1B2B] text-[#12304A] dark:text-slate-200 hover:border-[#0F766E]'
                }`}
              >
                العربية
              </button>
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`min-h-[48px] rounded-xl border font-semibold transition-colors ${
                  language === 'en'
                    ? 'border-[#0F766E] bg-[#0F766E] dark:border-[#2DD4BF] dark:bg-[#14B8A6] text-white dark:text-[#062220]'
                    : 'border-slate-200 dark:border-slate-700 bg-[#F5F8FB] dark:bg-[#0B1B2B] text-[#12304A] dark:text-slate-200 hover:border-[#0F766E]'
                }`}
              >
                English
              </button>
            </div>
          </div>

          {/* Preferred Communication Method */}
          <div className="space-y-1.5 sm:col-span-2">
            <span className="block text-sm font-semibold text-[#12304A] dark:text-slate-200">
              {language === 'ar' ? 'وسيلة التواصل المفضلة' : 'Preferred Communication Method'}
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['sign', 'writing', 'cards', 'bodymap'] as CommunicationMethod[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPreferredMethod(m)}
                  className={`min-h-[48px] px-3 py-2 rounded-xl border text-sm font-semibold transition-colors ${
                    preferredMethod === m
                      ? 'border-[#0F766E] bg-[#0F766E] dark:border-[#2DD4BF] dark:bg-[#14B8A6] text-white dark:text-[#062220]'
                      : 'border-slate-200 dark:border-slate-700 bg-[#F5F8FB] dark:bg-[#0B1B2B] text-[#12304A] dark:text-slate-200 hover:border-[#0F766E]'
                  }`}
                >
                  {language === 'ar' ? METHOD_LABELS[m].titleAr : METHOD_LABELS[m].titleEn}
                </button>
              ))}
            </div>
          </div>

          {/* Text Size */}
          <div className="space-y-1.5 sm:col-span-2">
            <span className="block text-sm font-semibold text-[#12304A] dark:text-slate-200">
              {language === 'ar' ? 'حجم النص المفضّل' : 'Preferred Text Size'}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'normal', ar: 'عادي', en: 'Normal' },
                  { id: 'large', ar: 'كبير', en: 'Large' },
                  { id: 'xlarge', ar: 'كبير جدًا', en: 'Extra Large' },
                ] as Array<{ id: TextScale; ar: string; en: string }>
              ).map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => setTextScale(sz.id)}
                  className={`min-h-[48px] rounded-xl border text-sm font-semibold transition-colors ${
                    textScale === sz.id
                      ? 'border-[#0F766E] bg-[#0F766E] dark:border-[#2DD4BF] dark:bg-[#14B8A6] text-white dark:text-[#062220]'
                      : 'border-slate-200 dark:border-slate-700 bg-[#F5F8FB] dark:bg-[#0B1B2B] text-[#12304A] dark:text-slate-200 hover:border-[#0F766E]'
                  }`}
                >
                  {language === 'ar' ? sz.ar : sz.en}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Allergies & Explicit Source / Answer Distinction */}
      <section className="rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-4 sm:p-5 space-y-3.5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-[#12304A] dark:text-[#E6F0F8]">
              {language === 'ar' ? 'الحساسية والمعلومات الاختيارية' : 'Allergies & Optional Notes'}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {language === 'ar'
                ? 'يُميّز النظام بوضوح بين «لا توجد حساسية معروفة» و«لم تتم الإجابة»، وبين ما أدخله المريض وما راجعه الممارس.'
                : 'Clearly distinguishes "No known allergies" from "Not answered", and patient-entered vs practitioner-reviewed notes.'}
            </p>
          </div>
          {allergyStatus === 'unanswered' ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FEF6E8] dark:bg-[#332308] border border-[#8A570F]/35 dark:border-[#FBBF24]/40 text-[#8A570F] dark:text-[#FBBF24] text-xs font-bold">
              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{language === 'ar' ? 'يحتاج توضيحًا' : 'Needs Clarification'}</span>
            </span>
          ) : allergyStatus === 'none_known' ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EBF7F0] dark:bg-[#102D20] border border-[#26734D]/35 dark:border-[#4ADE80]/40 text-[#26734D] dark:text-[#4ADE80] text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{language === 'ar' ? 'مؤكّد' : 'Confirmed'}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#FEF2F2] dark:bg-[#3A1215] border border-[#B91C1C]/40 dark:border-[#F87171]/40 text-[#B91C1C] dark:text-[#F87171] text-xs font-bold">
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{language === 'ar' ? 'تنبيه حساسية' : 'Allergy Alert'}</span>
            </span>
          )}
        </div>

        {/* Status Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => setAllergyStatus('unanswered')}
            className={`min-h-[48px] px-4 py-2 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
              allergyStatus === 'unanswered'
                ? 'border-[#8A570F] bg-[#FEF6E8] dark:border-[#FBBF24] dark:bg-[#332308] text-[#8A570F] dark:text-[#FBBF24]'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#8A570F]'
            }`}
          >
            <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{language === 'ar' ? 'لم تتم الإجابة (يحتاج توضيحًا)' : 'Not answered'}</span>
          </button>

          <button
            type="button"
            onClick={() => setAllergyStatus('none_known')}
            className={`min-h-[48px] px-4 py-2 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
              allergyStatus === 'none_known'
                ? 'border-[#26734D] bg-[#EBF7F0] dark:border-[#4ADE80] dark:bg-[#102D20] text-[#26734D] dark:text-[#4ADE80]'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#26734D]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{language === 'ar' ? 'لا توجد حساسية معروفة' : 'No known allergies'}</span>
          </button>

          <button
            type="button"
            onClick={() => setAllergyStatus('has_allergy')}
            className={`min-h-[48px] px-4 py-2 rounded-xl border text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
              allergyStatus === 'has_allergy'
                ? 'border-[#B91C1C] bg-[#FEF2F2] dark:border-[#F87171] dark:bg-[#3A1215] text-[#B91C1C] dark:text-[#F87171]'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#B91C1C]'
            }`}
          >
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{language === 'ar' ? 'توجد حساسية' : 'Has allergy'}</span>
          </button>
        </div>

        {/* Recorded Allergies List */}
        {allergies.length > 0 && (
          <div className="space-y-2 pt-2">
            {allergies.map((alg) => (
              <div
                key={alg.id}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F5F8FB] dark:bg-[#0B1B2B] flex flex-wrap items-center justify-between gap-2"
              >
                <span className="font-semibold text-[#12304A] dark:text-[#E6F0F8]">
                  {language === 'ar' ? alg.labelAr : alg.labelEn}
                </span>
                <span className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2">
                  <span>
                    {alg.source === 'patient'
                      ? language === 'ar'
                        ? 'أدخلها المريض'
                        : 'Entered by patient'
                      : language === 'ar'
                      ? 'أضافها الممارس'
                      : 'Added by practitioner'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={
                      alg.reviewedByPractitioner
                        ? 'text-[#26734D] dark:text-[#4ADE80] font-semibold'
                        : 'text-[#8A570F] dark:text-[#FBBF24] font-semibold'
                    }
                  >
                    {alg.reviewedByPractitioner
                      ? language === 'ar'
                        ? 'مؤكّد — راجعها الممارس'
                        : 'Confirmed by practitioner'
                      : language === 'ar'
                      ? 'يحتاج توضيحًا / مراجعة'
                      : 'Needs clarification / review'}
                  </span>
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Quick add allergy */}
        <form onSubmit={handleAddAllergy} className="flex flex-col sm:flex-row gap-2 pt-1">
          <input
            type="text"
            value={newAllergyInput}
            onChange={(e) => setNewAllergyInput(e.target.value)}
            placeholder={
              language === 'ar'
                ? 'أضف اسم دواء أو وصف الحساسية (اختياري)...'
                : 'Add medication or allergy note (optional)...'
            }
            className="flex-1 min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F5F8FB] dark:bg-[#0B1B2B] text-[#12304A] dark:text-[#E6F0F8]"
          />
          <button
            type="submit"
            className="min-h-[48px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0B5D57] dark:bg-[#14B8A6] dark:text-[#062220] text-white font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{language === 'ar' ? 'إضافة حساسية' : 'Add Allergy'}</span>
          </button>
        </form>

        <button
          type="button"
          onClick={() =>
            addPatientAllergy(
              'سبق أن تحسست من دواء، وما أعرف اسمه',
              'Had a prior reaction to an unknown medication'
            )
          }
          className="min-h-[48px] px-4 py-2 rounded-xl border border-[#8A570F]/40 dark:border-[#FBBF24]/40 bg-[#FEF6E8] dark:bg-[#332308] text-[#8A570F] dark:text-[#FBBF24] text-sm font-semibold flex items-center gap-2"
        >
          <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {language === 'ar'
              ? 'اختيار سريع: «سبق أن تحسست من دواء، وما أعرف اسمه»'
              : 'Quick pick: "I reacted to a medication before, and I do not know its name"'}
          </span>
        </button>
      </section>

      {/* Sehhaty Data Share Simulation Card */}
      <section className="rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-4 sm:p-5 space-y-3.5 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-[#E4F4F1] dark:bg-[#103235] text-[#0F766E] dark:text-[#5EEAD4] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </span>
              <h3 className="text-lg font-bold text-[#12304A] dark:text-[#E6F0F8]">
                {language === 'ar'
                  ? 'مشاركة بيانات من صحتي — محاكاة'
                  : 'Share Data from Sehhaty — Simulation'}
              </h3>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {language === 'ar'
                ? 'بيانات اصطناعية بالكامل لا تتطلب تسجيل دخول. اختر البنود وعاين ما سيظهر للفريق قبل الموافقة.'
                : 'Fully synthetic data requiring no login. Choose items and preview what the clinical team will see before approving.'}
            </p>
          </div>
        </div>

        <div className="space-y-2">
          {SEHHATY_SIMULATION_RECORDS.map((item) => {
            const checked = selectedSehhatyIds.includes(item.id);
            return (
              <label
                key={item.id}
                className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors min-h-[48px] ${
                  checked
                    ? 'border-[#0F766E]/45 bg-[#E4F4F1]/40 dark:border-[#2DD4BF]/40 dark:bg-[#103235]/40'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-[#F5F8FB] dark:hover:bg-slate-800/60'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleSehhatyItem(item.id)}
                  className="mt-1 w-5 h-5 accent-[#0F766E]"
                />
                <div className="space-y-0.5">
                  <span className="block font-semibold text-[#12304A] dark:text-[#E6F0F8]">
                    {language === 'ar' ? item.categoryAr : item.categoryEn}
                  </span>
                  <span className="block text-sm text-slate-600 dark:text-slate-300">
                    {language === 'ar' ? item.valueAr : item.valueEn}
                  </span>
                </div>
              </label>
            );
          })}
        </div>

        {/* Preview Before Approval */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setShowSehhatyPreview((v) => !v)}
            className="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 text-[#12304A] dark:text-slate-100 hover:border-[#0F766E] font-semibold text-sm flex items-center gap-2"
          >
            <Eye className="w-4 h-4 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
            <span>
              {showSehhatyPreview
                ? language === 'ar'
                  ? 'إخفاء المعاينة'
                  : 'Hide Preview'
                : language === 'ar'
                ? 'معاينة ما سيظهر للفريق'
                : 'Preview What Team Sees'}
            </span>
          </button>

          <button
            type="button"
            disabled={selectedRecords.length === 0}
            onClick={() => confirmSehhatyShare(selectedSehhatyIds)}
            className="min-h-[48px] px-5 rounded-xl bg-[#26734D] hover:bg-[#1E5D3E] disabled:opacity-50 text-white font-semibold text-sm flex items-center gap-2 transition-colors"
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>
              {sehhatyConfirmed
                ? language === 'ar'
                  ? 'مؤكّد — تمت المشاركة التجريبية'
                  : 'Confirmed & Shared (Simulation)'
                : language === 'ar'
                ? 'موافقة على مشاركة المختار'
                : 'Approve Sharing Selected'}
            </span>
          </button>
        </div>

        {showSehhatyPreview && (
          <div className="p-4 rounded-xl border border-[#0F766E]/35 bg-[#E4F4F1]/45 dark:bg-[#103235]/50 space-y-2">
            <p className="text-sm font-bold text-[#12304A] dark:text-[#E6F0F8]">
              {language === 'ar'
                ? 'معاينة العرض الذي سيصل للفريق الطبي:'
                : 'Preview of what the medical team will see:'}
            </p>
            {selectedRecords.length === 0 ? (
              <p className="text-sm text-slate-500">
                {language === 'ar' ? 'لم تختر أي بنود للمشاركة.' : 'No items selected to share.'}
              </p>
            ) : (
              <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc ps-5">
                {selectedRecords.map((r) => (
                  <li key={r.id}>
                    <strong>{language === 'ar' ? r.categoryAr : r.categoryEn}:</strong>{' '}
                    {language === 'ar' ? r.valueAr : r.valueEn}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* Navigation Footer */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => navigateTo('dashboard')}
          className="min-h-[52px] px-6 rounded-xl bg-[#12304A] hover:bg-[#0D2438] dark:bg-[#173D5E] dark:hover:bg-[#1D4568] text-white font-semibold transition-colors"
        >
          {language === 'ar' ? 'العودة إلى لوحة الجلسة' : 'Back to My Visit'}
        </button>
      </div>
    </div>
  );
};
