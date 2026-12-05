import React, { useState } from 'react';
import {
  Send,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  Loader2,
} from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { ASSISTANT_QUICK_PROMPTS } from '../services/assistantEngine';
import { AssistantAction } from '../types/session';

export const Screen8Assistant: React.FC = () => {
  const {
    language,
    sessionActive,
    assistantMessages,
    sendAssistantMessage,
    returnFromAssistant,
    navigateTo,
    triggerHelpAlert,
    helpAlertStatus,
    startInterpreterRequest,
  } = useSession();

  const [input, setInput] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendAssistantMessage(input);
    setInput('');
  };

  const handleAction = (action: AssistantAction) => {
    if (action.type === 'alert_practitioner') {
      triggerHelpAlert();
    } else if (action.type === 'request_interpreter') {
      startInterpreterRequest();
      navigateTo('notifications');
    } else if (action.type === 'navigate' && action.targetScreen) {
      navigateTo(action.targetScreen);
    }
  };

  const BackIcon = language === 'ar' ? ArrowRight : ArrowLeft;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4 sm:py-6 space-y-4 pb-10">
      {/* Header & Return to exact previous step */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#12304A] dark:text-[#E6F0F8]">
            {language === 'ar' ? 'المساعد التفاعلي' : 'Interactive Assistant'}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            {!sessionActive
              ? language === 'ar'
                ? 'وضع شاشة البداية: يجيب عن الأسئلة العامة فقط قبل بدء الجلسة.'
                : 'Start-screen mode: answers general questions only before session starts.'
              : language === 'ar'
              ? 'إجابات إرشادية سريعة بقواعد واضحة مع حفظ تقدمك في الجلسة.'
              : 'Rule-based guidance preserving your exact session progress.'}
          </p>
        </div>

        <button
          type="button"
          onClick={returnFromAssistant}
          className="min-h-[48px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0F2336] text-[#12304A] dark:text-[#E6F0F8] hover:border-[#0F766E] font-semibold flex items-center gap-2 transition-colors"
        >
          <BackIcon className="w-4 h-4" aria-hidden="true" />
          <span>{language === 'ar' ? 'العودة إلى حيث توقفت' : 'Return where I left off'}</span>
        </button>
      </div>

      {/* Help Alert Live Status Banner */}
      {helpAlertStatus !== 'idle' && (
        <div
          role="status"
          aria-live="polite"
          className={`rounded-2xl p-4 border flex flex-wrap items-center justify-between gap-3 ${
            helpAlertStatus === 'failed'
              ? 'bg-[#FEF2F2] dark:bg-[#3A1215] border-[#B91C1C]/40 dark:border-[#F87171]/40 text-[#B91C1C] dark:text-[#FCA5A5]'
              : helpAlertStatus === 'sent' || helpAlertStatus === 'acknowledged'
              ? 'bg-[#EBF7F0] dark:bg-[#102D20] border-[#26734D]/35 dark:border-[#4ADE80]/40 text-[#26734D] dark:text-[#4ADE80]'
              : 'bg-[#E4F4F1] dark:bg-[#103235] border-[#0F766E]/35 dark:border-[#2DD4BF]/40 text-[#0F766E] dark:text-[#5EEAD4]'
          }`}
        >
          <div className="flex items-center gap-2.5 font-semibold">
            {helpAlertStatus === 'sending' && <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />}
            {helpAlertStatus === 'failed' && <AlertCircle className="w-5 h-5" aria-hidden="true" />}
            {(helpAlertStatus === 'sent' || helpAlertStatus === 'acknowledged') && (
              <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
            )}
            <span>
              {helpAlertStatus === 'sending'
                ? language === 'ar'
                  ? 'جارٍ إرسال التنبيه للفريق الطبي...'
                  : 'Sending alert to clinical team...'
                : helpAlertStatus === 'sent'
                ? language === 'ar'
                  ? 'مؤكّد — تم إرسال تنبيه المساعدة للفريق الطبي داخل المحاكاة.'
                  : 'Confirmed — Help alert sent to clinical team.'
                : helpAlertStatus === 'acknowledged'
                ? language === 'ar'
                  ? 'مؤكّد — استلم الممارس طلب المساعدة وهو في طريقه إليك.'
                  : 'Confirmed — Practitioner acknowledged your alert and is coming.'
                : language === 'ar'
                ? 'تعذّر إرسال طلب المساعدة. يمكنك إعادة المحاولة أو الطلب من الممارس الموجود بجانبك.'
                : 'Failed to send help alert. Retry or ask the practitioner beside you for help.'}
            </span>
          </div>

          {helpAlertStatus === 'failed' && (
            <button
              type="button"
              onClick={triggerHelpAlert}
              className="min-h-[44px] px-4 rounded-xl bg-[#B91C1C] hover:bg-red-800 text-white text-sm font-semibold flex items-center gap-1.5"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>{language === 'ar' ? 'إعادة المحاولة' : 'Retry'}</span>
            </button>
          )}
        </div>
      )}

      {/* Clickable Quick Example Prompts */}
      <div className="flex flex-wrap gap-2">
        {ASSISTANT_QUICK_PROMPTS.map((qp) => (
          <button
            key={qp.id}
            type="button"
            onClick={() => sendAssistantMessage(language === 'ar' ? qp.textAr : qp.textEn)}
            className="min-h-[48px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F2336] hover:border-[#0F766E] dark:hover:border-[#2DD4BF] text-sm font-semibold text-[#12304A] dark:text-[#E6F0F8] transition-colors"
          >
            {language === 'ar' ? qp.textAr : qp.textEn}
          </button>
        ))}
      </div>

      {/* Chat Messages Area */}
      <section className="rounded-2xl bg-white dark:bg-[#0F2336] border border-slate-200 dark:border-slate-700/80 p-4 sm:p-5 space-y-3.5 shadow-sm">
        <div className="space-y-4 max-h-[420px] overflow-y-auto pe-1">
          {assistantMessages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[90%] sm:max-w-[80%] rounded-2xl p-4 space-y-3 ${
                    isUser
                      ? 'bg-[#12304A] dark:bg-[#173D5E] text-white'
                      : 'bg-[#F5F8FB] dark:bg-[#0B1B2B] border border-slate-200 dark:border-slate-700 text-[#12304A] dark:text-[#E6F0F8]'
                  }`}
                >
                  <p className="text-base leading-relaxed">{msg.text}</p>

                  {msg.actions && msg.actions.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {msg.actions.map((act, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => handleAction(act)}
                          className={`min-h-[48px] px-4 py-2 rounded-xl font-semibold text-sm transition-colors ${
                            act.type === 'alert_practitioner'
                              ? 'bg-[#B91C1C] hover:bg-red-800 text-white text-base px-5'
                              : act.type === 'request_interpreter'
                              ? 'bg-[#0F766E] hover:bg-[#0B5D57] dark:bg-[#14B8A6] dark:text-[#062220] text-white'
                              : 'bg-[#12304A] hover:bg-[#0D2438] dark:bg-[#173D5E] text-white'
                          }`}
                        >
                          {language === 'ar' ? act.labelAr : act.labelEn}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <span className="text-xs text-slate-400 mt-1 tabular-nums">{msg.timestamp}</span>
              </div>
            );
          })}
        </div>

        {/* Message Input */}
        <form onSubmit={handleSend} className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              language === 'ar'
                ? 'اكتب سؤالك هنا أو اطلب تنبيه الممارس...'
                : 'Type your question or ask to alert the practitioner...'
            }
            className="flex-1 min-h-[52px] px-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-[#F5F8FB] dark:bg-[#0B1B2B] text-[#12304A] dark:text-[#E6F0F8]"
          />
          <button
            type="submit"
            className="min-h-[52px] px-6 rounded-xl bg-[#12304A] hover:bg-[#0D2438] dark:bg-[#173D5E] dark:hover:bg-[#1D4568] text-white font-semibold flex items-center justify-center gap-2 whitespace-nowrap transition-colors"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>{language === 'ar' ? 'إرسال' : 'Send'}</span>
          </button>
        </form>
      </section>
    </div>
  );
};
