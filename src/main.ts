// Boot: language, analytics, ads, then the home screen. Each screen lives in src/screens/.
import './style.css';
import { t } from './core/messages';
import { applyLang, detectLang, ensureLocale } from './ui/lang';
import { initAnalytics } from './analytics';
import { clock } from './ui/timers';
import { loadAdsense } from './ui/ads';
import { S } from './state';
import { home } from './screens/home';

async function boot() {
  const lang = detectLang();
  await ensureLocale(lang);
  applyLang(lang, false);
  document.title = t('docTitle');
  initAnalytics();
  loadAdsense();
  home();
}
void boot();

// Test hook: lets the e2e suite read state without poking at private modules.
(window as unknown as { __rn: () => unknown }).__rn = () => ({ run: S.run, progress: S.progress, runMs: clock.ms });
