import React from 'react';
import {
  Bell,
  Sun,
  Moon,
  Accessibility,
  Stethoscope,
  Lock,
} from 'lucide-react';
import { useSession } from '../context/SessionContext';
import { SCREEN_TITLES } from '../data/translations';
import { ContourIntensity, TopBarContourAccent } from './ContourBackground';

interface TopBarProps {
  onOpenAccessibility: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenAccessibility }) => {
  const {
    language,
    toggleLanguage,
    theme,
    toggleTheme,
    currentScreen,
    navigateTo,
    sessionActive,
    practitionerMode,
    enterPractitionerMode,
    exitPractitionerModeToPatient,
    unreadNotificationsCount,
  } = useSession();

  const screenTitle =
    language === 'ar'
      ? SCREEN_TITLES[practitionerMode ? 'practitioner' : currentScreen].ar
      : SCREEN_TITLES[practitionerMode ? 'practitioner' : currentScreen].en;

  const isHomeScreen = currentScreen === 'home' && !practitionerMode;

  const contourIntensity: ContourIntensity =
    !practitionerMode && (currentScreen === 'home' || currentScreen === 'dashboard')
      ? 'prominent'
      : 'calm';

  const handleBrandClick = () => {
    if (practitionerMode) {
      return;
    }
    navigateTo(sessionActive ? 'dashboard' : 'home');
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 dark:border-slate-800 bg-white/85 dark:bg-[#0B1B2B]/90 backdrop-blur-md">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <TopBarContourAccent intensity={contourIntensity} />
      </div>
      <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 min-h-[64px] py-1.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-3 gap-y-1.5">
        {/* Zone 1: Platform Wordmark «وِفاق» + Inner Screen Functional Title */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          {isHomeScreen ? (
            <span
              lang="ar"
              dir="rtl"
              style={{ fontFamily: 'var(--font-ar)' }}
              className="text-[25px] sm:text-[31px] font-semibold leading-[1.45] text-[#12304A] dark:text-[#ECFAF7] whitespace-nowrap shrink-0 pb-0.5 select-none"
            >
              وِفاق
            </span>
          ) : (
            <>
              {practitionerMode ? (
                <span
                  lang="ar"
                  dir="rtl"
                  style={{ fontFamily: 'var(--font-ar)' }}
                  className="text-[20px] sm:text-[22px] font-semibold leading-[1.45] text-[#12304A] dark:text-[#ECFAF7] whitespace-nowrap shrink-0 pb-0.5 select-none"
                >
                  وِفاق
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleBrandClick}
                  aria-label={
                    language === 'ar'
                      ? 'وِفاق — العودة إلى لوحة الجلسة'
                      : 'Wifaq — Return to session dashboard'
                  }
                  title={
                    language === 'ar'
                      ? 'العودة إلى لوحة الجلسة مع حفظ المدخلات'
                      : 'Return to session dashboard'
                  }
                  className="min-h-[48px] px-1.5 -ms-1.5 rounded-xl flex items-center hover:bg-[#E4F4F1]/70 dark:hover:bg-[#103235]/70 transition-colors shrink-0"
                >
                  <span
                    lang="ar"
                    dir="rtl"
                    style={{ fontFamily: 'var(--font-ar)' }}
                    className="text-[20px] sm:text-[22px] font-semibold leading-[1.45] text-[#12304A] dark:text-[#ECFAF7] whitespace-nowrap pb-0.5"
                  >
                    وِفاق
                  </span>
                </button>
              )}

              <span
                aria-hidden="true"
                className="h-5 w-px bg-slate-300 dark:bg-slate-700 shrink-0"
              />

              <h1 className="text-sm sm:text-lg font-bold text-[#12304A] dark:text-white leading-snug break-words">
                {screenTitle}
              </h1>
            </>
          )}
        </div>

        {/* Zone 2 & 3: Utility Controls + Notification Bell + Practitioner Switch */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ms-auto">
          {/* Language Switcher: English <-> العربية */}
          <button
            type="button"
            onClick={toggleLanguage}
            aria-label={
              language === 'ar' ? 'Switch interface to English' : 'تبديل الواجهة إلى العربية'
            }
            className="min-h-[48px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-[#10263B] text-[#12304A] dark:text-slate-100 hover:border-[#0F766E] dark:hover:border-[#2DD4BF] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
          >
            {language === 'ar' ? 'English' : 'العربية'}
          </button>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === 'light'
                ? language === 'ar'
                  ? 'تفعيل الوضع الداكن'
                  : 'Enable dark mode'
                : language === 'ar'
                ? 'تفعيل الوضع الفاتح'
                : 'Enable light mode'
            }
            className="min-h-[48px] min-w-[48px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-[#10263B] text-[#12304A] dark:text-slate-100 hover:border-[#0F766E] dark:hover:border-[#2DD4BF] flex items-center justify-center shrink-0 transition-colors"
          >
            {theme === 'light' ? (
              <Moon className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Sun className="w-5 h-5 text-[#FBBF24]" aria-hidden="true" />
            )}
          </button>

          {/* Accessibility Settings Button */}
          <button
            type="button"
            onClick={onOpenAccessibility}
            aria-label={
              language === 'ar' ? 'إعدادات الوصول وحركة الخلفية' : 'Accessibility settings'
            }
            className="min-h-[48px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-[#10263B] text-[#12304A] dark:text-slate-100 hover:border-[#0F766E] dark:hover:border-[#2DD4BF] flex items-center gap-1.5 shrink-0 transition-colors"
          >
            <Accessibility className="w-5 h-5 text-[#0F766E] dark:text-[#2DD4BF]" aria-hidden="true" />
            <span className="hidden md:inline text-sm font-medium whitespace-nowrap">
              {language === 'ar' ? 'إمكانية الوصول' : 'Accessibility'}
            </span>
          </button>

          {/* Notification Bell (Small static red badge, NO blinking/pulsing) */}
          <button
            type="button"
            onClick={() => navigateTo('notifications')}
            aria-label={
              language === 'ar'
                ? `الإشعارات، يوجد ${unreadNotificationsCount} إشعار غير مقروء`
                : `Notifications, ${unreadNotificationsCount} unread`
            }
            className="relative min-h-[48px] min-w-[48px] rounded-xl border border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-[#10263B] text-[#12304A] dark:text-slate-100 hover:border-[#0F766E] dark:hover:border-[#2DD4BF] flex items-center justify-center shrink-0 transition-colors"
          >
            <Bell className="w-5 h-5" aria-hidden="true" />
            {unreadNotificationsCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-2 end-2 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B91C1C] text-white text-[10px] font-bold flex items-center justify-center tabular-nums"
              >
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          {/* Separate Practitioner Portal / Return to Patient Lock */}
          {practitionerMode ? (
            <button
              type="button"
              onClick={exitPractitionerModeToPatient}
              className="min-h-[48px] px-3.5 rounded-xl bg-[#26734D] text-white hover:bg-[#1E5D3E] text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>{language === 'ar' ? 'قفل لوضع المريض' : 'Lock to Patient'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={enterPractitionerMode}
              className="min-h-[48px] px-3.5 rounded-xl border border-[#12304A]/25 dark:border-slate-600 bg-white/85 dark:bg-[#10263B] text-[#12304A] dark:text-slate-100 hover:border-[#0F766E] dark:hover:border-[#2DD4BF] text-sm font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              <Stethoscope className="w-4 h-4 text-[#12304A] dark:text-[#5EEAD4]" aria-hidden="true" />
              <span className="hidden sm:inline">
                {language === 'ar' ? 'دخول الممارس' : 'Practitioner'}
              </span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
