import React, { useState } from 'react';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Trash2,
  List,
  Crosshair,
  CircleDot,
  ArrowRight,
  HelpCircle,
  ArrowLeftRight,
  SlidersHorizontal,
  Info,
  CheckCircle2,
} from 'lucide-react';
import {
  BACK_SILHOUETTE_PATH,
  BodyRegionMeta,
  FRONT_SILHOUETTE_PATH,
  getRegionMeta,
  getRegionsForPrecision,
  resolveDisplayedRegionId,
} from '../data/bodyRegions';
import {
  BodyRegionId,
  BodyViewSide,
  Language,
  PainPrecisionLevel,
  PainRelation,
  PainSelectionMode,
} from '../types/session';

interface InteractiveBodyTwinProps {
  language: Language;
  startRegion: BodyRegionId | null;
  currentRegion: BodyRegionId | null;
  painRelation: PainRelation;
  precisionLevel?: PainPrecisionLevel;
  onChangePrecisionLevel?: (level: PainPrecisionLevel) => void;
  selectionMode?: PainSelectionMode;
  onChangeSelectionMode?: (mode: PainSelectionMode) => void;
  onSelectRegion?: (region: BodyRegionId, slot?: 'start' | 'current' | 'auto') => void;
  onUndo?: () => void;
  onClear?: () => void;
  readOnly?: boolean;
  compact?: boolean;
  activeSelectionTarget?: 'start' | 'current' | 'auto';
  showTextListByDefault?: boolean;
  selectionConfirmed?: boolean;
}

export const InteractiveBodyTwin: React.FC<InteractiveBodyTwinProps> = ({
  language,
  startRegion,
  currentRegion,
  painRelation,
  precisionLevel = 'general',
  onChangePrecisionLevel,
  selectionMode = 'area',
  onChangeSelectionMode,
  onSelectRegion,
  onUndo,
  onClear,
  readOnly = false,
  compact = false,
  activeSelectionTarget = 'auto',
  showTextListByDefault = false,
  selectionConfirmed = false,
}) => {
  const [activeView, setActiveView] = useState<BodyViewSide>('front');
  const [zoom, setZoom] = useState<number>(1);
  const [showTextList, setShowTextList] = useState<boolean>(showTextListByDefault);

  // Resolve displayed region IDs according to active precision (without overwriting stored details)
  const effectivePrecision: PainPrecisionLevel = readOnly
    ? // In read-only summaries / doctor view, always render the exact recorded precision if any detailed region is stored
      getRegionMeta(startRegion)?.precision === 'detailed' ||
      getRegionMeta(currentRegion)?.precision === 'detailed'
      ? 'detailed'
      : precisionLevel
    : precisionLevel;

  const displayedStartId = resolveDisplayedRegionId(startRegion, effectivePrecision);
  const displayedCurrentId = resolveDisplayedRegionId(currentRegion, effectivePrecision);

  const storedStartMeta = getRegionMeta(startRegion);
  const storedCurrentMeta = getRegionMeta(currentRegion);

  const displayedStartMeta = getRegionMeta(displayedStartId, effectivePrecision);
  const displayedCurrentMeta = getRegionMeta(displayedCurrentId, effectivePrecision);

  // Detect if user switched from General -> Detailed while a general-only parent (e.g. abdomen, lower_back, knee) is stored
  const needsDetailedRefinementForStart =
    !readOnly &&
    effectivePrecision === 'detailed' &&
    Boolean(startRegion) &&
    displayedStartId === null;
  const needsDetailedRefinementForCurrent =
    !readOnly &&
    effectivePrecision === 'detailed' &&
    Boolean(currentRegion) &&
    displayedCurrentId === null;

  const hasTwoRegions = Boolean(
    storedStartMeta && storedCurrentMeta && storedStartMeta.id !== storedCurrentMeta.id
  );

  const precisionRegions = getRegionsForPrecision(effectivePrecision);
  const frontRegions = precisionRegions.filter((r) => r.view === 'front');
  const backRegions = precisionRegions.filter((r) => r.view === 'back');

  const renderSvgFigure = (view: BodyViewSide) => {
    const viewRegions = precisionRegions.filter((r) => r.view === view);
    const silhouettePath = view === 'front' ? FRONT_SILHOUETTE_PATH : BACK_SILHOUETTE_PATH;

    const startOnThisView =
      displayedStartMeta && displayedStartMeta.view === view ? displayedStartMeta : null;
    const currentOnThisView =
      displayedCurrentMeta && displayedCurrentMeta.view === view ? displayedCurrentMeta : null;
    const canDrawPathOnThisView = Boolean(
      startOnThisView && currentOnThisView && startOnThisView.id !== currentOnThisView.id
    );

    // Invariant anatomical Patient Right / Left labels (never flipped by RTL/LTR UI!)
    // Front: viewer's left = Patient's Right, viewer's right = Patient's Left
    // Back: viewer's left = Patient's Left, viewer's right = Patient's Right
    const leftSideLabel =
      view === 'front'
        ? language === 'ar'
          ? 'يمين المريض'
          : "Patient's Right"
        : language === 'ar'
        ? 'يسار المريض'
        : "Patient's Left";

    const rightSideLabel =
      view === 'front'
        ? language === 'ar'
          ? 'يسار المريض'
          : "Patient's Left"
        : language === 'ar'
        ? 'يمين المريض'
        : "Patient's Right";

    const viewLabel =
      view === 'front'
        ? language === 'ar'
          ? 'الواجهة الأمامية'
          : 'Front View'
        : language === 'ar'
        ? 'الواجهة الخلفية'
        : 'Back View';

    const clipId = `silhouetteClip_${view}_${readOnly ? 'ro' : 'ed'}_${effectivePrecision}`;
    const gradId = `bodyGrad_${view}_${readOnly ? 'ro' : 'ed'}`;
    const arrowId = `painArrow_${view}_${readOnly ? 'ro' : 'ed'}`;

    return (
      <div
        key={view}
        dir="ltr"
        className="relative flex flex-col items-center rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/60 p-2 sm:p-2.5 select-none"
      >
        {/* Top anatomical orientation header */}
        <div className="w-full flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300 px-0.5 mb-0.5">
          <span className="px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-[#12304A] dark:text-slate-200">
            {leftSideLabel}
          </span>
          <span className="text-[#12304A] dark:text-slate-200 font-bold">{viewLabel}</span>
          <span className="px-2 py-0.5 rounded bg-slate-200/80 dark:bg-slate-800 text-[#12304A] dark:text-slate-200">
            {rightSideLabel}
          </span>
        </div>

        <div
          className="overflow-auto flex items-center justify-center w-full"
          style={{ maxHeight: compact ? '265px' : '495px' }}
        >
          <svg
            viewBox="20 12 220 492"
            role="img"
            aria-label={`${viewLabel} — ${leftSideLabel} / ${rightSideLabel}`}
            className="w-full h-auto transition-transform duration-200"
            style={{
              maxHeight: compact ? '255px' : '480px',
              transform: `scale(${zoom})`,
              transformOrigin: 'center center',
            }}
          >
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#D3DDE8" stopOpacity="0.95" />
                <stop offset="35%" stopColor="#EDF2F7" stopOpacity="1" />
                <stop offset="65%" stopColor="#E1E9F1" stopOpacity="1" />
                <stop offset="100%" stopColor="#B8C7D8" stopOpacity="0.92" />
              </linearGradient>

              <clipPath id={clipId}>
                <ellipse cx="130" cy="41" rx="21" ry="25" />
                <path d={silhouettePath} />
              </clipPath>

              <marker
                id={arrowId}
                markerWidth="10"
                markerHeight="10"
                refX="7"
                refY="3.5"
                orient="auto"
              >
                <polygon points="0 0, 8 3.5, 0 7" fill="var(--color-petrol)" />
              </marker>
            </defs>

            {/* Neutral Blue-Gray Anatomical Silhouette */}
            <g className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.6">
              <ellipse
                cx="130"
                cy="41"
                rx="21"
                ry="25"
                fill={`url(#${gradId})`}
                className="dark:fill-[#223952]"
              />
              <path
                d={silhouettePath}
                fill={`url(#${gradId})`}
                className="dark:fill-[#223952]"
              />
            </g>

            {/* Distinct Visual Landmarks: Front vs Back recognizable immediately without text */}
            {view === 'front' ? (
              <g
                className="stroke-slate-500/60 dark:stroke-slate-400/50"
                strokeWidth="1.15"
                fill="none"
                pointerEvents="none"
              >
                {/* Facial landmarks (brow arc, nose line, chin curve, ear hints) */}
                <path d="M 119 36 Q 123 34 127 36" />
                <path d="M 133 36 Q 137 34 141 36" />
                <path d="M 130 37 L 130 46" />
                <path d="M 124 53 Q 130 56 136 53" />
                {/* Neck / collarbones */}
                <path d="M 117 66 Q 130 70 143 66" />
                <path d="M 94 97 Q 112 104 130 98 Q 148 104 166 97" />
                {/* Sternum & ribcage */}
                <line x1="130" y1="100" x2="130" y2="162" strokeDasharray="3 3" />
                <path d="M 97 146 Q 130 162 163 146" />
                {/* Navel */}
                <circle cx="130" cy="215" r="2" fill="currentColor" className="text-slate-400" />
                {/* Front elbow crease arcs */}
                <path d="M 46 188 Q 56 193 67 187" />
                <path d="M 193 187 Q 204 193 214 188" />
                {/* Kneecaps (Patella ovals — unmistakably Front!) */}
                <ellipse
                  cx="103"
                  cy="376"
                  rx="8.5"
                  ry="10"
                  className="fill-white/45 dark:fill-slate-600/40 stroke-slate-500/70 dark:stroke-slate-400/60"
                />
                <ellipse
                  cx="157"
                  cy="376"
                  rx="8.5"
                  ry="10"
                  className="fill-white/45 dark:fill-slate-600/40 stroke-slate-500/70 dark:stroke-slate-400/60"
                />
                {/* Anterior shin ridge & front toes hint */}
                <line x1="102" y1="392" x2="100" y2="462" strokeOpacity="0.4" />
                <line x1="158" y1="392" x2="160" y2="462" strokeOpacity="0.4" />
                <path d="M 88 487 Q 98 492 108 487" />
                <path d="M 152 487 Q 162 492 172 487" />
              </g>
            ) : (
              <g
                className="stroke-slate-500/65 dark:stroke-slate-400/55"
                strokeWidth="1.2"
                fill="none"
                pointerEvents="none"
              >
                {/* Occiput / back of head contour (no face) */}
                <path
                  d="M 111 38 Q 130 22 149 38 Q 147 54 130 58 Q 113 54 111 38 Z"
                  className="fill-slate-400/20 dark:fill-slate-800/40"
                />
                {/* Nape of neck */}
                <path d="M 118 66 Q 130 62 142 66" />
                {/* Scapulae (Shoulder blades) */}
                <path d="M 96 108 Q 112 126 105 144 Q 93 132 96 108 Z" />
                <path d="M 164 108 Q 148 126 155 144 Q 167 132 164 108 Z" />
                {/* Spine midline strip */}
                <line x1="130" y1="90" x2="130" y2="255" strokeDasharray="4 3" strokeWidth="1.5" />
                {/* Back elbow bony prominences */}
                <circle cx="56" cy="190" r="4" strokeOpacity="0.65" />
                <circle cx="204" cy="190" r="4" strokeOpacity="0.65" />
                {/* Gluteal fold */}
                <path d="M 94 252 Q 112 262 130 256 Q 148 262 166 252" />
                {/* Popliteal knee creases (ثنية الركبة من الخلف) */}
                <path d="M 90 374 Q 103 379 116 374" strokeWidth="1.5" />
                <path d="M 92 379 Q 103 383 114 379" strokeOpacity="0.55" />
                <path d="M 144 374 Q 157 379 170 374" strokeWidth="1.5" />
                <path d="M 146 379 Q 157 383 168 379" strokeOpacity="0.55" />
                {/* Calf muscle prominence (بروز بطة الساق) */}
                <path
                  d="M 91 404 Q 87 428 96 446 Q 105 452 112 438 Q 115 418 112 404"
                  strokeWidth="1.35"
                />
                <path
                  d="M 169 404 Q 173 428 164 446 Q 155 452 148 438 Q 145 418 148 404"
                  strokeWidth="1.35"
                />
                {/* Achilles tendon & heel */}
                <line x1="101" y1="452" x2="101" y2="482" />
                <line x1="159" y1="452" x2="159" y2="482" />
                <path d="M 92 484 Q 100 490 108 484" />
                <path d="M 152 484 Q 160 490 168 484" />
              </g>
            )}

            {/* Clipped Interactive Hit Regions Following Anatomical Silhouette */}
            <g clipPath={`url(#${clipId})`}>
              {viewRegions.map((reg: BodyRegionMeta) => {
                const isStart = displayedStartId === reg.id;
                const isCurrent = displayedCurrentId === reg.id;
                const isSelected = isStart || isCurrent;

                const fillColor = isSelected ? 'var(--color-petrol)' : 'transparent';
                const fillOp = isSelected
                  ? selectionMode === 'area'
                    ? 0.32
                    : 0.18
                  : 1;

                const strokeColor = isSelected
                  ? 'var(--color-petrol)'
                  : readOnly
                  ? 'transparent'
                  : 'rgba(100, 116, 139, 0.34)';

                return (
                  <g
                    key={`${reg.id}_${reg.precision}`}
                    onClick={() => {
                      if (!readOnly && onSelectRegion) {
                        onSelectRegion(reg.id, activeSelectionTarget);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (!readOnly && onSelectRegion && (e.key === 'Enter' || e.key === ' ')) {
                        e.preventDefault();
                        onSelectRegion(reg.id, activeSelectionTarget);
                      }
                    }}
                    tabIndex={readOnly ? -1 : 0}
                    role={readOnly ? undefined : 'button'}
                    aria-label={language === 'ar' ? reg.fullLabelAr : reg.fullLabelEn}
                    aria-pressed={isSelected}
                    className={readOnly ? '' : 'cursor-pointer focus:outline-none'}
                  >
                    <path
                      d={reg.svgPath}
                      fill={fillColor}
                      fillOpacity={fillOp}
                      stroke={strokeColor}
                      strokeWidth={isSelected ? '2.6' : '0.9'}
                      strokeDasharray={isSelected ? undefined : '2.5 2.5'}
                      className={
                        readOnly
                          ? ''
                          : 'transition-colors duration-150 hover:fill-[#0F766E]/20 hover:stroke-[#0F766E] dark:hover:fill-[#2DD4BF]/20 dark:hover:stroke-[#2DD4BF]'
                      }
                    />
                  </g>
                );
              })}
            </g>

            {/* Point mode target ring + Distinct Shape Marker Pins (Circle 1 vs Square 2) */}
            {viewRegions.map((reg: BodyRegionMeta) => {
              const isStart = displayedStartId === reg.id;
              const isCurrent = displayedCurrentId === reg.id;
              if (!isStart && !isCurrent) return null;

              const pinSize = compact ? 17 : 20;

              return (
                <g key={`pin_${reg.id}_${reg.precision}`} pointerEvents="none">
                  {selectionMode === 'point' && (
                    <circle
                      cx={reg.cx}
                      cy={reg.cy}
                      r={compact ? 13 : 16}
                      fill="none"
                      stroke="var(--color-petrol)"
                      strokeWidth="1.6"
                      strokeDasharray="3 2"
                    />
                  )}

                  {isStart && (
                    <g>
                      <circle
                        cx={reg.cx}
                        cy={reg.cy}
                        r={compact ? 8.5 : 10.5}
                        fill="#0F766E"
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                      <text
                        x={reg.cx}
                        y={reg.cy + 3.5}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill="#FFFFFF"
                      >
                        1
                      </text>
                    </g>
                  )}

                  {isCurrent && !isStart && (
                    <g>
                      <rect
                        x={reg.cx - pinSize / 2}
                        y={reg.cy - pinSize / 2}
                        width={pinSize}
                        height={pinSize}
                        rx="5"
                        fill="#12304A"
                        stroke="var(--color-petrol)"
                        strokeWidth="2"
                      />
                      <text
                        x={reg.cx}
                        y={reg.cy + 3.5}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill="#FFFFFF"
                      >
                        2
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* Radiating Arrowhead ONLY when painRelation === 'radiating' */}
            {canDrawPathOnThisView &&
              painRelation === 'radiating' &&
              startOnThisView &&
              currentOnThisView && (
                <path
                  d={`M ${startOnThisView.cx} ${startOnThisView.cy} Q ${
                    (startOnThisView.cx + currentOnThisView.cx) / 2 - 12
                  } ${(startOnThisView.cy + currentOnThisView.cy) / 2} ${currentOnThisView.cx} ${
                    currentOnThisView.cy
                  }`}
                  fill="none"
                  stroke="var(--color-petrol)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  markerEnd={`url(#${arrowId})`}
                  pointerEvents="none"
                />
              )}

            {/* Separate pain dashed separator (NO arrow, 2 distinct marker shapes) */}
            {canDrawPathOnThisView &&
              painRelation === 'separate' &&
              startOnThisView &&
              currentOnThisView && (
                <line
                  x1={startOnThisView.cx}
                  y1={startOnThisView.cy}
                  x2={currentOnThisView.cx}
                  y2={currentOnThisView.cy}
                  stroke="#64748B"
                  strokeWidth="1.5"
                  strokeDasharray="3 5"
                  opacity="0.65"
                  pointerEvents="none"
                />
              )}
          </svg>
        </div>

        {/* Cross-view connection notice if start is Front and current is Back */}
        {hasTwoRegions &&
          storedStartMeta &&
          storedCurrentMeta &&
          storedStartMeta.view !== storedCurrentMeta.view &&
          view === activeView && (
            <div className="mt-1 text-xs text-slate-600 dark:text-slate-300 text-center">
              {painRelation === 'radiating'
                ? language === 'ar'
                  ? `امتداد من ${storedStartMeta.fullLabelAr} إلى ${storedCurrentMeta.fullLabelAr}`
                  : `Radiates from ${storedStartMeta.fullLabelEn} to ${storedCurrentMeta.fullLabelEn}`
                : language === 'ar'
                ? 'موضعان بين الواجهة الأمامية والخلفية'
                : 'Marked across Front and Back views'}
            </div>
          )}
      </div>
    );
  };

  // Format full descriptive label below the map, preserving detailed detail even when viewing in General mode
  const renderLabelForSlot = (
    storedMeta: BodyRegionMeta | undefined,
    displayedId: BodyRegionId | null
  ) => {
    if (!storedMeta) {
      return language === 'ar' ? 'غير محدد' : 'Not set';
    }
    const storedText = language === 'ar' ? storedMeta.fullLabelAr : storedMeta.fullLabelEn;

    if (
      !readOnly &&
      effectivePrecision === 'general' &&
      storedMeta.precision === 'detailed' &&
      displayedId
    ) {
      const parentMeta = getRegionMeta(displayedId, 'general');
      if (parentMeta) {
        return language === 'ar'
          ? `${parentMeta.fullLabelAr} (التفصيل المسجّل: ${storedText})`
          : `${parentMeta.fullLabelEn} (Saved detail: ${storedText})`;
      }
    }

    if (!readOnly && effectivePrecision === 'detailed' && displayedId === null) {
      return language === 'ar'
        ? `${storedText} — اختر الجزء الأدق`
        : `${storedText} — select exact sub-part`;
    }

    return storedText;
  };

  return (
    <div className="w-full space-y-2.5">
      {/* Compact Interactive Toolbar (hidden in readOnly cards) */}
      {!readOnly && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-700/80 bg-[#F5F8FB] dark:bg-[#0B1B2B] p-2 sm:p-2.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {/* Precision + Selection Mode */}
            <div className="flex flex-wrap items-center gap-2">
              {onChangePrecisionLevel && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#12304A] dark:text-slate-100">
                    <span className="w-6 h-6 rounded-md bg-[#E4F4F1] dark:bg-[#103235] text-[#0F766E] dark:text-[#2DD4BF] flex items-center justify-center">
                      <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <span>{language === 'ar' ? 'دقة التحديد:' : 'Precision:'}</span>
                  </span>
                  <div
                    role="group"
                    aria-label={language === 'ar' ? 'دقة التحديد' : 'Selection Precision'}
                    className="flex items-center gap-1 bg-white dark:bg-slate-800/90 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700"
                  >
                    <button
                      type="button"
                      onClick={() => onChangePrecisionLevel('general')}
                      aria-pressed={effectivePrecision === 'general'}
                      className={`min-h-[44px] sm:min-h-[48px] px-3.5 py-1 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                        effectivePrecision === 'general'
                          ? 'bg-[#0F766E] text-white shadow-sm dark:bg-[#14B8A6] dark:text-[#062220]'
                          : 'text-[#12304A] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      {language === 'ar' ? 'عام' : 'General'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangePrecisionLevel('detailed')}
                      aria-pressed={effectivePrecision === 'detailed'}
                      className={`min-h-[44px] sm:min-h-[48px] px-3.5 py-1 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                        effectivePrecision === 'detailed'
                          ? 'bg-[#0F766E] text-white shadow-sm dark:bg-[#14B8A6] dark:text-[#062220]'
                          : 'text-[#12304A] dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      {language === 'ar' ? 'مفصّل' : 'Detailed'}
                    </button>
                  </div>
                </div>
              )}

              {onChangeSelectionMode && (
                <div className="flex items-center gap-1 bg-white dark:bg-slate-800/90 p-0.5 rounded-xl border border-slate-200 dark:border-slate-700">
                  <button
                    type="button"
                    onClick={() => onChangeSelectionMode('point')}
                    className={`min-h-[44px] sm:min-h-[48px] px-3 py-1 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      selectionMode === 'point'
                        ? 'border border-[#0F766E] bg-[#E4F4F1] text-[#0F766E] dark:border-[#2DD4BF] dark:bg-[#103235] dark:text-[#5EEAD4]'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Crosshair className="w-4 h-4" aria-hidden="true" />
                    <span>{language === 'ar' ? 'نقطة' : 'Point'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeSelectionMode('area')}
                    className={`min-h-[44px] sm:min-h-[48px] px-3 py-1 rounded-lg text-sm font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                      selectionMode === 'area'
                        ? 'border border-[#0F766E] bg-[#E4F4F1] text-[#0F766E] dark:border-[#2DD4BF] dark:bg-[#103235] dark:text-[#5EEAD4]'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <CircleDot className="w-4 h-4" aria-hidden="true" />
                    <span>{language === 'ar' ? 'مساحة' : 'Area'}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Compact Utility Strip (Zoom In/Out + Undo + Clear) + Text List */}
            <div className="flex flex-wrap items-center gap-1.5">
              <div
                role="group"
                aria-label={language === 'ar' ? 'أدوات التكبير والتراجع' : 'Zoom and undo tools'}
                className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 divide-x rtl:divide-x-reverse divide-slate-200 dark:divide-slate-700 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.2).toFixed(2)))}
                  aria-label={language === 'ar' ? 'تكبير الرسم' : 'Zoom in'}
                  className="min-h-[48px] min-w-[48px] px-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-center transition-colors"
                >
                  <ZoomIn className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(1, +(z - 0.2).toFixed(2)))}
                  aria-label={language === 'ar' ? 'تصغير الرسم' : 'Zoom out'}
                  className="min-h-[48px] min-w-[48px] px-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-center transition-colors"
                >
                  <ZoomOut className="w-5 h-5" aria-hidden="true" />
                </button>
                {onUndo && (
                  <button
                    type="button"
                    onClick={onUndo}
                    className="min-h-[48px] px-3 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-1.5 text-sm font-medium whitespace-nowrap transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>{language === 'ar' ? 'تراجع' : 'Undo'}</span>
                  </button>
                )}
                {onClear && (
                  <button
                    type="button"
                    onClick={onClear}
                    className="min-h-[48px] px-3 text-[#B91C1C] dark:text-[#F87171] hover:bg-red-50 dark:hover:bg-red-950/40 flex items-center gap-1.5 text-sm font-medium whitespace-nowrap transition-colors"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <span>{language === 'ar' ? 'مسح' : 'Clear'}</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowTextList((v) => !v)}
                aria-expanded={showTextList}
                className={`min-h-[48px] px-3 rounded-xl border text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  showTextList
                    ? 'border-[#0F766E] bg-[#0F766E] text-white dark:border-[#2DD4BF] dark:bg-[#14B8A6] dark:text-[#062220]'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#12304A] dark:text-slate-200'
                }`}
              >
                <List className="w-4 h-4" aria-hidden="true" />
                <span>{language === 'ar' ? 'القائمة النصية' : 'Text List'}</span>
              </button>
            </div>
          </div>

          {/* Mobile Perspective Switcher (On tablet/desktop both views render side-by-side) */}
          <div className="flex md:hidden items-center w-full">
            <button
              type="button"
              onClick={() => setActiveView((v) => (v === 'front' ? 'back' : 'front'))}
              className="w-full min-h-[48px] px-4 py-2 rounded-xl border-2 border-[#0F766E] bg-[#E4F4F1] text-[#0F766E] dark:border-[#2DD4BF] dark:bg-[#103235] dark:text-[#5EEAD4] font-semibold text-sm flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
              <span>
                {activeView === 'front'
                  ? language === 'ar'
                    ? 'تبديل المنظور إلى: الخلف'
                    : 'Switch View: Back'
                  : language === 'ar'
                  ? 'تبديل المنظور إلى: الأمام'
                  : 'Switch View: Front'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Guidance notice when switching from General -> Detailed on a general-only parent */}
      {(needsDetailedRefinementForStart || needsDetailedRefinementForCurrent) && (
        <div
          role="status"
          className="rounded-xl border border-[#8A570F]/40 dark:border-[#FBBF24]/50 bg-[#FEF6E8] dark:bg-[#332308] px-3.5 py-2.5 flex items-start gap-2.5 text-sm text-[#8A570F] dark:text-[#FDE68A]"
        >
          <Info className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            {language === 'ar'
              ? `تم الاحتفاظ باختيارك العام (${storedStartMeta?.fullLabelAr || storedCurrentMeta?.fullLabelAr}). اختر الآن الجزء الأدق بنفسك من الرسم أو من القائمة النصية.`
              : `Your general selection (${storedStartMeta?.fullLabelEn || storedCurrentMeta?.fullLabelEn}) is preserved. Now select the exact sub-part yourself on the map or text list.`}
          </span>
        </div>
      )}

      {/* Body Figures: side-by-side on tablet/desktop (md:), single enlarged active view on mobile */}
      {compact ? (
        <div>{renderSvgFigure(storedStartMeta?.view === 'back' && !storedCurrentMeta ? 'back' : 'front')}</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className={activeView === 'front' ? 'block' : 'hidden md:block'}>
            {renderSvgFigure('front')}
          </div>
          <div className={activeView === 'back' ? 'block' : 'hidden md:block'}>
            {renderSvgFigure('back')}
          </div>
        </div>
      )}

      {/* Region Name Card Below Map (Repeats Petrol Selection Color + Clearly Separates Selected Now vs Confirmed vs Unresolved) */}
      <div
        className={`flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm border-2 transition-colors ${
          storedStartMeta
            ? 'border-[#0F766E]/45 bg-[#E4F4F1]/85 dark:border-[#2DD4BF]/45 dark:bg-[#103235]/85'
            : 'border-slate-200/80 dark:border-slate-700 bg-slate-100/90 dark:bg-slate-800/80'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 sm:gap-5">
          {/* Stage Chip: Clearly separates "Selected Now" (Petrol) vs "Confirmed" (Green) vs "Needs clarification" (Dark Amber) */}
          {storedStartMeta && (
            <div className="shrink-0">
              {hasTwoRegions && (!painRelation || painRelation === 'uncertain') ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FEF6E8] dark:bg-[#332308] border border-[#8A570F]/40 dark:border-[#FBBF24]/45 text-[#8A570F] dark:text-[#FBBF24] text-xs font-bold">
                  <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{language === 'ar' ? 'يحتاج توضيحًا' : 'Needs clarification'}</span>
                </span>
              ) : selectionConfirmed ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#26734D] text-white text-xs font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{language === 'ar' ? 'مؤكّد' : 'Confirmed'}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0F766E] text-white dark:bg-[#14B8A6] dark:text-[#062220] text-xs font-bold">
                  <CircleDot className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{language === 'ar' ? 'منطقة محددة الآن' : 'Selected Now'}</span>
                </span>
              )}
            </div>
          )}

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#0F766E] text-white text-xs font-bold shrink-0">
              1
            </span>
            <span className="text-[#12304A] dark:text-slate-200 font-medium">
              {language === 'ar' ? 'بداية الألم:' : 'Pain Start:'}{' '}
              <strong className="text-[#0F766E] dark:text-[#5EEAD4]">
                {renderLabelForSlot(storedStartMeta, displayedStartId)}
              </strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-[#12304A] border border-[#0F766E] dark:border-[#2DD4BF] text-white text-xs font-bold shrink-0">
              2
            </span>
            <span className="text-[#12304A] dark:text-slate-200 font-medium">
              {language === 'ar' ? 'الموضع الآن:' : 'Current:'}{' '}
              <strong className="text-[#0F766E] dark:text-[#5EEAD4]">
                {storedCurrentMeta
                  ? renderLabelForSlot(storedCurrentMeta, displayedCurrentId)
                  : language === 'ar'
                  ? 'لم يُحدد موضع ثانٍ'
                  : 'No 2nd spot'}
              </strong>
            </span>
          </div>
        </div>

        {/* Relation status indicator */}
        {hasTwoRegions && (
          <div className="flex items-center gap-1.5 font-semibold">
            {painRelation === 'radiating' && (
              <span className="inline-flex items-center gap-1.5 text-[#0F766E] dark:text-[#5EEAD4]">
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
                <span>
                  {language === 'ar' ? 'الألم امتد بين الموضعين' : 'Pain radiated between spots'}
                </span>
              </span>
            )}
            {painRelation === 'separate' && (
              <span className="inline-flex items-center gap-1.5 text-[#12304A] dark:text-slate-200">
                <CircleDot className="w-4 h-4" aria-hidden="true" />
                <span>
                  {language === 'ar' ? 'ألمان منفصلان بدون امتداد' : 'Two separate pains (no arrow)'}
                </span>
              </span>
            )}
            {(painRelation === 'uncertain' || painRelation === null) && (
              <span className="inline-flex items-center gap-1.5 text-[#8A570F] dark:text-[#FBBF24]">
                <HelpCircle className="w-4 h-4" aria-hidden="true" />
                <span>
                  {language === 'ar'
                    ? 'بانتظار توضيح: امتداد أم منفصل؟'
                    : 'Pending: radiating or separate?'}
                </span>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Linked Accessible Text List Organized by Front & Back */}
      {!readOnly && showTextList && (
        <div
          className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0B1B2B] p-4 space-y-4"
          aria-label={language === 'ar' ? 'اختيار موضع الألم من القائمة النصية' : 'Text-based body region selector'}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold text-[#12304A] dark:text-slate-100">
              {language === 'ar'
                ? `القائمة النصية المرتبطة بالرسم (${
                    effectivePrecision === 'general' ? 'الوضع العام' : 'الوضع المفصّل'
                  }):`
                : `Linked Accessible Region List (${
                    effectivePrecision === 'general' ? 'General' : 'Detailed'
                  } Mode):`}
            </p>
            {effectivePrecision === 'detailed' && (
              <button
                type="button"
                onClick={() => setZoom((z) => (z > 1 ? 1 : 1.4))}
                className="min-h-[40px] px-3 rounded-lg border border-slate-300 dark:border-slate-600 text-xs font-semibold text-[#12304A] dark:text-[#5EEAD4]"
              >
                {zoom > 1
                  ? language === 'ar'
                    ? 'إعادة ضبط التكبير'
                    : 'Reset Zoom'
                  : language === 'ar'
                  ? 'تكبير المناطق الدقيقة (المرفق/الركبة)'
                  : 'Zoom Small Targets (Elbow/Knee)'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Front Regions */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-600 dark:text-slate-400">
                {language === 'ar' ? 'الواجهة الأمامية (من الأمام)' : 'Front View'}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {frontRegions.map((reg) => {
                  const isStart = displayedStartId === reg.id;
                  const isCurr = displayedCurrentId === reg.id;
                  return (
                    <button
                      key={`list_f_${reg.id}`}
                      type="button"
                      onClick={() => {
                        setActiveView('front');
                        onSelectRegion && onSelectRegion(reg.id, activeSelectionTarget);
                      }}
                      className={`min-h-[48px] px-3 py-2 rounded-xl border-2 text-sm font-medium text-start transition-colors flex items-center justify-between gap-2 ${
                        isStart || isCurr
                          ? 'border-[#0F766E] bg-[#E4F4F1] text-[#0F766E] dark:border-[#2DD4BF] dark:bg-[#103235] dark:text-[#5EEAD4]'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-[#12304A] dark:text-slate-200 hover:border-[#0F766E] dark:hover:border-[#2DD4BF]'
                      }`}
                    >
                      <span>{language === 'ar' ? reg.nameAr : reg.nameEn}</span>
                      {(isStart || isCurr) && (
                        <span className="text-xs font-bold tabular-nums shrink-0">
                          {isStart ? '1' : '2'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Back Regions */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-600 dark:text-slate-400">
                {language === 'ar' ? 'الواجهة الخلفية (من الخلف)' : 'Back View'}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {backRegions.map((reg) => {
                  const isStart = displayedStartId === reg.id;
                  const isCurr = displayedCurrentId === reg.id;
                  return (
                    <button
                      key={`list_b_${reg.id}`}
                      type="button"
                      onClick={() => {
                        setActiveView('back');
                        onSelectRegion && onSelectRegion(reg.id, activeSelectionTarget);
                      }}
                      className={`min-h-[48px] px-3 py-2 rounded-xl border-2 text-sm font-medium text-start transition-colors flex items-center justify-between gap-2 ${
                        isStart || isCurr
                          ? 'border-[#0F766E] bg-[#E4F4F1] text-[#0F766E] dark:border-[#2DD4BF] dark:bg-[#103235] dark:text-[#5EEAD4]'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-[#12304A] dark:text-slate-200 hover:border-[#0F766E] dark:hover:border-[#2DD4BF]'
                      }`}
                    >
                      <span>{language === 'ar' ? reg.nameAr : reg.nameEn}</span>
                      {(isStart || isCurr) && (
                        <span className="text-xs font-bold tabular-nums shrink-0">
                          {isStart ? '1' : '2'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
