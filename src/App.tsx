/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useEffect, useState } from 'react';
import { SessionProvider, useSession } from './context/SessionContext';
import { TopBar } from './components/TopBar';
import { AccessibilityModal } from './components/AccessibilityModal';
import { FloatingAssistantButton } from './components/FloatingAssistantButton';
import { ContourBackground, ContourIntensity } from './components/ContourBackground';
import { SCREEN_TITLES } from './data/translations';
import { Screen1Home } from './screens/Screen1Home';
import { Screen2Dashboard } from './screens/Screen2Dashboard';
import { Screen3Profile } from './screens/Screen3Profile';
import { Screen4Triage } from './screens/Screen4Triage';
import { Screen5BodyMap } from './screens/Screen5BodyMap';
import { Screen6Analysis } from './screens/Screen6Analysis';
import { Screen7ConfirmSummary } from './screens/Screen7ConfirmSummary';
import { Screen8Assistant } from './screens/Screen8Assistant';
import { Screen9Notifications } from './screens/Screen9Notifications';
import { Screen10Practitioner } from './screens/Screen10Practitioner';
import { WifiOff } from 'lucide-react';

const AppShell: React.FC = () => {
  const {
    currentScreen,
    practitionerMode,
    sessionActive,
    navigateTo,
    language,
    simulationFlags,
  } = useSession();
  const [accessibilityOpen, setAccessibilityOpen] = useState(false);

  useEffect(() => {
    const activeKey = practitionerMode ? 'practitioner' : currentScreen;
    const pageTitle =
      language === 'ar'
        ? SCREEN_TITLES[activeKey].ar
        : SCREEN_TITLES[activeKey].en;
    document.title =
      language === 'ar' ? `وِفاق | ${pageTitle}` : `Wifaq (وِفاق) | ${pageTitle}`;
  }, [currentScreen, practitionerMode, language]);

  const renderScreen = () => {
    if (practitionerMode || currentScreen === 'practitioner') {
      return <Screen10Practitioner />;
    }
    switch (currentScreen) {
      case 'home':
        return <Screen1Home />;
      case 'dashboard':
        return <Screen2Dashboard />;
      case 'profile':
        return <Screen3Profile />;
      case 'triage':
        return <Screen4Triage />;
      case 'bodymap':
        return <Screen5BodyMap />;
      case 'analysis':
        return <Screen6Analysis />;
      case 'confirm':
        return <Screen7ConfirmSummary />;
      case 'assistant':
        return <Screen8Assistant />;
      case 'notifications':
        return <Screen9Notifications />;
      default:
        return <Screen1Home />;
    }
  };

  const contourIntensity: ContourIntensity =
    !practitionerMode && (currentScreen === 'home' || currentScreen === 'dashboard')
      ? 'prominent'
      : 'calm';

  return (
    <div className="relative min-h-screen flex flex-col bg-[#F5F8FB] dark:bg-[#091826] text-[#12304A] dark:text-[#E6F0F8]">
      <ContourBackground intensity={contourIntensity} />
      <TopBar onOpenAccessibility={() => setAccessibilityOpen(true)} />

      {/* Explicit Offline Notice Banner when offline simulation is enabled */}
      {simulationFlags.offline && (
        <div
          role="alert"
          className="relative z-20 bg-[#FEF6E8] dark:bg-[#332308] border-b border-[#8A570F]/30 dark:border-[#FBBF24]/40 px-4 py-2 text-center text-sm font-semibold text-[#8A570F] dark:text-[#FBBF24] flex items-center justify-center gap-2"
        >
          <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>
            {language === 'ar'
              ? 'الاتصال متوقف حاليًا (محاكاة) — الإدخالات محفوظة محليًا، ويمكنك طلب مساعدة الممارس الموجود.'
              : 'Offline mode active (simulation) — Inputs are saved locally; ask the practitioner beside you if needed.'}
          </span>
        </div>
      )}

      <main id="main-content" className="relative z-10 flex-1">
        {renderScreen()}
      </main>

      {/* Mobile Bottom Sticky Quick Navigation (only during active patient session, kept separate from Floating Assistant) */}
      {sessionActive &&
        !practitionerMode &&
        currentScreen !== 'home' &&
        currentScreen !== 'assistant' && (
          <div className="sm:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-[#0C1D2E]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 px-3 py-2 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => navigateTo('dashboard')}
              className="flex-1 min-h-[48px] rounded-xl border border-[#12304A]/25 dark:border-slate-700 text-sm font-semibold text-[#12304A] dark:text-white"
            >
              {language === 'ar' ? 'زيارتي الآن' : 'My Visit'}
            </button>
            <button
              type="button"
              onClick={() =>
                navigateTo(currentScreen === 'bodymap' ? 'confirm' : 'bodymap')
              }
              className={`flex-1 min-h-[48px] rounded-xl text-white text-sm font-semibold ${
                currentScreen === 'bodymap'
                  ? 'bg-[#12304A] dark:bg-[#1D4568]'
                  : 'bg-[#0F766E] dark:bg-[#14B8A6] dark:text-[#062220]'
              }`}
            >
              {currentScreen === 'bodymap'
                ? language === 'ar'
                  ? 'تأكيد المعنى'
                  : 'Confirm'
                : language === 'ar'
                ? 'خريطة الجسم'
                : 'Body Map'}
            </button>
          </div>
        )}

      <FloatingAssistantButton />
      <AccessibilityModal
        open={accessibilityOpen}
        onClose={() => setAccessibilityOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <SessionProvider>
      <AppShell />
    </SessionProvider>
  );
}
