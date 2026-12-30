import enUi, { type Strings as UiStrings } from './en';
import siteEn, { type SiteStrings, type ToolCopy } from './site/en';
import esSite from './site/es';
import ptSite from './site/pt';
import frSite from './site/fr';
import deSite from './site/de';
import itSite from './site/it';
import nlSite from './site/nl';
import plSite from './site/pl';
import trSite from './site/tr';
import ruSite from './site/ru';
import ukSite from './site/uk';
import arSite from './site/ar';
import hiSite from './site/hi';
import idSite from './site/id';
import jaSite from './site/ja';
import koSite from './site/ko';
import zhSite from './site/zh';
import viSite from './site/vi';
import thSite from './site/th';
import heSite from './site/he';
import faSite from './site/fa';
import svSite from './site/sv';
import csSite from './site/cs';
import roSite from './site/ro';
import elSite from './site/el';
import huSite from './site/hu';
import msSite from './site/ms';
import bnSite from './site/bn';
import zhTwSite from './site/zh-tw';
import es from './es';
import pt from './pt';
import fr from './fr';
import de from './de';
import it from './it';
import nl from './nl';
import pl from './pl';
import tr from './tr';
import ru from './ru';
import uk from './uk';
import ar from './ar';
import hi from './hi';
import id from './id';
import ja from './ja';
import ko from './ko';
import zh from './zh';
import vi from './vi';
import th from './th';
import he from './he';
import fa from './fa';
import sv from './sv';
import cs from './cs';
import ro from './ro';
import el from './el';
import hu from './hu';
import ms from './ms';
import bn from './bn';
import zhTw from './zh-tw';

export type Strings = UiStrings & SiteStrings;
export type { ToolCopy };

// Landing, tools and text-editor copy per language (falls back to English).
const SITE: Record<string, SiteStrings> = { en: siteEn, es: esSite, pt: ptSite, fr: frSite, de: deSite, it: itSite, nl: nlSite, pl: plSite, tr: trSite, ru: ruSite, uk: ukSite, ar: arSite, hi: hiSite, id: idSite, ja: jaSite, ko: koSite, zh: zhSite, 'vi': viSite, 'th': thSite, 'he': heSite, 'fa': faSite, 'sv': svSite, 'cs': csSite, 'ro': roSite, 'el': elSite, 'hu': huSite, 'ms': msSite, 'bn': bnSite, 'zh-tw': zhTwSite };
const site = (code: string): SiteStrings => SITE[code] ?? siteEn;
const merge = (code: string, ui: UiStrings): Strings => ({ ...ui, ...site(code) });

// Tool-page guides: unique steps, tips and questions per tool. Languages without a file show the shared sections.
import guidesEn from './guides/en';
import guidesRu from './guides/ru';
import type { Guide, Guides } from './guides/types';
const GUIDES: Record<string, Guides> = { en: guidesEn, ru: guidesRu };
export const guideFor = (code: string, slug: string): Guide | undefined => (GUIDES[code] as Record<string, Guide> | undefined)?.[slug];
export type { Guide };

export const BRAND = 'Collage';
export const DEFAULT_LANG = 'en';

type LangInfo = { name: string; hreflang: string; locale: string; dir: 'ltr' | 'rtl'; strings: Strings };

/** Order here is the order in the language menu. */
export const LANGS = {
  en: { name: 'English', hreflang: 'en', locale: 'en_US', dir: 'ltr', strings: merge('en', enUi) },
  es: { name: 'Español', hreflang: 'es', locale: 'es_ES', dir: 'ltr', strings: merge('es', es) },
  pt: { name: 'Português', hreflang: 'pt', locale: 'pt_BR', dir: 'ltr', strings: merge('pt', pt) },
  fr: { name: 'Français', hreflang: 'fr', locale: 'fr_FR', dir: 'ltr', strings: merge('fr', fr) },
  de: { name: 'Deutsch', hreflang: 'de', locale: 'de_DE', dir: 'ltr', strings: merge('de', de) },
  it: { name: 'Italiano', hreflang: 'it', locale: 'it_IT', dir: 'ltr', strings: merge('it', it) },
  nl: { name: 'Nederlands', hreflang: 'nl', locale: 'nl_NL', dir: 'ltr', strings: merge('nl', nl) },
  pl: { name: 'Polski', hreflang: 'pl', locale: 'pl_PL', dir: 'ltr', strings: merge('pl', pl) },
  tr: { name: 'Türkçe', hreflang: 'tr', locale: 'tr_TR', dir: 'ltr', strings: merge('tr', tr) },
  ru: { name: 'Русский', hreflang: 'ru', locale: 'ru_RU', dir: 'ltr', strings: merge('ru', ru) },
  uk: { name: 'Українська', hreflang: 'uk', locale: 'uk_UA', dir: 'ltr', strings: merge('uk', uk) },
  ar: { name: 'العربية', hreflang: 'ar', locale: 'ar_AR', dir: 'rtl', strings: merge('ar', ar) },
  hi: { name: 'हिन्दी', hreflang: 'hi', locale: 'hi_IN', dir: 'ltr', strings: merge('hi', hi) },
  id: { name: 'Bahasa Indonesia', hreflang: 'id', locale: 'id_ID', dir: 'ltr', strings: merge('id', id) },
  ja: { name: '日本語', hreflang: 'ja', locale: 'ja_JP', dir: 'ltr', strings: merge('ja', ja) },
  ko: { name: '한국어', hreflang: 'ko', locale: 'ko_KR', dir: 'ltr', strings: merge('ko', ko) },
  zh: { name: '简体中文', hreflang: 'zh-Hans', locale: 'zh_CN', dir: 'ltr', strings: merge('zh', zh) },
  'vi': { name: 'Tiếng Việt', hreflang: 'vi', locale: 'vi_VN', dir: 'ltr', strings: merge('vi', vi) },
  'th': { name: 'ไทย', hreflang: 'th', locale: 'th_TH', dir: 'ltr', strings: merge('th', th) },
  'he': { name: 'עברית', hreflang: 'he', locale: 'he_IL', dir: 'rtl', strings: merge('he', he) },
  'fa': { name: 'فارسی', hreflang: 'fa', locale: 'fa_IR', dir: 'rtl', strings: merge('fa', fa) },
  'sv': { name: 'Svenska', hreflang: 'sv', locale: 'sv_SE', dir: 'ltr', strings: merge('sv', sv) },
  'cs': { name: 'Čeština', hreflang: 'cs', locale: 'cs_CZ', dir: 'ltr', strings: merge('cs', cs) },
  'ro': { name: 'Română', hreflang: 'ro', locale: 'ro_RO', dir: 'ltr', strings: merge('ro', ro) },
  'el': { name: 'Ελληνικά', hreflang: 'el', locale: 'el_GR', dir: 'ltr', strings: merge('el', el) },
  'hu': { name: 'Magyar', hreflang: 'hu', locale: 'hu_HU', dir: 'ltr', strings: merge('hu', hu) },
  'ms': { name: 'Bahasa Melayu', hreflang: 'ms', locale: 'ms_MY', dir: 'ltr', strings: merge('ms', ms) },
  'bn': { name: 'বাংলা', hreflang: 'bn', locale: 'bn_BD', dir: 'ltr', strings: merge('bn', bn) },
  'zh-tw': { name: '繁體中文', hreflang: 'zh-Hant', locale: 'zh_TW', dir: 'ltr', strings: merge('zh-tw', zhTw) },
} satisfies Record<string, LangInfo>;

export type Lang = keyof typeof LANGS;
export const LANG_CODES = Object.keys(LANGS) as Lang[];

export const langPath = (l: Lang) => (l === DEFAULT_LANG ? '/' : `/${l}/`);

export const fmt = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

/** The subset the client script needs at runtime. */
export function clientStrings(s: Strings) {
  return {
    textPlaceholder: s.textPlaceholder,
    sampleCaption: s.sampleCaption,
    copied: s.copied,
    downloaded: s.downloaded,
    copyFailed: s.copyFailed,
    loadError: s.loadError,
    emptyExport: s.emptyExport,
    removePhoto: s.removePhoto,
    savedToGallery: s.savedToGallery,
    saveFailed: s.saveFailed,
  };
}

/** Languages the privacy policy is written in; the rest link to the English page. */
export const PRIVACY_LANGS: Lang[] = ['en', 'ru'];
