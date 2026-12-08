// Boot: language, analytics, ads, then the home screen. Each screen lives in src/screens/.
import './style.css';
import { detectLang, getLang, setLang, t, type Lang } from './i18n';
import { initAnalytics } from './analytics';
import { params } from './ui/dom';
import { clock } from './ui/timers';
import { loadAdsense } from './ui/ads';
import { S } from './state';
import { home } from './screens/home';

setLang((params.get('lang') as Lang) === 'zh' ? 'zh' : (params.get('lang') as Lang) === 'en' ? 'en' : detectLang());
document.title = `${t('title')} · ${getLang() === 'zh' ? '面试求生小游戏' : 'the interview survival game'}`;
initAnalytics();
loadAdsense();
home();

// Test hook: lets the e2e suite read state without poking at private modules.
(window as unknown as { __rn: () => unknown }).__rn = () => ({ run: S.run, progress: S.progress, runMs: clock.ms });
