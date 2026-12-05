import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  AllergyEntry,
  AllergyStatus,
  AppNotification,
  AssistantMessage,
  BodyRegionId,
  ChatTurn,
  ClarificationPrompt,
  CommunicationMethod,
  HelpAlertStatus,
  InterpreterStatus,
  Language,
  PainPrecisionLevel,
  PainRelation,
  PainSelectionMode,
  PatientCase,
  PractitionerNote,
  ScreenId,
  SimulationFlags,
  SleepNote,
  SummaryConfirmationItem,
  SummaryVersion,
  TextScale,
  ThemeMode,
  TimelineEntry,
  TriageAnswer,
} from '../types/session';
import { getRegionMeta, resolveDisplayedRegionId } from '../data/bodyRegions';
import { INITIAL_GENERAL_NOTIFICATIONS, SYNTHETIC_PRACTITIONER_CASES } from '../data/mockCases';
import { evaluateAssistantInput } from '../services/assistantEngine';

function nowTimeStr(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 5);
}

function generateVisitNumber(): string {
  return 'ER-2026-0418';
}

interface SessionContextValue {
  // Device-level persistent preferences
  language: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  textScale: TextScale;
  setTextScale: (scale: TextScale) => void;
  reduceMotion: boolean;
  setReduceMotion: (val: boolean) => void;

  // Navigation & mode
  currentScreen: ScreenId;
  navigateTo: (screen: ScreenId, options?: { fromAssistant?: boolean }) => void;
  returnFromAssistant: () => void;
  lastNonAssistantScreen: ScreenId;
  practitionerMode: boolean;
  enterPractitionerMode: () => void;
  exitPractitionerModeToPatient: () => void;
  tabletLockedForPatient: boolean;

  // Active patient session
  sessionActive: boolean;
  startSessionWithMethod: (method: CommunicationMethod) => void;
  endSessionAndClear: () => void;
  visitNumber: string;
  patientDisplayName: string;
  setPatientDisplayName: (name: string) => void;
  preferredMethod: CommunicationMethod;
  setPreferredMethod: (method: CommunicationMethod) => void;
  lastUpdated: string;
  sessionStageAr: string;
  sessionStageEn: string;

  // Body Map & Pain state
  painStartRegion: BodyRegionId | null;
  painCurrentRegion: BodyRegionId | null;
  painRelation: PainRelation;
  painPrecision: PainPrecisionLevel;
  setPainPrecision: (level: PainPrecisionLevel) => void;
  painSelectionMode: PainSelectionMode;
  setPainSelectionMode: (mode: PainSelectionMode) => void;
  painOnsetTimeAr: string;
  painOnsetTimeEn: string;
  setPainOnsetTime: (ar: string, en: string) => void;
  painSeverity: number | null;
  setPainSeverity: (val: number | null) => void;
  painDescription: string;
  setPainDescription: (desc: string) => void;
  painLocationConfirmed: boolean;
  selectBodyRegion: (region: BodyRegionId, targetSlot?: 'start' | 'current' | 'auto') => void;
  undoBodySelection: () => void;
  clearBodySelection: () => void;
  setPainRelation: (relation: PainRelation) => void;
  addBodyTimelineSnapshot: () => void;
  bodyMapReturnScreen: ScreenId | null;
  openBodyMapFromTriage: () => void;
  completeBodyMapStep: (nextScreen: ScreenId) => void;

  // Sleep optional notes
  sleepNotes: SleepNote[];
  addSleepNote: (durationHours: string, qualityAr: string, qualityEn: string) => void;

  // Profile & Allergies & Sehhaty simulation
  allergyStatus: AllergyStatus;
  setAllergyStatus: (status: AllergyStatus) => void;
  allergies: AllergyEntry[];
  addPatientAllergy: (labelAr: string, labelEn: string) => void;
  markAllergyReviewedByPractitioner: (id: string) => void;
  sehhatySharedIds: string[];
  sehhatyConfirmed: boolean;
  confirmSehhatyShare: (selectedIds: string[]) => void;

  // Triage tools
  triageStepIndex: number;
  setTriageStepIndex: (idx: number) => void;
  triageAnswers: TriageAnswer[];
  submitTriageAnswer: (answer: Omit<TriageAnswer, 'timestamp' | 'source'>) => void;
  chatMessages: ChatTurn[];
  chatActiveRole: 'patient' | 'practitioner';
  setChatActiveRole: (role: 'patient' | 'practitioner') => void;
  sendChatMessage: (text: string) => void;

  // Confirmation & Summary versions
  confirmationStatuses: Record<string, 'correct' | 'edit' | 'uncertain'>;
  setConfirmationItemStatus: (id: string, status: 'correct' | 'edit' | 'uncertain') => void;
  summaryVersions: SummaryVersion[];
  confirmAndDeliverSummary: () => { ok: boolean; error?: string };
  practitionerReviewedVersion: number | null;
  hasUpdateAfterReview: boolean;

  // Notifications & Interpreter & Help Alert
  notifications: AppNotification[];
  unreadNotificationsCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  interpreterStatus: InterpreterStatus;
  startInterpreterRequest: () => void;
  cancelInterpreterRequest: () => void;
  retryInterpreterRequest: () => void;
  helpAlertStatus: HelpAlertStatus;
  triggerHelpAlert: () => void;
  acknowledgeHelpAlert: () => void;

  // Assistant
  assistantMessages: AssistantMessage[];
  sendAssistantMessage: (text: string) => void;

  // Practitioner Dashboard & Cases
  allCases: PatientCase[];
  selectedCaseId: string;
  setSelectedCaseId: (id: string) => void;
  practitionerNotes: PractitionerNote[];
  addPractitionerNote: (text: string) => void;
  clarificationPrompts: ClarificationPrompt[];
  requestPatientClarification: (promptAr: string, promptEn: string) => void;
  resolveClarificationPrompt: (id: string) => void;
  markCaseReviewedByPractitioner: (caseId: string) => void;

  // Simulation / Loading states
  isLoadingAction: boolean;
  simulationFlags: SimulationFlags;
  setSimulationFlags: React.Dispatch<React.SetStateAction<SimulationFlags>>;
  timeline: TimelineEntry[];
}

const SessionContext = createContext<SessionContextValue | null>(null);

export const SessionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Device preferences (survive session reset)
  const [language, setLanguageState] = useState<Language>('ar');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [textScale, setTextScale] = useState<TextScale>('normal');
  const [reduceMotion, setReduceMotionState] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      const saved = window.localStorage.getItem('comm_session_reduce_motion');
      if (saved === 'true' || saved === 'false') {
        const val = saved === 'true';
        document.documentElement.classList.toggle('reduce-motion', val);
        if (!val) {
          document.documentElement.setAttribute('data-motion-override', 'active');
        }
        return val;
      }
    } catch {
      // Ignore storage access restrictions
    }
    const osPrefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.documentElement.classList.toggle('reduce-motion', osPrefersReduced);
    return osPrefersReduced;
  });

  const setReduceMotion = (reduce: boolean) => {
    setReduceMotionState(reduce);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('comm_session_reduce_motion', String(reduce));
      } catch {
        // Ignore storage errors
      }
      if (!reduce) {
        document.documentElement.setAttribute('data-motion-override', 'active');
      } else {
        document.documentElement.removeAttribute('data-motion-override');
      }
    }
  };

  // Sync HTML attributes for RTL/LTR, fonts, dark mode, text scale, reduced motion
  useEffect(() => {
    const html = document.documentElement;
    html.lang = language;
    html.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-text-scale', textScale);
  }, [textScale]);

  useEffect(() => {
    const html = document.documentElement;
    if (reduceMotion) {
      html.classList.add('reduce-motion');
    } else {
      html.classList.remove('reduce-motion');
    }
  }, [reduceMotion]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleOsChange = (e: MediaQueryListEvent) => {
      try {
        if (window.localStorage.getItem('comm_session_reduce_motion') === null) {
          setReduceMotionState(e.matches);
        }
      } catch {
        setReduceMotionState(e.matches);
      }
    };
    mq.addEventListener('change', handleOsChange);
    return () => mq.removeEventListener('change', handleOsChange);
  }, []);

  // Simulation & loading state
  const [isLoadingAction, setIsLoadingAction] = useState(false);
  const [simulationFlags, setSimulationFlags] = useState<SimulationFlags>({
    offline: false,
    videoConnectFail: false,
    helpSendFail: false,
  });

  // Navigation & mode
  const [currentScreen, setCurrentScreen] = useState<ScreenId>('home');
  const [lastNonAssistantScreen, setLastNonAssistantScreen] = useState<ScreenId>('home');
  const [practitionerMode, setPractitionerMode] = useState(false);
  const [tabletLockedForPatient, setTabletLockedForPatient] = useState(true);
  const [bodyMapReturnScreen, setBodyMapReturnScreen] = useState<ScreenId | null>(null);

  // Patient session state
  const [sessionActive, setSessionActive] = useState(false);
  const [visitNumber] = useState(generateVisitNumber);
  const [patientDisplayName, setPatientDisplayName] = useState('نورة (اسم تجريبي)');
  const [preferredMethod, setPreferredMethod] = useState<CommunicationMethod>('sign');
  const [lastUpdated, setLastUpdated] = useState(nowTimeStr());

  // Body Map & Pain state
  const [painStartRegion, setPainStartRegion] = useState<BodyRegionId | null>(null);
  const [painCurrentRegion, setPainCurrentRegion] = useState<BodyRegionId | null>(null);
  const [selectionHistory, setSelectionHistory] = useState<
    Array<{ start: BodyRegionId | null; current: BodyRegionId | null; relation: PainRelation }>
  >([]);
  const [painRelation, setPainRelationState] = useState<PainRelation>(null);
  const [painPrecision, setPainPrecision] = useState<PainPrecisionLevel>('general');
  const [painSelectionMode, setPainSelectionMode] = useState<PainSelectionMode>('area');
  const [painOnsetTimeAr, setPainOnsetTimeAr] = useState('قبل ساعتين تقريبًا');
  const [painOnsetTimeEn, setPainOnsetTimeEn] = useState('About 2 hours ago');
  const [painSeverity, setPainSeverity] = useState<number | null>(null);
  const [painDescription, setPainDescription] = useState('');
  const [painLocationConfirmed, setPainLocationConfirmed] = useState(false);
  const [sleepNotes, setSleepNotes] = useState<SleepNote[]>([]);

  // Timeline
  const [timeline, setTimeline] = useState<TimelineEntry[]>([]);

  // Profile / Allergies / Sehhaty
  const [allergyStatus, setAllergyStatusState] = useState<AllergyStatus>('unanswered');
  const [allergies, setAllergies] = useState<AllergyEntry[]>([]);
  const [sehhatySharedIds, setSehhatySharedIds] = useState<string[]>([]);
  const [sehhatyConfirmed, setSehhatyConfirmed] = useState(false);

  // Triage tools
  const [triageStepIndex, setTriageStepIndex] = useState(0);
  const [triageAnswers, setTriageAnswers] = useState<TriageAnswer[]>([]);
  const [chatActiveRole, setChatActiveRole] = useState<'patient' | 'practitioner'>('patient');
  const [chatMessages, setChatMessages] = useState<ChatTurn[]>([
    {
      id: 'chat_init_1',
      role: 'practitioner',
      text: 'أهلًا بك في قسم الطوارئ. يمكنك الكتابة هنا لتوضيح ما تشعرين به.',
      timestamp: '04:55',
    },
  ]);

  // Confirmation & Summary versions
  const [confirmationStatuses, setConfirmationStatuses] = useState<
    Record<string, 'correct' | 'edit' | 'uncertain'>
  >({
    pain_location: 'correct',
    pain_relation: 'correct',
    allergy_status: 'uncertain',
  });
  const [summaryVersions, setSummaryVersions] = useState<SummaryVersion[]>([]);
  const [practitionerReviewedVersion, setPractitionerReviewedVersion] = useState<number | null>(null);
  const [hasUpdateAfterReview, setHasUpdateAfterReview] = useState(false);

  // Notifications, Interpreter, Help Alert
  const [notifications, setNotifications] = useState<AppNotification[]>(INITIAL_GENERAL_NOTIFICATIONS);
  const [interpreterStatus, setInterpreterStatus] = useState<InterpreterStatus>('idle');
  const [helpAlertStatus, setHelpAlertStatus] = useState<HelpAlertStatus>('idle');

  // Practitioner notes & Clarification requests
  const [practitionerNotes, setPractitionerNotes] = useState<PractitionerNote[]>([]);
  const [clarificationPrompts, setClarificationPrompts] = useState<ClarificationPrompt[]>([]);
  const [externalCases, setExternalCases] = useState<PatientCase[]>(SYNTHETIC_PRACTITIONER_CASES);
  const [selectedCaseId, setSelectedCaseId] = useState<string>('live_current_session');

  // Assistant messages
  const [assistantMessages, setAssistantMessages] = useState<AssistantMessage[]>([
    {
      id: 'ast_welcome',
      sender: 'assistant',
      text: 'مرحبًا. أنا هنا لمساعدتك في استخدام «جلسة التواصل» وشرح المصطلحات المبسّطة، أو لتنبيه الفريق الطبي عند الحاجة.',
      timestamp: nowTimeStr(),
    },
  ]);

  const setLanguage = (lang: Language) => setLanguageState(lang);
  const toggleLanguage = () => setLanguageState((prev) => (prev === 'ar' ? 'en' : 'ar'));
  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const pushNotification = (notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
    setNotifications((prev) => [
      {
        ...notif,
        id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        timestamp: nowTimeStr(),
        read: false,
      },
      ...prev,
    ]);
  };

  const navigateTo = (screen: ScreenId, options?: { fromAssistant?: boolean }) => {
    if (screen === 'practitioner' && tabletLockedForPatient && !practitionerMode) {
      // Allow entering practitioner mode via practitioner portal button
      setPractitionerMode(true);
      setTabletLockedForPatient(false);
    }
    if (screen !== 'assistant' && !options?.fromAssistant) {
      setLastNonAssistantScreen(screen);
    } else if (screen === 'assistant' && currentScreen !== 'assistant') {
      setLastNonAssistantScreen(currentScreen);
    }
    setCurrentScreen(screen);
  };

  const returnFromAssistant = () => {
    setCurrentScreen(lastNonAssistantScreen === 'assistant' ? 'dashboard' : lastNonAssistantScreen);
  };

  const enterPractitionerMode = () => {
    setPractitionerMode(true);
    setTabletLockedForPatient(false);
    setSelectedCaseId('live_current_session');
    setCurrentScreen('practitioner');
  };

  const exitPractitionerModeToPatient = () => {
    setPractitionerMode(false);
    setTabletLockedForPatient(true);
    setCurrentScreen(sessionActive ? 'dashboard' : 'home');
  };

  const startSessionWithMethod = (method: CommunicationMethod) => {
    setSessionActive(true);
    setPreferredMethod(method);
    setLastUpdated(nowTimeStr());
    setTabletLockedForPatient(true);
    setPractitionerMode(false);

    if (timeline.length === 0) {
      setTimeline([
        {
          id: `tl_start_${Date.now()}`,
          timestamp: nowTimeStr(),
          kind: 'triage_answer',
          titleAr: 'بدء جلسة التواصل',
          titleEn: 'Communication Session Started',
          detailAr: `بدأت الجلسة باستخدام وسيلة: ${
            method === 'sign'
              ? 'لغة الإشارة السعودية'
              : method === 'writing'
              ? 'الكتابة'
              : method === 'cards'
              ? 'البطاقات المصوّرة'
              : 'خريطة الجسم'
          }`,
          detailEn: `Session started using: ${method}`,
          source: 'patient',
        },
      ]);
    }

    if (method === 'bodymap') {
      setCurrentScreen('bodymap');
      setLastNonAssistantScreen('bodymap');
    } else {
      setCurrentScreen('triage');
      setLastNonAssistantScreen('triage');
    }
  };

  const endSessionAndClear = () => {
    // Clear patient-specific session data while keeping device preferences (language, theme, textScale, reduceMotion)
    setSessionActive(false);
    setPractitionerMode(false);
    setTabletLockedForPatient(true);
    setPatientDisplayName('نورة (اسم تجريبي)');
    setPreferredMethod('sign');
    setPainStartRegion(null);
    setPainCurrentRegion(null);
    setSelectionHistory([]);
    setPainRelationState(null);
    setPainPrecision('general');
    setPainSeverity(null);
    setPainDescription('');
    setPainLocationConfirmed(false);
    setSleepNotes([]);
    setTimeline([]);
    setAllergyStatusState('unanswered');
    setAllergies([]);
    setSehhatySharedIds([]);
    setSehhatyConfirmed(false);
    setTriageStepIndex(0);
    setTriageAnswers([]);
    setChatMessages([
      {
        id: 'chat_reset_1',
        role: 'practitioner',
        text: 'أهلًا بك في قسم الطوارئ. يمكنك الكتابة هنا لتوضيح ما تشعرين به.',
        timestamp: nowTimeStr(),
      },
    ]);
    setSummaryVersions([]);
    setPractitionerReviewedVersion(null);
    setHasUpdateAfterReview(false);
    setNotifications(INITIAL_GENERAL_NOTIFICATIONS);
    setInterpreterStatus('idle');
    setHelpAlertStatus('idle');
    setPractitionerNotes([]);
    setClarificationPrompts([]);
    setBodyMapReturnScreen(null);
    setCurrentScreen('home');
    setLastNonAssistantScreen('home');
  };

  const flagUpdateIfReviewed = () => {
    if (practitionerReviewedVersion !== null && summaryVersions.length >= practitionerReviewedVersion) {
      setHasUpdateAfterReview(true);
      pushNotification({
        titleAr: 'يوجد تحديث بعد مراجعة الممارس',
        titleEn: 'Update available after practitioner review',
        bodyAr: 'قامت المراجعة بتحديث وصف الأعراض أو خريطة الجسم بعد مراجعة الإصدار السابق.',
        bodyEn: 'Patient updated symptom details or body map after prior review.',
        priority: 'high',
        targetScreen: 'practitioner',
        requiresActiveSession: true,
      });
    }
  };

  const selectBodyRegion = (region: BodyRegionId, targetSlot: 'start' | 'current' | 'auto' = 'auto') => {
    setSelectionHistory((prev) => [
      ...prev,
      { start: painStartRegion, current: painCurrentRegion, relation: painRelation },
    ]);
    setPainLocationConfirmed(false);
    setLastUpdated(nowTimeStr());

    if (targetSlot === 'start') {
      setPainStartRegion(region);
      if (painCurrentRegion === region) {
        setPainRelationState(null);
      }
    } else if (targetSlot === 'current') {
      setPainCurrentRegion(region);
      if (!painStartRegion) {
        setPainStartRegion(region);
      }
    } else {
      const selectedMeta = getRegionMeta(region, painPrecision);
      const startUnrefinedInDetailed =
        painPrecision === 'detailed' &&
        Boolean(painStartRegion) &&
        resolveDisplayedRegionId(painStartRegion, 'detailed') === null;
      const currentUnrefinedInDetailed =
        painPrecision === 'detailed' &&
        Boolean(painCurrentRegion) &&
        resolveDisplayedRegionId(painCurrentRegion, 'detailed') === null;

      if (!painStartRegion) {
        setPainStartRegion(region);
      } else if (
        startUnrefinedInDetailed &&
        (!painCurrentRegion || selectedMeta?.parentId === painStartRegion)
      ) {
        setPainStartRegion(region);
      } else if (
        currentUnrefinedInDetailed &&
        selectedMeta?.parentId === painCurrentRegion
      ) {
        setPainCurrentRegion(region);
      } else if (!painCurrentRegion || painCurrentRegion === painStartRegion) {
        if (region !== painStartRegion) {
          setPainCurrentRegion(region);
        }
      } else {
        setPainCurrentRegion(region);
      }
    }

    flagUpdateIfReviewed();
  };

  const undoBodySelection = () => {
    if (selectionHistory.length === 0) return;
    const prev = selectionHistory[selectionHistory.length - 1];
    setPainStartRegion(prev.start);
    setPainCurrentRegion(prev.current);
    setPainRelationState(prev.relation);
    setSelectionHistory((h) => h.slice(0, -1));
    setLastUpdated(nowTimeStr());
  };

  const clearBodySelection = () => {
    setSelectionHistory((prev) => [
      ...prev,
      { start: painStartRegion, current: painCurrentRegion, relation: painRelation },
    ]);
    setPainStartRegion(null);
    setPainCurrentRegion(null);
    setPainRelationState(null);
    setPainLocationConfirmed(false);
    setLastUpdated(nowTimeStr());
  };

  const setPainRelation = (relation: PainRelation) => {
    setPainRelationState(relation);
    setLastUpdated(nowTimeStr());
    if (relation === 'radiating') {
      setConfirmationStatuses((prev) => ({ ...prev, pain_relation: 'correct' }));
    } else if (relation === 'separate') {
      setConfirmationStatuses((prev) => ({ ...prev, pain_relation: 'correct' }));
    } else if (relation === 'uncertain') {
      setConfirmationStatuses((prev) => ({ ...prev, pain_relation: 'uncertain' }));
    }
    flagUpdateIfReviewed();
  };

  const setPainOnsetTime = (ar: string, en: string) => {
    setPainOnsetTimeAr(ar);
    setPainOnsetTimeEn(en);
    setLastUpdated(nowTimeStr());
  };

  const addBodyTimelineSnapshot = () => {
    const startMeta = getRegionMeta(painStartRegion);
    const currMeta = getRegionMeta(painCurrentRegion);
    const time = nowTimeStr();
    setLastUpdated(time);

    let detailAr = 'لم يتم تحديد موضع بعد';
    let detailEn = 'No location marked yet';

    if (startMeta && currMeta && startMeta.id !== currMeta.id) {
      if (painRelation === 'radiating') {
        detailAr = `بدأ الألم في ${startMeta.fullLabelAr} وامتد إلى ${currMeta.fullLabelAr}. ${painDescription || ''}`.trim();
        detailEn = `Pain started in ${startMeta.fullLabelEn} and radiated to ${currMeta.fullLabelEn}. ${painDescription || ''}`.trim();
      } else if (painRelation === 'separate') {
        detailAr = `ألم منفصل في ${startMeta.fullLabelAr} وألم مستقل في ${currMeta.fullLabelAr}. ${painDescription || ''}`.trim();
        detailEn = `Separate pain in ${startMeta.fullLabelEn} and independent pain in ${currMeta.fullLabelEn}. ${painDescription || ''}`.trim();
      } else {
        detailAr = `موضعان محددان (${startMeta.fullLabelAr}، ${currMeta.fullLabelAr}) — العلاقة غير مؤكدة بعد.`;
        detailEn = `Two spots marked (${startMeta.fullLabelEn}, ${currMeta.fullLabelEn}) — relation pending confirmation.`;
      }
    } else if (startMeta) {
      detailAr = `الموضع المحدد: ${startMeta.fullLabelAr}. ${painDescription || ''}`.trim();
      detailEn = `Marked location: ${startMeta.fullLabelEn}. ${painDescription || ''}`.trim();
    }

    setTimeline((prev) => [
      ...prev,
      {
        id: `tl_pain_${Date.now()}`,
        timestamp: time,
        kind: 'pain_update',
        titleAr: 'تحديث وصف موضع الألم',
        titleEn: 'Pain Location Update',
        detailAr,
        detailEn,
        source: 'patient',
        startRegion: painStartRegion,
        currentRegion: painCurrentRegion,
        relation: painRelation,
        precisionLevel: painPrecision,
      },
    ]);

    pushNotification({
      titleAr: 'وصل تحديث لوصف الأعراض',
      titleEn: 'Symptom description update recorded',
      bodyAr: detailAr,
      bodyEn: detailEn,
      priority: 'medium',
      targetScreen: 'analysis',
      requiresActiveSession: true,
    });

    flagUpdateIfReviewed();
  };

  const openBodyMapFromTriage = () => {
    setBodyMapReturnScreen('triage');
    setCurrentScreen('bodymap');
  };

  const completeBodyMapStep = (nextScreen: ScreenId) => {
    if (painStartRegion) {
      addBodyTimelineSnapshot();
      const unresolvedTwoSpot =
        Boolean(painCurrentRegion) &&
        painCurrentRegion !== painStartRegion &&
        (!painRelation || painRelation === 'uncertain');
      setPainLocationConfirmed(!unresolvedTwoSpot);
      setConfirmationStatuses((prev) => ({
        ...prev,
        pain_location: unresolvedTwoSpot ? 'uncertain' : 'correct',
      }));
    }
    if (bodyMapReturnScreen === 'triage' && nextScreen === 'triage') {
      const startMeta = getRegionMeta(painStartRegion);
      const currMeta = getRegionMeta(painCurrentRegion);
      if (startMeta) {
        const answerAr =
          currMeta && currMeta.id !== startMeta.id
            ? painRelation === 'radiating'
              ? `بدأ في ${startMeta.fullLabelAr} وامتد إلى ${currMeta.fullLabelAr}`
              : painRelation === 'separate'
              ? `ألم منفصل في ${startMeta.fullLabelAr} و${currMeta.fullLabelAr}`
              : `تحديد ${startMeta.fullLabelAr} و${currMeta.fullLabelAr} (غير متأكد من الامتداد)`
            : `تحديد موضع: ${startMeta.fullLabelAr}`;
        const answerEn =
          currMeta && currMeta.id !== startMeta.id
            ? painRelation === 'radiating'
              ? `Started in ${startMeta.fullLabelEn} and spread to ${currMeta.fullLabelEn}`
              : painRelation === 'separate'
              ? `Separate pain in ${startMeta.fullLabelEn} and ${currMeta.fullLabelEn}`
              : `Marked ${startMeta.fullLabelEn} and ${currMeta.fullLabelEn} (spread uncertain)`
            : `Marked location: ${startMeta.fullLabelEn}`;

        submitTriageAnswer({
          questionId: 'q_main_symptom',
          questionAr: 'ما الذي تشعر به الآن؟',
          questionEn: 'What are you feeling right now?',
          answerAr,
          answerEn,
          status: painRelation === 'uncertain' ? 'uncertain' : 'confirmed',
          mode: 'bodymap',
        });
      }
      setBodyMapReturnScreen(null);
      setCurrentScreen('triage');
      return;
    }
    setBodyMapReturnScreen(null);
    setCurrentScreen(nextScreen);
  };

  const addSleepNote = (durationHours: string, qualityAr: string, qualityEn: string) => {
    const note: SleepNote = {
      id: `sleep_${Date.now()}`,
      durationHours,
      qualityAr,
      qualityEn,
      timestamp: nowTimeStr(),
    };
    setSleepNotes((prev) => [...prev, note]);
    setLastUpdated(nowTimeStr());
  };

  const setAllergyStatus = (status: AllergyStatus) => {
    setAllergyStatusState(status);
    setLastUpdated(nowTimeStr());
    setConfirmationStatuses((prev) => ({
      ...prev,
      allergy_status: status === 'unanswered' ? 'uncertain' : 'correct',
    }));
  };

  const addPatientAllergy = (labelAr: string, labelEn: string) => {
    setAllergyStatusState('has_allergy');
    setAllergies((prev) => [
      ...prev,
      {
        id: `alg_${Date.now()}`,
        labelAr,
        labelEn,
        source: 'patient',
        reviewedByPractitioner: false,
        timestamp: nowTimeStr(),
      },
    ]);
    setConfirmationStatuses((prev) => ({ ...prev, allergy_status: 'correct' }));
    setLastUpdated(nowTimeStr());
    flagUpdateIfReviewed();
  };

  const markAllergyReviewedByPractitioner = (id: string) => {
    setAllergies((prev) =>
      prev.map((a) => (a.id === id ? { ...a, reviewedByPractitioner: true } : a))
    );
  };

  const confirmSehhatyShare = (selectedIds: string[]) => {
    setSehhatySharedIds(selectedIds);
    setSehhatyConfirmed(true);
    setLastUpdated(nowTimeStr());
    setTimeline((prev) => [
      ...prev,
      {
        id: `tl_sehhaty_${Date.now()}`,
        timestamp: nowTimeStr(),
        kind: 'allergy_update',
        titleAr: 'مشاركة بيانات تجريبية من صحتي',
        titleEn: 'Shared Synthetic Sehhaty Data',
        detailAr: `وافقت المراجعة على مشاركة ${selectedIds.length} بنود تجريبية مع الفريق الطبي.`,
        detailEn: `Patient approved sharing ${selectedIds.length} synthetic items with team.`,
        source: 'patient',
      },
    ]);
  };

  const submitTriageAnswer = (answer: Omit<TriageAnswer, 'timestamp' | 'source'>) => {
    const time = nowTimeStr();
    const fullAnswer: TriageAnswer = {
      ...answer,
      timestamp: time,
      source: 'patient',
    };
    setTriageAnswers((prev) => {
      const idx = prev.findIndex((a) => a.questionId === answer.questionId);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = fullAnswer;
        return copy;
      }
      return [...prev, fullAnswer];
    });
    setLastUpdated(time);
    setTimeline((prev) => [
      ...prev,
      {
        id: `tl_tr_${Date.now()}`,
        timestamp: time,
        kind: 'triage_answer',
        titleAr: 'إجابة في أداة الفرز',
        titleEn: 'Triage Tool Response',
        detailAr: `${answer.questionAr} ← ${answer.answerAr}`,
        detailEn: `${answer.questionEn} -> ${answer.answerEn}`,
        source: 'patient',
      },
    ]);
    flagUpdateIfReviewed();
  };

  const sendChatMessage = (text: string) => {
    if (!text.trim()) return;
    const msg: ChatTurn = {
      id: `chat_${Date.now()}`,
      role: chatActiveRole,
      text: text.trim(),
      timestamp: nowTimeStr(),
    };
    setChatMessages((prev) => [...prev, msg]);
    setLastUpdated(nowTimeStr());
  };

  const setConfirmationItemStatus = (id: string, status: 'correct' | 'edit' | 'uncertain') => {
    setConfirmationStatuses((prev) => ({ ...prev, [id]: status }));
    if (id === 'pain_location') {
      setPainLocationConfirmed(status === 'correct');
    }
  };

  const confirmAndDeliverSummary = (): { ok: boolean; error?: string } => {
    if (simulationFlags.offline) {
      return {
        ok: false,
        error:
          language === 'ar'
            ? 'تعذّر تسليم الملخص لعدم توفر الاتصال بالشبكة المحلية. يمكنك إعادة المحاولة أو إظهار الشاشة مباشرة للممارس الموجود.'
            : 'Failed to deliver summary due to offline network state. You can retry or show the screen directly to the practitioner beside you.',
      };
    }

    const startMeta = getRegionMeta(painStartRegion);
    const currMeta = getRegionMeta(painCurrentRegion);
    const nextVersionNumber = summaryVersions.length + 1;
    const time = nowTimeStr();

    let painTextAr = 'لم يُحدد موضع الألم بعد';
    let painTextEn = 'Pain location not marked yet';
    if (startMeta && currMeta && startMeta.id !== currMeta.id) {
      if (painRelation === 'radiating') {
        painTextAr = `بدأ في ${startMeta.fullLabelAr} وامتد إلى ${currMeta.fullLabelAr}`;
        painTextEn = `Started in ${startMeta.fullLabelEn} and radiated to ${currMeta.fullLabelEn}`;
      } else if (painRelation === 'separate') {
        painTextAr = `ألم منفصل في ${startMeta.fullLabelAr} وألم مستقل في ${currMeta.fullLabelAr}`;
        painTextEn = `Separate pain in ${startMeta.fullLabelEn} and independent pain in ${currMeta.fullLabelEn}`;
      } else {
        painTextAr = `موضعان: ${startMeta.fullLabelAr} و${currMeta.fullLabelAr} (العلاقة غير مؤكدة)`;
        painTextEn = `Two spots: ${startMeta.fullLabelEn} & ${currMeta.fullLabelEn} (relation uncertain)`;
      }
    } else if (startMeta) {
      painTextAr = `الموضع المحدد: ${startMeta.fullLabelAr}`;
      painTextEn = `Marked location: ${startMeta.fullLabelEn}`;
    }

    const items: SummaryConfirmationItem[] = [
      {
        id: 'pain_location',
        labelAr: 'موضع الألم ومساره',
        labelEn: 'Pain Location & Pattern',
        valueAr: painTextAr,
        valueEn: painTextEn,
        status: confirmationStatuses.pain_location || 'correct',
      },
      {
        id: 'pain_onset',
        labelAr: 'بداية الأعراض',
        labelEn: 'Symptom Onset',
        valueAr: painOnsetTimeAr,
        valueEn: painOnsetTimeEn,
        status: confirmationStatuses.pain_onset || 'correct',
      },
      {
        id: 'allergy_status',
        labelAr: 'الحساسية الدوائية',
        labelEn: 'Allergy Status',
        valueAr:
          allergyStatus === 'none_known'
            ? 'لا توجد حساسية معروفة (إفادة المريض)'
            : allergyStatus === 'has_allergy'
            ? allergies.map((a) => a.labelAr).join('، ') || 'توجد حساسية مسجلة'
            : 'لم تتم الإجابة بعد',
        valueEn:
          allergyStatus === 'none_known'
            ? 'No known allergies (patient-reported)'
            : allergyStatus === 'has_allergy'
            ? allergies.map((a) => a.labelEn).join(', ') || 'Allergy recorded'
            : 'Not answered yet',
        status:
          allergyStatus === 'unanswered'
            ? 'uncertain'
            : confirmationStatuses.allergy_status || 'correct',
      },
    ];

    const unresolvedAr: string[] = [];
    const unresolvedEn: string[] = [];
    if (!painStartRegion) {
      unresolvedAr.push('لم يتم تحديد موضع الألم على خريطة الجسم');
      unresolvedEn.push('Pain location not marked on body map');
    }
    if (painStartRegion && painCurrentRegion && painStartRegion !== painCurrentRegion && (!painRelation || painRelation === 'uncertain')) {
      unresolvedAr.push('توضيح هل الألم امتد بين الموضعين أم ألم منفصل');
      unresolvedEn.push('Clarify whether pain radiated between spots or feels separate');
    }
    if (allergyStatus === 'unanswered') {
      unresolvedAr.push('التأكد من وجود حساسية دوائية');
      unresolvedEn.push('Confirm medication allergy history');
    }
    items.forEach((it) => {
      if (it.status !== 'correct' && !unresolvedAr.includes(it.labelAr)) {
        unresolvedAr.push(`يحتاج مراجعة: ${it.labelAr}`);
        unresolvedEn.push(`Needs review: ${it.labelEn}`);
      }
    });

    const newVer: SummaryVersion = {
      version: nextVersionNumber,
      createdAt: time,
      startRegion: painStartRegion,
      currentRegion: painCurrentRegion,
      painRelation,
      precisionLevel: painPrecision,
      onsetTimeAr: painOnsetTimeAr,
      onsetTimeEn: painOnsetTimeEn,
      description: painDescription,
      confirmedItems: items,
      unresolvedItemsAr: unresolvedAr,
      unresolvedItemsEn: unresolvedEn,
      reviewedByPractitioner: false,
    };

    setSummaryVersions((prev) => [...prev, newVer]);
    if (painStartRegion) {
      setPainLocationConfirmed(true);
    }
    setLastUpdated(time);

    const updatedAfter =
      practitionerReviewedVersion !== null && nextVersionNumber > practitionerReviewedVersion;
    if (updatedAfter) {
      setHasUpdateAfterReview(true);
    }

    setTimeline((prev) => [
      ...prev,
      {
        id: `tl_sum_${Date.now()}`,
        timestamp: time,
        kind: 'confirmation',
        titleAr: `تسليم ملخص الزيارة (الإصدار ${nextVersionNumber})`,
        titleEn: `Visit Summary Delivered (Version ${nextVersionNumber})`,
        detailAr: painTextAr,
        detailEn: painTextEn,
        source: 'patient',
        startRegion: painStartRegion,
        currentRegion: painCurrentRegion,
        relation: painRelation,
        precisionLevel: painPrecision,
      },
    ]);

    pushNotification({
      titleAr: updatedAfter
        ? `يوجد تحديث بعد مراجعتك (الإصدار ${nextVersionNumber})`
        : `تم استلام ملخص الزيارة (الإصدار ${nextVersionNumber})`,
      titleEn: updatedAfter
        ? `Update available after your review (v${nextVersionNumber})`
        : `Visit Summary Delivered (v${nextVersionNumber})`,
      bodyAr: painTextAr,
      bodyEn: painTextEn,
      priority: updatedAfter ? 'high' : 'medium',
      targetScreen: 'practitioner',
      requiresActiveSession: true,
    });

    return { ok: true };
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const visibleNotifications = useMemo(() => {
    if (!sessionActive && !practitionerMode) {
      return notifications.filter((n) => !n.requiresActiveSession);
    }
    return notifications;
  }, [notifications, sessionActive, practitionerMode]);

  const unreadNotificationsCount = useMemo(
    () => visibleNotifications.filter((n) => !n.read).length,
    [visibleNotifications]
  );

  const startInterpreterRequest = () => {
    setInterpreterStatus('confirming');
    setTimeout(() => {
      setInterpreterStatus('searching');
      pushNotification({
        titleAr: 'طلب المترجم قيد الانتظار',
        titleEn: 'Interpreter request pending',
        bodyAr: 'جارٍ البحث عن مترجم لغة إشارة سعودية متاح عن بُعد.',
        bodyEn: 'Searching for an available remote Saudi Sign Language interpreter.',
        priority: 'medium',
        targetScreen: 'notifications',
        requiresActiveSession: false,
      });

      setTimeout(() => {
        if (simulationFlags.offline || simulationFlags.videoConnectFail) {
          setInterpreterStatus('failed');
          pushNotification({
            titleAr: 'تعذّر اتصال مكالمة المترجم',
            titleEn: 'Interpreter video call failed to connect',
            bodyAr: 'يمكنك إعادة المحاولة أو المتابعة بالكتابة وخريطة الجسم.',
            bodyEn: 'You can retry or continue using writing and the body map.',
            priority: 'high',
            targetScreen: 'notifications',
            requiresActiveSession: false,
          });
        } else {
          setInterpreterStatus('connected');
          pushNotification({
            titleAr: 'انضم مترجم لغة الإشارة (محاكاة)',
            titleEn: 'Sign Language Interpreter Joined (Simulation)',
            bodyAr: 'مكالمة الفيديو التجريبية جاهزة الآن.',
            bodyEn: 'Simulated video session is now active.',
            priority: 'high',
            targetScreen: 'notifications',
            requiresActiveSession: false,
          });
        }
      }, 1300);
    }, 350);
  };

  const cancelInterpreterRequest = () => {
    setInterpreterStatus('cancelled');
  };

  const retryInterpreterRequest = () => {
    startInterpreterRequest();
  };

  const triggerHelpAlert = () => {
    setHelpAlertStatus('sending');
    setIsLoadingAction(true);
    setTimeout(() => {
      setIsLoadingAction(false);
      if (simulationFlags.offline || simulationFlags.helpSendFail) {
        setHelpAlertStatus('failed');
        return;
      }
      setHelpAlertStatus('sent');
      pushNotification({
        titleAr: 'طلب مساعدة فورية من المريض',
        titleEn: 'Immediate Patient Help Request',
        bodyAr: `المراجع في الجلسة ${visitNumber} طلب تنبيه الممارس الصحي الآن.`,
        bodyEn: `Patient in visit ${visitNumber} requested immediate practitioner attention.`,
        priority: 'high',
        targetScreen: 'practitioner',
        requiresActiveSession: true,
      });
    }, 650);
  };

  const acknowledgeHelpAlert = () => {
    setHelpAlertStatus('acknowledged');
    pushNotification({
      titleAr: 'استلم الممارس طلب المساعدة',
      titleEn: 'Practitioner acknowledged your help request',
      bodyAr: 'الممرضة أو الطبيب في طريقه لمساعدتك الآن.',
      bodyEn: 'A nurse or physician has received your alert and is assisting you.',
      priority: 'high',
      targetScreen: 'dashboard',
      requiresActiveSession: true,
    });
  };

  const sendAssistantMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg: AssistantMessage = {
      id: `ast_u_${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: nowTimeStr(),
    };
    const reply = evaluateAssistantInput(text, language, sessionActive, currentScreen);
    const botMsg: AssistantMessage = {
      id: `ast_b_${Date.now() + 1}`,
      sender: 'assistant',
      text: reply.text,
      timestamp: nowTimeStr(),
      actions: reply.actions,
    };
    setAssistantMessages((prev) => [...prev, userMsg, botMsg]);
  };

  const addPractitionerNote = (text: string) => {
    if (!text.trim()) return;
    setPractitionerNotes((prev) => [
      ...prev,
      {
        id: `pn_${Date.now()}`,
        textAr: text.trim(),
        textEn: text.trim(),
        author: 'الممارس الصحي المناوب (نموذج)',
        timestamp: nowTimeStr(),
      },
    ]);
  };

  const requestPatientClarification = (promptAr: string, promptEn: string) => {
    const prompt: ClarificationPrompt = {
      id: `clar_${Date.now()}`,
      promptAr,
      promptEn,
      requestedAt: nowTimeStr(),
      resolved: false,
    };
    setClarificationPrompts((prev) => [prompt, ...prev]);
    setTimeline((prev) => [
      ...prev,
      {
        id: `tl_clar_${Date.now()}`,
        timestamp: nowTimeStr(),
        kind: 'clarification_request',
        titleAr: 'الممارس طلب توضيحًا',
        titleEn: 'Practitioner Requested Clarification',
        detailAr: promptAr,
        detailEn: promptEn,
        source: 'practitioner',
      },
    ]);
    pushNotification({
      titleAr: 'الممارس طلب توضيحًا',
      titleEn: 'Practitioner requested clarification',
      bodyAr: promptAr,
      bodyEn: promptEn,
      priority: 'high',
      targetScreen: 'triage',
      requiresActiveSession: true,
    });
  };

  const resolveClarificationPrompt = (id: string) => {
    setClarificationPrompts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, resolved: true } : c))
    );
  };

  const markCaseReviewedByPractitioner = (caseId: string) => {
    if (caseId === 'live_current_session') {
      const latestVer = summaryVersions.length > 0 ? summaryVersions[summaryVersions.length - 1].version : 1;
      setPractitionerReviewedVersion(latestVer);
      setHasUpdateAfterReview(false);
      setSummaryVersions((prev) =>
        prev.map((v) => ({ ...v, reviewedByPractitioner: true, reviewedAt: nowTimeStr() }))
      );
      setTimeline((prev) => [
        ...prev,
        {
          id: `tl_rev_${Date.now()}`,
          timestamp: nowTimeStr(),
          kind: 'practitioner_review',
          titleAr: `راجع الممارس الملخص (الإصدار ${latestVer})`,
          titleEn: `Practitioner Reviewed Summary (v${latestVer})`,
          detailAr: 'تم اعتماد استلام ملخص الجلسة من الفريق الطبي.',
          detailEn: 'Session summary receipt confirmed by clinical team.',
          source: 'practitioner',
        },
      ]);
      return;
    }

    setExternalCases((prev) =>
      prev.map((c) =>
        c.id === caseId ? { ...c, summaryStatus: 'reviewed', hasHelpRequest: false } : c
      )
    );
  };

  const sessionStageAr = useMemo(() => {
    if (!sessionActive) return 'لم تبدأ الجلسة بعد';
    if (summaryVersions.length > 0) return `تم تسليم الملخص (الإصدار ${summaryVersions.length})`;
    if (painStartRegion && painCurrentRegion && painRelation) return 'تم توضيح مسار الألم — بانتظار التأكيد';
    if (painStartRegion) return 'تم تحديد موضع الألم المبدئي';
    return 'جاري جمع المعلومات الأولية';
  }, [sessionActive, summaryVersions.length, painStartRegion, painCurrentRegion, painRelation]);

  const sessionStageEn = useMemo(() => {
    if (!sessionActive) return 'Session not started';
    if (summaryVersions.length > 0) return `Summary Delivered (v${summaryVersions.length})`;
    if (painStartRegion && painCurrentRegion && painRelation) return 'Pain pattern clarified — awaiting confirmation';
    if (painStartRegion) return 'Initial pain location marked';
    return 'Collecting initial triage details';
  }, [sessionActive, summaryVersions.length, painStartRegion, painCurrentRegion, painRelation]);

  const livePatientCase: PatientCase = useMemo(() => {
    const unresolvedAr: string[] = [];
    const unresolvedEn: string[] = [];

    if (!painStartRegion) {
      unresolvedAr.push('لم يحدد المراجع موضع الألم بعد');
      unresolvedEn.push('Patient has not marked pain location yet');
    } else if (painCurrentRegion && painCurrentRegion !== painStartRegion && (!painRelation || painRelation === 'uncertain')) {
      unresolvedAr.push('العلاقة بين الموضعين (امتداد أم ألم منفصل) تحتاج توضيحًا');
      unresolvedEn.push('Relation between two spots (radiating vs separate) needs clarification');
    }

    if (allergyStatus === 'unanswered') {
      unresolvedAr.push('سؤال الحساسية لم تتم الإجابة عنه');
      unresolvedEn.push('Allergy question unanswered');
    }

    clarificationPrompts
      .filter((c) => !c.resolved)
      .forEach((c) => {
        unresolvedAr.push(c.promptAr);
        unresolvedEn.push(c.promptEn);
      });

    let summaryStatus: PatientCase['summaryStatus'] = 'pending';
    if (hasUpdateAfterReview) {
      summaryStatus = 'updated_after_review';
    } else if (practitionerReviewedVersion !== null && summaryVersions.length > 0) {
      summaryStatus = 'reviewed';
    } else if (summaryVersions.length > 0) {
      summaryStatus = 'confirmed';
    }

    return {
      id: 'live_current_session',
      visitNumber,
      patientLabelAr: `${patientDisplayName} — الجلسة الحالية المباشرة`,
      patientLabelEn: `${patientDisplayName} — Live Active Session`,
      preferredMethod,
      stageAr: sessionStageAr,
      stageEn: sessionStageEn,
      summaryStatus,
      hasHelpRequest: helpAlertStatus === 'sent',
      helpRequestStatus: helpAlertStatus,
      interpreterStatus,
      lastUpdated,
      startRegion: painStartRegion,
      currentRegion: painCurrentRegion,
      painRelation,
      precisionLevel: painPrecision,
      painOnsetAr: painOnsetTimeAr,
      painOnsetEn: painOnsetTimeEn,
      painDescription,
      painSeverity,
      sleepNotes,
      timeline,
      triageAnswers,
      unresolvedPointsAr: unresolvedAr,
      unresolvedPointsEn: unresolvedEn,
      practitionerNotes,
      isLiveSession: true,
    };
  }, [
    visitNumber,
    patientDisplayName,
    preferredMethod,
    sessionStageAr,
    sessionStageEn,
    hasUpdateAfterReview,
    practitionerReviewedVersion,
    summaryVersions.length,
    helpAlertStatus,
    interpreterStatus,
    lastUpdated,
    painStartRegion,
    painCurrentRegion,
    painRelation,
    painPrecision,
    painOnsetTimeAr,
    painOnsetTimeEn,
    painDescription,
    painSeverity,
    sleepNotes,
    timeline,
    triageAnswers,
    allergyStatus,
    clarificationPrompts,
    practitionerNotes,
  ]);

  const allCases = useMemo(() => {
    return [livePatientCase, ...externalCases];
  }, [livePatientCase, externalCases]);

  const value: SessionContextValue = {
    language,
    setLanguage,
    toggleLanguage,
    theme,
    toggleTheme,
    textScale,
    setTextScale,
    reduceMotion,
    setReduceMotion,
    currentScreen,
    navigateTo,
    returnFromAssistant,
    lastNonAssistantScreen,
    practitionerMode,
    enterPractitionerMode,
    exitPractitionerModeToPatient,
    tabletLockedForPatient,
    sessionActive,
    startSessionWithMethod,
    endSessionAndClear,
    visitNumber,
    patientDisplayName,
    setPatientDisplayName,
    preferredMethod,
    setPreferredMethod,
    lastUpdated,
    sessionStageAr,
    sessionStageEn,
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
    openBodyMapFromTriage,
    completeBodyMapStep,
    sleepNotes,
    addSleepNote,
    allergyStatus,
    setAllergyStatus,
    allergies,
    addPatientAllergy,
    markAllergyReviewedByPractitioner,
    sehhatySharedIds,
    sehhatyConfirmed,
    confirmSehhatyShare,
    triageStepIndex,
    setTriageStepIndex,
    triageAnswers,
    submitTriageAnswer,
    chatMessages,
    chatActiveRole,
    setChatActiveRole,
    sendChatMessage,
    confirmationStatuses,
    setConfirmationItemStatus,
    summaryVersions,
    confirmAndDeliverSummary,
    practitionerReviewedVersion,
    hasUpdateAfterReview,
    notifications: visibleNotifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
    interpreterStatus,
    startInterpreterRequest,
    cancelInterpreterRequest,
    retryInterpreterRequest,
    helpAlertStatus,
    triggerHelpAlert,
    acknowledgeHelpAlert,
    assistantMessages,
    sendAssistantMessage,
    allCases,
    selectedCaseId,
    setSelectedCaseId,
    practitionerNotes,
    addPractitionerNote,
    clarificationPrompts,
    requestPatientClarification,
    resolveClarificationPrompt,
    markCaseReviewedByPractitioner,
    isLoadingAction,
    simulationFlags,
    setSimulationFlags,
    timeline,
  };

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
};

export function useSession(): SessionContextValue {
  const ctx = useContext(SessionContext);
  if (!ctx) {
    throw new Error('useSession must be used inside SessionProvider');
  }
  return ctx;
}
