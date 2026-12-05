import { CommunicationMethod, Language, ScreenId } from '../types/session';

export const SCREEN_TITLES: Record<ScreenId, { ar: string; en: string }> = {
  home: { ar: 'جلسة التواصل', en: 'Communication Session' },
  dashboard: { ar: 'لوحة الجلسة', en: 'Session Dashboard' },
  profile: { ar: 'ملفي وتفضيلات التواصل', en: 'Profile & Preferences' },
  triage: { ar: 'التواصل والفرز', en: 'Communication & Triage' },
  bodymap: { ar: 'خريطة الجسم', en: 'Body Map' },
  analysis: { ar: 'تحليل الحالة', en: 'Case Analysis' },
  confirm: { ar: 'ملخص الزيارة', en: 'Visit Summary' },
  assistant: { ar: 'المساعد التفاعلي', en: 'Interactive Assistant' },
  notifications: { ar: 'الإشعارات والمترجم', en: 'Notifications & Interpreter' },
  practitioner: { ar: 'لوحة الممارس الصحي', en: 'Practitioner Dashboard' },
};

export const METHOD_LABELS: Record<
  CommunicationMethod,
  { titleAr: string; titleEn: string; previewAr: string; previewEn: string }
> = {
  sign: {
    titleAr: 'لغة الإشارة السعودية',
    titleEn: 'Saudi Sign Language',
    previewAr: 'أسئلة مرفقة بمقاطع إشارة ونص واضح مع خيار طلب مترجم',
    previewEn: 'Questions with sign video frame, clear text, and interpreter option',
  },
  writing: {
    titleAr: 'الكتابة',
    titleEn: 'Writing',
    previewAr: 'لوحة محادثة حضورية بتمييز واضح بين المريض والممارس',
    previewEn: 'Face-to-face chat board distinguishing patient and practitioner turns',
  },
  cards: {
    titleAr: 'البطاقات المصوّرة',
    titleEn: 'Picture Cards',
    previewAr: 'بطاقات كبيرة واضحة للأعراض الشائعة والحساسية',
    previewEn: 'Large visual symptom & allergy cards for quick selection',
  },
  bodymap: {
    titleAr: 'خريطة الجسم',
    titleEn: 'Body Map',
    previewAr: 'تحديد موضع الألم وتوضيح هل امتد أم منفصل',
    previewEn: 'Pinpoint pain location and clarify radiating vs. separate pain',
  },
};

export interface TriageQuestionDef {
  id: string;
  questionAr: string;
  questionEn: string;
  signGlossAr: string;
  signGlossEn: string;
}

export const TRIAGE_QUESTIONS: TriageQuestionDef[] = [
  {
    id: 'q_main_symptom',
    questionAr: 'ما الذي تشعر به الآن؟ اختر الوصف الأقرب أو حدد على الجسم.',
    questionEn: 'What are you feeling right now? Choose the closest option or mark on the body.',
    signGlossAr: 'تمثيل إشاري: ما الأعراض الرئيسية الآن؟ (ألم / دوخة / غثيان / حساسية)',
    signGlossEn: 'Sign cue: What is your primary symptom now? (Pain / Dizziness / Nausea / Allergy)',
  },
  {
    id: 'q_pain_behavior',
    questionAr: 'إذا كان لديك ألم في أكثر من مكان، هل امتد من موضع لآخر أم تشعر بألم منفصل؟',
    questionEn: 'If pain is in more than one spot, did it spread between them or feel separate?',
    signGlossAr: 'تمثيل إشاري: هل الألم ينتقل من الكتف إلى الذراع أم كل مكان منفصل؟',
    signGlossEn: 'Sign cue: Does pain travel from one spot to another or stay separate?',
  },
  {
    id: 'q_allergy',
    questionAr: 'هل سبق أن أصبت بحساسية من دواء أو طعام؟',
    questionEn: 'Have you ever had an allergic reaction to a medication or food?',
    signGlossAr: 'تمثيل إشاري: هل لديك حساسية من أي دواء؟',
    signGlossEn: 'Sign cue: Do you have any medication or food allergy?',
  },
];

export const PICTURE_CARD_OPTIONS: Array<{
  id: string;
  questionScope: 'all' | 'q_allergy';
  labelAr: string;
  labelEn: string;
  subAr: string;
  subEn: string;
  opensBodyMap?: boolean;
}> = [
  {
    id: 'card_pain',
    questionScope: 'all',
    labelAr: 'ألم',
    labelEn: 'Pain',
    subAr: 'تحديد الموضع والامتداد على خريطة الجسم',
    subEn: 'Mark location and spread on Body Map',
    opensBodyMap: true,
  },
  {
    id: 'card_dizziness',
    questionScope: 'all',
    labelAr: 'دوخة أو عدم اتزان',
    labelEn: 'Dizziness',
    subAr: 'شعور بالدوار عند الوقوف أو الحركة',
    subEn: 'Lightheadedness when standing or moving',
  },
  {
    id: 'card_nausea',
    questionScope: 'all',
    labelAr: 'غثيان',
    labelEn: 'Nausea',
    subAr: 'رغبة في التقيؤ أو انزعاج في المعدة',
    subEn: 'Feeling sick to stomach',
  },
  {
    id: 'card_allergy_unknown',
    questionScope: 'all',
    labelAr: 'حساسية دوائية',
    labelEn: 'Drug Allergy',
    subAr: 'سبق أن تحسست من دواء، وما أعرف اسمه',
    subEn: 'I had a reaction to a medication before, and I do not know its name',
  },
  {
    id: 'card_breathing',
    questionScope: 'all',
    labelAr: 'ضيق تنفس',
    labelEn: 'Shortness of Breath',
    subAr: 'صعوبة أو ثقل عند أخذ النفس',
    subEn: 'Difficulty or heaviness breathing',
  },
  {
    id: 'card_other',
    questionScope: 'all',
    labelAr: 'وصف آخر',
    labelEn: 'Other Description',
    subAr: 'أبغى أشرح بطريقتي بالكتابة أو الإشارة',
    subEn: 'I want to explain in my own way by writing or sign',
  },
];

export function t(lang: Language, ar: string, en: string): string {
  return lang === 'ar' ? ar : en;
}
