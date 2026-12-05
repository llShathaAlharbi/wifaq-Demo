import { AssistantAction, Language, ScreenId } from '../types/session';

export interface AssistantReply {
  text: string;
  actions: AssistantAction[];
}

interface AssistantRule {
  id: string;
  keywords: string[];
  allowBeforeSession: boolean;
  replyAr: string;
  replyEn: string;
  actions: AssistantAction[];
}

const RULES: AssistantRule[] = [
  {
    id: 'pain_worsened_help',
    keywords: ['ألمي زاد', 'زاد الألم', 'مساعدة', 'ساعدني', 'طوارئ', 'ألم شديد', 'pain worse', 'worse', 'help', 'urgent', 'nurse'],
    allowBeforeSession: true,
    replyAr:
      'تم رصد حاجتك إلى مساعدة فورية. يمكنك إرسال تنبيه مباشر للفريق الطبي الموجود الآن، أو الطلب من الممارس القريب منك مباشرة.',
    replyEn:
      'I understand you need immediate assistance. You can send a direct alert to the clinical team now or signal the practitioner beside you.',
    actions: [
      {
        type: 'alert_practitioner',
        labelAr: 'نبّه الممارس الآن',
        labelEn: 'Alert Practitioner Now',
      },
      {
        type: 'navigate',
        targetScreen: 'bodymap',
        labelAr: 'تحديث خريطة الجسم',
        labelEn: 'Update Body Map',
      },
    ],
  },
  {
    id: 'medical_boundary_diagnosis_dose',
    keywords: ['تشخيص', 'علاج', 'جرعة', 'دواء', 'حبة', 'مضاد', 'اشخص', 'diagnosis', 'dose', 'dosage', 'medicine', 'prescribe'],
    allowBeforeSession: true,
    replyAr:
      'هذا المساعد يوضّح خطوات استخدام الجلسة والمصطلحات المعتمدة فقط، ولا يقدّم تشخيصًا طبيًا أو جرعات دوائية. يُرجى توجيه سؤالك الطبي للطبيب أو ممرضة الفرز الحاضرة معك.',
    replyEn:
      'This assistant only explains how to use the communication tool and approved terms—it does not provide medical diagnoses or medication dosages. Please ask the attending physician or triage nurse directly.',
    actions: [
      {
        type: 'alert_practitioner',
        labelAr: 'نبّه الممارس الآن',
        labelEn: 'Alert Practitioner Now',
      },
      {
        type: 'navigate',
        targetScreen: 'triage',
        labelAr: 'اكتب سؤالك للممارس',
        labelEn: 'Write to Practitioner',
      },
    ],
  },
  {
    id: 'how_body_map',
    keywords: ['كيف أحدد', 'مكان الألم', 'خريطة الجسم', 'رسم', 'تحديد', 'where', 'body map', 'mark pain', 'select location'],
    allowBeforeSession: true,
    replyAr:
      'في شاشة «خريطة جسمي»، اضغط على مكان بداية الألم أولًا ثم مكان الألم الآن (أو اختر من القائمة النصية البديلة). إذا حددت موضعين، سيعرض النظام رسمين لتوضح هل الألم امتد بينهما أم أنه ألم منفصل في كل مكان.',
    replyEn:
      'On "My Body Map", tap where the pain started first, then where you feel it now (or pick from the accessible text list). When two spots are selected, two side-by-side diagrams let you confirm whether the pain spread between them or feels separate.',
    actions: [
      {
        type: 'navigate',
        targetScreen: 'bodymap',
        labelAr: 'فتح خريطة الجسم',
        labelEn: 'Open Body Map',
      },
    ],
  },
  {
    id: 'edit_answer',
    keywords: ['أعدّل', 'تعديل', 'تغيير', 'غلط', 'إجابتي', 'edit', 'change', 'wrong', 'modify'],
    allowBeforeSession: false,
    replyAr:
      'يمكنك تعديل أي إجابة أو موضع ألم في أي وقت من خريطة الجسم أو من شاشة تأكيد المعنى، وسيُحفظ الإصدار السابق تلقائيًا مع إشعار الفريق الطبي بوجود تحديث.',
    replyEn:
      'You can edit any answer or pain location anytime from the Body Map or Meaning Confirmation screen. The previous version is preserved and the medical team is notified of the update.',
    actions: [
      {
        type: 'navigate',
        targetScreen: 'confirm',
        labelAr: 'مراجعة وتعديل الإجابات',
        labelEn: 'Review & Edit Answers',
      },
      {
        type: 'navigate',
        targetScreen: 'bodymap',
        labelAr: 'تعديل خريطة الجسم',
        labelEn: 'Edit Body Map',
      },
    ],
  },
  {
    id: 'request_interpreter',
    keywords: ['مترجم', 'لغة إشارة', 'إشارة', 'فيديو', 'interpreter', 'sign language', 'translator'],
    allowBeforeSession: true,
    replyAr:
      'يمكنك طلب مترجم لغة إشارة عن بُعد مباشرة. ستظهر لك حالة الطلب خطوة بخطوة، ويمكنك إلغاؤه في أي لحظة ومتابعة الشرح بالكتابة أو خريطة الجسم.',
    replyEn:
      'You can request a remote sign language interpreter right away. You will see each connection stage clearly, and you can cancel anytime to continue via writing or the body map.',
    actions: [
      {
        type: 'request_interpreter',
        targetScreen: 'notifications',
        labelAr: 'فتح مسار طلب المترجم',
        labelEn: 'Open Interpreter Request',
      },
    ],
  },
  {
    id: 'what_doctor_sees',
    keywords: ['بيشوف الطبيب', 'الطبيب', 'الملخص', 'الممارس', 'see', 'doctor', 'summary', 'practitioner'],
    allowBeforeSession: true,
    replyAr:
      'يرى الطبيب وممرضة الفرز رسم خريطة الجسم نفسه الذي أكّدته (مع سهم الامتداد فقط إذا أكّدت الامتداد، أو علامتين مستقلتين إذا كان الألم منفصلًا)، بالإضافة إلى إجاباتك المؤكدة والنقاط التي ما زالت تحتاج توضيحًا.',
    replyEn:
      'The physician and triage nurse see the exact Body Map you confirmed (with a radiation arrow only if you confirmed spreading, or two independent markers if separate), along with your confirmed answers and any items still needing clarification.',
    actions: [
      {
        type: 'navigate',
        targetScreen: 'confirm',
        labelAr: 'معاينة ملخص الطبيب',
        labelEn: 'Preview Doctor Summary',
      },
      {
        type: 'navigate',
        targetScreen: 'analysis',
        labelAr: 'عرض تحليل الحالة',
        labelEn: 'View Case Analysis',
      },
    ],
  },
  {
    id: 'glossary_terms',
    keywords: ['مصطلح', 'معنى', 'امتداد', 'فرز', 'حساسية', 'radiating', 'triage', 'allergy', 'meaning'],
    allowBeforeSession: true,
    replyAr:
      'شرح مبسّط للمصطلحات: «الفرز» يعني التقييم المبدئي السريع لحالتك عند الوصول. «امتداد الألم» يعني أن الألم بدأ في موضع ثم انتقل أو سار إلى موضع متصل. «ألم منفصل» يعني وجود ألمين مستقلين في مكانين مختلفين.',
    replyEn:
      'Simple term guide: "Triage" means the initial quick assessment when you arrive. "Radiating pain" means pain started in one spot and traveled to another. "Separate pain" means two independent pains in different places.',
    actions: [
      {
        type: 'navigate',
        targetScreen: 'triage',
        labelAr: 'العودة لأسئلة الفرز',
        labelEn: 'Back to Triage Tools',
      },
    ],
  },
];

export const ASSISTANT_QUICK_PROMPTS = [
  {
    id: 'qp_1',
    textAr: 'كيف أحدد مكان الألم؟',
    textEn: 'How do I mark my pain?',
  },
  {
    id: 'qp_2',
    textAr: 'أبغى أعدّل إجابتي',
    textEn: 'I want to edit my answer',
  },
  {
    id: 'qp_3',
    textAr: 'كيف أطلب مترجمًا؟',
    textEn: 'How do I request an interpreter?',
  },
  {
    id: 'qp_4',
    textAr: 'وش بيشوف الطبيب؟',
    textEn: 'What will the doctor see?',
  },
  {
    id: 'qp_5',
    textAr: 'ألمي زاد',
    textEn: 'My pain got worse',
  },
];

export function evaluateAssistantInput(
  input: string,
  lang: Language,
  sessionActive: boolean,
  currentScreen: ScreenId
): AssistantReply {
  const normalized = input.trim().toLowerCase();

  for (const rule of RULES) {
    const matched = rule.keywords.some((kw) => normalized.includes(kw.toLowerCase()));
    if (matched) {
      if (!sessionActive && !rule.allowBeforeSession) {
        return {
          text:
            lang === 'ar'
              ? 'أنت الآن في شاشة البداية قبل فتح جلسة المريض. اختر وسيلة التواصل المناسبة لك أولًا لتبدأ جلستك، وبعدها يمكنك تعديل إجاباتك في أي وقت.'
              : 'You are currently on the start screen before a session is open. Pick a communication method first to begin your session, then you can edit your answers anytime.',
          actions: [
            {
              type: 'navigate',
              targetScreen: 'home',
              labelAr: 'اختيار وسيلة التواصل',
              labelEn: 'Choose Communication Method',
            },
          ],
        };
      }

      const filteredActions = sessionActive
        ? rule.actions
        : rule.actions.filter(
            (a) =>
              a.type === 'request_interpreter' ||
              a.type === 'alert_practitioner' ||
              a.targetScreen === 'home' ||
              a.targetScreen === 'notifications'
          );

      return {
        text: lang === 'ar' ? rule.replyAr : rule.replyEn,
        actions: filteredActions,
      };
    }
  }

  // Fallback: Do NOT guess user intent — offer clear structured options
  const isHomeOnly = !sessionActive || currentScreen === 'home';
  if (isHomeOnly) {
    return {
      text:
        lang === 'ar'
          ? 'لم أتمكن من فهم سؤالك بدقة. في شاشة البداية أستطيع مساعدتك في الأسئلة العامة التالية، أو يمكنك اختيار إحدى الخطوات المباشرة:'
          : 'I could not understand your message clearly. On the start screen I can help with general guidance below, or you can pick one of these direct options:',
      actions: [
        {
          type: 'navigate',
          targetScreen: 'home',
          labelAr: 'ابدأ جلسة التواصل',
          labelEn: 'Start Communication Session',
        },
        {
          type: 'request_interpreter',
          targetScreen: 'notifications',
          labelAr: 'طلب مترجم لغة إشارة',
          labelEn: 'Request Sign Interpreter',
        },
        {
          type: 'alert_practitioner',
          labelAr: 'نبّه الممارس الآن',
          labelEn: 'Alert Practitioner Now',
        },
      ],
    };
  }

  return {
    text:
      lang === 'ar'
        ? 'لم أفهم قصدك بدقة، ولا أريد التخمين. اختر ما تريد فعله الآن من الخيارات الواضحة أدناه:'
        : 'I did not understand your message precisely, and I prefer not to guess. Please choose what you would like to do from the clear options below:',
    actions: [
      {
        type: 'navigate',
        targetScreen: 'bodymap',
        labelAr: 'تحديد أو تعديل موضع الألم',
        labelEn: 'Mark or Edit Pain Location',
      },
      {
        type: 'navigate',
        targetScreen: 'triage',
        labelAr: 'الكتابة أو اختيار بطاقة',
        labelEn: 'Write or Use Picture Cards',
      },
      {
        type: 'request_interpreter',
        targetScreen: 'notifications',
        labelAr: 'طلب مترجم',
        labelEn: 'Request Interpreter',
      },
      {
        type: 'alert_practitioner',
        labelAr: 'نبّه الممارس الآن',
        labelEn: 'Alert Practitioner Now',
      },
    ],
  };
}
