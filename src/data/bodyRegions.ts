import {
  AnatomicalSide,
  BodyRegionId,
  BodyViewSide,
  Language,
  PainPrecisionLevel,
} from '../types/session';

export interface BodyRegionMeta {
  id: BodyRegionId;
  view: BodyViewSide;
  side: AnatomicalSide;
  precision: 'both' | 'general' | 'detailed';
  parentId?: BodyRegionId;
  nameAr: string;
  nameEn: string;
  fullLabelAr: string;
  fullLabelEn: string;
  svgPath: string;
  cx: number;
  cy: number;
  isSmallTarget?: boolean;
}

// Unified SVG coordinate system: viewBox="0 0 260 520"
// Symmetrical midline at x = 130.
// Front view: x < 130 is Patient's RIGHT; x > 130 is Patient's LEFT.
// Back view: x < 130 is Patient's LEFT; x > 130 is Patient's RIGHT.

export const FRONT_SILHOUETTE_PATH = `
  M 118 66
  L 115 90
  C 92 92, 70 98, 62 115
  L 44 185
  L 31 245
  C 28 258, 34 274, 43 272
  C 51 270, 55 256, 57 244
  L 68 192
  L 84 136
  L 91 182
  L 91 258
  L 85 332
  L 87 402
  L 84 484
  C 84 498, 108 500, 111 486
  L 118 402
  L 124 316
  L 130 274
  L 136 316
  L 142 402
  L 149 486
  C 152 500, 176 498, 176 484
  L 173 402
  L 175 332
  L 169 258
  L 169 182
  L 176 136
  L 192 192
  L 203 244
  C 205 256, 209 270, 217 272
  C 226 274, 232 258, 229 245
  L 216 185
  L 198 115
  C 190 98, 168 92, 145 90
  L 142 66
  Z
`;

export const BACK_SILHOUETTE_PATH = FRONT_SILHOUETTE_PATH;

export const BODY_REGIONS: BodyRegionMeta[] = [
  // =========================================================================
  // FRONT VIEW — SHARED ('both') & GENERAL ('general')
  // =========================================================================
  {
    id: 'head',
    view: 'front',
    side: 'center',
    precision: 'both',
    nameAr: 'الرأس',
    nameEn: 'Head',
    fullLabelAr: 'الرأس — من الأمام',
    fullLabelEn: 'Head — Front',
    svgPath: 'M 107 16 H 153 V 66 H 107 Z',
    cx: 130,
    cy: 41,
  },
  {
    id: 'neck',
    view: 'front',
    side: 'center',
    precision: 'both',
    nameAr: 'مقدمة الرقبة',
    nameEn: 'Front of Neck',
    fullLabelAr: 'مقدمة الرقبة — من الأمام',
    fullLabelEn: 'Front of Neck — Front',
    svgPath: 'M 110 66 H 150 V 91 H 110 Z',
    cx: 130,
    cy: 79,
    isSmallTarget: true,
  },
  {
    id: 'right_shoulder',
    view: 'front',
    side: 'right',
    precision: 'both',
    nameAr: 'الكتف الأيمن',
    nameEn: 'Right Shoulder',
    fullLabelAr: 'الكتف الأيمن — من الأمام',
    fullLabelEn: 'Right Shoulder — Front',
    svgPath: 'M 55 91 H 93 V 128 H 55 Z',
    cx: 76,
    cy: 110,
  },
  {
    id: 'left_shoulder',
    view: 'front',
    side: 'left',
    precision: 'both',
    nameAr: 'الكتف الأيسر',
    nameEn: 'Left Shoulder',
    fullLabelAr: 'الكتف الأيسر — من الأمام',
    fullLabelEn: 'Left Shoulder — Front',
    svgPath: 'M 167 91 H 205 V 128 H 167 Z',
    cx: 184,
    cy: 110,
  },
  {
    id: 'chest',
    view: 'front',
    side: 'center',
    precision: 'both',
    nameAr: 'الصدر',
    nameEn: 'Chest',
    fullLabelAr: 'الصدر — من الأمام',
    fullLabelEn: 'Chest — Front',
    svgPath: 'M 93 91 H 167 V 172 H 93 Z',
    cx: 130,
    cy: 132,
  },
  {
    id: 'abdomen',
    view: 'front',
    side: 'center',
    precision: 'general',
    nameAr: 'البطن',
    nameEn: 'Abdomen',
    fullLabelAr: 'البطن — من الأمام',
    fullLabelEn: 'Abdomen — Front',
    svgPath: 'M 91 172 H 169 V 258 H 91 Z',
    cx: 130,
    cy: 215,
  },

  // General Arms (Front)
  {
    id: 'right_arm',
    view: 'front',
    side: 'right',
    precision: 'general',
    nameAr: 'أعلى الذراع الأيمن',
    nameEn: 'Right Upper Arm',
    fullLabelAr: 'أعلى الذراع الأيمن — من الأمام',
    fullLabelEn: 'Right Upper Arm — Front',
    svgPath: 'M 40 128 H 91 V 192 H 40 Z',
    cx: 64,
    cy: 160,
  },
  {
    id: 'left_arm',
    view: 'front',
    side: 'left',
    precision: 'general',
    nameAr: 'أعلى الذراع الأيسر',
    nameEn: 'Left Upper Arm',
    fullLabelAr: 'أعلى الذراع الأيسر — من الأمام',
    fullLabelEn: 'Left Upper Arm — Front',
    svgPath: 'M 169 128 H 220 V 192 H 169 Z',
    cx: 196,
    cy: 160,
  },
  {
    id: 'right_forearm_hand',
    view: 'front',
    side: 'right',
    precision: 'general',
    nameAr: 'الساعد واليد اليمنى',
    nameEn: 'Right Forearm & Hand',
    fullLabelAr: 'الساعد واليد اليمنى — من الأمام',
    fullLabelEn: 'Right Forearm & Hand — Front',
    svgPath: 'M 22 192 H 68 V 278 H 22 Z',
    cx: 46,
    cy: 234,
  },
  {
    id: 'left_forearm_hand',
    view: 'front',
    side: 'left',
    precision: 'general',
    nameAr: 'الساعد واليد اليسرى',
    nameEn: 'Left Forearm & Hand',
    fullLabelAr: 'الساعد واليد اليسرى — من الأمام',
    fullLabelEn: 'Left Forearm & Hand — Front',
    svgPath: 'M 192 192 H 238 V 278 H 192 Z',
    cx: 214,
    cy: 234,
  },

  // General Legs (Front): Thigh, Knee, Lower Leg (Shin)
  {
    id: 'right_thigh',
    view: 'front',
    side: 'right',
    precision: 'both',
    nameAr: 'الفخذ الأيمن',
    nameEn: 'Right Thigh',
    fullLabelAr: 'الفخذ الأيمن — من الأمام',
    fullLabelEn: 'Right Thigh — Front',
    svgPath: 'M 80 258 H 129 V 356 H 80 Z',
    cx: 105,
    cy: 306,
  },
  {
    id: 'left_thigh',
    view: 'front',
    side: 'left',
    precision: 'both',
    nameAr: 'الفخذ الأيسر',
    nameEn: 'Left Thigh',
    fullLabelAr: 'الفخذ الأيسر — من الأمام',
    fullLabelEn: 'Left Thigh — Front',
    svgPath: 'M 131 258 H 180 V 356 H 131 Z',
    cx: 155,
    cy: 306,
  },
  {
    id: 'right_knee',
    view: 'front',
    side: 'right',
    precision: 'general',
    nameAr: 'الركبة اليمنى',
    nameEn: 'Right Knee',
    fullLabelAr: 'الركبة اليمنى — من الأمام',
    fullLabelEn: 'Right Knee — Front',
    svgPath: 'M 80 356 H 126 V 396 H 80 Z',
    cx: 103,
    cy: 376,
  },
  {
    id: 'left_knee',
    view: 'front',
    side: 'left',
    precision: 'general',
    nameAr: 'الركبة اليسرى',
    nameEn: 'Left Knee',
    fullLabelAr: 'الركبة اليسرى — من الأمام',
    fullLabelEn: 'Left Knee — Front',
    svgPath: 'M 134 356 H 180 V 396 H 134 Z',
    cx: 157,
    cy: 376,
  },
  {
    id: 'right_shin',
    view: 'front',
    side: 'right',
    precision: 'both',
    nameAr: 'الساق اليمنى',
    nameEn: 'Right Lower Leg',
    fullLabelAr: 'الساق اليمنى — من الأمام',
    fullLabelEn: 'Right Lower Leg — Front',
    svgPath: 'M 78 396 H 126 V 502 H 78 Z',
    cx: 101,
    cy: 444,
  },
  {
    id: 'left_shin',
    view: 'front',
    side: 'left',
    precision: 'both',
    nameAr: 'الساق اليسرى',
    nameEn: 'Left Lower Leg',
    fullLabelAr: 'الساق اليسرى — من الأمام',
    fullLabelEn: 'Left Lower Leg — Front',
    svgPath: 'M 134 396 H 182 V 502 H 134 Z',
    cx: 159,
    cy: 444,
  },

  // =========================================================================
  // FRONT VIEW — DETAILED ADDITIONS ('detailed')
  // =========================================================================
  // Detailed Arms (Upper arm shortened + Elbow Crease + Forearm)
  {
    id: 'right_arm',
    view: 'front',
    side: 'right',
    precision: 'detailed',
    nameAr: 'أعلى الذراع الأيمن',
    nameEn: 'Right Upper Arm',
    fullLabelAr: 'أعلى الذراع الأيمن — من الأمام',
    fullLabelEn: 'Right Upper Arm — Front',
    svgPath: 'M 42 128 H 91 V 176 H 42 Z',
    cx: 67,
    cy: 152,
  },
  {
    id: 'left_arm',
    view: 'front',
    side: 'left',
    precision: 'detailed',
    nameAr: 'أعلى الذراع الأيسر',
    nameEn: 'Left Upper Arm',
    fullLabelAr: 'أعلى الذراع الأيسر — من الأمام',
    fullLabelEn: 'Left Upper Arm — Front',
    svgPath: 'M 169 128 H 218 V 176 H 169 Z',
    cx: 193,
    cy: 152,
  },
  {
    id: 'right_elbow_crease',
    view: 'front',
    side: 'right',
    precision: 'detailed',
    parentId: 'right_arm',
    nameAr: 'ثنية المرفق الأيمن',
    nameEn: 'Right Elbow Crease',
    fullLabelAr: 'ثنية المرفق الأيمن — من الأمام',
    fullLabelEn: 'Right Elbow Crease — Front',
    svgPath: 'M 36 176 H 74 V 204 H 36 Z',
    cx: 56,
    cy: 190,
    isSmallTarget: true,
  },
  {
    id: 'left_elbow_crease',
    view: 'front',
    side: 'left',
    precision: 'detailed',
    parentId: 'left_arm',
    nameAr: 'ثنية المرفق الأيسر',
    nameEn: 'Left Elbow Crease',
    fullLabelAr: 'ثنية المرفق الأيسر — من الأمام',
    fullLabelEn: 'Left Elbow Crease — Front',
    svgPath: 'M 186 176 H 224 V 204 H 186 Z',
    cx: 204,
    cy: 190,
    isSmallTarget: true,
  },
  {
    id: 'right_forearm_hand',
    view: 'front',
    side: 'right',
    precision: 'detailed',
    nameAr: 'الساعد واليد اليمنى',
    nameEn: 'Right Forearm & Hand',
    fullLabelAr: 'الساعد واليد اليمنى — من الأمام',
    fullLabelEn: 'Right Forearm & Hand — Front',
    svgPath: 'M 22 204 H 66 V 278 H 22 Z',
    cx: 44,
    cy: 238,
  },
  {
    id: 'left_forearm_hand',
    view: 'front',
    side: 'left',
    precision: 'detailed',
    nameAr: 'الساعد واليد اليسرى',
    nameEn: 'Left Forearm & Hand',
    fullLabelAr: 'الساعد واليد اليسرى — من الأمام',
    fullLabelEn: 'Left Forearm & Hand — Front',
    svgPath: 'M 194 204 H 238 V 278 H 194 Z',
    cx: 216,
    cy: 238,
  },

  // Detailed Knees (Front around Patella)
  {
    id: 'right_knee_patella',
    view: 'front',
    side: 'right',
    precision: 'detailed',
    parentId: 'right_knee',
    nameAr: 'مقدمة الركبة اليمنى حول الصابونة',
    nameEn: 'Right Front Knee (around kneecap)',
    fullLabelAr: 'مقدمة الركبة اليمنى حول الصابونة — من الأمام',
    fullLabelEn: 'Right Front Knee (around kneecap) — Front',
    svgPath: 'M 80 356 H 126 V 396 H 80 Z',
    cx: 103,
    cy: 376,
    isSmallTarget: true,
  },
  {
    id: 'left_knee_patella',
    view: 'front',
    side: 'left',
    precision: 'detailed',
    parentId: 'left_knee',
    nameAr: 'مقدمة الركبة اليسرى حول الصابونة',
    nameEn: 'Left Front Knee (around kneecap)',
    fullLabelAr: 'مقدمة الركبة اليسرى حول الصابونة — من الأمام',
    fullLabelEn: 'Left Front Knee (around kneecap) — Front',
    svgPath: 'M 134 356 H 180 V 396 H 134 Z',
    cx: 157,
    cy: 376,
    isSmallTarget: true,
  },

  // Detailed Abdomen: 3 levels (Upper, Mid, Lower) x 3 sides (Patient Right = x:91..117, Center = x:117..143, Patient Left = x:143..169)
  {
    id: 'abd_upper_right',
    view: 'front',
    side: 'right',
    precision: 'detailed',
    parentId: 'abdomen',
    nameAr: 'أعلى البطن يمينًا',
    nameEn: 'Upper Right Abdomen',
    fullLabelAr: 'أعلى البطن يمينًا — من الأمام',
    fullLabelEn: 'Upper Right Abdomen — Front',
    svgPath: 'M 91 172 H 117 V 201 H 91 Z',
    cx: 104,
    cy: 186,
  },
  {
    id: 'abd_upper_center',
    view: 'front',
    side: 'center',
    precision: 'detailed',
    parentId: 'abdomen',
    nameAr: 'أعلى البطن في المنتصف',
    nameEn: 'Upper Center Abdomen',
    fullLabelAr: 'أعلى البطن في المنتصف — من الأمام',
    fullLabelEn: 'Upper Center Abdomen — Front',
    svgPath: 'M 117 172 H 143 V 201 H 117 Z',
    cx: 130,
    cy: 186,
  },
  {
    id: 'abd_upper_left',
    view: 'front',
    side: 'left',
    precision: 'detailed',
    parentId: 'abdomen',
    nameAr: 'أعلى البطن يسارًا',
    nameEn: 'Upper Left Abdomen',
    fullLabelAr: 'أعلى البطن يسارًا — من الأمام',
    fullLabelEn: 'Upper Left Abdomen — Front',
    svgPath: 'M 143 172 H 169 V 201 H 143 Z',
    cx: 156,
    cy: 186,
  },
  {
    id: 'abd_mid_right',
    view: 'front',
    side: 'right',
    precision: 'detailed',
    parentId: 'abdomen',
    nameAr: 'أوسط البطن يمينًا',
    nameEn: 'Middle Right Abdomen',
    fullLabelAr: 'أوسط البطن يمينًا — من الأمام',
    fullLabelEn: 'Middle Right Abdomen — Front',
    svgPath: 'M 91 201 H 117 V 229 H 91 Z',
    cx: 104,
    cy: 215,
  },
  {
    id: 'abd_mid_center',
    view: 'front',
    side: 'center',
    precision: 'detailed',
    parentId: 'abdomen',
    nameAr: 'أوسط البطن في المنتصف',
    nameEn: 'Middle Center Abdomen',
    fullLabelAr: 'أوسط البطن في المنتصف — من الأمام',
    fullLabelEn: 'Middle Center Abdomen — Front',
    svgPath: 'M 117 201 H 143 V 229 H 117 Z',
    cx: 130,
    cy: 215,
  },
  {
    id: 'abd_mid_left',
    view: 'front',
    side: 'left',
    precision: 'detailed',
    parentId: 'abdomen',
    nameAr: 'أوسط البطن يسارًا',
    nameEn: 'Middle Left Abdomen',
    fullLabelAr: 'أوسط البطن يسارًا — من الأمام',
    fullLabelEn: 'Middle Left Abdomen — Front',
    svgPath: 'M 143 201 H 169 V 229 H 143 Z',
    cx: 156,
    cy: 215,
  },
  {
    id: 'abd_lower_right',
    view: 'front',
    side: 'right',
    precision: 'detailed',
    parentId: 'abdomen',
    nameAr: 'أسفل البطن يمينًا',
    nameEn: 'Lower Right Abdomen',
    fullLabelAr: 'أسفل البطن يمينًا — من الأمام',
    fullLabelEn: 'Lower Right Abdomen — Front',
    svgPath: 'M 91 229 H 117 V 258 H 91 Z',
    cx: 104,
    cy: 243,
  },
  {
    id: 'abd_lower_center',
    view: 'front',
    side: 'center',
    precision: 'detailed',
    parentId: 'abdomen',
    nameAr: 'أسفل البطن في المنتصف',
    nameEn: 'Lower Center Abdomen',
    fullLabelAr: 'أسفل البطن في المنتصف — من الأمام',
    fullLabelEn: 'Lower Center Abdomen — Front',
    svgPath: 'M 117 229 H 143 V 258 H 117 Z',
    cx: 130,
    cy: 243,
  },
  {
    id: 'abd_lower_left',
    view: 'front',
    side: 'left',
    precision: 'detailed',
    parentId: 'abdomen',
    nameAr: 'أسفل البطن يسارًا',
    nameEn: 'Lower Left Abdomen',
    fullLabelAr: 'أسفل البطن يسارًا — من الأمام',
    fullLabelEn: 'Lower Left Abdomen — Front',
    svgPath: 'M 143 229 H 169 V 258 H 143 Z',
    cx: 156,
    cy: 243,
  },

  // =========================================================================
  // BACK VIEW — SHARED ('both') & GENERAL ('general')
  // Note: Back viewer's left (x < 130) = Patient's LEFT; Back viewer's right (x > 130) = Patient's RIGHT
  // =========================================================================
  {
    id: 'back_head',
    view: 'back',
    side: 'center',
    precision: 'both',
    nameAr: 'خلف الرأس',
    nameEn: 'Back of Head',
    fullLabelAr: 'خلف الرأس — من الخلف',
    fullLabelEn: 'Back of Head — Back',
    svgPath: 'M 107 16 H 153 V 66 H 107 Z',
    cx: 130,
    cy: 41,
  },
  {
    id: 'back_neck',
    view: 'back',
    side: 'center',
    precision: 'both',
    nameAr: 'خلف الرقبة',
    nameEn: 'Back of Neck',
    fullLabelAr: 'خلف الرقبة — من الخلف',
    fullLabelEn: 'Back of Neck — Back',
    svgPath: 'M 110 66 H 150 V 91 H 110 Z',
    cx: 130,
    cy: 79,
    isSmallTarget: true,
  },
  {
    id: 'back_left_shoulder',
    view: 'back',
    side: 'left',
    precision: 'both',
    nameAr: 'الكتف الأيسر',
    nameEn: 'Left Shoulder',
    fullLabelAr: 'الكتف الأيسر — من الخلف',
    fullLabelEn: 'Left Shoulder — Back',
    svgPath: 'M 55 91 H 93 V 128 H 55 Z',
    cx: 76,
    cy: 110,
  },
  {
    id: 'back_right_shoulder',
    view: 'back',
    side: 'right',
    precision: 'both',
    nameAr: 'الكتف الأيمن',
    nameEn: 'Right Shoulder',
    fullLabelAr: 'الكتف الأيمن — من الخلف',
    fullLabelEn: 'Right Shoulder — Back',
    svgPath: 'M 167 91 H 205 V 128 H 167 Z',
    cx: 184,
    cy: 110,
  },
  {
    id: 'upper_back',
    view: 'back',
    side: 'center',
    precision: 'general',
    nameAr: 'أعلى الظهر',
    nameEn: 'Upper Back',
    fullLabelAr: 'أعلى الظهر — من الخلف',
    fullLabelEn: 'Upper Back — Back',
    svgPath: 'M 93 91 H 167 V 172 H 93 Z',
    cx: 130,
    cy: 132,
  },
  {
    id: 'lower_back',
    view: 'back',
    side: 'center',
    precision: 'general',
    nameAr: 'أسفل الظهر',
    nameEn: 'Lower Back',
    fullLabelAr: 'أسفل الظهر — من الخلف',
    fullLabelEn: 'Lower Back — Back',
    svgPath: 'M 91 172 H 169 V 258 H 91 Z',
    cx: 130,
    cy: 215,
  },

  // General Back Arms
  {
    id: 'back_left_arm',
    view: 'back',
    side: 'left',
    precision: 'general',
    nameAr: 'خلف الذراع الأيسر',
    nameEn: 'Left Back Upper Arm',
    fullLabelAr: 'خلف الذراع الأيسر — من الخلف',
    fullLabelEn: 'Left Back Upper Arm — Back',
    svgPath: 'M 40 128 H 91 V 192 H 40 Z',
    cx: 64,
    cy: 160,
  },
  {
    id: 'back_right_arm',
    view: 'back',
    side: 'right',
    precision: 'general',
    nameAr: 'خلف الذراع الأيمن',
    nameEn: 'Right Back Upper Arm',
    fullLabelAr: 'خلف الذراع الأيمن — من الخلف',
    fullLabelEn: 'Right Back Upper Arm — Back',
    svgPath: 'M 169 128 H 220 V 192 H 169 Z',
    cx: 196,
    cy: 160,
  },
  {
    id: 'back_left_forearm_hand',
    view: 'back',
    side: 'left',
    precision: 'general',
    nameAr: 'خلف الساعد واليد اليسرى',
    nameEn: 'Left Back Forearm & Hand',
    fullLabelAr: 'خلف الساعد واليد اليسرى — من الخلف',
    fullLabelEn: 'Left Back Forearm & Hand — Back',
    svgPath: 'M 22 192 H 68 V 278 H 22 Z',
    cx: 46,
    cy: 234,
  },
  {
    id: 'back_right_forearm_hand',
    view: 'back',
    side: 'right',
    precision: 'general',
    nameAr: 'خلف الساعد واليد اليمنى',
    nameEn: 'Right Back Forearm & Hand',
    fullLabelAr: 'خلف الساعد واليد اليمنى — من الخلف',
    fullLabelEn: 'Right Back Forearm & Hand — Back',
    svgPath: 'M 192 192 H 238 V 278 H 192 Z',
    cx: 214,
    cy: 234,
  },

  // General Back Legs: 3 independent, adjacent regions per leg (Back Thigh, Back Knee, Calf)
  {
    id: 'back_left_thigh',
    view: 'back',
    side: 'left',
    precision: 'both',
    nameAr: 'خلف الفخذ الأيسر',
    nameEn: 'Left Back Thigh (Hamstrings)',
    fullLabelAr: 'خلف الفخذ الأيسر — من الخلف',
    fullLabelEn: 'Left Back Thigh — Back',
    svgPath: 'M 80 258 H 129 V 356 H 80 Z',
    cx: 105,
    cy: 306,
  },
  {
    id: 'back_right_thigh',
    view: 'back',
    side: 'right',
    precision: 'both',
    nameAr: 'خلف الفخذ الأيمن',
    nameEn: 'Right Back Thigh (Hamstrings)',
    fullLabelAr: 'خلف الفخذ الأيمن — من الخلف',
    fullLabelEn: 'Right Back Thigh — Back',
    svgPath: 'M 131 258 H 180 V 356 H 131 Z',
    cx: 155,
    cy: 306,
  },
  {
    id: 'back_left_knee',
    view: 'back',
    side: 'left',
    precision: 'general',
    nameAr: 'خلف الركبة اليسرى',
    nameEn: 'Left Back Knee',
    fullLabelAr: 'خلف الركبة اليسرى — من الخلف',
    fullLabelEn: 'Left Back Knee — Back',
    svgPath: 'M 80 356 H 126 V 396 H 80 Z',
    cx: 103,
    cy: 376,
  },
  {
    id: 'back_right_knee',
    view: 'back',
    side: 'right',
    precision: 'general',
    nameAr: 'خلف الركبة اليمنى',
    nameEn: 'Right Back Knee',
    fullLabelAr: 'خلف الركبة اليمنى — من الخلف',
    fullLabelEn: 'Right Back Knee — Back',
    svgPath: 'M 134 356 H 180 V 396 H 134 Z',
    cx: 157,
    cy: 376,
  },
  {
    id: 'left_calf',
    view: 'back',
    side: 'left',
    precision: 'both',
    nameAr: 'بطة الساق اليسرى',
    nameEn: 'Left Calf',
    fullLabelAr: 'بطة الساق اليسرى — من الخلف',
    fullLabelEn: 'Left Calf — Back',
    svgPath: 'M 78 396 H 126 V 502 H 78 Z',
    cx: 101,
    cy: 444,
  },
  {
    id: 'right_calf',
    view: 'back',
    side: 'right',
    precision: 'both',
    nameAr: 'بطة الساق اليمنى',
    nameEn: 'Right Calf',
    fullLabelAr: 'بطة الساق اليمنى — من الخلف',
    fullLabelEn: 'Right Calf — Back',
    svgPath: 'M 134 396 H 182 V 502 H 134 Z',
    cx: 159,
    cy: 444,
  },

  // =========================================================================
  // BACK VIEW — DETAILED ADDITIONS ('detailed')
  // =========================================================================
  {
    id: 'back_left_arm',
    view: 'back',
    side: 'left',
    precision: 'detailed',
    nameAr: 'خلف الذراع الأيسر',
    nameEn: 'Left Back Upper Arm',
    fullLabelAr: 'خلف الذراع الأيسر — من الخلف',
    fullLabelEn: 'Left Back Upper Arm — Back',
    svgPath: 'M 42 128 H 91 V 176 H 42 Z',
    cx: 67,
    cy: 152,
  },
  {
    id: 'back_right_arm',
    view: 'back',
    side: 'right',
    precision: 'detailed',
    nameAr: 'خلف الذراع الأيمن',
    nameEn: 'Right Back Upper Arm',
    fullLabelAr: 'خلف الذراع الأيمن — من الخلف',
    fullLabelEn: 'Right Back Upper Arm — Back',
    svgPath: 'M 169 128 H 218 V 176 H 169 Z',
    cx: 193,
    cy: 152,
  },
  {
    id: 'back_left_elbow',
    view: 'back',
    side: 'left',
    precision: 'detailed',
    parentId: 'back_left_arm',
    nameAr: 'بروز المرفق الأيسر',
    nameEn: 'Left Elbow Point',
    fullLabelAr: 'بروز المرفق الأيسر — من الخلف',
    fullLabelEn: 'Left Elbow Point — Back',
    svgPath: 'M 36 176 H 74 V 204 H 36 Z',
    cx: 56,
    cy: 190,
    isSmallTarget: true,
  },
  {
    id: 'back_right_elbow',
    view: 'back',
    side: 'right',
    precision: 'detailed',
    parentId: 'back_right_arm',
    nameAr: 'بروز المرفق الأيمن',
    nameEn: 'Right Elbow Point',
    fullLabelAr: 'بروز المرفق الأيمن — من الخلف',
    fullLabelEn: 'Right Elbow Point — Back',
    svgPath: 'M 186 176 H 224 V 204 H 186 Z',
    cx: 204,
    cy: 190,
    isSmallTarget: true,
  },
  {
    id: 'back_left_forearm_hand',
    view: 'back',
    side: 'left',
    precision: 'detailed',
    nameAr: 'خلف الساعد واليد اليسرى',
    nameEn: 'Left Back Forearm & Hand',
    fullLabelAr: 'خلف الساعد واليد اليسرى — من الخلف',
    fullLabelEn: 'Left Back Forearm & Hand — Back',
    svgPath: 'M 22 204 H 66 V 278 H 22 Z',
    cx: 44,
    cy: 238,
  },
  {
    id: 'back_right_forearm_hand',
    view: 'back',
    side: 'right',
    precision: 'detailed',
    nameAr: 'خلف الساعد واليد اليمنى',
    nameEn: 'Right Back Forearm & Hand',
    fullLabelAr: 'خلف الساعد واليد اليمنى — من الخلف',
    fullLabelEn: 'Right Back Forearm & Hand — Back',
    svgPath: 'M 194 204 H 238 V 278 H 194 Z',
    cx: 216,
    cy: 238,
  },

  // Detailed Back Knees (Popliteal Crease)
  {
    id: 'back_left_knee_crease',
    view: 'back',
    side: 'left',
    precision: 'detailed',
    parentId: 'back_left_knee',
    nameAr: 'ثنية الركبة اليسرى',
    nameEn: 'Left Back Knee Crease',
    fullLabelAr: 'ثنية الركبة اليسرى — من الخلف',
    fullLabelEn: 'Left Back Knee Crease — Back',
    svgPath: 'M 80 356 H 126 V 396 H 80 Z',
    cx: 103,
    cy: 376,
    isSmallTarget: true,
  },
  {
    id: 'back_right_knee_crease',
    view: 'back',
    side: 'right',
    precision: 'detailed',
    parentId: 'back_right_knee',
    nameAr: 'ثنية الركبة اليمنى',
    nameEn: 'Right Back Knee Crease',
    fullLabelAr: 'ثنية الركبة اليمنى — من الخلف',
    fullLabelEn: 'Right Back Knee Crease — Back',
    svgPath: 'M 134 356 H 180 V 396 H 134 Z',
    cx: 157,
    cy: 376,
    isSmallTarget: true,
  },

  // Detailed Back: 3 levels (Upper y:91..147, Mid y:147..203, Lower y:203..258) x 3 columns (Left x:91..118, Spine midline x:118..142, Right x:142..169)
  {
    id: 'back_upper_left',
    view: 'back',
    side: 'left',
    precision: 'detailed',
    parentId: 'upper_back',
    nameAr: 'يسار أعلى الظهر',
    nameEn: 'Left Upper Back',
    fullLabelAr: 'يسار أعلى الظهر — من الخلف',
    fullLabelEn: 'Left Upper Back — Back',
    svgPath: 'M 93 91 H 118 V 147 H 93 Z',
    cx: 105,
    cy: 119,
  },
  {
    id: 'back_upper_midline',
    view: 'back',
    side: 'center',
    precision: 'detailed',
    parentId: 'upper_back',
    nameAr: 'منتصف أعلى الظهر',
    nameEn: 'Midline Upper Back',
    fullLabelAr: 'منتصف أعلى الظهر (بمحاذاة العمود الفقري) — من الخلف',
    fullLabelEn: 'Midline Upper Back (along spine) — Back',
    svgPath: 'M 118 91 H 142 V 147 H 118 Z',
    cx: 130,
    cy: 119,
  },
  {
    id: 'back_upper_right',
    view: 'back',
    side: 'right',
    precision: 'detailed',
    parentId: 'upper_back',
    nameAr: 'يمين أعلى الظهر',
    nameEn: 'Right Upper Back',
    fullLabelAr: 'يمين أعلى الظهر — من الخلف',
    fullLabelEn: 'Right Upper Back — Back',
    svgPath: 'M 142 91 H 167 V 147 H 142 Z',
    cx: 155,
    cy: 119,
  },
  {
    id: 'back_mid_left',
    view: 'back',
    side: 'left',
    precision: 'detailed',
    parentId: 'upper_back',
    nameAr: 'يسار وسط الظهر',
    nameEn: 'Left Middle Back',
    fullLabelAr: 'يسار وسط الظهر — من الخلف',
    fullLabelEn: 'Left Middle Back — Back',
    svgPath: 'M 91 147 H 118 V 203 H 91 Z',
    cx: 105,
    cy: 175,
  },
  {
    id: 'back_mid_midline',
    view: 'back',
    side: 'center',
    precision: 'detailed',
    parentId: 'upper_back',
    nameAr: 'منتصف وسط الظهر',
    nameEn: 'Midline Middle Back',
    fullLabelAr: 'منتصف وسط الظهر (بمحاذاة العمود الفقري) — من الخلف',
    fullLabelEn: 'Midline Middle Back (along spine) — Back',
    svgPath: 'M 118 147 H 142 V 203 H 118 Z',
    cx: 130,
    cy: 175,
  },
  {
    id: 'back_mid_right',
    view: 'back',
    side: 'right',
    precision: 'detailed',
    parentId: 'upper_back',
    nameAr: 'يمين وسط الظهر',
    nameEn: 'Right Middle Back',
    fullLabelAr: 'يمين وسط الظهر — من الخلف',
    fullLabelEn: 'Right Middle Back — Back',
    svgPath: 'M 142 147 H 169 V 203 H 142 Z',
    cx: 155,
    cy: 175,
  },
  {
    id: 'back_lower_left',
    view: 'back',
    side: 'left',
    precision: 'detailed',
    parentId: 'lower_back',
    nameAr: 'يسار أسفل الظهر',
    nameEn: 'Left Lower Back',
    fullLabelAr: 'يسار أسفل الظهر — من الخلف',
    fullLabelEn: 'Left Lower Back — Back',
    svgPath: 'M 91 203 H 118 V 258 H 91 Z',
    cx: 105,
    cy: 230,
  },
  {
    id: 'back_lower_midline',
    view: 'back',
    side: 'center',
    precision: 'detailed',
    parentId: 'lower_back',
    nameAr: 'منتصف أسفل الظهر',
    nameEn: 'Midline Lower Back',
    fullLabelAr: 'منتصف أسفل الظهر — من الخلف',
    fullLabelEn: 'Midline Lower Back — Back',
    svgPath: 'M 118 203 H 142 V 258 H 118 Z',
    cx: 130,
    cy: 230,
  },
  {
    id: 'back_lower_right',
    view: 'back',
    side: 'right',
    precision: 'detailed',
    parentId: 'lower_back',
    nameAr: 'يمين أسفل الظهر',
    nameEn: 'Right Lower Back',
    fullLabelAr: 'يمين أسفل الظهر — من الخلف',
    fullLabelEn: 'Right Lower Back — Back',
    svgPath: 'M 142 203 H 169 V 258 H 142 Z',
    cx: 155,
    cy: 230,
  },
];

export function getRegionsForPrecision(precision: PainPrecisionLevel): BodyRegionMeta[] {
  return BODY_REGIONS.filter(
    (r) => r.precision === 'both' || r.precision === precision
  );
}

export function getRegionMeta(
  id: BodyRegionId | null | undefined,
  preferredPrecision?: PainPrecisionLevel
): BodyRegionMeta | undefined {
  if (!id) return undefined;
  if (preferredPrecision) {
    const exact = BODY_REGIONS.find(
      (r) => r.id === id && (r.precision === 'both' || r.precision === preferredPrecision)
    );
    if (exact) return exact;
  }
  return BODY_REGIONS.find((r) => r.id === id);
}

/**
 * Resolves which region ID should be highlighted on the active precision map:
 * - If storedId exists natively in activePrecision, return it directly.
 * - Switching from 'detailed' -> 'general': shows parent region while keeping the stored detailed ID intact!
 * - Switching from 'general' -> 'detailed': if stored ID is a pure 'general' parent (like abdomen, lower_back, or knee),
 *   returns null so the patient selects the exact detailed sub-part themselves without guessing!
 */
export function resolveDisplayedRegionId(
  storedId: BodyRegionId | null | undefined,
  activePrecision: PainPrecisionLevel
): BodyRegionId | null {
  if (!storedId) return null;

  const directMatch = BODY_REGIONS.find(
    (r) => r.id === storedId && (r.precision === 'both' || r.precision === activePrecision)
  );
  if (directMatch) {
    return directMatch.id;
  }

  const meta = getRegionMeta(storedId);
  if (!meta) return null;

  if (activePrecision === 'general') {
    return meta.parentId || null;
  }

  // activePrecision === 'detailed' and storedId is pure 'general' parent
  return null;
}

export function formatRegionLabel(
  id: BodyRegionId | null | undefined,
  language: Language
): string {
  const meta = getRegionMeta(id);
  if (!meta) return language === 'ar' ? 'غير محدد' : 'Not set';
  return language === 'ar' ? meta.fullLabelAr : meta.fullLabelEn;
}
