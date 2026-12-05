import React from 'react';

export type ContourIntensity = 'prominent' | 'calm';

interface ContourBackgroundProps {
  intensity?: ContourIntensity;
}

/**
 * Full-viewport ambient topographic contour layer.
 * Sits strictly behind main surfaces (z-0, pointer-events-none) so cards,
 * reading text, and the anatomical Body Twin remain completely solid and static.
 */
export const ContourBackground: React.FC<ContourBackgroundProps> = ({
  intensity = 'calm',
}) => {
  const isProminent = intensity === 'prominent';

  const washClass = isProminent
    ? 'opacity-[0.95] dark:opacity-[0.88]'
    : 'opacity-[0.65] dark:opacity-[0.62]';

  const strokePrimaryOpacity = isProminent ? 0.44 : 0.28;
  const strokeSecondaryOpacity = isProminent ? 0.32 : 0.20;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      {/* Layer 1 (Primary speed: 16s): Top-edge & right-margin blue-to-petrol luminous wash + primary contour line */}
      <div className={`absolute -inset-16 contour-layer-primary ${washClass}`}>
        <div
          className="absolute -top-24 -right-20 w-[62vw] min-w-[340px] max-w-[780px] h-[420px] rounded-full blur-3xl bg-[radial-gradient(ellipse_at_top_right,rgba(24,90,145,0.24),rgba(14,116,144,0.14)_48%,transparent_76%)] dark:bg-[radial-gradient(ellipse_at_top_right,rgba(56,189,248,0.22),rgba(34,211,238,0.13)_48%,transparent_76%)]"
        />

        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="w-full h-full dark:opacity-85"
        >
          <defs>
            <linearGradient id="bgContourGradPrimary" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--contour-blue)" stopOpacity={strokePrimaryOpacity} />
              <stop offset="52%" stopColor="var(--contour-petrol)" stopOpacity={strokePrimaryOpacity * 0.95} />
              <stop offset="100%" stopColor="var(--contour-teal)" stopOpacity={strokePrimaryOpacity * 0.78} />
            </linearGradient>
          </defs>

          {/* Smooth topographic contour curve sweeping across upper margin & down the outer side edge */}
          <path
            d="M -60 92 C 260 66, 635 128, 1020 88 C 1275 62, 1398 158, 1412 395 C 1424 605, 1378 770, 1428 965"
            fill="none"
            stroke="url(#bgContourGradPrimary)"
            strokeWidth="1.85"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* Layer 2 (Secondary speed: 21s): Complementary soft petrol glow + nested contour curve for subtle depth */}
      <div className={`absolute -inset-16 contour-layer-secondary ${washClass}`}>
        <div
          className="absolute top-[16%] -right-24 w-[44vw] min-w-[260px] max-w-[540px] h-[520px] rounded-full blur-3xl bg-[radial-gradient(circle_at_center,rgba(22,113,91,0.18),rgba(24,90,145,0.09)_55%,transparent_78%)] dark:bg-[radial-gradient(circle_at_center,rgba(45,212,191,0.17),rgba(56,189,248,0.09)_55%,transparent_78%)]"
        />

        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="w-full h-full dark:opacity-85"
        >
          <defs>
            <linearGradient id="bgContourGradSecondary" x1="15%" y1="0%" x2="95%" y2="100%">
              <stop offset="0%" stopColor="var(--contour-petrol)" stopOpacity={strokeSecondaryOpacity * 0.85} />
              <stop offset="55%" stopColor="var(--contour-blue)" stopOpacity={strokeSecondaryOpacity} />
              <stop offset="100%" stopColor="var(--contour-teal)" stopOpacity={strokeSecondaryOpacity * 0.85} />
            </linearGradient>
          </defs>

          <path
            d="M -60 128 C 250 102, 620 172, 1005 118 C 1245 84, 1368 188, 1384 432 C 1398 638, 1348 802, 1398 965"
            fill="none"
            stroke="url(#bgContourGradSecondary)"
            strokeWidth="1.35"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
    </div>
  );
};

/**
 * Integrated top-bar contour ribbon so the motion remains clearly visible
 * inside the sticky header strip even on screens where large cards fill the center
 * (such as the Body Map and Triage screens), sitting cleanly behind z-10 text & buttons.
 */
export const TopBarContourAccent: React.FC<ContourBackgroundProps> = ({
  intensity = 'calm',
}) => {
  const isProminent = intensity === 'prominent';
  const line1Opacity = isProminent ? 0.40 : 0.28;
  const line2Opacity = isProminent ? 0.28 : 0.20;

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 z-0 pointer-events-none overflow-hidden select-none"
    >
      {/* Wide soft bluish-white to mint gradient band across the header */}
      <div
        className={`absolute inset-0 ${
          isProminent
            ? 'bg-gradient-to-l from-[#E4F4F1]/80 via-[#F2F8FB]/70 to-[#F8FBFE]/85 dark:from-[#0F3136]/80 dark:via-[#0E2438]/75 dark:to-[#0C1D2E]/85'
            : 'bg-gradient-to-l from-[#E4F4F1]/55 via-[#F4F8FC]/65 to-[#F9FCFE]/80 dark:from-[#0E2B30]/75 dark:via-[#0D2134]/75 dark:to-[#0B1B2B]/85'
        }`}
      />

      {/* Primary header contour path (16s) */}
      <div className="absolute -inset-x-16 inset-y-0 contour-layer-primary">
        <svg
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="w-full h-full dark:opacity-85"
        >
          <defs>
            <linearGradient id="hdrContourGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--contour-blue)" stopOpacity={line1Opacity * 0.45} />
              <stop offset="50%" stopColor="var(--contour-petrol)" stopOpacity={line1Opacity} />
              <stop offset="100%" stopColor="var(--contour-blue)" stopOpacity={line1Opacity * 0.92} />
            </linearGradient>
          </defs>
          <path
            d="M -40 46 C 240 16, 560 66, 890 30 C 1140 6, 1310 52, 1480 24"
            fill="none"
            stroke="url(#hdrContourGrad1)"
            strokeWidth="1.65"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* Secondary header contour path (21s) */}
      <div className="absolute -inset-x-16 inset-y-0 contour-layer-secondary">
        <svg
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="w-full h-full dark:opacity-85"
        >
          <defs>
            <linearGradient id="hdrContourGrad2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--contour-petrol)" stopOpacity={line2Opacity * 0.4} />
              <stop offset="55%" stopColor="var(--contour-teal)" stopOpacity={line2Opacity} />
              <stop offset="100%" stopColor="var(--contour-petrol)" stopOpacity={line2Opacity * 0.85} />
            </linearGradient>
          </defs>
          <path
            d="M -40 24 C 280 58, 600 14, 930 48 C 1165 70, 1335 24, 1480 50"
            fill="none"
            stroke="url(#hdrContourGrad2)"
            strokeWidth="1.25"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
    </div>
  );
};
