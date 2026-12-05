import React, { useState } from 'react';
import {
  Hand,
  PenLine,
  LayoutGrid,
  PersonStanding,
  RotateCcw,
  Maximize2,
  Minimize2,
  Send,
  User,
  Stethoscope,
  ArrowRight,
  ArrowLeft,
  HelpCircle,
  CheckCircle2,
} from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { PICTURE_CARD_OPTIONS, TRIAGE_QUESTIONS } from '../data/translations';
import { CommunicationMethod } from '../types/session';

export const Screen4Triage: React.FC = () => {
  const {
    language,
    preferredMethod,
    setPreferredMethod,
    triageStepIndex,
    setTriageStepIndex,
    triageAnswers,
    submitTriageAnswer,
    chatMessages,
    chatActiveRole,
    setChatActiveRole,
    sendChatMessage,
    openBodyMapFromTriage,
    addPatientAllergy,
    clarificationPrompts,
    resolveClarificationPrompt,
    navigateTo,
  } = useSession();

  const [videoEnlarged, setVideoEnlarged] = useState(false);
  const [replayPulse, setReplayPulse] = useState(0);
  const [chatInput, setChatInput] = useState('');
  const [customExplainMode, setCustomExplainMode] = useState(false);

  const currentQuestion = TRIAGE_QUESTIONS[triageStepIndex] || TRIAGE_QUESTIONS[0];
  const existingAnswer = triageAnswers.find((a) => a.questionId === currentQuestion.id);
  const pendingClarifications = clarificationPrompts.filter((c) => !c.resolved);

  const modes: Array<{
    id: CommunicationMethod;
    labelAr: string;
    labelEn: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'sign', labelAr: 'الإشارة', labelEn: 'Sign', icon: Hand },
    { id: 'writing', labelAr: 'الكتابة', labelEn: 'Writing', icon: PenLine },
    { id: 'cards', labelAr: 'البطاقات', labelEn: 'Cards', icon: LayoutGrid },
    { id: 'bodymap', labelAr: 'خريطة الجسم', labelEn: 'Body Map', icon: PersonStanding },
  ];

  const handleModeSelect = (m: CommunicationMethod) => {
    setPreferredMethod(m);
    if (m === 'bodymap') {
      openBodyMapFromTriage();
    }
  };

  const handleQuickStatusChoice = (
    choice: 'dont_know' | 'unclear' | 'explain_own'
  ) => {
    if (choice === 'explain_own') {
      setCustomExplainMode(true);
      setPreferredMethod('writing');
      setChatActiveRole('patient');
      return;
    }

    submitTriageAnswer({
      questionId: currentQuestion.id,
      questionAr: currentQuestion.questionAr,
      questionEn: currentQuestion.questionEn,
      answerAr: choice === 'dont_know' ? 'ما أدري' : 'السؤال مو واضح — يحتاج صياغة أبسط',
      answerEn: choice === 'dont_know' ? 'I do not know' : 'Question is unclear — needs simpler wording',
      status: 'needs_clarification',
      mode: preferredMethod,
    });

    if (triageStepIndex < TRIAGE_QUESTIONS.length - 1) {
      setTriageStepIndex(triageStepIndex + 1);
    }
  };

  const handleCardSelect = (card: (typeof PICTURE_CARD_OPTIONS)[number]) => {
    if (card.opensBodyMap) {
      openBodyMapFromTriage();
      return;
    }
    if (card.id === 'card_other') {
      setPreferredMethod('writing');
      setChatActiveRole('patient');
      return;
    }
    if (card.id === 'card_allergy_unknown') {
      addPatientAllergy(card.subAr, card.subEn);
    }
    submitTriageAnswer({
      questionId: currentQuestion.id,
      questionAr: currentQuestion.questionAr,
      questionEn: currentQuestion.questionEn,
      answerAr: `${card.labelAr}: ${card.subAr}`,
      answerEn: `${card.labelEn}: ${card.subEn}`,
      status: 'confirmed',
      mode: 'cards',
    });
    if (triageStepIndex < TRIAGE_QUESTIONS.length - 1) {
      setTriageStepIndex(triageStepIndex + 1);
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendChatMessage(chatInput);
    if (chatActiveRole === 'patient') {
      submitTriageAnswer({
        questionId: currentQuestion.id,
        questionAr: currentQuestion.questionAr,
        questionEn: currentQuestion.questionEn,
        answerAr: chatInput.trim(),
        answerEn: chatInput.trim(),
        status: 'confirmed',
        mode: 'writing',
      });
    }
    setChatInput('');
  };

  const BackIcon = language === 'ar' ? ArrowRight : ArrowLeft;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5 pb-28 sm:pb-10">
      {/* Clarification Prompt from Practitioner (Dark Amber #8A570F + Question Icon) */}
      {pendingClarifications.length > 0 && (
        <div className="rounded-2xl border border-[#8A570F]/40 dark:border-[#FBBF24]/40 bg-[#FEF6E8] dark:bg-[#332308] p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <HelpCircle className="w-5 h-5 text-[#8A570F] dark:text-[#FBBF24] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-0.5">
              <p className="font-bold text-[#8A570F] dark:text-[#FBBF24] text-sm">
                {language === 'ar' ? 'يحتاج توضيحًا — سؤال من الممارس:' : 'Needs clarification — prompt from practitioner:'}
              </p>
              <p className="text-base text-[#6B4209] dark:text-[#FDE68A]">
                {language === 'ar' ? pendingClarifications[0].promptAr : pendingClarifications[0].promptEn}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => resolveClarificationPrompt(pendingClarifications[0].id)}
            className="min-h-[44px] px-4 rounded-xl bg-[#8A570F] hover:bg-[#70460B] dark:bg-[#FBBF24] dark:text-[#1F1503] text-white text-sm font-semibold transition-colors"
          >
            {language === 'ar' ? 'تمت الإجابة' : 'Mark Answered'}
          </button>
        </div>
      )}

      {/* Switchable 4-Mode Bar (Active tab indicator in Petrol #0F766E) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-1.5 rounded-2xl shadow-sm">
          {modes.map(({ id, labelAr, labelEn, icon: Icon }) => {
            const active = preferredMethod === id;
            const isToolHighlight = id === 'sign' || id === 'bodymap';
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleModeSelect(id)}
                className={`min-h-[48px] px-4 py-2 rounded-xl text-sm sm:text-base font-semibold flex items-center gap-2 transition-colors whitespace-nowrap border ${
                  active
                    ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#2DD4BF] dark:bg-[#14B8A6] dark:text-[#062220] shadow-sm'
                    : 'border-transparent text-[#12304A] dark:text-slate-200 hover:bg-[#E4F4F1]/60 dark:hover:bg-[#103235]'
                }`}
              >
                <Icon
                  className={`w-5 h-5 ${
                    active
                      ? ''
                      : isToolHighlight
                      ? 'text-[#0F766E] dark:text-[#2DD4BF]'
                      : 'text-[#12304A]/80 dark:text-slate-300'
                  }`}
                  aria-hidden="true"
                />
                <span>{language === 'ar' ? labelAr : labelEn}</span>
              </button>
            );
          })}
        </div>

        <span className="text-sm font-medium text-slate-600 dark:text-slate-300 tabular-nums">
          {language === 'ar'
            ? `السؤال ${triageStepIndex + 1} من ${TRIAGE_QUESTIONS.length}`
            : `Question ${triageStepIndex + 1} of ${TRIAGE_QUESTIONS.length}`}
        </span>
      </div>

      {/* Main Question Card (Comfortable whitespace around questions) */}
      <section className="rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="space-y-3 py-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#12304A] dark:text-[#E6F0F8] leading-snug">
              {language === 'ar' ? currentQuestion.questionAr : currentQuestion.questionEn}
            </h2>

            {existingAnswer ? (
              existingAnswer.status === 'confirmed' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#EBF7F0] dark:bg-[#102D20] border border-[#26734D]/35 dark:border-[#4ADE80]/40 text-[#26734D] dark:text-[#4ADE80] text-xs font-bold shrink-0">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>{language === 'ar' ? 'مؤكّد' : 'Confirmed'}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FEF6E8] dark:bg-[#332308] border border-[#8A570F]/35 dark:border-[#FBBF24]/40 text-[#8A570F] dark:text-[#FBBF24] text-xs font-bold shrink-0">
                  <HelpCircle className="w-4 h-4" aria-hidden="true" />
                  <span>{language === 'ar' ? 'يحتاج توضيحًا' : 'Needs Clarification'}</span>
                </span>
              )
            ) : null}
          </div>

          {existingAnswer && (
            <p
              className={`text-sm font-medium flex items-center gap-1.5 ${
                existingAnswer.status === 'confirmed'
                  ? 'text-[#26734D] dark:text-[#4ADE80]'
                  : 'text-[#8A570F] dark:text-[#FBBF24]'
              }`}
            >
              {existingAnswer.status === 'confirmed' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {language === 'ar'
                  ? `إجابتك المحفوظة: ${existingAnswer.answerAr}`
                  : `Saved answer: ${existingAnswer.answerEn}`}
              </span>
            </p>
          )}
        </div>

        {/* MODE 1: Saudi Sign Language Player */}
        {preferredMethod === 'sign' && (
          <div className="space-y-4">
            <div
              className={`rounded-2xl border border-[#0F766E]/35 dark:border-[#2DD4BF]/30 bg-[#0B1F30] text-white p-6 flex flex-col justify-between transition-all ${
                videoEnlarged ? 'min-h-[340px]' : 'min-h-[220px]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                <span className="px-2.5 py-1 rounded bg-[#103235] border border-[#2DD4BF]/30 text-[#5EEAD4]">
                  {language === 'ar'
                    ? 'إطار تجريبي لمقطع لغة الإشارة السعودية (لا يتوفر مقطع معتمد في هذا النموذج)'
                    : 'Simulated Saudi Sign Language frame (certified clip not loaded in prototype)'}
                </span>
                <span className="tabular-nums">
                  {language === 'ar' ? `تشغيل #${replayPulse + 1}` : `Play #${replayPulse + 1}`}
                </span>
              </div>

              <div className="my-6 flex flex-col items-center justify-center text-center space-y-3">
                <span className="w-16 h-16 rounded-full bg-[#103235] border border-[#2DD4BF]/40 flex items-center justify-center">
                  <Hand className="w-8 h-8 text-[#5EEAD4]" aria-hidden="true" />
                </span>
                <p className="text-lg font-semibold text-white max-w-xl">
                  {language === 'ar' ? currentQuestion.signGlossAr : currentQuestion.signGlossEn}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setReplayPulse((n) => n + 1)}
                  className="min-h-[48px] px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>{language === 'ar' ? 'إعادة التشغيل' : 'Replay'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setVideoEnlarged((v) => !v)}
                  className="min-h-[48px] px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold flex items-center gap-2"
                >
                  {videoEnlarged ? (
                    <Minimize2 className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Maximize2 className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {videoEnlarged
                      ? language === 'ar'
                        ? 'تصغير العرض'
                        : 'Shrink Video'
                      : language === 'ar'
                      ? 'تكبير الفيديو'
                      : 'Enlarge Video'}
                  </span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={openBodyMapFromTriage}
                className="min-h-[52px] px-5 rounded-xl bg-[#0F766E] hover:bg-[#0B5D57] dark:bg-[#14B8A6] dark:text-[#062220] text-white font-semibold flex items-center gap-2 transition-colors"
              >
                <PersonStanding className="w-5 h-5" aria-hidden="true" />
                <span>{language === 'ar' ? 'تحديد موضع الألم على الجسم' : 'Mark Pain on Body Map'}</span>
              </button>
              <button
                type="button"
                onClick={() => setPreferredMethod('cards')}
                className="min-h-[52px] px-5 rounded-xl border border-slate-300 dark:border-slate-600 text-[#12304A] dark:text-[#E6F0F8] hover:border-[#0F766E] font-semibold transition-colors"
              >
                {language === 'ar' ? 'الإجابة بالبطاقات المصوّرة' : 'Answer with Picture Cards'}
              </button>
            </div>
          </div>
        )}

        {/* MODE 2: Face-to-Face Writing Board */}
        {preferredMethod === 'writing' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setChatActiveRole('patient')}
                className={`min-h-[48px] px-4 rounded-xl border font-semibold flex items-center gap-2 transition-colors ${
                  chatActiveRole === 'patient'
                    ? 'border-[#0F766E] bg-[#0F766E] dark:border-[#2DD4BF] dark:bg-[#14B8A6] text-white dark:text-[#062220]'
                    : 'border-slate-200 dark:border-slate-700 text-[#12304A] dark:text-slate-200'
                }`}
              >
                <User className="w-4 h-4" aria-hidden="true" />
                <span>{language === 'ar' ? 'دور المريض في الكتابة' : 'Patient Writing Turn'}</span>
              </button>
              <button
                type="button"
                onClick={() => setChatActiveRole('practitioner')}
                className={`min-h-[48px] px-4 rounded-xl border font-semibold flex items-center gap-2 transition-colors ${
                  chatActiveRole === 'practitioner'
                    ? 'border-[#12304A] bg-[#12304A] dark:border-[#38BDF8] dark:bg-[#173D5E] text-white'
                    : 'border-slate-200 dark:border-slate-700 text-[#12304A] dark:text-slate-200'
                }`}
              >
                <Stethoscope className="w-4 h-4" aria-hidden="true" />
                <span>{language === 'ar' ? 'دور الممارس في الكتابة' : 'Practitioner Writing Turn'}</span>
              </button>
            </div>

            {/* Conversation Stream */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F5F8FB] dark:bg-[#0B1B2B] p-4 space-y-3 max-h-72 overflow-y-auto">
              {chatMessages.map((msg) => {
                const isPatient = msg.role === 'patient';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isPatient ? 'items-start' : 'items-end'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 border ${
                        isPatient
                          ? 'bg-white dark:bg-[#0F2336] border-[#0F766E]/35 dark:border-[#2DD4BF]/35 text-[#12304A] dark:text-[#E6F0F8]'
                          : 'bg-[#E4F4F1] dark:bg-[#103235] border-[#0F766E]/30 dark:border-[#2DD4BF]/30 text-[#12304A] dark:text-[#E6F0F8]'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs font-bold mb-1 text-slate-600 dark:text-slate-300">
                        {isPatient ? (
                          <User className="w-3.5 h-3.5 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
                        ) : (
                          <Stethoscope className="w-3.5 h-3.5 text-[#12304A] dark:text-[#5EEAD4]" aria-hidden="true" />
                        )}
                        <span>
                          {isPatient
                            ? language === 'ar'
                              ? 'المريض'
                              : 'Patient'
                            : language === 'ar'
                            ? 'الممارس الصحي'
                            : 'Practitioner'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{msg.timestamp}</span>
                      </div>
                      <p className="text-base leading-relaxed">{msg.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {customExplainMode && (
              <p className="text-sm text-[#0F766E] dark:text-[#5EEAD4] font-medium">
                {language === 'ar'
                  ? 'اكتب ما تشعر به بحرية وسنحفظه في ملخص الزيارة.'
                  : 'Write freely in your own words; it will be saved to your visit summary.'}
              </p>
            )}

            <form onSubmit={handleSendChat} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={
                  chatActiveRole === 'patient'
                    ? language === 'ar'
                      ? 'اكتب رسالة المريض هنا...'
                      : 'Type patient message here...'
                    : language === 'ar'
                    ? 'اكتب رسالة الممارس هنا...'
                    : 'Type practitioner message here...'
                }
                className="flex-1 min-h-[52px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0B1B2B] text-[#12304A] dark:text-[#E6F0F8]"
              />
              <button
                type="submit"
                className="min-h-[52px] px-6 rounded-xl bg-[#12304A] hover:bg-[#0D2438] dark:bg-[#173D5E] dark:hover:bg-[#1D4568] text-white font-semibold flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{language === 'ar' ? 'إرسال' : 'Send'}</span>
              </button>
            </form>
          </div>
        )}

        {/* MODE 3: Picture Cards */}
        {preferredMethod === 'cards' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {PICTURE_CARD_OPTIONS.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => handleCardSelect(card)}
                className="text-start rounded-2xl border border-slate-200 dark:border-slate-700 bg-[#F5F8FB] dark:bg-[#0B1B2B] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] hover:bg-[#E4F4F1]/45 dark:hover:bg-[#103235]/60 p-3.5 sm:p-4 space-y-1 min-h-[48px] transition-colors"
              >
                <span className="block text-base sm:text-lg font-bold text-[#12304A] dark:text-[#E6F0F8] break-words">
                  {language === 'ar' ? card.labelAr : card.labelEn}
                </span>
                <span className="block text-sm text-slate-600 dark:text-slate-300 leading-snug break-words">
                  {language === 'ar' ? card.subAr : card.subEn}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Persistent Easy-to-Reach Fallback Options + Back */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleQuickStatusChoice('dont_know')}
              className="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:border-[#8A570F] font-medium text-sm"
            >
              {language === 'ar' ? 'ما أدري' : "I don't know"}
            </button>
            <button
              type="button"
              onClick={() => handleQuickStatusChoice('unclear')}
              className="min-h-[48px] px-4 rounded-xl border border-[#8A570F]/45 dark:border-[#FBBF24]/45 bg-[#FEF6E8]/70 dark:bg-[#332308]/60 text-[#8A570F] dark:text-[#FBBF24] font-semibold text-sm flex items-center gap-1.5"
            >
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
              <span>{language === 'ar' ? 'السؤال مو واضح' : 'Question unclear'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickStatusChoice('explain_own')}
              className="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 text-[#12304A] dark:text-slate-100 hover:border-[#0F766E] font-medium text-sm"
            >
              {language === 'ar' ? 'أبغى أشرح بطريقتي' : 'Explain in my own way'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                triageStepIndex > 0
                  ? setTriageStepIndex(triageStepIndex - 1)
                  : navigateTo('dashboard')
              }
              className="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 text-[#12304A] dark:text-slate-100 font-semibold text-sm flex items-center gap-1.5"
            >
              <BackIcon className="w-4 h-4" aria-hidden="true" />
              <span>{language === 'ar' ? 'رجوع' : 'Back'}</span>
            </button>

            {triageStepIndex < TRIAGE_QUESTIONS.length - 1 ? (
              <button
                type="button"
                onClick={() => setTriageStepIndex(triageStepIndex + 1)}
                className="min-h-[48px] px-5 rounded-xl bg-[#12304A] hover:bg-[#0D2438] dark:bg-[#173D5E] dark:hover:bg-[#1D4568] text-white font-semibold text-sm transition-colors"
              >
                {language === 'ar' ? 'السؤال التالي' : 'Next Question'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => navigateTo('confirm')}
                className="min-h-[48px] px-5 rounded-xl bg-[#26734D] hover:bg-[#1E5D3E] text-white font-semibold text-sm flex items-center gap-1.5 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>{language === 'ar' ? 'مراجعة وتأكيد المعنى' : 'Review & Confirm Meaning'}</span>
              </button>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
