export type Language = 'ar' | 'en';
export type ThemeMode = 'light' | 'dark';
export type TextScale = 'normal' | 'large' | 'xlarge';

export type ScreenId =
  | 'home'
  | 'dashboard'
  | 'profile'
  | 'triage'
  | 'bodymap'
  | 'analysis'
  | 'confirm'
  | 'assistant'
  | 'notifications'
  | 'practitioner';

export type CommunicationMethod = 'sign' | 'writing' | 'cards' | 'bodymap';

export type BodyViewSide = 'front' | 'back';

export type AnatomicalSide = 'right' | 'left' | 'center';

export type PainPrecisionLevel = 'general' | 'detailed';

export type BodyRegionId =
  // General Front
  | 'head'
  | 'neck'
  | 'right_shoulder'
  | 'left_shoulder'
  | 'chest'
  | 'abdomen'
  | 'right_arm'
  | 'left_arm'
  | 'right_forearm_hand'
  | 'left_forearm_hand'
  | 'right_thigh'
  | 'left_thigh'
  | 'right_knee'
  | 'left_knee'
  | 'right_shin'
  | 'left_shin'
  // General Back
  | 'back_head'
  | 'back_neck'
  | 'back_right_shoulder'
  | 'back_left_shoulder'
  | 'upper_back'
  | 'lower_back'
  | 'back_right_arm'
  | 'back_left_arm'
  | 'back_right_forearm_hand'
  | 'back_left_forearm_hand'
  | 'back_right_thigh'
  | 'back_left_thigh'
  | 'back_right_knee'
  | 'back_left_knee'
  | 'right_calf'
  | 'left_calf'
  // Detailed Additions (Elbows, Patella/Popliteal Knees, 9-zone Abdomen, 9-zone Back)
  | 'right_elbow_crease'
  | 'left_elbow_crease'
  | 'back_right_elbow'
  | 'back_left_elbow'
  | 'right_knee_patella'
  | 'left_knee_patella'
  | 'back_right_knee_crease'
  | 'back_left_knee_crease'
  | 'abd_upper_right'
  | 'abd_upper_center'
  | 'abd_upper_left'
  | 'abd_mid_right'
  | 'abd_mid_center'
  | 'abd_mid_left'
  | 'abd_lower_right'
  | 'abd_lower_center'
  | 'abd_lower_left'
  | 'back_upper_left'
  | 'back_upper_midline'
  | 'back_upper_right'
  | 'back_mid_left'
  | 'back_mid_midline'
  | 'back_mid_right'
  | 'back_lower_left'
  | 'back_lower_midline'
  | 'back_lower_right';

export type PainRelation = 'radiating' | 'separate' | 'uncertain' | null;
export type PainSelectionMode = 'point' | 'area';

export type AllergyStatus = 'unanswered' | 'none_known' | 'has_allergy';

export interface AllergyEntry {
  id: string;
  labelAr: string;
  labelEn: string;
  source: 'patient' | 'practitioner';
  reviewedByPractitioner: boolean;
  timestamp: string;
}

export interface SehhatyRecordItem {
  id: string;
  categoryAr: string;
  categoryEn: string;
  valueAr: string;
  valueEn: string;
  updatedAt: string;
}

export interface TimelineEntry {
  id: string;
  timestamp: string;
  kind: 'pain_update' | 'triage_answer' | 'confirmation' | 'clarification_request' | 'practitioner_review' | 'allergy_update';
  titleAr: string;
  titleEn: string;
  detailAr: string;
  detailEn: string;
  source: 'patient' | 'practitioner' | 'system';
  startRegion?: BodyRegionId | null;
  currentRegion?: BodyRegionId | null;
  relation?: PainRelation;
  precisionLevel?: PainPrecisionLevel;
}

export interface TriageAnswer {
  questionId: string;
  questionAr: string;
  questionEn: string;
  answerAr: string;
  answerEn: string;
  status: 'confirmed' | 'uncertain' | 'needs_clarification';
  mode: CommunicationMethod;
  timestamp: string;
  source: 'patient';
}

export interface ChatTurn {
  id: string;
  role: 'patient' | 'practitioner';
  text: string;
  timestamp: string;
}

export interface SummaryConfirmationItem {
  id: string;
  labelAr: string;
  labelEn: string;
  valueAr: string;
  valueEn: string;
  status: 'correct' | 'edit' | 'uncertain';
}

export interface SummaryVersion {
  version: number;
  createdAt: string;
  startRegion: BodyRegionId | null;
  currentRegion: BodyRegionId | null;
  painRelation: PainRelation;
  precisionLevel: PainPrecisionLevel;
  onsetTimeAr: string;
  onsetTimeEn: string;
  description: string;
  confirmedItems: SummaryConfirmationItem[];
  unresolvedItemsAr: string[];
  unresolvedItemsEn: string[];
  reviewedByPractitioner: boolean;
  reviewedAt?: string;
}

export type NotificationPriority = 'high' | 'medium' | 'normal';

export interface AppNotification {
  id: string;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  timestamp: string;
  priority: NotificationPriority;
  read: boolean;
  targetScreen: ScreenId;
  requiresActiveSession: boolean;
}

export type InterpreterStatus = 'idle' | 'confirming' | 'searching' | 'connected' | 'failed' | 'cancelled';
export type HelpAlertStatus = 'idle' | 'sending' | 'sent' | 'failed' | 'acknowledged';

export interface ClarificationPrompt {
  id: string;
  promptAr: string;
  promptEn: string;
  requestedAt: string;
  resolved: boolean;
}

export interface PractitionerNote {
  id: string;
  textAr: string;
  textEn: string;
  author: string;
  timestamp: string;
}

export interface SleepNote {
  id: string;
  durationHours: string;
  qualityAr: string;
  qualityEn: string;
  timestamp: string;
}

export interface SimulationFlags {
  offline: boolean;
  videoConnectFail: boolean;
  helpSendFail: boolean;
}

export interface PatientCase {
  id: string;
  visitNumber: string;
  patientLabelAr: string;
  patientLabelEn: string;
  preferredMethod: CommunicationMethod;
  stageAr: string;
  stageEn: string;
  summaryStatus: 'pending' | 'confirmed' | 'reviewed' | 'updated_after_review';
  hasHelpRequest: boolean;
  helpRequestStatus: HelpAlertStatus;
  interpreterStatus: InterpreterStatus;
  lastUpdated: string;
  startRegion: BodyRegionId | null;
  currentRegion: BodyRegionId | null;
  painRelation: PainRelation;
  precisionLevel?: PainPrecisionLevel;
  painOnsetAr: string;
  painOnsetEn: string;
  painDescription: string;
  painSeverity: number | null;
  sleepNotes: SleepNote[];
  timeline: TimelineEntry[];
  triageAnswers: TriageAnswer[];
  unresolvedPointsAr: string[];
  unresolvedPointsEn: string[];
  practitionerNotes: PractitionerNote[];
  isLiveSession?: boolean;
}

export interface AssistantAction {
  type: 'navigate' | 'alert_practitioner' | 'request_interpreter';
  targetScreen?: ScreenId;
  labelAr: string;
  labelEn: string;
}

export interface AssistantMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  actions?: AssistantAction[];
}
