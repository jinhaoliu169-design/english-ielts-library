import {
  animateGlassFilterSelection,
  expandDetail,
  initMotionSurfaces,
  playQuizCorrectSound,
  rememberDetailOrigin,
  retractDetail,
  syncDockActive,
  syncGlassFilterCapsules,
} from "./motion.js?v=20261213-dockactive1";
import { createWordNetwork } from "./word-network.js?v=20261126-ai7";

const STORAGE = {
  progress: "margin_progress_v1",
  highlights: "margin_highlights_v1",
  wordbook: "margin_wordbook_v1",
  imports: "margin_imports_v1",
  recentWords: "margin_recent_words_v1",
  dictionaryCache: "margin_dictionary_cache_v1",
  readerSize: "margin_reader_size_v1",
  readerLineHeight: "margin_reader_line_height_v1",
  readerFont: "margin_reader_font_v1",
  readerPageWidth: "margin_reader_page_width_v1",
  readerDefaultsVersion: "margin_reader_defaults_version_v1",
  selectedColor: "margin_selected_color_v1",
  noiseFilter: "margin_noise_filter_v1",
  magazineLinks: "margin_magazine_links_v1",
  readParagraphs: "margin_read_paragraphs_v1",
  readingRounds: "margin_reading_rounds_v1",
  readerLayout: "margin_reader_layout_v1",
  readingSpeed: "margin_reading_speed_v1",
  immersiveTranslation: "margin_immersive_translation_v1",
  selectionPinned: "margin_selection_pinned_v1",
  selectionToolbarPosition: "margin_selection_toolbar_position_v1",
  people: "margin_people_v1",
  epubFallback: "margin_epub_books_fallback_v1",
  studyTools: "margin_study_tools_v1",
  studyBarCollapsed: "margin_study_bar_collapsed_v2",
  studyBarPinned: "margin_study_bar_pinned_v1",
  articleNotes: "margin_article_notes_v1",
  wordSessionCount: "margin_word_session_count_v1",
  wordSessionMode: "margin_word_session_mode_v1",
  reduceMotion: "margin_reduce_motion_v1",
  penNotes: "margin_pen_notes_v1",
  penShortcuts: "margin_pen_shortcuts_v1",
  chatHistory: "margin_deepseek_chat_v1",
  aiChatWidth: "margin_ai_chat_width_v1",
  chatSessions: "margin_ai_chat_sessions_v1",
  activeChatId: "margin_ai_active_chat_v1",
  adaptations: "margin_ai_adaptations_v1",
  analysisCache: "margin_ai_analysis_cache_v1",
  favorites: "margin_favorites_v1",
  magazineHistory: "margin_magazine_history_v1",
  recoveredContent: "margin_recovered_articles_v1",
  wallpaper: "margin_site_wallpaper_v1",
};

const STORAGE_SCOPE_SESSION_KEY = "margin_account_storage_scope";
const ACCOUNT_MIGRATION_NOTICE_KEY = "margin_account_migration_notice_v1";
const STATIC_ACCOUNT_STORAGE_KEY = "margin_static_account_v1";
const STATIC_ACCOUNT_SIGNED_OUT_KEY = "margin_static_account_signed_out_v1";
const FIREBASE_WEB_VERSION = "12.7.0";
const FIREBASE_CONFIG = Object.freeze({
  apiKey: "AIzaSyAM1GIveK81za9wxaf0lCr6goxhIl3QlcM",
  authDomain: "eleven120-reader.firebaseapp.com",
  projectId: "eleven120-reader",
  storageBucket: "eleven120-reader.firebasestorage.app",
  messagingSenderId: "431417841705",
  appId: "1:431417841705:web:b91efb15ac1310d593e438",
});
const STATIC_PUBLIC_HOSTS = new Set([
  "eleven120.top",
  "www.eleven120.top",
]);
const STATIC_EMAIL_DOMAIN_FIXES = new Map([
  ["gamil.com", "gmail.com"],
  ["gmial.com", "gmail.com"],
  ["gmai.com", "gmail.com"],
  ["gmail.co", "gmail.com"],
  ["gmail.con", "gmail.com"],
  ["gmail.cm", "gmail.com"],
  ["gmail.comm", "gmail.com"],
  ["hotmial.com", "hotmail.com"],
  ["outlok.com", "outlook.com"],
  ["yaho.com", "yahoo.com"],
  ["qq.con", "qq.com"],
  ["qq.co", "qq.com"],
  ["163.con", "163.com"],
]);
const STATIC_OWNER_EMAIL_HASHES = new Set([
  "094c4636d2b354f0194b9207dce3e33a07e6dcaee86735629bdb2677be6de2c5",
  "c7c3280636c5ac4bb74d5e76496ae4a5dfcbc0aa61c75a3092350cb04cc69df1",
]);
let firebaseAuthPromise = null;
let magazineSearchTimer = 0;
let storageScope = readStorageScope();

const PAGE_SIZE = 55;
const ADAPTATION_CACHE_VERSION = 3;
const EPUB_DB_NAME = "margin_epub_library_v1";
const EPUB_DB_STORE = "books";
const WALLPAPER_DB_NAME = "margin_wallpaper_media_v1";
const WALLPAPER_DB_STORE = "media";
const PRIVATE_KNOWLEDGE_DB_NAME = "margin_private_knowledge_v1";
const PRIVATE_KNOWLEDGE_SOURCE_STORE = "sources";
const PRIVATE_KNOWLEDGE_PAGE_STORE = "pages";
const PRIVATE_KNOWLEDGE_FILE_STORE = "files";
const READING_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];
const STUDY_TOOL_KEYS = ["sentenceChunks", "wordHelp", "highlightAssist"];
const DEFAULT_PEN_SHORTCUTS = {
  undo: "Ctrl+Z",
  redo: "Ctrl+Shift+Z",
  clear: "Ctrl+Shift+Backspace",
  save: "Ctrl+S",
  ai: "Ctrl+Enter",
  exit: "Ctrl+Alt+H",
};
const PEN_SHORTCUT_LABELS = {
  undo: "撤销上一笔",
  redo: "恢复刚才撤销的一笔",
  clear: "清空本页手写",
  save: "保存手写笔记",
  ai: "AI 整理手写",
  exit: "退出手写模式",
};
const CATEGORIES = ["全部", "经典", "奇幻", "科幻", "悬疑", "爱情", "历史", "成长", "惊悚", "恐怖", "文学"];
const WALLPAPER_LIBRARY = [
  {
    id: "accretion-disk",
    title: "吸积盘",
    subtitle: "深空 · 黑洞",
    thumb: "assets/wallpapers/accretion-disk.webp",
    url: "assets/wallpapers/accretion-disk.webp",
    source: "https://haowallpaper.com/homeViewLook/16478150982487424",
  },
  {
    id: "earth-clouds",
    title: "云层地球",
    subtitle: "行星 · 太空",
    thumb: "assets/wallpapers/earth-clouds.webp",
    url: "assets/wallpapers/earth-clouds.webp",
    source: "https://haowallpaper.com/homeViewLook/19371874120061824",
  },
  {
    id: "galaxy-dust",
    title: "银河漩涡",
    subtitle: "星云 · 星轨",
    thumb: "assets/wallpapers/galaxy-dust.webp",
    url: "assets/wallpapers/galaxy-dust.webp",
    source: "https://haowallpaper.com/homeViewLook/16959396378889600",
  },
  {
    id: "interstellar",
    title: "星际穿越",
    subtitle: "黑洞 · 科幻",
    thumb: "assets/wallpapers/interstellar.webp",
    url: "assets/wallpapers/interstellar.webp",
    source: "https://haowallpaper.com/homeViewLook/15565794227163456",
  },
  {
    id: "cyan-planet",
    title: "青色行星",
    subtitle: "深空 · 行星",
    thumb: "assets/wallpapers/cyan-planet.webp",
    url: "assets/wallpapers/cyan-planet.webp",
    source: "https://haowallpaper.com/homeViewLook/19441685140099968",
  },
  {
    id: "desert-stars",
    title: "沙漠星轨",
    subtitle: "星空 · 旷野",
    thumb: "assets/wallpapers/desert-stars.webp",
    url: "assets/wallpapers/desert-stars.webp",
    source: "https://haowallpaper.com/homeViewLook/17028739995716992",
  },
  {
    id: "purple-nebula-live",
    title: "紫色星云",
    subtitle: "银河 · 5 秒无缝",
    mediaType: "video",
    fps: 120,
    thumb: "assets/wallpapers/dynamic/purple-nebula-poster.webp",
    url: "assets/wallpapers/dynamic/full/purple-nebula-120.mp4",
    source: "https://haowallpaper.com/homeViewLook/20041932960454208",
  },
  {
    id: "deep-space-disk-live",
    title: "深空吸积盘",
    subtitle: "黑洞 · 5 秒无缝",
    mediaType: "video",
    fps: 120,
    thumb: "assets/wallpapers/dynamic/deep-space-disk-poster.webp",
    url: "assets/wallpapers/dynamic/full/deep-space-disk-120.mp4",
    source: "https://haowallpaper.com/homeViewLook/20099823627097664",
  },
  {
    id: "orange-nebula-live",
    title: "橙红星云",
    subtitle: "宇宙 · 5 秒无缝",
    mediaType: "video",
    fps: 120,
    thumb: "assets/wallpapers/dynamic/orange-nebula-poster.webp",
    url: "assets/wallpapers/dynamic/full/orange-nebula-120.mp4",
    source: "https://haowallpaper.com/homeViewLook/20041952905942592",
  },
  {
    id: "blue-planet-live",
    title: "蓝色地球",
    subtitle: "星球 · 5 秒无缝",
    mediaType: "video",
    fps: 120,
    thumb: "assets/wallpapers/dynamic/blue-planet-poster.webp",
    url: "assets/wallpapers/dynamic/full/blue-planet-120.mp4",
    source: "https://haowallpaper.com/homeViewLook/20042311802836544",
  },
];
const MAGAZINE_PUBLICATIONS = [
  {
    name: "The Economist",
    zh: "经济学人",
    aliases: ["economist", "经济学人"],
    url: "https://www.economist.com",
    freeUrl: "https://www.economist.com/latest",
    access: "paid",
    note: "多数深度文章需要订阅；首页、播客和部分栏目可以先免费看。",
    level: "雅思 / 六级",
  },
  {
    name: "The Guardian",
    zh: "卫报",
    aliases: ["guardian", "卫报"],
    url: "https://www.theguardian.com/international",
    freeUrl: "https://www.theguardian.com/international",
    access: "free",
    note: "新闻与评论通常可以直接阅读；部分内容会邀请注册或捐助。",
    level: "雅思 / 六级",
  },
  {
    name: "New Scientist",
    zh: "新科学家",
    aliases: ["new scientist", "newscientist", "新科学家"],
    url: "https://www.newscientist.com",
    freeUrl: "https://www.newscientist.com/",
    access: "metered",
    note: "部分文章免费，深度内容通常需要订阅。",
    level: "雅思 / 六级",
  },
  {
    name: "National Geographic",
    zh: "国家地理",
    aliases: ["national geographic", "natgeo", "国家地理"],
    url: "https://www.nationalgeographic.com",
    freeUrl: "https://www.nationalgeographic.com/",
    access: "metered",
    note: "部分图文免费，完整杂志内容通常需要订阅。",
    level: "雅思 / 六级",
  },
  {
    name: "The Atlantic",
    zh: "大西洋月刊",
    aliases: ["atlantic", "大西洋月刊"],
    url: "https://www.theatlantic.com",
    freeUrl: "https://www.theatlantic.com/",
    access: "metered",
    note: "每月有免费文章额度，超过后需要订阅。",
    level: "雅思 / 六级",
  },
  {
    name: "TIME",
    zh: "时代周刊",
    aliases: ["time", "时代周刊", "时代"],
    url: "https://time.com",
    freeUrl: "https://time.com/",
    access: "metered",
    note: "新闻和部分榜单可免费看，长文可能有订阅限制。",
    level: "六级 / 雅思",
  },
  {
    name: "TIME for Kids",
    zh: "时代周刊少儿版",
    aliases: ["time for kids", "timeforkids", "时代少儿"],
    url: "https://www.timeforkids.com",
    freeUrl: "https://www.timeforkids.com/",
    access: "free",
    note: "面向青少年的新闻与科普，通常可以直接阅读。",
    level: "四级",
  },
  {
    name: "Scientific American",
    zh: "科学美国人",
    aliases: ["scientific american", "scientificamerican", "科学美国人"],
    url: "https://www.scientificamerican.com",
    freeUrl: "https://www.scientificamerican.com/",
    access: "metered",
    note: "部分文章免费，完整专题和过刊通常需要订阅。",
    level: "六级 / 雅思",
  },
  {
    name: "The Daily Telegraph",
    zh: "每日电讯报",
    aliases: ["telegraph", "daily telegraph", "每日电讯报"],
    url: "https://www.telegraph.co.uk",
    freeUrl: "https://www.telegraph.co.uk/",
    access: "paid",
    note: "多数文章有订阅墙，首页部分新闻可以先看。",
    level: "六级 / 雅思",
  },
  {
    name: "Christian Science Monitor",
    zh: "基督教科学箴言报",
    aliases: ["christian science monitor", "csmonitor", "箴言报"],
    url: "https://www.csmonitor.com",
    freeUrl: "https://www.csmonitor.com/",
    access: "metered",
    note: "部分内容免费，深度报道可能要求订阅。",
    level: "六级 / 雅思",
  },
  {
    name: "BBC Learning English",
    zh: "BBC 英语学习",
    aliases: ["bbc learning english", "bbc", "bbc英语"],
    url: "https://www.bbc.co.uk/learningenglish",
    freeUrl: "https://www.bbc.co.uk/learningenglish",
    access: "free",
    note: "专门面向英语学习者，课程、音频和文本通常免费。",
    level: "四级 / 六级",
  },
  {
    name: "USA Today",
    zh: "今日美国",
    aliases: ["usa today", "usatoday", "今日美国"],
    url: "https://www.usatoday.com",
    freeUrl: "https://www.usatoday.com",
    access: "free",
    note: "多数新闻可以直接阅读；部分栏目可能要求注册。",
    level: "四级",
  },
  {
    name: "Reader's Digest",
    zh: "读者文摘",
    aliases: ["reader's digest", "readers digest", "rd.com", "读者文摘"],
    url: "https://www.rd.com",
    freeUrl: "https://www.rd.com",
    access: "free",
    note: "大量生活、健康与趣味文章可免费阅读。",
    level: "四级",
  },
  {
    name: "The Conversation",
    zh: "对话",
    aliases: ["the conversation", "theconversation", "对话"],
    url: "https://theconversation.com",
    freeUrl: "https://theconversation.com",
    access: "free",
    note: "学者撰写的解释性文章，通常采用开放许可，可免费阅读。",
    level: "六级 / 雅思",
  },
  {
    name: "NPR",
    zh: "美国国家公共电台",
    aliases: ["npr", "美国国家公共电台"],
    url: "https://www.npr.org",
    freeUrl: "https://www.npr.org",
    access: "free",
    note: "新闻、文化与时事报道通常可以免费阅读和收听。",
    level: "六级 / 雅思",
  },
  {
    name: "BBC News",
    zh: "BBC 新闻",
    aliases: ["bbc news", "bbc新闻"],
    url: "https://www.bbc.com/news",
    freeUrl: "https://www.bbc.com/news",
    access: "free",
    note: "多数国际新闻可免费阅读，部分地区可能受访问限制。",
    level: "四级 / 六级",
  },
  {
    name: "The New York Times",
    zh: "纽约时报",
    aliases: ["new york times", "nytimes", "纽约时报"],
    url: "https://www.nytimes.com",
    freeUrl: "https://www.nytimes.com/",
    access: "paid",
    note: "有少量免费文章额度，长期阅读通常需要订阅。",
    level: "雅思 / 六级",
  },
  {
    name: "The Washington Post",
    zh: "华盛顿邮报",
    aliases: ["washington post", "washingtonpost", "华盛顿邮报"],
    url: "https://www.washingtonpost.com",
    freeUrl: "https://www.washingtonpost.com/",
    access: "paid",
    note: "部分文章免费，完整访问通常需要订阅。",
    level: "雅思 / 六级",
  },
  {
    name: "Wired",
    zh: "连线",
    aliases: ["wired", "连线"],
    url: "https://www.wired.com",
    freeUrl: "https://www.wired.com/",
    access: "metered",
    note: "科技与商业文章部分免费，深度内容可能收费。",
    level: "六级 / 雅思",
  },
  {
    name: "Smithsonian Magazine",
    zh: "史密森尼杂志",
    aliases: ["smithsonian", "史密森尼"],
    url: "https://www.smithsonianmag.com",
    freeUrl: "https://www.smithsonianmag.com/",
    access: "free",
    note: "历史、科学、艺术与文化文章通常可以免费阅读。",
    level: "六级 / 雅思",
  },
];

const EXTRA_BOOKS = [
  {
    id: "ol-fourth-wing",
    title: "Fourth Wing",
    titleZh: "第四翼",
    author: "Rebecca Yarros",
    year: 2023,
    cover: "https://covers.openlibrary.org/b/id/14407898-L.jpg",
    coverId: 14407898,
    primary: "奇幻",
    tags: ["奇幻", "爱情", "版权书目"],
    subjects: ["Dragons", "Military schools", "Fantasy fiction"],
    editions: 0,
    gutenbergId: null,
    available: false,
    featuredRank: 0,
    seed: 14407898,
    sourceUrl: "https://openlibrary.org/works/OL29226517W",
    notes: "2023 年出版，仍在版权保护期；站点不内置全文，支持导入你合法拥有的文本或截图。",
  },
];

const KEPT_CLASSIC_IDS = [
  "ol-98491",
  "ol-98587",
  "ol-63072",
  "ol-69612",
  "ol-18417",
];

const COVER_PALETTES = [
  ["#435f50", "#fff8e8"],
  ["#4e5b55", "#f4e4b2"],
  ["#7d3f32", "#fbf1df"],
  ["#6f6641", "#fff8e5"],
  ["#3d3430", "#f4c95d"],
  ["#72756b", "#f6eee0"],
  ["#8a6a42", "#f8eedb"],
  ["#665e58", "#f8efa6"],
];

const savedReaderLayout = safeRead(STORAGE.readerLayout, {});
const READER_LAYOUT_VERSION = 3;
const READER_DEFAULTS_VERSION = 2;
const savedReaderDefaultsVersion =
  Number(safeRead(STORAGE.readerDefaultsVersion, 0)) || 0;
const migrateReaderDefaults = savedReaderDefaultsVersion < READER_DEFAULTS_VERSION;

function defaultReaderDictWidth() {
  return window.innerWidth <= 1280 ? 560 : 640;
}

function maxReaderDictWidth() {
  return Math.max(
    320,
    Math.min(
      900,
      window.innerWidth <= 900 ? window.innerWidth - 12 : window.innerWidth - 360,
    ),
  );
}

function normalizeStudyTools(value = {}) {
  const active = STUDY_TOOL_KEYS.find((key) => value?.[key] === true) || "";
  return Object.fromEntries(STUDY_TOOL_KEYS.map((key) => [key, key === active]));
}

function normalizePenShortcuts(value = {}) {
  return Object.fromEntries(
    Object.entries(DEFAULT_PEN_SHORTCUTS).map(([action, fallback]) => {
      const candidate = String(value?.[action] || "").trim();
      return [action, candidate || fallback];
    }),
  );
}

function formatShortcutLabel(value) {
  return String(value || "").split("+").join(" + ");
}

function shortcutFromKeyboardEvent(event) {
  const keyAliases = {
    " ": "Space",
    Escape: "Esc",
    ArrowUp: "Up",
    ArrowDown: "Down",
    ArrowLeft: "Left",
    ArrowRight: "Right",
  };
  const key = String(event.key || "");
  if (!key || ["Control", "Shift", "Alt", "Meta"].includes(key)) return "";
  const displayKey = keyAliases[key] || (key.length === 1 ? key.toUpperCase() : key);
  const modifiers = [];
  if (event.ctrlKey || event.metaKey) modifiers.push("Ctrl");
  if (event.altKey) modifiers.push("Alt");
  if (event.shiftKey) modifiers.push("Shift");
  if (!modifiers.length) return displayKey;
  return [...modifiers, displayKey].join("+");
}

function penShortcutMatches(event, shortcut) {
  const parts = String(shortcut || "").split("+");
  const expectedKey = parts.pop()?.toLowerCase() || "";
  const normalized = new Set(parts.map((part) => part.toLowerCase()));
  if (Boolean(event.ctrlKey || event.metaKey) !== normalized.has("ctrl")) return false;
  if (Boolean(event.altKey) !== normalized.has("alt")) return false;
  if (Boolean(event.shiftKey) !== normalized.has("shift")) return false;
  const keyAliases = {
    " ": "space",
    escape: "esc",
    arrowup: "up",
    arrowdown: "down",
    arrowleft: "left",
    arrowright: "right",
  };
  const actual = String(event.key || "").toLowerCase();
  return (keyAliases[actual] || actual) === expectedKey;
}

const state = {
  books: [],
  view: "library",
  category: "全部",
  era: "all",
  readableOnly: false,
  sort: "recommended",
  query: "",
  visible: 30,
  selectedColor: safeRead(STORAGE.selectedColor, "yellow"),
  selectionPinned: safeRead(STORAGE.selectionPinned, false) === true,
  selectionToolbarPosition: safeRead(STORAGE.selectionToolbarPosition, null),
  personDraft: null,
  selection: null,
  currentBook: null,
  currentText: "",
  adaptationOriginalText: "",
  adaptation: {
    level: "original",
    busy: false,
    keyVocabulary: [],
    route: null,
  },
  pendingAdaptationJump: null,
  adaptationCache: safeRead(STORAGE.adaptations, {}) || {},
  analysisCache: safeRead(STORAGE.analysisCache, {}) || {},
  favorites: safeRead(STORAGE.favorites, []) || [],
  readProgressPercent: 0,
  readParagraphs: new Set(),
  lastReadParagraph: null,
  readingRounds: safeRead(STORAGE.readingRounds, {}) || {},
  readerRailWidth: Math.max(
    120,
    Number(savedReaderLayout.railWidth) || (window.innerWidth <= 1280 ? 190 : 214),
  ),
  readerDictWidth: Math.max(
    220,
    Math.min(
      900,
      Number(savedReaderLayout.version) >= READER_LAYOUT_VERSION
        ? Number(savedReaderLayout.dictWidth) || defaultReaderDictWidth()
        : defaultReaderDictWidth(),
    ),
  ),
  readerRailCollapsed: Boolean(savedReaderLayout.railCollapsed),
  readerDictCollapsed: Boolean(savedReaderLayout.dictCollapsed),
  readerPageWidth: Math.max(
    58,
    Math.min(
      100,
      migrateReaderDefaults
        ? 80
        : Number(safeRead(STORAGE.readerPageWidth, 80)) || 80,
    ),
  ),
  readerLineHeight: Math.max(
    1.5,
    Math.min(2.2, Number(safeRead(STORAGE.readerLineHeight, 1.85)) || 1.85),
  ),
  readerFont: ["serif", "sans"].includes(safeRead(STORAGE.readerFont, "serif"))
    ? safeRead(STORAGE.readerFont, "serif")
    : "serif",
  aiChatWidth: Math.max(0, Math.min(1600, Number(safeRead(STORAGE.aiChatWidth, 0)) || 0)),
  readingSpeed: normalizeReadingSpeed(safeRead(STORAGE.readingSpeed, 1)),
  immersiveTranslation: safeRead(STORAGE.immersiveTranslation, false) === true,
  paragraphs: [],
  translations: {},
  translationLoading: new Set(),
  translationFailed: new Set(),
  expandedTranslations: new Set(),
  expandedParagraphControls: new Set(),
  page: 0,
  totalPages: 1,
  visibleParagraphs: [],
  paragraphNoise: [],
  hiddenParagraphCount: 0,
  noiseFilter: Math.max(
    0,
    Math.min(100, Number(safeRead(STORAGE.noiseFilter, 60)) || 0),
  ),
  pageTranslationBusy: false,
  readerLoading: false,
  readerError: "",
  dictionary: null,
  panelMode: null,
  dictionaryTab: "simple",
  studyTools: normalizeStudyTools(safeRead(STORAGE.studyTools, {}) || {}),
  studyBarCollapsed: safeRead(STORAGE.studyBarCollapsed, true) !== false,
  studyBarPinned: safeRead(STORAGE.studyBarPinned, false) === true,
  wordbookSourceBookId: "",
  wordbookSourceTitle: "",
  penShortcuts: normalizePenShortcuts(safeRead(STORAGE.penShortcuts, {}) || {}),
  reduceMotion: safeRead(STORAGE.reduceMotion, false) === true,
  readingPenMode: false,
  wallpaper: safeRead(STORAGE.wallpaper, null),
  analysis: {
    sentence: "",
    status: "idle",
    result: null,
    error: "",
    meta: null,
  },
  currentUser: null,
  authMode: "login",
  authBusy: false,
  chat: {
    open: false,
    busy: false,
    context: "",
    messages: safeRead(STORAGE.chatHistory, []) || [],
    sessions: safeRead(STORAGE.chatSessions, []) || [],
    activeId: safeRead(STORAGE.activeChatId, "") || "",
    historyVisible: false,
  },
  wordbookQuery: "",
  wordSession: null,
  wordSessionConfig: {
    count: [10, 20, 30, 50].includes(Number(safeRead(STORAGE.wordSessionCount, 20)))
      ? Number(safeRead(STORAGE.wordSessionCount, 20))
      : 20,
    mode: ["mixed", "new", "review"].includes(safeRead(STORAGE.wordSessionMode, "mixed"))
      ? safeRead(STORAGE.wordSessionMode, "mixed")
      : "mixed",
  },
  highlightSessionConfig: { count: 20, mode: "mixed", expandedArticleId: "" },
  magazines: [],
  englioArticles: [],
  recoveredArticles: [],
  recoveredBooks: [],
  recoveryIndexPromise: null,
  recoveryInFlight: new Set(),
  recoveryBatchRunning: false,
  modernBooks: [],
  modernLevel: "all",
  magazineQuery: "",
  magazineLevel: "all",
  magazineSource: "all",
  magazineTopic: "all",
  magazineLength: "all",
  magazineVisible: 36,
  magazineFilterOpen: false,
  magazineLookup: null,
  magazineLinkDraft: null,
  magazineLinks: safeRead(STORAGE.magazineLinks, []),
  magazineHistory: safeRead(STORAGE.magazineHistory, []) || [],
  pendingMagazine: null,
  metadataTarget: null,
  imports: safeRead(STORAGE.imports, []),
  epubs: [],
  privateSources: [],
  privateKnowledgeBusyId: "",
  privateKnowledgeRenamingId: "",
  epubShelfSort: "recent",
  epubImporting: null,
  pendingBookTitle: "",
  pendingBookSource: null,
  appendMode: null,
  pendingDictQuery: "",
  pendingDictMeta: null,
  pendingPageByBook: {},
  pendingHighlightJump: null,
  pendingReadingAnchor: null,
  startContentForBookId: "",
  readerToken: 0,
  ocr: {
    status: "idle",
    files: [],
    progress: 0,
    message: "",
    text: "",
    title: "",
    subtitle: "",
    titleZh: "",
    source: "",
    sourceBookId: "",
    notes: "",
    targetArticleId: "",
    error: "",
  },
};

const els = {
  main: document.querySelector("#app-main"),
  toolbar: document.querySelector("#selection-toolbar"),
  selectionHint: document.querySelector("#selection-hint"),
  dropOverlay: document.querySelector("#drop-overlay"),
  fileInput: document.querySelector("#global-import-file"),
  epubInput: document.querySelector("#global-epub-file"),
  toastRegion: document.querySelector("#toast-region"),
  bookDialog: document.querySelector("#book-dialog"),
  bookDialogContent: document.querySelector("#book-dialog-content"),
  pasteDialog: document.querySelector("#paste-dialog"),
  pasteTextarea: document.querySelector("#paste-textarea"),
  metadataDialog: document.querySelector("#metadata-dialog"),
  analysisPanel: document.querySelector("#ai-analysis-panel"),
  analysisBackdrop: document.querySelector("#ai-analysis-backdrop"),
  analysisContent: document.querySelector("#ai-analysis-content"),
  authDialog: document.querySelector("#auth-dialog"),
  authForm: document.querySelector("#auth-form"),
  authButton: document.querySelector("#auth-button"),
  authLabel: document.querySelector("#auth-label"),
  authAvatar: document.querySelector("#auth-avatar"),
  authUserIcon: document.querySelector("#auth-user-icon"),
  authError: document.querySelector("#auth-error"),
  emailVerificationNote: document.querySelector("#email-verification-note"),
  forgotPassword: document.querySelector("#forgot-password"),
  authGuestView: document.querySelector("#auth-guest-view"),
  authAccountView: document.querySelector("#auth-account-view"),
  profileAvatarImage: document.querySelector("#profile-avatar-image"),
  profileAvatarFallback: document.querySelector("#profile-avatar-fallback"),
  profileAvatarFile: document.querySelector("#profile-avatar-file"),
  profileDisplayName: document.querySelector("#profile-display-name"),
  profileNameTitle: document.querySelector("#profile-name-title"),
  profileEmailTitle: document.querySelector("#profile-email-title"),
  profileRoleBadge: document.querySelector("#profile-role-badge"),
  profileGender: document.querySelector("#profile-gender"),
  profileBirthDate: document.querySelector("#profile-birth-date"),
  profileLocation: document.querySelector("#profile-location"),
  profileSchool: document.querySelector("#profile-school"),
  profileGrade: document.querySelector("#profile-grade"),
  profileIpLocation: document.querySelector("#profile-ip-location"),
  aiProviderIcon: document.querySelector("#ai-provider-icon"),
  aiProviderName: document.querySelector("#ai-provider-name"),
  aiProviderStatus: document.querySelector("#ai-provider-status"),
  aiApiKey: document.querySelector("#ai-api-key"),
  aiProviderSelect: document.querySelector("#ai-provider-select"),
  aiModelName: document.querySelector("#ai-model-name"),
  aiCustomModel: document.querySelector("#ai-custom-model"),
  aiCustomModelField: document.querySelector("#ai-custom-model-field"),
  aiBaseUrl: document.querySelector("#ai-base-url"),
  aiDetectionNote: document.querySelector("#ai-detection-note"),
  profileError: document.querySelector("#profile-error"),
  ownerAdminEntry: document.querySelector("#owner-admin-entry"),
  adminDialog: document.querySelector("#admin-dialog"),
  adminContent: document.querySelector("#admin-content"),
  chatPanel: document.querySelector("#deepseek-chat-panel"),
  chatMessages: document.querySelector("#deepseek-chat-messages"),
  chatForm: document.querySelector("#deepseek-chat-form"),
  chatInput: document.querySelector("#deepseek-chat-input"),
  chatContext: document.querySelector("#deepseek-chat-context"),
  chatSessionsPanel: document.querySelector("#deepseek-chat-sessions"),
  chatSessionList: document.querySelector("#deepseek-chat-session-list"),
  chatHistoryToggle: document.querySelector('[data-action="toggle-chat-history"]'),
  epubTocDialog: document.querySelector("#epub-toc-dialog"),
  epubTocDialogTitle: document.querySelector("#epub-toc-dialog-title"),
  epubTocDialogList: document.querySelector("#epub-toc-dialog-list"),
  searchForm: document.querySelector("#global-search"),
  searchInput: document.querySelector("#global-search-input"),
  topbarCount: document.querySelector("#topbar-count"),
  topbarContext: document.querySelector("#topbar-context"),
};

let dragDepth = 0;
let readerDrag = null;
let readerPageWidthDrag = null;
let readerPanelObserver = null;
let readerPanelObserverTarget = null;
let selectionToolbarDrag = null;
let readerPanelBlankClickMode = null;
let highlightCancelGesture = null;
let bulkHighlightColorDrag = null;
let suppressBulkHighlightColorClickUntil = 0;
let suppressHighlightClickUntil = 0;
let authDialogBackdropPress = false;
let wordNetworkController = null;
let selectionTimer = 0;
let ocrWorker = null;
let ocrDragFileId = "";
let epubDbPromise = null;
let pdfJsPromise = null;
let wallpaperDbPromise = null;
let privateKnowledgeDbPromise = null;
let privateKnowledgeWorker = null;
let privateKnowledgeStopId = "";
let privateReferencePreview = null;
let privateReferencePdf = null;
let privateReferenceRenderTask = null;
let customWallpaperObjectUrl = "";
let penState = {
  drawing: null,
  strokes: [],
  redoStrokes: [],
  aiNotes: [],
  tool: "pen",
  color: "#4b2d63",
  size: 3,
  lastPenAt: 0,
  penDetected: false,
  spectrumHue: 276,
  spectrumSaturation: 0.55,
  spectrumValue: 0.5,
  resizeObserver: null,
  clusterCache: [],
  adjustingNotes: false,
};

const SYNCED_ACCOUNT_KEYS = new Set([
  STORAGE.progress,
  STORAGE.highlights,
  STORAGE.wordbook,
  STORAGE.recentWords,
  STORAGE.readerSize,
  STORAGE.readerLineHeight,
  STORAGE.readerFont,
  STORAGE.readerPageWidth,
  STORAGE.selectedColor,
  STORAGE.noiseFilter,
  STORAGE.readParagraphs,
  STORAGE.readingRounds,
  STORAGE.readerLayout,
  STORAGE.readingSpeed,
  STORAGE.immersiveTranslation,
  STORAGE.selectionPinned,
  STORAGE.selectionToolbarPosition,
  STORAGE.people,
  STORAGE.studyTools,
  STORAGE.wordSessionCount,
  STORAGE.wordSessionMode,
  STORAGE.reduceMotion,
  STORAGE.penShortcuts,
  STORAGE.studyBarPinned,
  STORAGE.articleNotes,
  STORAGE.chatHistory,
  STORAGE.chatSessions,
  STORAGE.activeChatId,
  STORAGE.analysisCache,
  STORAGE.favorites,
  STORAGE.magazineHistory,
]);
const MIGRATED_LOCAL_KEYS = new Set([
  ...SYNCED_ACCOUNT_KEYS,
  STORAGE.imports,
  STORAGE.studyBarCollapsed,
  STORAGE.magazineLinks,
  STORAGE.recoveredContent,
]);
let accountSyncTimer = 0;
let suppressAccountSync = false;

function readStorageScope() {
  try {
    return sessionStorage.getItem(STORAGE_SCOPE_SESSION_KEY) || "guest";
  } catch {
    return "guest";
  }
}

function scopedStorageKey(key) {
  return storageScope === "guest" ? key : `margin.account.${storageScope}.${key}`;
}

function storageKeyForScope(key, scope) {
  return scope === "guest" ? key : `margin.account.${scope}.${key}`;
}

function readStorageSnapshot(scope) {
  const snapshot = {};
  for (const key of MIGRATED_LOCAL_KEYS) {
    try {
      const raw = localStorage.getItem(storageKeyForScope(key, scope));
      if (raw !== null) snapshot[key] = JSON.parse(raw);
    } catch {
      // Ignore one damaged key and keep recovering the rest.
    }
  }
  return snapshot;
}

function snapshotHasData(snapshot) {
  return Object.values(snapshot || {}).some((value) => {
    if (Array.isArray(value)) return value.length > 0;
    if (value && typeof value === "object") return Object.keys(value).length > 0;
    return value !== null && value !== undefined && value !== "";
  });
}

function recordTimestamp(value) {
  return Math.max(
    0,
    Number(value?.updatedAt) || 0,
    Number(value?.createdAt) || 0,
    Number(value?.addedAt) || 0,
    Number(value?.lastReviewedAt) || 0,
  );
}

function mergeTimestampedRecords(base = {}, incoming = {}) {
  const merged = { ...(base && typeof base === "object" ? base : {}) };
  for (const [id, record] of Object.entries(incoming && typeof incoming === "object" ? incoming : {})) {
    if (!record) continue;
    const current = merged[id];
    if (!current || recordTimestamp(record) > recordTimestamp(current)) {
      merged[id] = record;
    }
  }
  return merged;
}

function storedItemKey(storageKey, item, index) {
  if (storageKey === STORAGE.recentWords) return String(item || "").toLowerCase();
  if (storageKey === STORAGE.wordbook) {
    return String(item?.word || item?.id || `word-${index}`).toLowerCase();
  }
  if (storageKey === STORAGE.people) {
    return String(item?.id || `${item?.name || ""}:${item?.createdAt || ""}`);
  }
  if (storageKey === STORAGE.chatHistory) {
    return `${item?.role || ""}:${String(item?.content || "").slice(0, 160)}:${item?.createdAt || ""}`;
  }
  return String(item?.id || `${item?.start || 0}:${item?.end || 0}:${item?.text || ""}`);
}

function mergeStoredArrays(storageKey, base, incoming) {
  const left = Array.isArray(base) ? base : [];
  const right = Array.isArray(incoming) ? incoming : [];
  const merged = new Map();
  left.forEach((item, index) => merged.set(storedItemKey(storageKey, item, index), item));
  right.forEach((item, index) => {
    const id = storedItemKey(storageKey, item, index);
    const current = merged.get(id);
    if (!current || recordTimestamp(item) > recordTimestamp(current)) merged.set(id, item);
  });
  const values = [...merged.values()];
  if (storageKey === STORAGE.recentWords) return values.slice(0, 20);
  if (storageKey === STORAGE.wordbook) {
    return values.sort((a, b) => recordTimestamp(b) - recordTimestamp(a)).slice(0, 2000);
  }
  if (storageKey === STORAGE.imports) {
    return values.sort((a, b) => recordTimestamp(b) - recordTimestamp(a)).slice(0, 80);
  }
  if (storageKey === STORAGE.magazineHistory) {
    return values.sort((a, b) => recordTimestamp(b) - recordTimestamp(a)).slice(0, 80);
  }
  return values;
}

function mergeParagraphMaps(base = {}, incoming = {}) {
  const merged = { ...(base && typeof base === "object" ? base : {}) };
  for (const [bookId, paragraphs] of Object.entries(incoming && typeof incoming === "object" ? incoming : {})) {
    const existing = Array.isArray(merged[bookId]) ? merged[bookId] : [];
    merged[bookId] = [...new Set([...existing, ...(Array.isArray(paragraphs) ? paragraphs : [])])]
      .map(Number)
      .filter(Number.isInteger)
      .sort((left, right) => left - right);
  }
  return merged;
}

function mergeHighlightMaps(base = {}, incoming = {}) {
  const merged = { ...(base && typeof base === "object" ? base : {}) };
  for (const [bookId, highlights] of Object.entries(incoming && typeof incoming === "object" ? incoming : {})) {
    merged[bookId] = mergeStoredArrays(STORAGE.highlights, merged[bookId], highlights);
  }
  return merged;
}

function mergeAccountSnapshots(...snapshots) {
  const merged = {};
  for (const snapshot of snapshots) {
    if (!snapshot || typeof snapshot !== "object") continue;
    for (const key of MIGRATED_LOCAL_KEYS) {
      if (!Object.prototype.hasOwnProperty.call(snapshot, key) || snapshot[key] == null) continue;
      const incoming = snapshot[key];
      if (!Object.prototype.hasOwnProperty.call(merged, key)) {
        merged[key] = incoming;
      } else if (
        key === STORAGE.progress ||
        key === STORAGE.recoveredContent ||
        key === STORAGE.analysisCache ||
        key === STORAGE.articleNotes
      ) {
        merged[key] = mergeTimestampedRecords(merged[key], incoming);
      } else if (key === STORAGE.readParagraphs) {
        merged[key] = mergeParagraphMaps(merged[key], incoming);
      } else if (key === STORAGE.highlights) {
        merged[key] = mergeHighlightMaps(merged[key], incoming);
      } else if (key === STORAGE.activeChatId) {
        merged[key] = String(incoming || merged[key] || "");
      } else if (
        [
          STORAGE.wordbook,
          STORAGE.recentWords,
          STORAGE.people,
          STORAGE.chatHistory,
          STORAGE.chatSessions,
          STORAGE.imports,
          STORAGE.magazineLinks,
          STORAGE.favorites,
          STORAGE.magazineHistory,
        ].includes(key)
      ) {
        merged[key] = mergeStoredArrays(key, merged[key], incoming);
      }
    }
  }
  return merged;
}

function migrationMarkerKey() {
  return "margin_account_migration_owner_v1";
}

function guestSnapshotSignature(snapshot) {
  try {
    const serialized = JSON.stringify(snapshot);
    return `${serialized.length}:${hashString(serialized)}`;
  } catch {
    return "0:0";
  }
}

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(scopedStorageKey(key));
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(scopedStorageKey(key), JSON.stringify(value));
    if (!suppressAccountSync && storageScope !== "guest" && SYNCED_ACCOUNT_KEYS.has(key)) {
      scheduleAccountStateSync();
    }
    return true;
  } catch {
    return false;
  }
}

const lazyScriptPromises = new Map();

function loadScriptOnce(src, isReady = () => false) {
  if (isReady()) return Promise.resolve();
  if (lazyScriptPromises.has(src)) return lazyScriptPromises.get(src);
  const promise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      lazyScriptPromises.delete(src);
      reject(new Error(`组件载入失败：${src}`));
    };
    document.head.append(script);
  });
  lazyScriptPromises.set(src, promise);
  return promise;
}

function accountStateSnapshot() {
  return Object.fromEntries(
    [...SYNCED_ACCOUNT_KEYS].map((key) => [key, safeRead(key, null)]),
  );
}

function scheduleAccountStateSync() {
  if (storageScope === "guest" || !state.currentUser) return;
  window.clearTimeout(accountSyncTimer);
  accountSyncTimer = window.setTimeout(() => pushAccountState(), 500);
}

function pushAccountState(keepalive = false) {
  if (storageScope === "guest" || !state.currentUser) return;
  fetch("/api/account/state", {
    method: "PUT",
    keepalive,
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ state: accountStateSnapshot() }),
  }).catch(() => {});
}

function seedAccountStorage(snapshot = null) {
  suppressAccountSync = true;
  try {
    if (snapshot && typeof snapshot === "object") {
      for (const key of SYNCED_ACCOUNT_KEYS) {
        if (snapshot[key] !== undefined && snapshot[key] !== null) {
          localStorage.setItem(scopedStorageKey(key), JSON.stringify(snapshot[key]));
        }
      }
    } else {
      for (const key of SYNCED_ACCOUNT_KEYS) {
        const raw = localStorage.getItem(key);
        if (raw !== null) localStorage.setItem(scopedStorageKey(key), raw);
      }
    }
  } finally {
    suppressAccountSync = false;
  }
}

async function migrateGuestBookLibrary(accountScope) {
  let migrated = false;
  try {
    const fallbackKey = storageKeyForScope(STORAGE.epubFallback, accountScope);
    const guestFallback = JSON.parse(localStorage.getItem(STORAGE.epubFallback) || "[]");
    const accountFallback = JSON.parse(localStorage.getItem(fallbackKey) || "[]");
    const guestBooks = (Array.isArray(guestFallback) ? guestFallback : []).filter(
      (book) => book?.id && (book.ownerScope || "guest") === "guest",
    );
    if (guestBooks.length) {
      const mergedById = new Map(
        (Array.isArray(accountFallback) ? accountFallback : []).map((book) => [book.id, book]),
      );
      for (const book of guestBooks) {
        mergedById.set(book.id, {
          ...book,
          ownerScope: accountScope,
          updatedAt: Date.now(),
        });
      }
      localStorage.setItem(fallbackKey, JSON.stringify([...mergedById.values()]));
      migrated = true;
    }
  } catch {
    // Continue with the IndexedDB copy.
  }

  try {
    const books = await epubDbRequest("readonly", (store) => store.getAll());
    const guestBooks = (Array.isArray(books) ? books : []).filter(
      (book) => book?.id && (book.ownerScope || "guest") === "guest",
    );
    if (guestBooks.length) {
      await epubDbRequest("readwrite", (store) => {
        for (const book of guestBooks) {
          store.put({
            ...book,
            ownerScope: accountScope,
            updatedAt: Date.now(),
          });
        }
        return null;
      });
      migrated = true;
    }
  } catch {
    // The local snapshot migration still restores progress and metadata.
  }
  return migrated;
}

async function activateAccountStorage(user, serverState, { reload = true } = {}) {
  const scopeChanged = storageScope !== user.id;
  const accountSnapshot = readStorageSnapshot(user.id);
  const guestSnapshot = readStorageSnapshot("guest");
  const guestSignature = guestSnapshotSignature(guestSnapshot);
  const markerKey = migrationMarkerKey();
  const markerValue = guestSignature;
  const guestNeedsMigration =
    snapshotHasData(guestSnapshot) && localStorage.getItem(markerKey) !== markerValue;
  const merged = mergeAccountSnapshots(
    serverState,
    accountSnapshot,
    guestNeedsMigration ? guestSnapshot : null,
  );

  storageScope = user.id;
  state.currentUser = user;
  sessionStorage.setItem(STORAGE_SCOPE_SESSION_KEY, user.id);
  seedAccountStorage(merged);
  localStorage.setItem(markerKey, markerValue);

  const migratedBooks = await migrateGuestBookLibrary(user.id);
  const restoredReading = guestNeedsMigration && Object.keys(guestSnapshot[STORAGE.progress] || {}).length > 0;
  if (guestNeedsMigration || migratedBooks) {
    sessionStorage.setItem(
      ACCOUNT_MIGRATION_NOTICE_KEY,
      restoredReading && migratedBooks
        ? "all"
        : restoredReading
          ? "reading"
          : migratedBooks
            ? "books"
            : "data",
    );
    await fetch("/api/account/state", {
      method: "PUT",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ state: merged }),
    }).catch(() => {});
  }

  if (reload && (scopeChanged || guestNeedsMigration)) {
    location.reload();
    return true;
  }
  return false;
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function normalizeWord(value = "") {
  return value
    .trim()
    .replaceAll("’", "'")
    .replace(/^[^A-Za-z0-9]+/, "")
    .replace(/[^A-Za-z0-9' -]+$/, "")
    .replace(/\s+/g, " ");
}

function slug(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}

function hashString(value) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) | 0;
  }
  return Math.abs(hash);
}

function isEpubBook(book) {
  return book?.kind === "epub" || book?.kind === "pdf";
}

function fileBookFormat(book) {
  return book?.kind === "pdf" ? "PDF" : "EPUB";
}

function coverPalette(book) {
  return COVER_PALETTES[hashString(book.id || book.title) % COVER_PALETTES.length];
}

function coverFallbackHtml(book, extraClass = "") {
  const [background, ink] = coverPalette(book);
  const series = book.kind === "recovered"
    ? "RESTORED · MY LIBRARY"
    : isEpubBook(book)
      ? `${fileBookFormat(book)} · MY LIBRARY`
    : book.available
      ? "ELEVEN · FULL TEXT"
      : book.id.startsWith("import-")
        ? "IMPORTED TEXT"
        : "ELEVEN · CATALOG";
  return `
    <div class="typographic-cover ${extraClass}" style="--cover-bg:${background};--cover-ink:${ink}">
      <span class="cover-series">${escapeHtml(series)}</span>
      <span class="cover-title">${escapeHtml(book.title || "Untitled")}</span>
      <span class="cover-author">${escapeHtml(book.author || "Unknown")}</span>
    </div>
  `;
}

function coverImageHtml(book) {
  if (!book.cover) return "";
  return `<img src="${escapeHtml(book.cover)}" alt="${escapeHtml(book.title)} 封面" loading="lazy" referrerpolicy="no-referrer" onerror="this.classList.add('is-broken')" />`;
}

function findBook(bookId) {
  return (
    state.books.find((book) => book.id === bookId) ||
    state.imports.find((book) => book.id === bookId) ||
    state.epubs.find((book) => book.id === bookId) ||
    state.recoveredBooks.find((book) => book.id === bookId) ||
    state.magazines.find((book) => book.id === bookId) ||
    state.modernBooks.find((book) => book.id === bookId) ||
    null
  );
}

function activeImports() {
  return state.imports.filter((item) => !item.deletedAt);
}

function activeEpubs() {
  return state.epubs.filter((item) => item && item.id && !item.deletedAt);
}

function latestProgress() {
  const progress = safeRead(STORAGE.progress, {});
  return Object.values(progress)
    .filter((item) => {
      const book = item?.bookId ? findBook(item.bookId) : null;
      return Boolean(book && !book.deletedAt);
    })
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0))[0] || null;
}

function defaultContinueBook() {
  return state.books.find((book) => book.gutenbergId === 11) || state.books.find((book) => book.available);
}

function continueTarget() {
  const progress = latestProgress();
  return progress ? findBook(progress.bookId) : defaultContinueBook();
}

function bookPageLabel(book) {
  const tags = [book.primary || "小说", book.year || "", book.available ? "可读全文" : "书目"].filter(Boolean);
  return tags.join(" · ");
}

function formatShortDate(value) {
  try {
    return new Intl.DateTimeFormat("zh-CN", {
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(value));
  } catch {
    return "";
  }
}

function formatLongDate(value) {
  try {
    return new Intl.DateTimeFormat("zh-CN", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(value));
  } catch {
    return "";
  }
}

function showToast(message, options = {}) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `
    <svg aria-hidden="true"><use href="#${options.icon || "i-check"}"></use></svg>
    <span>${escapeHtml(message)}</span>
    ${options.actionLabel ? `<button type="button">${escapeHtml(options.actionLabel)}</button>` : ""}
  `;
  const action = toast.querySelector("button");
  if (action && options.onAction) {
    action.addEventListener("click", () => {
      options.onAction();
      toast.remove();
    });
  }
  els.toastRegion.append(toast);
  window.setTimeout(() => toast.remove(), options.duration || 5000);
}

function updateAuthUi() {
  if (!els.authButton || !els.authLabel) return;
  const user = state.currentUser;
  const localPart = user ? user.email.split("@")[0] : "";
  const displayName = user?.displayName || localPart;
  const avatar = String(user?.avatar || "");
  if (els.authAvatar) {
    els.authAvatar.hidden = !avatar;
    els.authAvatar.src = avatar || "";
    els.authAvatar.alt = avatar ? `${displayName || "用户"}的头像` : "";
  }
  if (els.authUserIcon) els.authUserIcon.hidden = Boolean(avatar);
  els.authLabel.textContent = user
    ? displayName.length > 16
      ? `${displayName.slice(0, 15)}…`
      : displayName
    : "登录";
  els.authButton.classList.toggle("is-signed-in", Boolean(user));
  els.authButton.title = user
    ? `${user.role === "owner" ? "站长" : "已登录"}：${user.email}`
    : "登录或注册";
  els.authButton.setAttribute("aria-label", user ? `账户：${displayName || user.email}` : "登录或注册");
}

function isStaticPublicHost() {
  return (
    STATIC_PUBLIC_HOSTS.has(location.hostname.toLowerCase()) ||
    location.hostname === "127.0.0.1" ||
    location.hostname === "localhost" ||
    /\.github\.io$/i.test(location.hostname)
  );
}

function normalizedEmailAddress(email) {
  return String(email || "").trim().toLowerCase();
}

function correctedEmailAddress(email) {
  const normalized = normalizedEmailAddress(email);
  const separator = normalized.lastIndexOf("@");
  if (separator < 1) return normalized;
  const localPart = normalized.slice(0, separator);
  const domain = normalized.slice(separator + 1);
  return `${localPart}@${STATIC_EMAIL_DOMAIN_FIXES.get(domain) || domain}`;
}

function rejectKnownEmailTypo(email) {
  const corrected = correctedEmailAddress(email);
  if (corrected === normalizedEmailAddress(email)) return;
  const correctedDomain = corrected.slice(corrected.lastIndexOf("@") + 1);
  throw new Error(`邮箱域名可能写错了，应该是 @${correctedDomain}。`);
}

async function firebaseAuthClient() {
  if (!firebaseAuthPromise) {
    firebaseAuthPromise = Promise.all([
      import(`https://www.gstatic.com/firebasejs/${FIREBASE_WEB_VERSION}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${FIREBASE_WEB_VERSION}/firebase-auth.js`),
    ])
      .then(([appModule, authModule]) => {
        const app =
          appModule.getApps().find((candidate) => candidate.name === "eleven-reader-auth") ||
          appModule.initializeApp(FIREBASE_CONFIG, "eleven-reader-auth");
        return { ...authModule, auth: authModule.getAuth(app) };
      })
      .catch((error) => {
        firebaseAuthPromise = null;
        throw error;
      });
  }
  return await firebaseAuthPromise;
}

function firebaseAuthErrorMessage(error) {
  const messages = {
    "auth/email-already-in-use": "这个邮箱已经注册，请直接登录；忘记密码可以点击“忘记密码”。",
    "auth/invalid-email": "邮箱格式不正确。",
    "auth/invalid-credential": "邮箱或密码不正确。",
    "auth/user-not-found": "这个邮箱尚未注册。",
    "auth/wrong-password": "密码不正确。",
    "auth/weak-password": "密码至少需要 8 位。",
    "auth/too-many-requests": "尝试次数过多，请稍后再试。",
    "auth/network-request-failed": "无法连接邮箱验证服务，请检查网络后重试。",
    "auth/operation-not-allowed": "邮箱登录服务尚未启用。",
  };
  return messages[error?.code] || error?.message || "邮箱验证服务暂时不可用。";
}

async function sendFirebaseVerification(user) {
  const client = await firebaseAuthClient();
  await client.sendEmailVerification(user, {
    url: "https://eleven120.top/reader/",
    handleCodeInApp: false,
  });
}

async function localPasswordMatches(email, password) {
  const record = readStaticAccount();
  if (!record || normalizedEmailAddress(record.email) !== normalizedEmailAddress(email)) {
    return false;
  }
  return (await staticPasswordHash(password, record.salt)) === record.passwordHash;
}

async function registerFirebaseAccount(email, password) {
  const client = await firebaseAuthClient();
  try {
    const credential = await client.createUserWithEmailAndPassword(client.auth, email, password);
    await sendFirebaseVerification(credential.user);
    await client.signOut(client.auth);
    return { verificationSent: true };
  } catch (error) {
    if (error?.code !== "auth/email-already-in-use") {
      throw new Error(firebaseAuthErrorMessage(error));
    }
    try {
      const credential = await client.signInWithEmailAndPassword(client.auth, email, password);
      await client.reload(credential.user);
      if (credential.user.emailVerified) {
        await client.signOut(client.auth);
        return { alreadyVerified: true };
      }
      await sendFirebaseVerification(credential.user);
      await client.signOut(client.auth);
      return { verificationSent: true };
    } catch (loginError) {
      throw new Error(firebaseAuthErrorMessage(loginError));
    }
  }
}

async function loginFirebaseAccount(email, password) {
  const client = await firebaseAuthClient();
  try {
    const credential = await client.signInWithEmailAndPassword(client.auth, email, password);
    await client.reload(credential.user);
    if (!credential.user.emailVerified) {
      try {
        await sendFirebaseVerification(credential.user);
      } catch {}
      await client.signOut(client.auth);
      return { verificationSent: true };
    }
    return { user: credential.user };
  } catch (error) {
    const canMigrateLegacyAccount =
      (error?.code === "auth/user-not-found" || error?.code === "auth/invalid-credential") &&
      await localPasswordMatches(email, password);
    if (!canMigrateLegacyAccount) {
      throw new Error(firebaseAuthErrorMessage(error));
    }
    try {
      const credential = await client.createUserWithEmailAndPassword(client.auth, email, password);
      await sendFirebaseVerification(credential.user);
      await client.signOut(client.auth);
      return { verificationSent: true };
    } catch (migrationError) {
      throw new Error(firebaseAuthErrorMessage(migrationError));
    }
  }
}

async function sendAccountPasswordReset(email) {
  const client = await firebaseAuthClient();
  await client.sendPasswordResetEmail(client.auth, email, {
    url: "https://eleven120.top/reader/",
    handleCodeInApp: false,
  });
}

function readStaticAccount() {
  try {
    const raw = JSON.parse(localStorage.getItem(STATIC_ACCOUNT_STORAGE_KEY) || "null");
    let record = raw;
    if (!record || typeof record !== "object") return null;
    const email = normalizedEmailAddress(record.email);
    const correctedEmail = correctedEmailAddress(email);
    if (
      correctedEmail !== email ||
      typeof record.emailVerified !== "boolean" ||
      record.emailVerified !== true
    ) {
      record = {
        ...record,
        email: correctedEmail,
        emailVerified:
          record.emailVerified === true ||
          typeof record.emailVerified !== "boolean" ||
          correctedEmail !== email,
      };
      localStorage.setItem(STATIC_ACCOUNT_STORAGE_KEY, JSON.stringify(record));
    }
    return record;
  } catch {
    return null;
  }
}

function writeStaticAccount(record) {
  localStorage.setItem(STATIC_ACCOUNT_STORAGE_KEY, JSON.stringify(record));
}

function staticRandomId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  if (crypto.getRandomValues) {
    return [...crypto.getRandomValues(new Uint8Array(16))]
      .map((value) => value.toString(16).padStart(2, "0"))
      .join("");
  }
  return `${Date.now().toString(16)}${Math.random().toString(16).slice(2)}`;
}

async function staticPasswordHash(password, salt) {
  const source = `${salt}:${password}`;
  if (crypto.subtle) {
    const bytes = new TextEncoder().encode(source);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(digest)]
      .map((value) => value.toString(16).padStart(2, "0"))
      .join("");
  }
  return [17, 31, 73, 127]
    .map((seed) => {
      let hash = seed >>> 0;
      for (let index = 0; index < source.length; index += 1) {
        hash ^= source.charCodeAt(index);
        hash = Math.imul(hash, 16777619) >>> 0;
      }
      return hash.toString(16).padStart(8, "0");
    })
    .join("");
}

async function staticRoleForEmail(email) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!crypto.subtle) return "member";
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(normalizedEmail),
  );
  const hash = [...new Uint8Array(digest)]
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("");
  return STATIC_OWNER_EMAIL_HASHES.has(hash) ? "owner" : "member";
}

async function authenticateStaticAccount(email, password, options = {}) {
  const normalizedEmail = normalizedEmailAddress(email);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    throw new Error("请输入有效邮箱。");
  }
  rejectKnownEmailTypo(normalizedEmail);
  if (String(password || "").length < 8) {
    throw new Error("密码至少需要 8 位。");
  }
  const verifiedByProvider = options.verifiedByProvider === true;
  let record = readStaticAccount();
  if (!record) {
    if (!verifiedByProvider) {
      throw new Error("这个邮箱尚未注册，请先切换到“注册”并完成邮箱验证。");
    }
    const salt = staticRandomId();
    const role = await staticRoleForEmail(normalizedEmail);
    record = {
      id: `local-${staticRandomId()}`,
      email: normalizedEmail,
      displayName: normalizedEmail.split("@")[0],
      salt,
      passwordHash: await staticPasswordHash(password, salt),
      profile: {},
      role,
      emailVerified: true,
      createdAt: Date.now(),
    };
    writeStaticAccount(record);
  } else {
    if (record.email !== normalizedEmail) {
      const incomingRole = await staticRoleForEmail(normalizedEmail);
      const canSwitch =
        incomingRole === "owner" &&
        window.confirm(
          `这台浏览器当前绑定 ${record.email}。要切换为站长账号吗？\n\n原账号的本机数据不会被删除，但会暂时隐藏。`,
        );
      if (!canSwitch) {
        throw new Error(`这台浏览器已绑定 ${record.email}，请使用该邮箱登录。`);
      }
      if (!verifiedByProvider) {
        throw new Error("切换站长账号前，请先完成邮箱验证。");
      }
      const salt = staticRandomId();
      record = {
        id: `local-${staticRandomId()}`,
        email: normalizedEmail,
        displayName: normalizedEmail.split("@")[0],
        salt,
        passwordHash: await staticPasswordHash(password, salt),
        profile: {},
        role: "owner",
        emailVerified: true,
        createdAt: Date.now(),
      };
      writeStaticAccount(record);
    } else {
      const digest = await staticPasswordHash(password, record.salt);
      if (digest !== record.passwordHash && !verifiedByProvider) {
        throw new Error("密码不正确。");
      }
      if (digest !== record.passwordHash && verifiedByProvider) {
        const salt = staticRandomId();
        record = {
          ...record,
          salt,
          passwordHash: await staticPasswordHash(password, salt),
          emailVerified: true,
        };
        writeStaticAccount(record);
      } else if (record.emailVerified !== true && verifiedByProvider) {
        record = { ...record, emailVerified: true };
        writeStaticAccount(record);
      }
    }
  }
  const role = await staticRoleForEmail(record.email);
  if (record.role !== role) {
    record = { ...record, role };
    writeStaticAccount(record);
  }
  localStorage.removeItem(STATIC_ACCOUNT_SIGNED_OUT_KEY);
  return {
    id: record.id,
    email: record.email,
    displayName: record.displayName,
    avatar: record.avatar || "",
    profile: record.profile || {},
    role,
    emailVerified: true,
    localOnly: true,
  };
}

async function initializeAccountSession() {
  if (isStaticPublicHost()) {
    const record = readStaticAccount();
    const signedOut =
      localStorage.getItem(STATIC_ACCOUNT_SIGNED_OUT_KEY) === "true";
    if (record && !signedOut) {
      if (record.emailVerified !== true) {
        updateAuthUi();
        return;
      }
      const role = await staticRoleForEmail(record.email);
      storageScope = record.id;
      sessionStorage.setItem(STORAGE_SCOPE_SESSION_KEY, record.id);
      state.currentUser = {
        id: record.id,
        email: record.email,
        displayName: record.displayName,
        avatar: record.avatar || "",
        profile: record.profile || {},
        role,
        emailVerified: true,
        localOnly: true,
      };
      await activateAccountStorage(state.currentUser, null, { reload: false });
    }
    updateAuthUi();
    return;
  }
  try {
    const response = await fetch("/api/auth/me", { cache: "no-store" });
    if (!response.ok) throw new Error("auth unavailable");
    const payload = await response.json();
    const user = payload?.user || null;
    if (!user) {
      if (storageScope !== "guest") {
        sessionStorage.removeItem(STORAGE_SCOPE_SESSION_KEY);
        storageScope = "guest";
        location.reload();
        return;
      }
      updateAuthUi();
      return;
    }
    state.currentUser = user;
    updateAuthUi();
    await activateAccountStorage(user, payload.state);
  } catch {
    updateAuthUi();
  }
}

function setAuthMode(mode) {
  state.authMode = mode === "register" ? "register" : "login";
  document.querySelectorAll("[data-auth-mode]").forEach((button) => {
    const active = button.dataset.authMode === state.authMode;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  });
  const title = document.querySelector("#auth-title");
  const confirmField = document.querySelector("#auth-confirm-field");
  const confirmInput = document.querySelector("#auth-password-confirm");
  const passwordInput = document.querySelector("#auth-password");
  const submit = document.querySelector(".auth-submit");
  if (title) title.textContent = state.authMode === "register" ? "创建阅读账号" : "登录你的阅读账号";
  const description = document.querySelector("#auth-description");
  if (description) {
    description.textContent =
      state.authMode === "register"
        ? "输入邮箱和密码后，系统会发送验证邮件；验证邮箱后才能登录。"
        : "使用已验证的邮箱和密码登录。阅读数据仍保存在当前浏览器。";
  }
  if (confirmField) confirmField.hidden = state.authMode !== "register";
  if (confirmInput) confirmInput.required = state.authMode === "register";
  if (els.emailVerificationNote) {
    els.emailVerificationNote.hidden = state.authMode !== "register";
  }
  if (els.forgotPassword) {
    els.forgotPassword.hidden = state.authMode !== "login";
  }
  if (passwordInput) {
    passwordInput.autocomplete = state.authMode === "register" ? "new-password" : "current-password";
  }
  if (submit) submit.textContent = state.authMode === "register" ? "发送验证邮件" : "登录";
  if (els.authError) els.authError.hidden = true;
}

function showAuthGuestView() {
  if (els.authGuestView) els.authGuestView.hidden = false;
  if (els.authAccountView) els.authAccountView.hidden = true;
  const kicker = document.querySelector("#auth-kicker");
  const description = document.querySelector("#auth-description");
  if (kicker) kicker.textContent = "ELEVEN ACCOUNT";
  if (description) {
    description.textContent = isStaticPublicHost()
      ? "公共静态站使用本机账号；阅读进度、生词和标记只保存在当前浏览器。"
      : "登录后同步阅读进度、生词、标记和问答记录。";
  }
  setAuthMode(state.authMode);
  loadAuthProviders();
}

function showAuthAccountView() {
  const user = state.currentUser;
  if (!user) {
    showAuthGuestView();
    return;
  }
  if (els.authGuestView) els.authGuestView.hidden = true;
  if (els.authAccountView) els.authAccountView.hidden = false;
  const kicker = document.querySelector("#auth-kicker");
  const title = document.querySelector("#auth-title");
  const description = document.querySelector("#auth-description");
  const displayName = user.displayName || user.email.split("@")[0];
  if (kicker) kicker.textContent = user.role === "owner" ? "SITE OWNER" : "YOUR ACCOUNT";
  if (title) title.textContent = "个人资料";
  if (description) description.textContent = "头像和昵称会同步到当前账号。";
  if (els.profileNameTitle) els.profileNameTitle.textContent = displayName;
  if (els.profileEmailTitle) els.profileEmailTitle.textContent = user.email;
  if (els.profileDisplayName) els.profileDisplayName.value = displayName;
  if (els.profileGender) els.profileGender.value = user.profile?.gender || "";
  if (els.profileBirthDate) els.profileBirthDate.value = user.profile?.birthDate || "";
  if (els.profileLocation) els.profileLocation.value = user.profile?.location || "";
  if (els.profileSchool) els.profileSchool.value = user.profile?.school || "";
  if (els.profileGrade) els.profileGrade.value = user.profile?.grade || "";
  if (els.profileIpLocation) {
    els.profileIpLocation.textContent = user.ipLocation || "登录后自动识别";
    els.profileIpLocation.title = "由最近一次登录 IP 自动识别，用户不能手动修改";
  }
  if (els.profileRoleBadge) {
    els.profileRoleBadge.textContent = user.role === "owner" ? "站长" : "普通用户";
    els.profileRoleBadge.classList.toggle("is-owner", user.role === "owner");
  }
  if (els.profileAvatarImage) {
    els.profileAvatarImage.hidden = !user.avatar;
    els.profileAvatarImage.src = user.avatar || "";
    els.profileAvatarImage.alt = user.avatar ? `${displayName}的头像` : "";
  }
  if (els.profileAvatarFallback) {
    els.profileAvatarFallback.hidden = Boolean(user.avatar);
    els.profileAvatarFallback.textContent = (displayName || "E").slice(0, 1).toUpperCase();
  }
  if (els.ownerAdminEntry) els.ownerAdminEntry.hidden = user.role !== "owner";
  renderAiCredentialStatus(user.ai);
  if (els.profileError) els.profileError.hidden = true;
}

const AI_MODEL_PRESETS = {
  auto: [
    "deepseek-v4-pro",
    "deepseek-v4-flash",
    "deepseek-chat",
    "deepseek-reasoner",
    "gpt-4.1-mini",
    "claude-sonnet-4-5",
    "gemini-2.5-flash",
  ],
  anthropic: ["claude-sonnet-4-5", "claude-opus-4-1", "claude-3-7-sonnet-latest"],
  openai: ["gpt-5.1", "gpt-5-mini", "gpt-4.1", "gpt-4.1-mini"],
  deepseek: ["deepseek-v4-pro", "deepseek-v4-flash", "deepseek-chat", "deepseek-reasoner"],
  gemini: ["gemini-2.5-pro", "gemini-2.5-flash", "gemini-2.5-flash-lite"],
  openrouter: [
    "openai/gpt-4.1-mini",
    "anthropic/claude-sonnet-4.5",
    "google/gemini-2.5-flash",
    "deepseek/deepseek-chat",
  ],
  compatible: [],
};

function aiRoutingCacheScope() {
  const ai = state.currentUser?.ai;
  if (!ai) return "site-default";
  return `${ai.provider || "custom"}-${ai.model || "model"}-${Number(ai.updatedAt || 0)}`;
}

function adaptationCacheKey(bookId, level) {
  return `${bookId}::${level}::${aiRoutingCacheScope()}`;
}

function detectClientAiProvider(apiKey = "", model = "", baseUrl = "", providerHint = "") {
  const key = String(apiKey || "").trim();
  const modelName = String(model || "").trim().toLowerCase();
  const url = String(baseUrl || "").trim().toLowerCase();
  const requested = String(providerHint || "").trim().toLowerCase();
  const requestedMeta = {
    anthropic: ["Anthropic · Claude", "claude-sonnet-4-5"],
    openai: ["OpenAI · GPT", "gpt-4.1-mini"],
    deepseek: ["DeepSeek", "deepseek-v4-pro"],
    gemini: ["Google · Gemini", "gemini-2.5-flash"],
    openrouter: ["OpenRouter", "openai/gpt-4.1-mini"],
    compatible: ["OpenAI 兼容接口", ""],
  };
  if (requested && requested !== "auto" && requestedMeta[requested]) {
    return {
      provider: requested,
      label: requestedMeta[requested][0],
      model: model || requestedMeta[requested][1],
    };
  }
  if (/^sk-ant-/i.test(key) || /claude|anthropic/.test(modelName) || /anthropic\.com/.test(url)) {
    return { provider: "anthropic", label: "Anthropic · Claude", model: model || "claude-sonnet-4-5" };
  }
  if (/^sk-or-v1-/i.test(key) || /openrouter/.test(url) || /\//.test(modelName)) {
    return { provider: "openrouter", label: "OpenRouter", model: model || "openai/gpt-4.1-mini" };
  }
  if (/^aiza/i.test(key) || /gemini/.test(modelName) || /generativelanguage\.googleapis\.com/.test(url)) {
    return { provider: "gemini", label: "Google · Gemini", model: model || "gemini-2.5-flash" };
  }
  if (/deepseek/.test(modelName) || /deepseek\.com/.test(url)) {
    return { provider: "deepseek", label: "DeepSeek", model: model || "deepseek-v4-pro" };
  }
  if (
    /^sk-proj-|^sk-svcacct-/i.test(key) ||
    /gpt|openai/.test(modelName) ||
    /api\.openai\.com/.test(url)
  ) {
    return { provider: "openai", label: "OpenAI · GPT", model: model || "gpt-4.1-mini" };
  }
  if (/^sk-/i.test(key)) {
    return {
      provider: "pending",
      label: model ? "待真实验证" : "待验证服务商",
      model,
    };
  }
  return {
    provider: "compatible",
    label: "OpenAI 兼容接口",
    model: model || "",
  };
}

function aiProviderIconMarkup(provider) {
  if (provider === "anthropic") {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8v18.4M2.8 12h18.4M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"/></svg>';
  }
  if (provider === "gemini") {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5c.6 5.6 3.4 8.4 9 9-5.6.6-8.4 3.4-9 9-.6-5.6-3.4-8.4-9-9 5.6-.6 8.4-3.4 9-9Z"/></svg>';
  }
  if (provider === "openai") {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-gpt"></use></svg>';
  }
  if (provider === "deepseek") {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-deepseek"></use></svg>';
  }
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-cyber-core"></use></svg>';
}

function selectedAiModelValue() {
  const selected = String(els.aiModelName?.value || "");
  return selected === "__custom__"
    ? String(els.aiCustomModel?.value || "").trim()
    : selected.trim();
}

function syncAiCustomModelField() {
  const custom = els.aiModelName?.value === "__custom__";
  if (els.aiCustomModelField) els.aiCustomModelField.hidden = !custom;
}

function updateAiModelOptions(
  provider = "auto",
  preferredModel = "",
  allowDefault = false,
  preserveUnknown = false,
) {
  if (!els.aiModelName) return;
  const models = AI_MODEL_PRESETS[provider] || AI_MODEL_PRESETS.auto;
  const current = String(preferredModel || selectedAiModelValue() || "").trim();
  els.aiModelName.innerHTML =
    (provider === "auto"
      ? '<option value="">自动选择服务商推荐模型</option>'
      : "") +
    models.map((model) => `<option value="${escapeHtml(model)}">${escapeHtml(model)}</option>`).join("") +
    '<option value="__custom__">其他模型 / 自定义 ID</option>';
  let nextValue = "";
  if (current && models.includes(current)) {
    nextValue = current;
  } else if (current && preserveUnknown) {
    nextValue = "__custom__";
    if (els.aiCustomModel) els.aiCustomModel.value = current;
  } else if (allowDefault && provider === "auto") {
    nextValue = "";
  } else if (allowDefault && models[0]) {
    nextValue = models[0];
  } else if (current) {
    nextValue = "__custom__";
    if (els.aiCustomModel) els.aiCustomModel.value = current;
  } else {
    nextValue = provider === "auto" ? "" : models[0] || "__custom__";
  }
  els.aiModelName.value = nextValue;
  syncAiCustomModelField();
}

function renderAiCredentialStatus(ai = null) {
  const model = state.pendingAiModel || "";
  const apiKey = state.pendingAiKey || "";
  const baseUrl = state.pendingAiBaseUrl || "";
  const providerHint =
    els.aiProviderSelect?.value || state.pendingAiProvider || ai?.provider || "auto";
  const detected = detectClientAiProvider(
    apiKey,
    model || ai?.model || "",
    baseUrl || ai?.baseUrl || "",
    providerHint,
  );
  const provider = ai?.provider || detected.provider;
  const label = ai?.label || detected.label;
  updateAiModelOptions(
    providerHint,
    model || ai?.model || "",
    providerHint !== "auto" || !apiKey,
    Boolean(model || ai?.model),
  );
  if (els.aiProviderName) els.aiProviderName.textContent = label;
  if (els.aiProviderStatus) {
    els.aiProviderStatus.textContent = ai
      ? `${ai.model} · 已验证 · ${ai.maskedKey}`
      : apiKey
        ? `${label} · 保存时进行真实接口验证`
        : "当前使用站点默认 AI";
  }
  if (els.aiProviderIcon) {
    els.aiProviderIcon.className = `ai-provider-icon is-${provider}`;
    els.aiProviderIcon.innerHTML = aiProviderIconMarkup(provider);
  }
  if (els.aiDetectionNote) {
    els.aiDetectionNote.textContent = ai
      ? `当前 AI 问答、查词、句子讲解和分级改写优先使用 ${ai.label} / ${ai.model}，费用由你的 API 账户承担。`
      : apiKey
        ? provider === "pending"
          ? "DeepSeek 与 OpenAI 的 sk- 前缀会重叠；保存时会调用真实服务商接口验证，不会仅凭前缀误判。"
          : `将使用真实接口验证 ${label} 与所选模型。`
        : "可选填写。保存前会真实调用服务商验证 Key、模型和权限。";
  }
  if (els.aiApiKey && !els.aiApiKey.value) {
    els.aiApiKey.placeholder = ai
      ? `已保存：${ai.maskedKey} · 留空不会替换`
      : "粘贴 Claude、GPT、DeepSeek 或 Gemini API Key";
  }
  if (els.aiBaseUrl && !els.aiBaseUrl.value) els.aiBaseUrl.value = ai?.baseUrl || "";
}

async function saveAiCredentialConfig() {
  const apiKey = String(els.aiApiKey?.value || "").trim();
  const model = selectedAiModelValue();
  const baseUrl = String(els.aiBaseUrl?.value || "").trim();
  const provider = String(els.aiProviderSelect?.value || "auto");
  if (!apiKey && !state.currentUser?.ai) {
    if (els.profileError) {
      els.profileError.textContent = "第一次配置时请先填写 API Key。";
      els.profileError.hidden = false;
    }
    return;
  }
  const button = document.querySelector('[data-action="save-ai-config"]');
  const previous = button?.textContent || "";
  if (button) {
    button.disabled = true;
    button.textContent = "正在真实调用验证…";
  }
  try {
    const response = await fetch("/api/auth/ai-config", {
      method: "PUT",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ apiKey, model, baseUrl, provider }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "API 保存失败。");
    state.currentUser = { ...state.currentUser, ai: payload.ai };
    state.pendingAiKey = "";
    state.pendingAiModel = "";
    state.pendingAiBaseUrl = "";
    state.pendingAiProvider = state.currentUser.ai?.provider || "auto";
    if (els.aiProviderSelect) els.aiProviderSelect.value = payload.ai?.provider || "auto";
    if (els.aiApiKey) els.aiApiKey.value = "";
    renderAiCredentialStatus(payload.ai);
    if (els.profileError) els.profileError.hidden = true;
    showToast("自定义 AI API 已启用。", { icon: "i-check", duration: 2200 });
  } catch (error) {
    if (els.profileError) {
      els.profileError.textContent = error.message || "API 保存失败。";
      els.profileError.hidden = false;
    }
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = previous;
    }
  }
}

async function removeAiCredentialConfig() {
  if (!state.currentUser?.ai) return;
  if (!window.confirm("要移除当前账号的自定义 AI API 吗？")) return;
  try {
    const response = await fetch("/api/auth/ai-config", { method: "DELETE" });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "移除失败。");
    state.currentUser = { ...state.currentUser, ai: null };
    state.pendingAiProvider = state.currentUser.ai?.provider || "auto";
    if (els.aiProviderSelect) els.aiProviderSelect.value = "auto";
    renderAiCredentialStatus(null);
    showToast("已移除自定义 AI API。", { icon: "i-trash", duration: 2200 });
  } catch (error) {
    if (els.profileError) {
      els.profileError.textContent = error.message || "移除失败。";
      els.profileError.hidden = false;
    }
  }
}

async function loadAuthProviders() {
  const buttons = [...document.querySelectorAll("[data-oauth-provider]")];
  const note = document.querySelector("#auth-provider-note");
  if (isStaticPublicHost()) {
    buttons.forEach((button) => {
      button.disabled = true;
      button.hidden = true;
    });
    const socialSection = document.querySelector(".social-login-section");
    if (socialSection) socialSection.hidden = true;
    if (note) note.textContent = "公共静态站使用本机账号，数据只保存在当前浏览器。";
    return;
  }
  try {
    const response = await fetch("/api/auth/providers", { cache: "no-store" });
    const payload = await response.json().catch(() => ({}));
    const providers = payload.providers || {};
    let availableCount = 0;
    for (const button of buttons) {
      const provider = button.dataset.oauthProvider;
      const available = providers[provider] === true;
      button.disabled = !available;
      button.hidden = !available;
      button.classList.toggle("is-unconfigured", !available);
      button.title = available ? "" : "站长尚未配置这项第三方登录";
      if (available) availableCount += 1;
    }
    const socialSection = document.querySelector(".social-login-section");
    if (socialSection) socialSection.hidden = availableCount === 0;
    if (note) {
      note.textContent = availableCount
        ? "也可以使用邮箱和密码登录。"
        : "第三方快捷登录暂未开通，请使用邮箱登录或注册。";
    }
  } catch {
    for (const button of buttons) {
      button.disabled = true;
      button.hidden = true;
      button.classList.add("is-unconfigured");
    }
    const socialSection = document.querySelector(".social-login-section");
    if (socialSection) socialSection.hidden = true;
    if (note) note.textContent = "第三方登录状态暂时无法读取，仍可使用邮箱登录。";
  }
}

function openAuthDialog() {
  if (!els.authDialog) return;
  if (state.currentUser) {
    state.pendingAvatar = undefined;
    state.pendingAiKey = "";
    state.pendingAiModel = "";
    state.pendingAiBaseUrl = "";
    state.pendingAiProvider = state.currentUser.ai?.provider || "auto";
    if (els.aiApiKey) els.aiApiKey.value = "";
    if (els.aiProviderSelect) {
      els.aiProviderSelect.value = state.currentUser.ai?.provider || "auto";
    }
    if (els.aiBaseUrl) els.aiBaseUrl.value = state.currentUser.ai?.baseUrl || "";
    showAuthAccountView();
    els.authDialog.showModal();
    return;
  }
  state.authMode = "login";
  showAuthGuestView();
  els.authDialog.showModal();
  window.setTimeout(() => document.querySelector("#auth-email")?.focus(), 30);
}

async function compressAvatarFile(file) {
  if (!file || !/^image\/(?:png|jpeg|webp)$/i.test(file.type)) {
    throw new Error("请选择 PNG、JPG 或 WebP 图片。");
  }
  if (file.size > 8 * 1024 * 1024) throw new Error("头像图片不能超过 8MB。");
  const bitmap = await createImageBitmap(file);
  const size = Math.min(320, Math.max(bitmap.width, bitmap.height));
  const scale = size / Math.max(bitmap.width, bitmap.height);
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { alpha: true });
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();
  const dataUrl = canvas.toDataURL("image/webp", 0.82);
  if (dataUrl.length > 170000) throw new Error("头像压缩后仍然过大，请选择更小的图片。");
  return dataUrl;
}

async function changeProfileAvatar(file) {
  try {
    const avatar = await compressAvatarFile(file);
    if (els.profileAvatarImage) {
      els.profileAvatarImage.src = avatar;
      els.profileAvatarImage.hidden = false;
    }
    if (els.profileAvatarFallback) els.profileAvatarFallback.hidden = true;
    state.pendingAvatar = avatar;
    if (els.profileError) els.profileError.hidden = true;
  } catch (error) {
    if (els.profileError) {
      els.profileError.textContent = error.message || "头像处理失败。";
      els.profileError.hidden = false;
    }
  }
}

async function saveUserProfile() {
  if (!state.currentUser) return;
  const displayName = String(els.profileDisplayName?.value || "").trim();
  const avatar = state.pendingAvatar ?? state.currentUser.avatar ?? "";
  const profileFields = {
    gender: els.profileGender?.value || "",
    birthDate: els.profileBirthDate?.value || "",
    location: String(els.profileLocation?.value || "").trim(),
    school: String(els.profileSchool?.value || "").trim(),
    grade: String(els.profileGrade?.value || "").trim(),
  };
  if (!displayName) {
    if (els.profileError) {
      els.profileError.textContent = "请输入显示名称。";
      els.profileError.hidden = false;
    }
    return;
  }
  if (isStaticPublicHost()) {
    const record = readStaticAccount();
    if (!record) return;
    const updatedRecord = {
      ...record,
      displayName,
      avatar,
      profile: profileFields,
      updatedAt: Date.now(),
    };
    writeStaticAccount(updatedRecord);
    state.currentUser = {
      ...state.currentUser,
      displayName,
      avatar,
      profile: profileFields,
    };
    state.pendingAvatar = undefined;
    updateAuthUi();
    showAuthAccountView();
    showToast("本机资料已保存。", { icon: "i-check", duration: 1800 });
    return;
  }
  const button = document.querySelector('[data-action="save-profile"]');
  const previous = button?.textContent || "";
  if (button) {
    button.disabled = true;
    button.textContent = "正在保存…";
  }
  try {
    const response = await fetch("/api/auth/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ displayName, avatar, ...profileFields }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.user) throw new Error(payload.error || "资料保存失败。");
    state.currentUser = payload.user;
    state.pendingAvatar = undefined;
    updateAuthUi();
    showAuthAccountView();
    showToast("个人资料已保存。", { icon: "i-check", duration: 1800 });
  } catch (error) {
    if (els.profileError) {
      els.profileError.textContent = error.message || "资料保存失败。";
      els.profileError.hidden = false;
    }
  } finally {
    if (button) {
      button.disabled = false;
      button.textContent = previous;
    }
  }
}

function adminMetricCard(label, value, note = "") {
  return `
    <div class="admin-metric">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(String(value))}</strong>
      ${note ? `<small>${escapeHtml(note)}</small>` : ""}
    </div>
  `;
}

async function toggleAdminUserBan(button) {
  const userId = button?.dataset.userId || "";
  const email = button?.dataset.userEmail || "";
  const shouldBan = button?.dataset.banned !== "true";
  if (!userId) return;
  if (
    !window.confirm(
      shouldBan
        ? `要封禁账号 ${email} 吗？\n\n该账号会立即退出，并且无法再次登录。`
        : `要解除账号 ${email} 的封禁吗？`,
    )
  ) {
    return;
  }
  button.disabled = true;
  try {
    const response = await fetch(`/api/admin/users/${encodeURIComponent(userId)}/ban`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ banned: shouldBan }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "操作失败。");
    els.adminDialog?.close();
    showToast(shouldBan ? "账号已封禁。" : "账号已解除封禁。", {
      icon: shouldBan ? "i-x" : "i-check",
      duration: 2200,
    });
    await openAdminDialog();
  } catch (error) {
    button.disabled = false;
    showToast(error.message || "操作失败。", { icon: "i-x", duration: 4000 });
  }
}

async function deleteAdminUserData(button) {
  const userId = button?.dataset.userId || "";
  const email = button?.dataset.userEmail || "";
  if (!userId) return;
  const typed = window.prompt(
    `这会永久删除账号及其学习数据，且不能恢复。\n\n请输入完整邮箱确认：\n${email}`,
  );
  if (typed === null) return;
  if (typed.trim().toLowerCase() !== email.trim().toLowerCase()) {
    showToast("邮箱不一致，已取消删除。", { icon: "i-x", duration: 2600 });
    return;
  }
  if (
    !window.confirm(
      `最后一次确认：永久删除 ${email} 的账号、头像、学习状态、生词、标记、会话和导入文章？`,
    )
  ) {
    return;
  }
  button.disabled = true;
  try {
    const response = await fetch(`/api/admin/users/${encodeURIComponent(userId)}`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ confirmEmail: email }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "删除失败。");
    els.adminDialog?.close();
    showToast("账号及数据已永久删除。", { icon: "i-trash", duration: 2600 });
    await openAdminDialog();
  } catch (error) {
    button.disabled = false;
    showToast(error.message || "删除失败。", { icon: "i-x", duration: 4000 });
  }
}

async function openAdminDialog() {
  if (state.currentUser?.role !== "owner" || !els.adminDialog) return;
  els.authDialog?.close();
  els.adminContent.innerHTML = '<div class="admin-loading">正在读取站点数据…</div>';
  els.adminDialog.showModal();
  try {
    const response = await fetch("/api/admin/overview", { cache: "no-store" });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "后台数据读取失败。");
    const metrics = payload.metrics || {};
    const users = Array.isArray(payload.users) ? payload.users : [];
    const providers = payload.providers || {};
    const providerLabel = {
      google: "Google 登录",
      wechat: "微信登录",
      qq: "QQ 登录",
    };
    els.adminContent.innerHTML = `
      <section class="admin-metrics">
        ${adminMetricCard("注册用户", metrics.users || 0)}
        ${adminMetricCard("当前会话", metrics.activeSessions || 0)}
        ${adminMetricCard("导入文章", metrics.importedArticles || 0)}
        ${adminMetricCard("站内图书", metrics.books || 0)}
        ${adminMetricCard("完整外刊", metrics.magazines || 0)}
      </section>
      <section class="admin-section">
        <div class="admin-section-head"><h3>登录方式</h3><span>站长可配置</span></div>
        <div class="admin-provider-list">
          ${Object.entries(providerLabel)
            .map(
              ([provider, label]) => `
                <div class="admin-provider-row">
                  <span>${escapeHtml(label)}</span>
                  <strong class="${providers[provider] ? "is-ready" : "is-missing"}">${providers[provider] ? "已配置" : "待配置"}</strong>
                </div>
              `,
            )
            .join("")}
          <div class="admin-provider-row"><span>QQ 邮箱 / Gmail</span><strong class="is-ready">邮箱密码登录</strong></div>
        </div>
      </section>
      <section class="admin-section">
        <div class="admin-section-head"><h3>用户概览</h3><span>${users.length} 个账号</span></div>
        <div class="admin-user-list">
          ${users
            .map(
              (user) => `
                <article class="admin-user-entry">
                  <div class="admin-user-row">
                    <div class="admin-user-avatar">${
                      user.avatar
                        ? `<img src="${escapeHtml(user.avatar)}" alt="" />`
                        : escapeHtml((user.displayName || user.email || "U").slice(0, 1).toUpperCase())
                    }</div>
                    <div class="admin-user-main">
                      <strong>${escapeHtml(user.displayName || user.email.split("@")[0])}</strong>
                      <span>${escapeHtml(user.email)}</span>
                    </div>
                    <div class="admin-user-meta">
                      <span class="admin-role ${user.role === "owner" ? "is-owner" : user.banned ? "is-banned" : ""}">${user.role === "owner" ? "站长" : user.banned ? "已封禁" : "用户"}</span>
                      <small>${user.importCount || 0} 篇文章 · ${(user.loginMethods || []).join(" / ") || "邮箱"}</small>
                    </div>
                  </div>
                  <div class="admin-user-detail-grid">
                    <div><span>性别</span><strong>${escapeHtml(user.profile?.gender || "未填写")}</strong></div>
                    <div><span>出生日期</span><strong>${escapeHtml(user.profile?.birthDate || "未填写")}</strong></div>
                    <div><span>位置</span><strong>${escapeHtml(user.profile?.location || "未填写")}</strong></div>
                    <div><span>学校</span><strong>${escapeHtml(user.profile?.school || "未填写")}</strong></div>
                    <div><span>年级</span><strong>${escapeHtml(user.profile?.grade || "未填写")}</strong></div>
                    <div><span>IP 属地</span><strong>${escapeHtml(user.ipLocation || "等待下次登录识别")}</strong></div>
                    <div><span>最近 IP</span><strong>${escapeHtml(user.ip || "未记录")}</strong></div>
                    <div><span>最近登录</span><strong>${user.lastLoginAt ? formatShortDate(user.lastLoginAt) : "未记录"}</strong></div>
                    <div><span>注册时间</span><strong>${formatShortDate(user.createdAt)}</strong></div>
                    <div><span>登录方式</span><strong>${escapeHtml((user.loginMethods || []).join(" / ") || "邮箱")}</strong></div>
                    <div><span>自定义 AI</span><strong>${escapeHtml(user.ai?.label || "使用站点默认")}</strong></div>
                    <div><span>账号数据</span><strong>${Math.round(Number(user.accountStateBytes || 0) / 1024)} KB</strong></div>
                  </div>
                  ${
                    user.ai
                      ? `<div class="admin-ai-key-row">
                          <span><strong>${escapeHtml(user.ai.label)}</strong><small>${escapeHtml(user.ai.model)} · ${escapeHtml(user.ai.maskedKey)}</small></span>
                          <em>已加密保存</em>
                        </div>`
                      : ""
                  }
                  ${
                    user.role !== "owner"
                      ? `<div class="admin-danger-actions">
                          <button type="button" data-action="toggle-user-ban" data-user-id="${escapeHtml(user.id)}" data-user-email="${escapeHtml(user.email)}" data-banned="${user.banned ? "true" : "false"}">${user.banned ? "解除封禁" : "封禁账号"}</button>
                          <button class="is-danger" type="button" data-action="delete-user-data" data-user-id="${escapeHtml(user.id)}" data-user-email="${escapeHtml(user.email)}">删除账号及数据</button>
                        </div>`
                      : ""
                  }
                </article>
              `,
            )
            .join("")}
        </div>
      </section>
      <p class="admin-footnote">后台只展示账号与使用概览，不会读取他人的学习正文和个人笔记。</p>
    `;
  } catch (error) {
    els.adminContent.innerHTML = `<div class="admin-error">${escapeHtml(error.message || "后台数据读取失败。")}</div>`;
  }
}

async function submitAuthForm() {
  if (!els.authForm || state.authBusy) return;
  const email = normalizedEmailAddress(document.querySelector("#auth-email")?.value);
  const password = document.querySelector("#auth-password")?.value || "";
  const confirmation = document.querySelector("#auth-password-confirm")?.value || "";
  if (state.authMode === "register" && password !== confirmation) {
    els.authError.textContent = "两次输入的密码不一致。";
    els.authError.hidden = false;
    return;
  }
  state.authBusy = true;
  const submit = document.querySelector(".auth-submit");
  if (submit) {
    submit.disabled = true;
    submit.textContent = state.authMode === "register" ? "正在发送验证邮件…" : "正在登录…";
  }
  if (els.authError) els.authError.hidden = true;
  try {
    if (isStaticPublicHost()) {
      rejectKnownEmailTypo(email);
      if (state.authMode === "register") {
        const registration = await registerFirebaseAccount(email, password);
        if (registration.verificationSent) {
          setAuthMode("login");
          if (els.authError) {
            els.authError.textContent = `验证邮件已发送到 ${email}。请打开邮件并点击验证链接，然后回来登录。`;
            els.authError.hidden = false;
          }
          return;
        }
      }
      const login = await loginFirebaseAccount(email, password);
      if (login.verificationSent) {
        if (els.authError) {
          els.authError.textContent = `邮箱还没有验证。新的验证邮件已发送到 ${email}，请点击邮件里的链接。`;
          els.authError.hidden = false;
        }
        return;
      }
      const user = await authenticateStaticAccount(email, password, {
        verifiedByProvider: true,
      });
      const reloading = await activateAccountStorage(user, null);
      if (!reloading) location.reload();
      return;
    }
    const response = await fetch(`/api/auth/${state.authMode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ email, password }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || !payload.user) throw new Error(payload.error || "登录失败。");
    const reloading = await activateAccountStorage(payload.user, payload.state);
    if (!reloading) location.reload();
  } catch (error) {
    if (els.authError) {
      els.authError.textContent = error.message || "登录失败，请稍后重试。";
      els.authError.hidden = false;
    }
  } finally {
    state.authBusy = false;
    if (submit) {
      submit.disabled = false;
      submit.textContent = state.authMode === "register" ? "发送验证邮件" : "登录";
    }
  }
}

async function sendPasswordResetForEmail() {
  const email = normalizedEmailAddress(document.querySelector("#auth-email")?.value);
  try {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error("请先输入注册邮箱。");
    }
    rejectKnownEmailTypo(email);
    await sendAccountPasswordReset(email);
    if (els.authError) {
      els.authError.textContent = `密码重置邮件已发送到 ${email}。`;
      els.authError.hidden = false;
    }
  } catch (error) {
    if (els.authError) {
      els.authError.textContent = firebaseAuthErrorMessage(error);
      els.authError.hidden = false;
    }
  }
}

async function logoutAccount() {
  if (isStaticPublicHost()) {
    try {
      const client = await firebaseAuthClient();
      if (client.auth.currentUser) await client.signOut(client.auth);
    } catch {}
    localStorage.setItem(STATIC_ACCOUNT_SIGNED_OUT_KEY, "true");
    sessionStorage.removeItem(STORAGE_SCOPE_SESSION_KEY);
    storageScope = "guest";
    state.currentUser = null;
    location.reload();
    return;
  }
  try {
    await fetch("/api/auth/logout", { method: "POST" });
  } catch {
    // The local session is cleared even if the network request fails.
  }
  sessionStorage.removeItem(STORAGE_SCOPE_SESSION_KEY);
  storageScope = "guest";
  state.currentUser = null;
  location.reload();
}

function applyInterfacePreferences() {
  document.documentElement.dataset.reduceMotion = String(Boolean(state.reduceMotion));
  document.body.dataset.readerFont = state.readerFont;
}

function setView(view) {
  if (view !== "magazines" && state.magazineFilterOpen) {
    state.magazineFilterOpen = false;
    document.body.classList.remove("magazine-sheet-open");
  }
  state.view = view;
  document.body.dataset.view = view;
  document.querySelectorAll("[data-nav]").forEach((link) => {
    const active =
      link.dataset.nav === view ||
      (view === "reading" && link.dataset.nav === "reading");
    link.classList.toggle("is-active", active);
  });
  syncDockActive();
}

function updateTopbar(context) {
  if (context) els.topbarContext.textContent = context;
  els.topbarCount.textContent =
    state.view === "settings"
      ? "偏好设置"
      : state.view === "modern"
      ? `${state.modernBooks.length || 48} 本`
      : state.view === "magazines"
      ? `${state.magazines.length || 820} 篇`
      : `${state.books.length || 620} 本`;
}

function navigate(route) {
  if (location.hash === route) {
    handleRoute();
  } else {
    location.hash = route;
  }
}

async function init() {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (migrateReaderDefaults) {
    safeWrite(STORAGE.readerPageWidth, 80);
    safeWrite(STORAGE.readerSize, 21);
    safeWrite(STORAGE.readerDefaultsVersion, READER_DEFAULTS_VERSION);
  }
  await initializeAccountSession();
  state.chat.sessions = safeRead(STORAGE.chatSessions, state.chat.sessions) || [];
  state.chat.activeId = safeRead(STORAGE.activeChatId, state.chat.activeId) || "";
  state.chat.messages = safeRead(STORAGE.chatHistory, state.chat.messages) || [];
  ensureChatSessions();
  const authReturn = new URL(location.href);
  const authError = authReturn.searchParams.get("auth_error");
  const authSuccess = authReturn.searchParams.get("auth") === "success";
  if (authError || authSuccess) {
    authReturn.searchParams.delete("auth_error");
    authReturn.searchParams.delete("auth");
    history.replaceState(null, "", `${authReturn.pathname}${authReturn.hash}`);
  }
  initMotionSurfaces();
  initAiChatResize();
  primeSpeechVoice();
  applyInterfacePreferences();
  bindEvents();
  void restoreSiteWallpaper();
  if (authSuccess) {
    window.setTimeout(
      () => showToast("登录成功。", { icon: "i-check", duration: 1800 }),
      180,
    );
  } else if (authError) {
    window.setTimeout(
      () => showToast(authError, { icon: "i-x", duration: 5000 }),
      180,
    );
  }
  const migrationNotice = sessionStorage.getItem(ACCOUNT_MIGRATION_NOTICE_KEY);
  if (migrationNotice) {
    sessionStorage.removeItem(ACCOUNT_MIGRATION_NOTICE_KEY);
    const message = {
      all: "已将登录前的阅读记录和私人图书合并到当前账号。",
      reading: "已将登录前的阅读进度、标记和已读段落合并到当前账号。",
      books: "已将登录前导入的私人图书移入当前账号。",
      data: "已将登录前的阅读数据合并到当前账号。",
    }[migrationNotice] || "已将登录前的阅读数据合并到当前账号。";
    window.setTimeout(() => showToast(message, { icon: "i-check", duration: 7000 }), 180);
  }
  applySelectionPreviewColor(state.selectedColor);
  try {
    const [
      payload,
      magazinePayload,
      englioPayload,
      recoveredPayload,
      modernPayload,
    ] = await Promise.all([
      fetch("data/books.json").then((result) => {
        if (!result.ok) throw new Error("Book catalog unavailable");
        return result.json();
      }),
      fetch("data/magazines.min.json?v=20261130-perf1")
        .then((result) => (result.ok ? result.json() : { articles: [] }))
        .catch(() => ({ articles: [] })),
      fetch("data/englio-reading-index.min.json?v=20261130-perf1")
        .then((result) => (result.ok ? result.json() : { items: [] }))
        .catch(() => ({ items: [] })),
      fetch("data/recovered-articles.min.json?v=20261130-perf1")
        .then((result) => (result.ok ? result.json() : { articles: [] }))
        .catch(() => ({ articles: [] })),
      fetch("data/modern-books.json")
        .then((result) => (result.ok ? result.json() : []))
        .catch(() => []),
    ]);
    state.books = [...(payload.books || []), ...EXTRA_BOOKS];
    state.magazines = (magazinePayload.articles || []).map((article) => ({
      ...article,
      kind: "magazine",
      available: true,
      primary: "外刊精读",
      author: article.source || article.reference || "",
      tags: [article.levelZh || "", article.topic || ""].filter(Boolean),
      cover: "",
      articleFile: article.articleFile || `data/englio/${article.id}.json`,
    }));
    state.englioArticles = Array.isArray(englioPayload.items) ? englioPayload.items : [];
    state.recoveredArticles = Array.isArray(recoveredPayload.articles)
      ? recoveredPayload.articles.filter((article) => article?.title && article.paragraphs?.length)
      : [];
    state.modernBooks = (Array.isArray(modernPayload) ? modernPayload : []).map((item) => ({
      ...item,
      available: false,
      primary: "现代推荐",
      cover: "",
      coverId: null,
      subjects: [item.reason],
      notes: "现代推荐书目仍在版权保护期，站点不内置全文；可查看书目信息或导入你合法拥有的内容。",
      sourceUrl: `https://openlibrary.org/search?q=${encodeURIComponent(`${item.title} ${item.author}`)}`,
    }));
    const localImports = sanitizeImports(safeRead(STORAGE.imports, []));
    state.imports = localImports;
    hydrateRecoveredReadingRecords();
    updateTopbar();
    // Every full page load starts at the magazine home, while in-app navigation
    // still keeps #/read/... routes alive until the user leaves or refreshes.
    if (location.hash !== "#/magazines") {
      history.replaceState(null, "", "#/magazines");
    }
    await handleRoute();
    const hydrateLibrary = async () => {
      await loadEpubBooks();
      const imports = await syncImportsFromServer(localImports).catch(() => localImports);
      state.imports = imports;
      if (state.view === "import") renderImport();
      else if (state.view === "me") renderMyPage();
      else if (state.view === "library") refreshCatalog();
    };
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(() => void hydrateLibrary(), { timeout: 2500 });
    } else {
      window.setTimeout(() => void hydrateLibrary(), 300);
    }
  } catch (error) {
    els.main.innerHTML = `
      <section class="library-view">
        <div class="empty-state">
          <div>
            <div class="empty-state-mark"><svg><use href="#i-books"></use></svg></div>
            <h3>书库没有载入</h3>
            <p>请确认你是通过本项目的启动器打开网站，而不是直接双击 HTML 文件。</p>
            <button class="button-primary" type="button" data-action="reload">重新载入</button>
          </div>
        </div>
      </section>
    `;
  }
}

function sanitizeImports(imports) {
  if (!Array.isArray(imports)) return [];
  return imports
    .filter((item) => item && item.id)
    .map((item) => ({
      ...item,
      available: true,
      primary: "我的导入",
      tags: ["我的导入"],
      author: item.author || item.source || "截图识别",
      cover: "",
      source: item.source || "我的导入",
      titleZh: item.titleZh || "",
      subtitle: item.subtitle || "",
      sourceBookId: item.sourceBookId || "",
      notes: item.notes || "",
      deletedAt: Number(item.deletedAt || 0),
    }));
}

function normalizeRecoveryTitle(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[“”"'‘’…⋯.,;:!?()[\]{}—–-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function recoveredArticleForRecord(record) {
  const recordTitle = normalizeRecoveryTitle(record?.title);
  if (recordTitle.length < 12) return null;
  return (
    state.recoveredArticles.find((article) =>
      [article.title, ...(article.aliases || [])]
        .map(normalizeRecoveryTitle)
        .filter(Boolean)
        .some(
          (candidate) =>
            candidate === recordTitle ||
            candidate.startsWith(recordTitle) ||
            recordTitle.startsWith(candidate),
        ),
    ) || null
  );
}

function currentCatalogArticleForRecord(record) {
  const recordTitle = normalizeRecoveryTitle(record?.title);
  if (recordTitle.length < 12) return null;
  const candidates = [...state.magazines, ...state.books]
    .filter((article) => article?.available && Array.isArray(article.paragraphs) && article.paragraphs.length)
    .map((article) => ({
      article,
      score: recoveryTitleScore(record.title, article.title),
    }))
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score);
  if (!candidates.length || candidates[0].score < 1.2) return null;
  const article = candidates[0].article;
  return {
    title: article.title,
    titleZh: article.titleZh || "",
    level: article.level || "",
    levelZh: article.levelZh || "",
    source: article.source || article.reference || "当前书库",
    reference: article.reference || article.source || "",
    sourceUrl: article.sourceUrl || "",
    note: "旧记录已匹配到当前书库中的同主题版本。",
    paragraphs: article.paragraphs,
    updatedAt: Date.now(),
  };
}

function englioArticleForRecord(record) {
  if (!record?.bookId || !state.englioArticles.length) return null;
  if (/^[0-9a-f-]{36}$/i.test(record.bookId)) {
    const exact = state.englioArticles.find((article) => article.id === record.bookId);
    if (exact) return exact;
  }
  const recordTitle = normalizeRecoveryTitle(record.title);
  if (recordTitle.length < 10) return null;
  const candidate = state.englioArticles
    .map((article) => ({
      ...article,
      score: recoveryTitleScore(record.title, article.title),
    }))
    .filter((article) => article.score >= 1.2)
    .sort((left, right) => right.score - left.score)[0];
  return candidate || null;
}

function recoveredArticleBook(article, bookId) {
  return {
    id: bookId,
    kind: "recovered",
    title: article.title,
    titleZh: article.titleZh || "",
    author: article.source || article.reference || "已恢复文章",
    year: "",
    cover: "",
    available: true,
    primary: "我的记录",
    tags: ["旧版恢复", article.levelZh || ""].filter(Boolean),
    notes: article.note || "",
    source: article.source || article.reference || "已恢复文章",
    sourceUrl: article.sourceUrl || "",
    paragraphs: (article.paragraphs || []).map((paragraph) => String(paragraph || "").trim()).filter(Boolean),
    wordCount: epubWordCount((article.paragraphs || []).join(" ")),
  };
}

function persistRecoveredArticleForRecord(bookId, record, recovered) {
  const saved = safeRead(STORAGE.recoveredContent, {}) || {};
  saved[bookId] = recovered;
  safeWrite(STORAGE.recoveredContent, saved);
  const book = recoveredArticleBook(recovered, bookId);
  state.recoveredBooks = [book, ...state.recoveredBooks.filter((item) => item.id !== bookId)];
  const progress = safeRead(STORAGE.progress, {});
  progress[bookId] = {
    ...record,
    title: recovered.title || record.title,
    titleZh: recovered.titleZh || record.titleZh || "",
    source: recovered.source || record.source || "",
    sourceUrl: recovered.sourceUrl || record.sourceUrl || "",
    kind: "recovered",
  };
  safeWrite(STORAGE.progress, progress);
  return book;
}

function hydrateRecoveredReadingRecords() {
  if (!state.recoveredArticles.length) return;
  const progress = safeRead(STORAGE.progress, {});
  const savedContent = safeRead(STORAGE.recoveredContent, {}) || {};
  let changed = false;
  state.recoveredBooks = [];
  for (const record of Object.values(progress)) {
    if (!record?.bookId) continue;
    const savedArticle = savedContent[record.bookId];
    const article = recoveredArticleForRecord(record);
    const recovery =
      (savedArticle?.paragraphs?.length ? savedArticle : null) ||
      article ||
      currentCatalogArticleForRecord(record);
    if (!recovery?.paragraphs?.length) continue;
    const existing = findBook(record.bookId);
    if (existing) {
      if (!existing.text && !existing.paragraphs?.length) {
        Object.assign(existing, recoveredArticleBook(recovery, record.bookId), {
          kind: existing.kind || "import",
          notes: existing.notes || recovery.note || "",
        });
      }
      continue;
    }
    state.recoveredBooks.push(recoveredArticleBook(recovery, record.bookId));
    progress[record.bookId] = {
      ...record,
      title: recovery.title,
      titleZh: recovery.titleZh || "",
      source: recovery.source || recovery.reference || "",
      sourceUrl: recovery.sourceUrl || "",
      kind: "recovered",
      updatedAt: record.updatedAt || Date.now(),
    };
    changed = true;
  }
  if (changed) safeWrite(STORAGE.progress, progress);
}

function recoveryTitleKey(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/\.pdf$/i, "")
    .replace(/^\s*\d+\s*[.)-]\s*/i, "")
    .replace(/\bp[123]\b/gi, " ")
    .replace(/[\u3400-\u9fff\u3000-\u303f]/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function recoveryTitleScore(recordTitle, candidateTitle) {
  const record = recoveryTitleKey(recordTitle);
  const candidate = recoveryTitleKey(candidateTitle);
  if (!record || !candidate) return 0;
  if (candidate === record || candidate.includes(record) || record.includes(candidate)) {
    return 100 + Math.min(record.length, candidate.length);
  }
  const stop = new Set(["the", "and", "of", "in", "on", "to", "for", "with", "from", "a", "an"]);
  const recordWords = [...new Set(record.split(" ").filter((word) => word.length > 2 && !stop.has(word)))];
  const candidateWords = new Set(candidate.split(" ").filter((word) => word.length > 2 && !stop.has(word)));
  const shared = recordWords.filter((word) => candidateWords.has(word)).length;
  if (shared < 2) return 0;
  return shared / Math.max(1, recordWords.length) + shared / Math.max(1, candidateWords.size);
}

function publicReadingFileTitle(path) {
  return String(path || "")
    .split("/")
    .pop()
    .replace(/\.(?:pdf|html)$/i, "")
    .replace(/^\s*\d+\s*\.\s*/i, "")
    .replace(/^\s*P[123]\s*-\s*/i, "")
    .replace(/[\u3400-\u9fff【】]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

async function publicReadingLibraryIndex() {
  if (!state.recoveryIndexPromise) {
    state.recoveryIndexPromise = fetch("data/public-reading-index.json")
      .then((response) => {
        if (!response.ok) throw new Error(`公开资料库暂时不可用（${response.status}）`);
        return response.json();
      })
      .then((payload) =>
        (Array.isArray(payload.items) ? payload.items : [])
          .filter((item) => item?.path)
          .map((item) => ({
            ...item,
            title: item.title || publicReadingFileTitle(item.path),
            aliases: Array.isArray(item.aliases) ? item.aliases.filter(Boolean) : [],
          })),
      )
      .catch((error) => {
        state.recoveryIndexPromise = null;
        throw error;
      });
  }
  return state.recoveryIndexPromise;
}

function recoveredArticleParagraphsFromHtml(markup, title) {
  const doc = new DOMParser().parseFromString(String(markup || ""), "text/html");
  doc.querySelectorAll("script,style,nav,button,input,textarea,.practice-nav,#right").forEach(
    (node) => node.remove(),
  );
  const container = doc.querySelector("#left") || doc.body || doc.documentElement;
  if (!container) return [];
  const blocks = [...container.querySelectorAll("h2,h3,h4,p,blockquote,li,figcaption")];
  const paragraphs = [];
  for (const block of blocks) {
    if (block.closest("#right,.practice-nav")) continue;
    if (["LI", "BLOCKQUOTE"].includes(block.tagName) && block.querySelector("p,li")) continue;
    const value = cleanPdfText(block.textContent);
    if (!value) continue;
    if (/^reading passage\s+\d+/i.test(value) || /^you should spend about/i.test(value)) continue;
    if (cleanPdfText(title) && value.toLowerCase() === cleanPdfText(title).toLowerCase()) continue;
    if (/^(questions?\s+\d+|part\s+[ivx]+\b|answer key|answers and explanations)/i.test(value)) {
      break;
    }
    if (paragraphs.at(-1) !== value) paragraphs.push(value);
  }
  return paragraphs;
}

async function recoverEnglioReadingArticle(record) {
  const indexed = englioArticleForRecord(record);
  if (!indexed) return null;
  const response = await fetch(`/api/recover-englio?id=${encodeURIComponent(indexed.id)}`);
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !Array.isArray(payload.paragraphs) || payload.paragraphs.length < 2) {
    return null;
  }
  return {
    title: payload.title || indexed.title,
    titleZh: payload.titleZh || "",
    level: payload.level || indexed.level || "",
    source: payload.source || "Englio · AI Level English",
    reference: "AI Level English",
    sourceUrl: payload.sourceUrl || indexed.sourceUrl,
    note: payload.note || "根据旧阅读记录从公开文章页恢复。",
    paragraphs: payload.paragraphs,
    updatedAt: Date.now(),
  };
}

async function recoverLegacyReadingArticle(bookId, { quiet = false } = {}) {
  const existing = findBook(bookId);
  if (existing) return existing;
  if (state.recoveryInFlight.has(bookId)) return null;
  const progress = safeRead(STORAGE.progress, {});
  const record = progress[bookId];
  if (!record?.title) return null;
  state.recoveryInFlight.add(bookId);
  if (!quiet) {
    showToast("正在从公开 IELTS 阅读资料库查找旧版原文…", {
      icon: "i-search",
      duration: 18000,
    });
  }
  try {
    const englioRecovered = await recoverEnglioReadingArticle(record);
    if (englioRecovered) {
      return persistRecoveredArticleForRecord(bookId, record, englioRecovered);
    }
    const index = await publicReadingLibraryIndex();
    const candidate = index
      .map((file) => ({
        ...file,
        score: Math.max(
          ...([file.title, ...(file.aliases || [])]
            .map((candidateTitle) => recoveryTitleScore(record.title, candidateTitle))
            .concat(0)),
        ),
      }))
      .sort((left, right) => right.score - left.score)[0];
    if (!candidate?.score) return null;
    const sourcePath = candidate.htmlPath || candidate.pdfPath || candidate.path;
    const encodedPath = sourcePath.split("/").map(encodeURIComponent).join("/");
    const rawUrl =
      `https://raw.githubusercontent.com/celina0503qq-lab/IELTS-Reading-Library/main/${encodedPath}`;
    let paragraphs = [];
    if (/\.html$/i.test(sourcePath)) {
      const response = await fetch(rawUrl);
      if (!response.ok) throw new Error(`原文下载失败（${response.status}）`);
      paragraphs = recoveredArticleParagraphsFromHtml(await response.text(), candidate.title);
    } else {
      const response = await fetch(rawUrl);
      if (!response.ok) throw new Error(`原文下载失败（${response.status}）`);
      const file = new File([await response.blob()], `${candidate.title}.pdf`, {
        type: "application/pdf",
      });
      const parsed = await Promise.race([
        parsePdfFile(file),
        new Promise((_, reject) =>
          window.setTimeout(() => reject(new Error("公开 PDF 解析超时")), 30000),
        ),
      ]);
      paragraphs = flattenEpubParagraphs(parsed);
      const questionIndex = paragraphs.findIndex((paragraph) =>
        /^(questions?\s+\d+|part\s+[ivx]+\b|answer key|answers and explanations)/i.test(
          paragraph,
        ),
      );
      if (questionIndex > 1) paragraphs = paragraphs.slice(0, questionIndex);
      paragraphs = paragraphs.filter(
        (paragraph) =>
          !/^reading passage\s+\d+$/i.test(paragraph) &&
          !/^you should spend about/i.test(paragraph) &&
          !/^(disclaimer|compiled, formatted)/i.test(paragraph),
      );
    }
    if (paragraphs.length < 2) throw new Error("公开资料中没有找到可读正文");
    const sourceUrl =
      `https://github.com/celina0503qq-lab/IELTS-Reading-Library/blob/main/${encodedPath}`;
    const recovered = {
      title: candidate.title || record.title,
      titleZh: record.titleZh || "",
      level: "IELTS",
      levelZh: "雅思",
      source: "IELTS Reading Library",
      reference: "Public IELTS Reading Library",
      sourceUrl,
      note: "从公开非商业 IELTS 阅读资料库按旧记录标题恢复；版权归原作者及出版方所有。",
      paragraphs,
      updatedAt: Date.now(),
    };
    return persistRecoveredArticleForRecord(bookId, record, recovered);
  } finally {
    state.recoveryInFlight.delete(bookId);
  }
}

function openEpubDb() {
  if (!("indexedDB" in window)) return Promise.reject(new Error("这个浏览器不支持本地图书库。"));
  if (epubDbPromise) return epubDbPromise;
  epubDbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(EPUB_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(EPUB_DB_STORE)) {
        db.createObjectStore(EPUB_DB_STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("本地图书库无法打开。"));
  });
  return epubDbPromise;
}

function epubDbRequest(mode, operation) {
  return openEpubDb().then(
    (db) =>
      new Promise((resolve, reject) => {
        const transaction = db.transaction(EPUB_DB_STORE, mode);
        const store = transaction.objectStore(EPUB_DB_STORE);
        let request;
        try {
          request = operation(store);
        } catch (error) {
          reject(error);
          return;
        }
        transaction.oncomplete = () => resolve(request?.result);
        transaction.onerror = () => reject(transaction.error || request?.error);
        transaction.onabort = () => reject(transaction.error || new Error("本地图书库操作已取消。"));
      }),
  );
}

function sanitizeEpubBook(book) {
  if (!book?.id || !Array.isArray(book.chapters)) return null;
  const format = book.kind === "pdf" ? "PDF" : "EPUB";
  return {
    ...book,
    kind: book.kind === "pdf" ? "pdf" : "epub",
    ownerScope: book.ownerScope || "guest",
    available: true,
    primary: "我的图书",
    tags: ["我的图书", format],
    author: book.author || "未知作者",
    source: book.source || format,
    cover: book.cover || "",
    chapters: book.chapters
      .filter((chapter) => chapter && Array.isArray(chapter.paragraphs))
      .map((chapter, index) => ({
        title: chapter.title || `第 ${index + 1} 章`,
        href: chapter.href || "",
        start: Math.max(0, Number(chapter.start) || 0),
        paragraphs: chapter.paragraphs.map((paragraph) => String(paragraph || "").trim()).filter(Boolean),
      })),
    wordCount: Math.max(0, Number(book.wordCount) || 0),
  };
}

async function loadEpubBooks() {
  try {
    const books = await epubDbRequest("readonly", (store) => store.getAll());
    state.epubs = (Array.isArray(books) ? books : [])
      .map(sanitizeEpubBook)
      .filter((book) => book && book.ownerScope === storageScope);
  } catch {
    state.epubs = (safeRead(STORAGE.epubFallback, []) || [])
      .map(sanitizeEpubBook)
      .filter((book) => book && book.ownerScope === storageScope);
  }
  return state.epubs;
}

async function storeEpubBook(book) {
  book.ownerScope = storageScope;
  try {
    await epubDbRequest("readwrite", (store) => store.put(book));
  } catch {
    const fallback = activeEpubs().filter((item) => item.id !== book.id);
    if (!safeWrite(STORAGE.epubFallback, [book, ...fallback])) {
      throw new Error("本地存储空间不足，请删除不再阅读的书后重试。");
    }
  }
}

async function deleteStoredEpubBook(id) {
  try {
    await epubDbRequest("readwrite", (store) => store.delete(id));
  } catch {
    safeWrite(
      STORAGE.epubFallback,
      activeEpubs().filter((item) => item.id !== id),
    );
  }
}

async function ensureJsZip() {
  await loadScriptOnce(
    new URL("./vendor/jszip.min.js", import.meta.url).href,
    () => Boolean(window.JSZip),
  );
  if (!window.JSZip) throw new Error("EPUB 解压组件没有载入，请检查网络后刷新页面。");
  return window.JSZip;
}

function decodePathPart(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return String(value || "");
  }
}

function normalizeEpubPath(value) {
  return decodePathPart(String(value || "").split("#")[0])
    .replaceAll("\\", "/")
    .replace(/^\.?\//, "")
    .replace(/\/+/g, "/");
}

function resolveEpubPath(baseFile, href) {
  try {
    const base = new URL(baseFile, "https://epub.local/");
    const resolved = new URL(href, base);
    return normalizeEpubPath(resolved.pathname.slice(1));
  } catch {
    const parts = normalizeEpubPath(baseFile).split("/");
    parts.pop();
    for (const part of normalizeEpubPath(href).split("/")) {
      if (!part || part === ".") continue;
      if (part === "..") parts.pop();
      else parts.push(part);
    }
    return parts.join("/");
  }
}

function epubZipFile(zip, path) {
  const normalized = normalizeEpubPath(path).toLowerCase();
  return (
    zip.file(normalizeEpubPath(path)) ||
    Object.values(zip.files).find((file) => !file.dir && file.name.toLowerCase() === normalized) ||
    null
  );
}

function parseEpubMarkup(text) {
  const xml = new DOMParser().parseFromString(text, "application/xhtml+xml");
  if (!xml.querySelector("parsererror")) return xml;
  return new DOMParser().parseFromString(text, "text/html");
}

function epubElements(doc, tagName) {
  return [...doc.getElementsByTagName("*")].filter(
    (element) => element.localName?.toLowerCase() === tagName.toLowerCase(),
  );
}

function epubFirstText(doc, names, fallback = "") {
  for (const name of names) {
    const node = epubElements(doc, name).find((element) => element.textContent?.trim());
    if (node) return cleanEpubText(node.textContent);
  }
  return fallback;
}

function cleanEpubText(value = "") {
  return String(value)
    .replace(/\u00a0/g, " ")
    .replace(/[\u200b-\u200d\ufeff]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function epubWordCount(text = "") {
  const value = String(text);
  const latinWords = (value.match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;
  const cjkCharacters = (value.match(/[\u3400-\u9fff]/g) || []).length;
  return latinWords + cjkCharacters;
}

function epubPublicationYear(value) {
  const match = String(value || "").match(/\b(1[5-9]\d{2}|20\d{2})\b/);
  return match ? Number(match[1]) : "";
}

function extractEpubTocLabels(doc, opfPath) {
  const labels = new Map();
  const collectAnchors = (selector) => {
    for (const anchor of doc.querySelectorAll(selector)) {
      const href = anchor.getAttribute("href");
      const label = cleanEpubText(anchor.textContent);
      if (!href || !label) continue;
      labels.set(resolveEpubPath(opfPath, href).toLowerCase(), label);
    }
  };
  const navs = [...doc.querySelectorAll("nav")];
  const tocNav = navs.find((nav) => {
    const type = nav.getAttribute("epub:type") || nav.getAttribute("role") || "";
    return /\b(toc|doc-toc)\b/i.test(type);
  });
  if (tocNav) {
    for (const anchor of tocNav.querySelectorAll("a")) {
      const href = anchor.getAttribute("href");
      const label = cleanEpubText(anchor.textContent);
      if (href && label) labels.set(resolveEpubPath(opfPath, href).toLowerCase(), label);
    }
  } else if (navs.length) {
    collectAnchors("nav a");
  }
  for (const navPoint of epubElements(doc, "navPoint")) {
    const content = epubElements(navPoint, "content")[0];
    const label = epubElements(navPoint, "navLabel")[0];
    const href = content?.getAttribute("src");
    const text = cleanEpubText(label?.textContent);
    if (href && text) labels.set(resolveEpubPath(opfPath, href).toLowerCase(), text);
  }
  return labels;
}

async function blobToDataUrl(blob) {
  if (!blob || blob.size > 12 * 1024 * 1024) return "";
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => resolve("");
    reader.readAsDataURL(blob);
  });
}

function applySiteWallpaper(choice = state.wallpaper) {
  const layer = document.querySelector("#site-wallpaper");
  if (!layer) return;
  layer.replaceChildren();
  layer.style.backgroundImage = "";
  if (!choice?.url) {
    layer.hidden = true;
    document.body.classList.remove("has-site-wallpaper");
    return;
  }
  layer.hidden = false;
  if (choice.mediaType === "video") {
    if (choice.poster) layer.style.backgroundImage = `url(${JSON.stringify(choice.poster)})`;
    const video = document.createElement("video");
    video.className = "site-wallpaper-video";
    video.src = choice.url;
    video.loop = true;
    video.muted = true;
    video.autoplay = true;
    video.playsInline = true;
    video.preload = "auto";
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("aria-hidden", "true");
    video.disablePictureInPicture = true;
    layer.append(video);
    video.play().catch(() => {});
  } else {
    layer.style.backgroundImage = `url(${JSON.stringify(choice.url)})`;
  }
  document.body.classList.add("has-site-wallpaper");
}

function releaseCustomWallpaperUrl() {
  if (!customWallpaperObjectUrl) return;
  URL.revokeObjectURL(customWallpaperObjectUrl);
  customWallpaperObjectUrl = "";
}

function saveSiteWallpaper(choice, options = {}) {
  if (!safeWrite(STORAGE.wallpaper, choice || null)) {
    showToast("壁纸图片太大，未能保存。请换一张更小的图片。", {
      icon: "i-x",
      duration: 4200,
    });
    return false;
  }
  state.wallpaper = choice || null;
  if (options.apply !== false) applySiteWallpaper();
  return true;
}

function openWallpaperDb() {
  if (wallpaperDbPromise) return wallpaperDbPromise;
  wallpaperDbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(WALLPAPER_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(WALLPAPER_DB_STORE)) {
        database.createObjectStore(WALLPAPER_DB_STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("动态壁纸存储不可用"));
  });
  return wallpaperDbPromise;
}

async function storeCustomWallpaperFile(file) {
  const database = await openWallpaperDb();
  await new Promise((resolve, reject) => {
    const transaction = database.transaction(WALLPAPER_DB_STORE, "readwrite");
    transaction.objectStore(WALLPAPER_DB_STORE).put({
      id: "custom",
      name: file.name,
      mime: file.type,
      blob: file,
      updatedAt: Date.now(),
    });
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error("动态壁纸保存失败"));
  });
}

async function readCustomWallpaperFile() {
  const database = await openWallpaperDb();
  return new Promise((resolve, reject) => {
    const request = database
      .transaction(WALLPAPER_DB_STORE, "readonly")
      .objectStore(WALLPAPER_DB_STORE)
      .get("custom");
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error || new Error("动态壁纸读取失败"));
  });
}

async function deleteCustomWallpaperFile() {
  const database = await openWallpaperDb();
  await new Promise((resolve, reject) => {
    const transaction = database.transaction(WALLPAPER_DB_STORE, "readwrite");
    transaction.objectStore(WALLPAPER_DB_STORE).delete("custom");
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error("动态壁纸删除失败"));
  });
}

async function restoreSiteWallpaper() {
  releaseCustomWallpaperUrl();
  if (state.wallpaper?.type === "library") {
    const item = WALLPAPER_LIBRARY.find((candidate) => candidate.id === state.wallpaper.id);
    if (item) {
      state.wallpaper = {
        ...state.wallpaper,
        title: item.title,
        subtitle: item.subtitle,
        mediaType: item.mediaType || "image",
        fps: item.fps || 0,
        duration: item.mediaType === "video" ? 5 : 0,
        url: item.url,
        thumb: item.thumb,
        poster: item.mediaType === "video" ? item.thumb : "",
        source: item.source,
      };
      safeWrite(STORAGE.wallpaper, state.wallpaper);
    }
  }
  if (state.wallpaper?.type === "custom" && state.wallpaper?.mediaType === "video") {
    try {
      const stored = await readCustomWallpaperFile();
      if (stored?.blob) {
        customWallpaperObjectUrl = URL.createObjectURL(stored.blob);
        applySiteWallpaper({ ...state.wallpaper, url: customWallpaperObjectUrl });
        return;
      }
    } catch {
      // Fall through to the normal wallpaper state if IndexedDB is unavailable.
    }
    state.wallpaper = null;
    safeWrite(STORAGE.wallpaper, null);
  }
  applySiteWallpaper();
}

function closeWallpaperLibrary() {
  const dialog = document.querySelector("#wallpaper-library");
  if (dialog) dialog.hidden = true;
}

function renderWallpaperOwnerView() {
  if (state.view === "settings") {
    renderSettings();
  } else {
    renderMyPage();
  }
}

function selectLibraryWallpaper(id) {
  const item = WALLPAPER_LIBRARY.find((candidate) => candidate.id === id);
  if (!item) return;
  releaseCustomWallpaperUrl();
  void deleteCustomWallpaperFile().catch(() => {});
  if (
    !saveSiteWallpaper({
      type: "library",
      id: item.id,
      title: item.title,
      subtitle: item.subtitle,
      mediaType: item.mediaType || "image",
      fps: item.fps || 0,
      duration: item.mediaType === "video" ? item.duration || 5 : 0,
      url: item.url,
      thumb: item.thumb,
      poster: item.mediaType === "video" ? item.thumb : "",
      source: item.source,
    })
  ) {
    return;
  }
  closeWallpaperLibrary();
  renderWallpaperOwnerView();
  showToast(`已切换壁纸：${item.title}`, { icon: "i-check", duration: 1800 });
}

async function makeWallpaperDataUrl(file) {
  if (!file?.type?.startsWith("image/") || file.size > 25 * 1024 * 1024) {
    throw new Error("请选择 25 MB 以内的图片文件。");
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("这张图片无法读取。"));
      img.src = objectUrl;
    });
    const maxWidth = 2400;
    const maxHeight = 1500;
    const scale = Math.min(1, maxWidth / image.naturalWidth, maxHeight / image.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("浏览器无法处理这张图片。");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    let quality = 0.82;
    let dataUrl = canvas.toDataURL("image/webp", quality);
    while (dataUrl.length > 3_600_000 && quality > 0.46) {
      quality -= 0.1;
      dataUrl = canvas.toDataURL("image/webp", quality);
    }
    if (dataUrl.length > 3_900_000) throw new Error("图片压缩后仍然太大，请换一张图片。");
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function makeVideoPosterDataUrl(file) {
  const objectUrl = URL.createObjectURL(file);
  try {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.src = objectUrl;
    await new Promise((resolve, reject) => {
      video.onloadeddata = resolve;
      video.onerror = () => reject(new Error("这个视频格式无法读取。"));
    });
    try {
      video.currentTime = Math.min(0.2, Math.max(0, (video.duration || 1) / 10));
      await new Promise((resolve) => {
        video.onseeked = resolve;
        window.setTimeout(resolve, 500);
      });
    } catch {
      // The first decoded frame is a valid fallback.
    }
    const width = video.videoWidth || 640;
    const height = video.videoHeight || 360;
    const scale = Math.min(1, 960 / width);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.72);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

async function setCustomSiteWallpaper(file) {
  try {
    if (file?.type?.startsWith("video/")) {
      if (file.size > 120 * 1024 * 1024) {
        throw new Error("视频请控制在 120 MB 以内。");
      }
      await storeCustomWallpaperFile(file);
      const poster = await makeVideoPosterDataUrl(file).catch(() => "");
      const choice = {
        type: "custom",
        mediaType: "video",
        title: file.name.replace(/\.[^.]+$/, "").slice(0, 48) || "我的壁纸",
        subtitle: "本地视频 · 循环播放",
        mime: file.type,
        storage: "indexeddb",
        poster,
      };
      if (!saveSiteWallpaper(choice, { apply: false })) return;
      releaseCustomWallpaperUrl();
      customWallpaperObjectUrl = URL.createObjectURL(file);
      applySiteWallpaper({ ...choice, url: customWallpaperObjectUrl });
      closeWallpaperLibrary();
      renderWallpaperOwnerView();
      showToast("动态壁纸已应用", { icon: "i-check", duration: 1800 });
      return;
    }
    const dataUrl = await makeWallpaperDataUrl(file);
    await deleteCustomWallpaperFile().catch(() => {});
    releaseCustomWallpaperUrl();
    if (!saveSiteWallpaper({
      type: "custom",
      mediaType: "image",
      title: file.name.replace(/\.[^.]+$/, "").slice(0, 48) || "我的壁纸",
      subtitle: "本地上传",
      url: dataUrl,
    })) return;
    closeWallpaperLibrary();
    renderWallpaperOwnerView();
    showToast("自定义壁纸已应用", { icon: "i-check", duration: 1800 });
  } catch (error) {
    showToast(error?.message || "壁纸上传失败", { icon: "i-x", duration: 3600 });
  }
}

function imageMimeFromPath(path) {
  const extension = String(path || "").split(".").pop()?.toLowerCase();
  return (
    {
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      webp: "image/webp",
      gif: "image/gif",
      svg: "image/svg+xml",
    }[extension] || "image/jpeg"
  );
}

function epubBodyParagraphs(doc) {
  const body = doc.body || doc.documentElement;
  if (!body) return [];
  body.querySelectorAll("script,style,nav,svg,audio,video,iframe").forEach((node) => node.remove());
  const paragraphs = [];
  let previous = "";
  const blocks = [...body.querySelectorAll("h1,h2,h3,h4,h5,p,blockquote,li,pre,figcaption")];
  for (const block of blocks) {
    if (block.closest("nav,script,style,svg")) continue;
    if (["BLOCKQUOTE", "LI"].includes(block.tagName) && block.querySelector("p,li")) continue;
    const value = cleanEpubText(block.textContent);
    if (value.length < 2 || value === previous) continue;
    paragraphs.push(value);
    previous = value;
  }
  if (!paragraphs.length) {
    const fallback = cleanEpubText(body.textContent);
    if (fallback) {
      paragraphs.push(
        ...fallback
          .split(/(?<=[.!?…])\s+(?=[A-Z“"'])| {3,}/)
          .map(cleanEpubText)
          .filter((item) => item.length >= 2),
      );
    }
  }
  return paragraphs;
}

async function parseEpubFile(file) {
  const JSZip = await ensureJsZip();
  let zip;
  try {
    zip = await JSZip.loadAsync(await file.arrayBuffer());
  } catch {
    throw new Error(`${file.name} 不是有效的 EPUB 文件。`);
  }
  const containerFile = epubZipFile(zip, "META-INF/container.xml");
  if (!containerFile) throw new Error("EPUB 缺少 container.xml，无法读取书籍信息。");
  const container = parseEpubMarkup(await containerFile.async("text"));
  const rootfile = epubElements(container, "rootfile")[0];
  const opfPath = normalizeEpubPath(rootfile?.getAttribute("full-path"));
  const opfFile = opfPath ? epubZipFile(zip, opfPath) : null;
  if (!opfFile) throw new Error("EPUB 的书目描述文件不完整。");
  const opf = parseEpubMarkup(await opfFile.async("text"));
  const manifestItems = epubElements(opf, "item");
  const manifest = new Map();
  for (const item of manifestItems) {
    const id = item.getAttribute("id");
    if (!id) continue;
    manifest.set(id, {
      id,
      href: resolveEpubPath(opfPath, item.getAttribute("href") || ""),
      mediaType: item.getAttribute("media-type") || "",
      properties: item.getAttribute("properties") || "",
    });
  }

  const title =
    epubFirstText(opf, ["title"], file.name.replace(/\.epub$/i, "")) || file.name.replace(/\.epub$/i, "");
  const creators = epubElements(opf, "creator")
    .map((element) => cleanEpubText(element.textContent))
    .filter(Boolean);
  const author = creators.join(" · ") || "未知作者";
  const language = epubFirstText(opf, ["language"]);
  const publisher = epubFirstText(opf, ["publisher"]);
  const date = epubFirstText(opf, ["date"]);
  const year = epubPublicationYear(date);
  const description = epubFirstText(opf, ["description"]);
  const identifier =
    epubFirstText(opf, ["identifier"]) ||
    `${file.name}:${file.size}:${file.lastModified || 0}`;
  const scopeSalt = storageScope === "guest" ? "guest" : storageScope.slice(0, 10);
  const id = `epub-${scopeSalt}-${hashString(identifier).toString(36)}`;

  const tocItem =
    manifestItems.find((item) => (item.getAttribute("properties") || "").split(/\s+/).includes("nav")) ||
    manifestItems.find(
      (item) =>
        item.getAttribute("id") === "ncx" ||
        item.getAttribute("media-type") === "application/x-dtbncx+xml",
    );
  const tocLabels = new Map();
  const tocHref = tocItem ? resolveEpubPath(opfPath, tocItem.getAttribute("href") || "") : "";
  const tocFile = tocHref ? epubZipFile(zip, tocHref) : null;
  if (tocFile) {
    try {
      const labelsFromFile = extractEpubTocLabels(
        parseEpubMarkup(await tocFile.async("text")),
        opfPath,
      );
      for (const [path, label] of labelsFromFile) tocLabels.set(path, label);
    } catch {
      // A readable spine is more important than a perfect table of contents.
    }
  }

  const coverMeta = epubElements(opf, "meta").find(
    (meta) => meta.getAttribute("name")?.toLowerCase() === "cover",
  );
  const coverId = coverMeta?.getAttribute("content") || "";
  const coverItem =
    manifest.get(coverId) ||
    [...manifest.values()].find((item) => item.properties.split(/\s+/).includes("cover-image")) ||
    [...manifest.values()].find(
      (item) => /^image\//.test(item.mediaType) && /cover/i.test(item.href),
    );
  const coverFile = coverItem ? epubZipFile(zip, coverItem.href) : null;
  const cover = coverFile
    ? await blobToDataUrl(
        new Blob([await coverFile.async("uint8array")], { type: coverItem.mediaType || imageMimeFromPath(coverItem.href) }),
      )
    : "";

  const spineItems = epubElements(opf, "itemref");
  const chapters = [];
  let paragraphCursor = 0;
  let totalWords = 0;
  for (const itemref of spineItems) {
    if (itemref.getAttribute("linear")?.toLowerCase() === "no") continue;
    const item = manifest.get(itemref.getAttribute("idref"));
    if (!item || !/xhtml|html|xml/i.test(item.mediaType || "")) continue;
    const chapterFile = epubZipFile(zip, item.href);
    if (!chapterFile) continue;
    let doc;
    try {
      doc = parseEpubMarkup(await chapterFile.async("text"));
    } catch {
      continue;
    }
    const paragraphs = epubBodyParagraphs(doc);
    const chapterWords = epubWordCount(paragraphs.join(" "));
    if (!paragraphs.length || chapterWords < 8) continue;
    const firstHeading = paragraphs.find((paragraph) => paragraph.length <= 120) || "";
    const tocTitle = tocLabels.get(item.href.toLowerCase());
    const docTitle = cleanEpubText(doc.querySelector("title")?.textContent);
    let chapterTitle =
      tocTitle ||
      (epubElements(doc, "h1")[0]?.textContent && cleanEpubText(epubElements(doc, "h1")[0].textContent)) ||
      firstHeading ||
      docTitle ||
      `第 ${chapters.length + 1} 章`;
    chapterTitle = cleanEpubText(chapterTitle).slice(0, 160);
    const chapterParagraphs = [...paragraphs];
    if (
      chapterTitle &&
      cleanEpubText(chapterParagraphs[0]).toLowerCase() !== chapterTitle.toLowerCase() &&
      chapterTitle.toLowerCase() !== title.toLowerCase()
    ) {
      chapterParagraphs.unshift(chapterTitle);
    }
    const start = paragraphCursor;
    paragraphCursor += chapterParagraphs.length;
    totalWords += chapterWords;
    chapters.push({
      title: chapterTitle,
      href: item.href,
      start,
      paragraphs: chapterParagraphs,
    });
  }
  if (!chapters.length) throw new Error(`${file.name} 中没有找到可阅读的正文。`);
  const flattenedText = flattenEpubParagraphs({ chapters }).join("\n\n");
  return {
    id,
    kind: "epub",
    ownerScope: storageScope,
    title,
    titleZh: "",
    author,
    year,
    language,
    publisher,
    description,
    source: file.name,
    cover,
    available: true,
    primary: "我的图书",
    tags: ["我的图书", "EPUB"],
    chapters,
    text: flattenedText,
    wordCount: totalWords,
    fileName: file.name,
    fileSize: file.size,
    fileLastModified: file.lastModified || 0,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

async function ensurePdfJs() {
  if (!pdfJsPromise) {
    pdfJsPromise = (async () => {
      await loadScriptOnce(
        new URL("./vendor/pdfjs/pdf.bundle.min.js", import.meta.url).href,
        () => Boolean(window.pdfjsLib),
      );
      const pdfjs = window.pdfjsLib;
      if (!pdfjs) {
        throw new Error("PDF 解析组件没有载入，请检查网络后刷新页面。");
      }
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "./vendor/pdfjs/pdf.worker.min.mjs",
        import.meta.url,
      ).href;
      return pdfjs;
    })();
  }
  return pdfJsPromise;
}

function cleanPdfText(value = "") {
  return String(value)
    .replace(/\u00a0/g, " ")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u200b-\u200d\ufeff]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function pdfTextItemHeight(item) {
  const transform = item?.transform || [];
  return Math.max(
    4,
    Math.abs(Number(transform[3]) || 0),
    Math.abs(Number(item?.height) || 0),
  );
}

function pdfLineText(items) {
  let text = "";
  let previousEnd = null;
  for (const item of items) {
    const value = String(item.text || "");
    if (!value) continue;
    const needsSpace =
      Boolean(text) &&
      previousEnd !== null &&
      item.x - previousEnd > Math.max(1, item.height * 0.12) &&
      !/\s$/.test(text) &&
      !/^[,.;:!?%)\]}>…”’]/.test(value);
    if (needsSpace) text += " ";
    text += value;
    previousEnd = item.x + Math.max(0, Number(item.width) || 0);
  }
  return cleanPdfText(text)
    .replace(/\s+([,.;:!?%)\]}>…”’])/g, "$1")
    .replace(/([“‘(\[{])\s+/g, "$1");
}

function pdfLinesFromTextContent(content) {
  const fragments = (content?.items || [])
    .filter((item) => item && typeof item.str === "string" && item.str.trim() && item.transform)
    .map((item) => {
      const height = pdfTextItemHeight(item);
      return {
        text: item.str,
        x: Number(item.transform[4]) || 0,
        y: Number(item.transform[5]) || 0,
        width: Math.max(0, Number(item.width) || 0),
        height,
      };
    })
    .sort((left, right) => right.y - left.y || left.x - right.x);
  const groups = [];
  for (const fragment of fragments) {
    let group = groups.find(
      (candidate) =>
        Math.abs(candidate.y - fragment.y) <=
        Math.max(1.8, Math.min(candidate.height, fragment.height) * 0.42),
    );
    if (!group) {
      group = {
        y: fragment.y,
        x: fragment.x,
        height: fragment.height,
        items: [],
      };
      groups.push(group);
    }
    group.items.push(fragment);
    group.x = Math.min(group.x, fragment.x);
    group.height = Math.max(group.height, fragment.height);
  }
  return groups
    .sort((left, right) => right.y - left.y)
    .map((group) => ({
      text: pdfLineText(group.items.sort((left, right) => left.x - right.x)),
      x: group.x,
      y: group.y,
      height: group.height,
    }))
    .filter((line) => line.text.length > 1);
}

async function pdfOutlinePageMap(outline, pdf) {
  const map = new Map();
  for (const entry of Array.isArray(outline) ? outline : []) {
    const title = cleanPdfText(entry?.title);
    if (!title || !entry?.dest) continue;
    const pageIndex = await Promise.resolve(
      typeof entry.dest === "string" ? pdf.getDestination(entry.dest) : entry.dest,
    )
      .then((destination) => {
        if (!Array.isArray(destination) || !destination[0]) return null;
        return pdf.getPageIndex(destination[0]);
      })
      .catch(() => null);
    if (Number.isInteger(pageIndex)) map.set(pageIndex + 1, title);
  }
  return map;
}

function pdfFurnitureKeys(pages) {
  if (pages.length < 3) return new Set();
  const counts = new Map();
  for (const page of pages) {
    const seen = new Set();
    for (const line of page.lines) {
      const inMargin = line.y < page.height * 0.1 || line.y > page.height * 0.9;
      if (!inMargin || line.text.length > 120) continue;
      const key = line.text.toLowerCase().replace(/\b\d{1,4}\b/g, "#");
      if (!seen.has(key)) {
        seen.add(key);
        counts.set(key, (counts.get(key) || 0) + 1);
      }
    }
  }
  const threshold = Math.max(3, Math.ceil(pages.length * 0.32));
  return new Set(
    [...counts.entries()]
      .filter(([, count]) => count >= threshold)
      .map(([key]) => key),
  );
}

function isPdfRunningFurniture(line, page, furniture) {
  const key = line.text.toLowerCase().replace(/\b\d{1,4}\b/g, "#");
  const inMargin = line.y < page.height * 0.1 || line.y > page.height * 0.9;
  if (!inMargin) return false;
  if (furniture.has(key)) return true;
  const value = cleanPdfText(line.text);
  if (value.length > 180) return false;
  if (/\s(?:\d{1,4}|[ivxlcdm]{1,8})$/i.test(value)) return true;
  return /^(chapter|section|part)\b/i.test(value) && !/[.!?…]["”’']?$/.test(value);
}

function medianNumber(values) {
  const sorted = values.filter(Number.isFinite).sort((left, right) => left - right);
  return sorted[Math.floor(sorted.length / 2)] || 11;
}

function isPdfHeadingLine(line, medianSize) {
  const text = cleanPdfText(line.text);
  if (!text || text.length > 120) return false;
  if (
    /^(chapter|part|book|act|section)\s+(?:\d+|[ivxlcdm]+|one|two|three|four|five|six|seven|eight|nine|ten)\b/i.test(
      text,
    ) ||
    /^(prologue|epilogue|introduction|preface|foreword|afterword|appendix)\b/i.test(text)
  ) {
    return true;
  }
  return line.height >= medianSize * 1.28 && text.length <= 100;
}

function isPdfContentsLine(text) {
  const value = cleanPdfText(text);
  return (
    /(?:\.\s*){5,}\s*\d+\s*$/i.test(value) ||
    /…{3,}\s*\d+\s*$/i.test(value) ||
    /(?:\s{2,}|\.{4,})(?:chapter|section|part)\b/i.test(value)
  );
}

function buildPdfChapters(pages, title, outlinePages) {
  const furniture = pdfFurnitureKeys(pages);
  const bodyLines = pages.flatMap((page) =>
    page.lines
      .filter((line) => {
        if (isPdfContentsLine(line.text)) return false;
        return !isPdfRunningFurniture(line, page, furniture);
      })
      .map((line) => ({ ...line, pageNumber: page.pageNumber })),
  );
  const medianSize = medianNumber(bodyLines.map((line) => line.height));
  const chapters = [];
  let current = { title: title || "正文", paragraphs: [] };
  let paragraph = "";
  let previous = null;

  const flushParagraph = () => {
    const value = cleanPdfText(paragraph);
    if (value) current.paragraphs.push(value);
    paragraph = "";
  };
  const flushChapter = () => {
    flushParagraph();
    if (current.paragraphs.length) {
      chapters.push(current);
    }
  };
  const beginChapter = (chapterTitle) => {
    flushChapter();
    current = {
      title: cleanPdfText(chapterTitle) || `第 ${chapters.length + 1} 章`,
      paragraphs: [],
    };
    previous = null;
  };
  const appendLine = (line) => {
    const value = cleanPdfText(line.text);
    if (!value) return;
    if (!paragraph) {
      paragraph = value;
    } else if (/[-‐‑]\s*$/.test(paragraph) && /^[a-z]/.test(value)) {
      paragraph = `${paragraph.replace(/[-‐‑]\s*$/, "")}${value}`;
    } else {
      paragraph = `${paragraph} ${value}`;
    }
  };

  for (const page of pages) {
    const outlineTitle = outlinePages.get(page.pageNumber);
    if (outlineTitle && current.paragraphs.length) beginChapter(outlineTitle);
    for (const line of page.lines) {
      if (isPdfContentsLine(line.text)) continue;
      if (isPdfRunningFurniture(line, page, furniture)) continue;
      if (isPdfHeadingLine(line, medianSize)) {
        const heading = cleanPdfText(line.text);
        beginChapter(heading);
        if (heading.toLowerCase() !== cleanPdfText(title).toLowerCase()) {
          current.paragraphs.push(heading);
        }
        previous = { ...line, pageNumber: page.pageNumber, heading: true };
        continue;
      }
      const crossesPage = previous && previous.pageNumber !== page.pageNumber;
      const largeGap =
        previous &&
        previous.pageNumber === page.pageNumber &&
        previous.y - line.y > Math.max(previous.height, line.height) * 1.7;
      const previousEndsParagraph =
        previous && /[.!?…]["”’']?$/.test(cleanPdfText(previous.text || ""));
      if (crossesPage && (previousEndsParagraph || !paragraph)) {
        flushParagraph();
      } else if (largeGap) {
        flushParagraph();
      }
      appendLine(line);
      previous = { ...line, pageNumber: page.pageNumber };
    }
    if (previous && paragraph && /[.!?…]["”’']?$/.test(cleanPdfText(previous.text || ""))) {
      flushParagraph();
    }
  }
  flushChapter();
  if (!chapters.length) current = null;
  let cursor = 0;
  return chapters
    .filter((chapter) => chapter.paragraphs.length)
    .map((chapter) => {
      const paragraphs = chapter.paragraphs
        .map(cleanPdfText)
        .filter((item) => item.length > 1);
      const normalized = {
        title: cleanPdfText(chapter.title).slice(0, 160) || "正文",
        href: "",
        start: cursor,
        paragraphs,
      };
      cursor += paragraphs.length;
      return normalized;
    });
}

async function renderPdfCover(page) {
  try {
    const original = page.getViewport({ scale: 1 });
    const scale = Math.min(1.5, 560 / Math.max(1, original.width));
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) return "";
    context.fillStyle = "#fffdfa";
    context.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: context, viewport }).promise;
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));
    return blobToDataUrl(blob);
  } catch {
    return "";
  }
}

async function parsePdfFile(file, onProgress = () => {}) {
  const pdfjs = await ensurePdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  let pdf;
  try {
    pdf = await pdfjs.getDocument({
      data,
      cMapUrl: new URL("./vendor/pdfjs/cmaps/", import.meta.url).href,
      cMapPacked: true,
      standardFontDataUrl: new URL("./vendor/pdfjs/standard_fonts/", import.meta.url).href,
      isEvalSupported: false,
      useSystemFonts: true,
    }).promise;
  } catch (error) {
    if (/password/i.test(error?.name || error?.message || "")) {
      throw new Error("这个 PDF 有密码保护，请先在本地解除密码后再导入。");
    }
    throw new Error(`${file.name} 不是可读取的 PDF 文件。`);
  }

  const metadata = await pdf.getMetadata().catch(() => ({ info: {} }));
  const info = metadata?.info || {};
  const metadataTitle = cleanPdfText(info.Title);
  let title =
    metadataTitle ||
    file.name.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ");
  const author = cleanPdfText(info.Author) || "未知作者";
  const description = cleanPdfText(info.Subject);
  const year = epubPublicationYear(info.CreationDate || info.ModDate);
  const outlinePages = await pdfOutlinePageMap(await pdf.getOutline().catch(() => []), pdf);
  const pages = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    onProgress(pageNumber, pdf.numPages);
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 1 });
    const content = await page.getTextContent({
      includeMarkedContent: false,
      disableNormalization: false,
    });
    pages.push({
      pageNumber,
      width: viewport.width,
      height: viewport.height,
      lines: pdfLinesFromTextContent(content),
    });
  }
  if (!metadataTitle) {
    const inferred = pages
      .slice(0, 2)
      .flatMap((page) => page.lines)
      .filter(
        (line) =>
          line.text.length >= 3 &&
          line.text.length <= 120 &&
          !/^(page\s*)?\d+$/i.test(line.text) &&
          !/^(contents|table of contents)$/i.test(line.text),
      )
      .sort((left, right) => right.height - left.height)[0]?.text;
    if (inferred) title = cleanPdfText(inferred);
  }
  const chapters = buildPdfChapters(pages, title, outlinePages);
  const totalWords = epubWordCount(
    chapters.flatMap((chapter) => chapter.paragraphs).join(" "),
  );
  if (!chapters.length || totalWords < 20) {
    throw new Error(
      "没有提取到足够的文字。扫描版 PDF 需要先做 OCR，或请导入带文字层的 PDF。",
    );
  }
  const firstPage = await pdf.getPage(1);
  const cover = await renderPdfCover(firstPage);
  const identifier =
    cleanPdfText(info.ISBN) ||
    `${title}:${file.name}:${file.size}:${file.lastModified || 0}:${pdf.numPages}`;
  const scopeSalt = storageScope === "guest" ? "guest" : storageScope.slice(0, 10);
  const id = `pdf-${scopeSalt}-${hashString(identifier).toString(36)}`;
  const flattenedText = flattenEpubParagraphs({ chapters }).join("\n\n");
  return {
    id,
    kind: "pdf",
    ownerScope: storageScope,
    title,
    titleZh: "",
    author,
    year,
    language: "",
    publisher: "",
    description,
    source: file.name,
    cover,
    available: true,
    primary: "我的图书",
    tags: ["我的图书", "PDF"],
    chapters,
    text: flattenedText,
    wordCount: totalWords,
    fileName: file.name,
    fileSize: file.size,
    fileLastModified: file.lastModified || 0,
    pageCount: pdf.numPages,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

function flattenEpubParagraphs(book) {
  return (book?.chapters || []).flatMap((chapter) => chapter.paragraphs || []);
}

function formatEpubWords(value) {
  const count = Math.max(0, Number(value) || 0);
  if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M 词`;
  if (count >= 10000) return `${Math.round(count / 1000)}k 词`;
  return `${count.toLocaleString("zh-CN")} 词`;
}

function epubProgress(book) {
  return safeRead(STORAGE.progress, {})[book.id] || null;
}

function epubShelfBooks() {
  const query = state.query.trim().toLowerCase();
  const books = activeEpubs().filter((book) => {
    if (!query) return true;
    return `${book.title} ${book.titleZh || ""} ${book.author} ${book.fileName || ""}`
      .toLowerCase()
      .includes(query);
  });
  return [...books].sort((left, right) => {
    if (state.epubShelfSort === "title") return left.title.localeCompare(right.title, "en");
    const leftProgress = epubProgress(left);
    const rightProgress = epubProgress(right);
    const leftDate = leftProgress?.updatedAt || left.createdAt || 0;
    const rightDate = rightProgress?.updatedAt || right.createdAt || 0;
    return rightDate - leftDate;
  });
}

function epubShelfCardMarkup(book, index) {
  const progress = epubProgress(book);
  const percent = Math.max(0, Math.min(100, storedProgressPercent(progress)));
  const format = fileBookFormat(book);
  return `
    <article class="epub-shelf-book" style="--shelf-delay:${Math.min(index, 10) * 35}ms">
      <button class="epub-shelf-open" type="button" data-book-id="${escapeHtml(book.id)}" aria-label="打开《${escapeHtml(book.title)}》">
        <span class="epub-shelf-cover">
          ${coverFallbackHtml(book)}
          ${coverImageHtml(book)}
          ${percent ? `<span class="epub-shelf-progress-ring" style="--epub-progress:${percent * 3.6}deg">${percent}%</span>` : ""}
        </span>
        <span class="epub-shelf-copy">
          <strong>${escapeHtml(book.title)}</strong>
          <small>${escapeHtml(book.author)}</small>
          <span class="epub-shelf-meta">${format} · ${book.chapters.length} 章 · ${formatEpubWords(book.wordCount)}</span>
        </span>
      </button>
      <div class="epub-shelf-progress" aria-hidden="true"><span style="width:${percent}%"></span></div>
      <button class="epub-shelf-more" type="button" data-action="remove-epub" data-epub-id="${escapeHtml(book.id)}" aria-label="从书架移除《${escapeHtml(book.title)}》" title="从书架移除">
        <svg><use href="#i-trash"></use></svg>
      </button>
    </article>
  `;
}

function epubShelfContentMarkup() {
  const books = epubShelfBooks();
  const importCard = `
    <button class="epub-shelf-add" type="button" data-action="open-epub-picker">
      <span class="epub-shelf-add-mark">
        <svg><use href="#i-plus"></use></svg>
      </span>
      <strong>${activeEpubs().length ? "添加图书" : "导入第一本图书"}</strong>
      <small>支持 EPUB / PDF，封面、正文和进度都留在本机</small>
    </button>
  `;
  if (state.epubImporting) {
    return `
      <div class="epub-shelf-loading">
        <span class="epub-loading-spine"><i></i></span>
        <div>
          <strong>正在整理《${escapeHtml(state.epubImporting.name)}》</strong>
          <small>${state.epubImporting.format === "PDF" ? "正在提取文字、重建段落并生成封面…" : "解析封面、章节和正文…"}</small>
        </div>
      </div>
      ${books.map(epubShelfCardMarkup).join("")}
      ${importCard}
    `;
  }
  if (!activeEpubs().length) {
    return `
      <div class="epub-shelf-empty-row">
        <div>
          <strong>还没有导入自己的书</strong>
          <p>拖入合法拥有的 EPUB 或文字版 PDF。网站会自动整理章节与段落，原文件不会上传。</p>
        </div>
        ${importCard}
      </div>
    `;
  }
  if (!books.length) {
    return `
      <div class="epub-shelf-no-results">
        <svg><use href="#i-search"></use></svg>
        <span>书架里没有匹配“${escapeHtml(state.query)}”的书。</span>
        <button type="button" data-action="clear-book-search">显示全部图书</button>
      </div>
      ${importCard}
    `;
  }
  return `${books.map(epubShelfCardMarkup).join("")}${importCard}`;
}

function refreshEpubShelf() {
  const grid = document.querySelector("#epub-shelf-content");
  if (grid) grid.innerHTML = epubShelfContentMarkup();
  const count = document.querySelector("#epub-shelf-count");
  if (count) {
    const visible = epubShelfBooks().length;
    count.textContent = state.query.trim() && visible !== activeEpubs().length
      ? `${visible} / ${activeEpubs().length} 本`
      : `${activeEpubs().length} 本`;
  }
}

function epubShelfSectionMarkup() {
  return `
    <section class="epub-shelf" aria-labelledby="epub-shelf-title">
      <div class="epub-shelf-head">
        <div>
          <span class="epub-shelf-kicker">PRIVATE LIBRARY</span>
          <h2 id="epub-shelf-title">我的图书</h2>
          <p>像手机里的“图书”一样集中管理 EPUB 和 PDF：拖入即自动排版，记住进度，也能从目录直达章节。</p>
        </div>
        <div class="epub-shelf-actions">
          <div class="epub-shelf-sort" role="group" aria-label="图书排序">
            <button type="button" data-epub-sort="recent" class="${state.epubShelfSort === "recent" ? "is-active" : ""}">最近阅读</button>
            <button type="button" data-epub-sort="title" class="${state.epubShelfSort === "title" ? "is-active" : ""}">书名</button>
          </div>
          <span id="epub-shelf-count" class="epub-shelf-count">${activeEpubs().length} 本</span>
          <button class="button-primary epub-import-button" type="button" data-action="open-epub-picker">
            <svg><use href="#i-upload"></use></svg>
            导入图书
          </button>
        </div>
      </div>
      <div class="epub-shelf-content" id="epub-shelf-content">${epubShelfContentMarkup()}</div>
    </section>
  `;
}

function isEpubFile(file) {
  return Boolean(file && (/\.epub$/i.test(file.name) || file.type === "application/epub+zip"));
}

function isPdfFile(file) {
  return Boolean(file && (/\.pdf$/i.test(file.name) || file.type === "application/pdf"));
}

function isBookFile(file) {
  return isEpubFile(file) || isPdfFile(file);
}

async function importBookFiles(files) {
  const bookFiles = Array.from(files || []).filter(isBookFile);
  if (!bookFiles.length) return false;
  let imported = 0;
  for (const file of bookFiles) {
    const pdf = isPdfFile(file);
    state.epubImporting = {
      name: file.name,
      format: pdf ? "PDF" : "EPUB",
      progress: 0,
    };
    if (state.view === "library") refreshEpubShelf();
    await nextFrame();
    try {
      const book = pdf
        ? await parsePdfFile(file, (current, total) => {
            state.epubImporting.progress = Math.round((current / total) * 100);
            const loading = document.querySelector(".epub-shelf-loading small");
            if (loading) loading.textContent = `正在整理第 ${current} / ${total} 页…`;
          })
        : await parseEpubFile(file);
      const duplicate = activeEpubs().find(
        (item) =>
          item.fileName === file.name &&
          Number(item.fileSize) === file.size &&
          Number(item.fileLastModified || 0) === Number(file.lastModified || 0),
      );
      if (duplicate) {
        showToast(`《${book.title}》已经在书架里。`, { icon: "i-check" });
        continue;
      }
      await storeEpubBook(book);
      state.epubs = [book, ...state.epubs.filter((item) => item.id !== book.id)];
      imported += 1;
      if (state.view === "library") refreshEpubShelf();
    } catch (error) {
      showToast(`导入失败：${error.message}`, { icon: "i-x", duration: 8000 });
    }
  }
  state.epubImporting = null;
  if (state.view === "library") refreshEpubShelf();
  if (imported) {
    const latest = epubShelfBooks()[0];
    showToast(
      imported === 1
        ? `《${latest?.title || "图书"}》已加入书架并完成自动排版。`
        : `${imported} 本图书已加入书架并完成自动排版。`,
      {
        icon: "i-check",
        actionLabel: imported === 1 && latest ? "开始阅读" : "",
        onAction: latest
          ? () => {
              state.startContentForBookId = latest.id;
              navigate(`#/read/${encodeURIComponent(latest.id)}`);
            }
          : undefined,
        duration: 7000,
      },
    );
  }
  return imported > 0;
}

async function importEpubFiles(files) {
  return importBookFiles(files);
}

function openEpubPicker() {
  els.epubInput?.click();
}

function removeEpubBook(id) {
  const index = state.epubs.findIndex((book) => book.id === id);
  if (index < 0) return;
  const [book] = state.epubs.splice(index, 1);
  if (!window.confirm(`要把《${book.title}》从书架移除吗？阅读进度和标记会保留，重新导入同一文件后仍可恢复。`)) {
    state.epubs.splice(index, 0, book);
    return;
  }
  deleteStoredEpubBook(id).catch(() => {});
  refreshEpubShelf();
  showToast(`《${book.title}》已从书架移除。`, {
    icon: "i-trash",
    actionLabel: "撤销",
    onAction: async () => {
      try {
        await storeEpubBook(book);
        state.epubs = [book, ...state.epubs.filter((item) => item.id !== book.id)];
        refreshEpubShelf();
        showToast(`《${book.title}》已恢复。`, { icon: "i-check" });
      } catch (error) {
        showToast(`恢复失败：${error.message}`, { icon: "i-x" });
      }
    },
  });
}

async function syncImportsFromServer(localImports = []) {
  if (isStaticPublicHost()) return localImports;
  const response = await fetch("/api/imports?include_deleted=1");
  if (!response.ok) throw new Error("文章列表读取失败。");
  const payload = await response.json();
  let remote = Array.isArray(payload.items) ? payload.items : [];
  const localById = new Map(localImports.map((item) => [item.id, item]));
  const remoteIds = new Set(remote.map((item) => item.id));

  const migrated = [];
  for (const item of localImports) {
    if (remoteIds.has(item.id) || !item.text) continue;
    try {
      const saved = await saveImportToServer(item);
      migrated.push(saved);
    } catch {
      migrated.push(item);
    }
  }

  const mergedById = new Map();
  for (const item of remote) {
    const local = localById.get(item.id);
    mergedById.set(item.id, {
      ...item,
      text: local?.text || item.text || "",
      available: true,
      primary: "我的导入",
      tags: ["我的导入"],
      author: item.source || "截图识别",
      cover: "",
    });
  }
  for (const item of migrated) {
    mergedById.set(item.id, sanitizeImports([item])[0]);
  }
  for (const item of localImports) {
    if (!mergedById.has(item.id)) mergedById.set(item.id, item);
  }
  const merged = [...mergedById.values()].sort((a, b) => (b.updatedAt || b.createdAt || 0) - (a.updatedAt || a.createdAt || 0));
  safeWrite(STORAGE.imports, merged);
  return merged;
}

async function saveImportToServer(item) {
  const response = await fetch("/api/imports", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      id: item.id,
      title: item.title,
      titleZh: item.titleZh || "",
      subtitle: item.subtitle || "",
      source: item.source || "截图导入",
      sourceBookId: item.sourceBookId || "",
      notes: item.notes || "",
      text: item.text || "",
      createdAt: item.createdAt || Date.now(),
      deletedAt: item.deletedAt || 0,
    }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || "文章保存失败。");
  return {
    ...payload,
    available: true,
    primary: "我的导入",
    tags: ["我的导入"],
    author: payload.source || "截图识别",
    cover: "",
  };
}

async function handleRoute() {
  stopSpeech();
  wordNetworkController?.destroy();
  wordNetworkController = null;
  closeMagazineHistoryPanel();
  if (state.panelMode === "analysis") closeAnalysis();
  if (state.panelMode === "notes") state.panelMode = null;
  if (!els.chatPanel?.hidden) closeDeepSeekChat();
  hideSelectionToolbar({ force: true });
  if (state.view === "reading" && state.currentBook && !state.readerLoading) {
    state.readProgressPercent = isEpubBook(state.currentBook)
      ? Math.round(((state.page + 1) / Math.max(1, state.totalPages)) * 100)
      : computeReadingPercent();
    saveProgress();
  }
  els.toastRegion.replaceChildren();
  document.querySelectorAll("dialog[open]").forEach((dialog) => dialog.close());
  const hash = location.hash || "#/magazines";
  if (hash !== "#/import" && state.appendMode) {
    state.appendMode = null;
  }
  if (!state.books.length) return;

  if (hash === "#/library") {
    state.view = "library";
    setView("library");
    updateTopbar(`Eleven 精读书库 · ${state.books.length} 本英语小说`);
    renderLibrary();
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }

  if (hash === "#/modern") {
    state.view = "modern";
    setView("modern");
    updateTopbar("现代推荐 · 四级 / 六级 / 专四 / 专八 / 雅思");
    renderModernBooks();
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }

  if (hash === "#/reading") {
    const book = continueTarget();
    if (book) {
      state.startContentForBookId = book.id;
      navigate(`#/read/${encodeURIComponent(book.id)}`);
    } else {
      navigate("#/magazines");
    }
    return;
  }

  if (hash === "#/magazines") {
    state.view = "magazines";
    setView("magazines");
    updateTopbar("Eleven 外刊精读 · 完整正文 · A1–C2");
    renderMagazines();
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }

  if (hash.startsWith("#/read/")) {
    const bookId = decodeURIComponent(hash.replace("#/read/", ""));
    await openReader(bookId);
    return;
  }

  if (hash === "#/import") {
    state.view = "import";
    setView("import");
    updateTopbar("截图精读 · OCR");
    renderImport();
    return;
  }

  if (hash === "#/wordbook") {
    state.view = "wordbook";
    setView("wordbook");
    updateTopbar("我的生词");
    renderWordbook();
    return;
  }

  if (hash === "#/me") {
    state.view = "me";
    setView("me");
    updateTopbar("我的阅读档案");
    renderMyPage();
    return;
  }

  if (hash === "#/settings") {
    state.view = "settings";
    setView("settings");
    updateTopbar("设置 · 外观、阅读、数据与账号");
    renderSettings();
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }

  navigate("#/magazines");
}

/* Library */

function renderLibrary() {
  const continueBook = continueTarget();
  const progress = latestProgress();
  const readableCount = state.books.filter((book) => book.available).length;
  const epubCount = activeEpubs().length;
  const categories = CATEGORIES.map(
    (category) => `
      <button class="explore-filter-chip ${state.category === category ? "is-active" : ""}" type="button" data-genre="${category}">
        ${category}
      </button>
    `,
  ).join("");
  const eras = [
    ["all", "全部"],
    ["pre1900", "1900 年前"],
    ["1900s", "1900–1949"],
    ["1950s", "1950–1999"],
    ["2000s", "2000 年后"],
  ];

  els.main.innerHTML = `
    <section class="library-view explore-library">
      <header class="explore-page-head">
        <div>
          <h1>阅读书库</h1>
          <p>精选英文原著与文章，点击任意一本开始阅读。阅读页采用雅思机考风格的字体大小、行距和双栏布局。</p>
        </div>
        <div class="explore-head-actions">
          <button class="button-primary" type="button" data-action="continue-reading">
            <svg><use href="#i-reader"></use></svg>
            ${progress ? "继续阅读" : "开始阅读"}
          </button>
          <button class="button-secondary" type="button" data-action="open-import">
            <svg><use href="#i-image"></use></svg>
            截图精读
          </button>
          <button class="button-secondary" type="button" data-action="open-epub-picker">
            <svg><use href="#i-upload"></use></svg>
            导入图书
          </button>
        </div>
      </header>

      <label class="explore-search">
        <svg><use href="#i-search"></use></svg>
        <input id="library-search" type="search" autocomplete="off" value="${escapeHtml(state.query)}" placeholder="搜索书名、作者或简介…" aria-label="搜索书库" />
        ${state.query ? `<button type="button" data-action="clear-book-search" aria-label="清空搜索">清空</button>` : ""}
      </label>

      <div class="explore-filter-panel">
        <div class="explore-filter-row">
          <span class="explore-filter-label">类型</span>
          <div class="explore-filter-options">${categories}</div>
        </div>
        <div class="explore-filter-row">
          <span class="explore-filter-label">年代</span>
          <div class="explore-filter-options">
            ${eras
              .map(
                ([value, label]) =>
                  `<button class="explore-filter-chip ${state.era === value ? "is-active" : ""}" type="button" data-era-filter="${value}">${label}</button>`,
              )
              .join("")}
          </div>
        </div>
        <div class="explore-filter-row">
          <span class="explore-filter-label">阅读</span>
          <div class="explore-filter-options">
            <button class="explore-filter-chip ${!state.readableOnly ? "is-active" : ""}" type="button" data-readable-filter="all">全部</button>
            <button class="explore-filter-chip ${state.readableOnly ? "is-active" : ""}" type="button" data-readable-filter="readable">全文可读</button>
          </div>
        </div>
      </div>

      <div class="explore-results-bar">
        <p>共 <strong id="catalog-result-count">${state.books.length}</strong> 本 · ${readableCount} 本可全文阅读${epubCount ? ` · ${epubCount} 本我的图书` : ""}</p>
        <label>
          <span>排序</span>
          <select id="sort-select" aria-label="排序方式">
            <option value="recommended">推荐顺序</option>
            <option value="recent">出版时间</option>
            <option value="title">书名 A–Z</option>
          </select>
        </label>
      </div>

      ${epubShelfSectionMarkup()}

      <div class="book-grid explore-book-grid" id="book-grid"></div>
      <div id="catalog-empty"></div>
      <div class="load-more-wrap" id="load-more-wrap"></div>
    </section>
  `;

  els.searchInput.value = state.query;
  document.querySelector("#sort-select").value = state.sort;
  refreshCatalog();
  if (continueBook && progress) {
    updateTopbar(`正在读 · ${continueBook.title}`);
  }
}

function renderModernBooks() {
  const levels = ["all", "CET4", "CET6", "TEM4", "TEM8/IELTS"];
  const labels = {
    all: "全部",
    CET4: "四级",
    CET6: "六级",
    TEM4: "专四",
    "TEM8/IELTS": "专八 / 雅思",
  };
  const visible = state.modernBooks.filter(
    (book) => state.modernLevel === "all" || book.level === state.modernLevel,
  );
  els.main.innerHTML = `
    <section class="modern-view">
      <button class="landing-back" type="button" data-action="back-library">
        <svg><use href="#i-chevron-left"></use></svg>
        返回书库
      </button>
      <header class="modern-head">
        <span class="magazine-kicker">MODERN FICTION · GRADED READING</span>
        <h1>现代小说，<br /><em>按难度读。</em></h1>
        <p>这些书比 19 世纪经典更接近当代英语；仍在版权保护期的书不提供站内全文，但可以查看书目信息、购买/借阅，或导入你合法拥有的截图与文本。</p>
      </header>
      <div class="modern-levels">
        ${levels
          .map(
            (level) =>
              `<button class="filter-chip ${state.modernLevel === level ? "is-active" : ""}" type="button" data-modern-level="${level}">${labels[level]}</button>`,
          )
          .join("")}
        <span>${visible.length} 本</span>
      </div>
      <div class="book-grid modern-book-grid">${visible.map((book, index) => renderBookCard(book, index)).join("")}</div>
    </section>
  `;
  els.searchInput.value = "";
}

function filteredBooks() {
  const query = state.query.trim().toLowerCase();
  let books = state.books.filter((book) => {
    if (state.readableOnly && !book.available) return false;
    if (state.category !== "全部") {
      const inCategory = book.primary === state.category || (book.tags || []).includes(state.category);
      if (!inCategory) return false;
    }
    if (state.era !== "all") {
      const year = Number(book.year) || 0;
      if (state.era === "pre1900" && year >= 1900) return false;
      if (state.era === "1900s" && (year < 1900 || year > 1949)) return false;
      if (state.era === "1950s" && (year < 1950 || year > 1999)) return false;
      if (state.era === "2000s" && year < 2000) return false;
    }
    if (query) {
      const haystack = `${book.title} ${book.titleZh || ""} ${book.author}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  books = [...books].sort((a, b) => {
    if (state.sort === "recent") return (b.year || 0) - (a.year || 0);
    if (state.sort === "title") return a.title.localeCompare(b.title, "en");
    return (
      (Number.isFinite(Number(a.featuredRank)) ? Number(a.featuredRank) : 99999) -
      (Number.isFinite(Number(b.featuredRank)) ? Number(b.featuredRank) : 99999)
    );
  });
  return books;
}

function renderBookCard(book, index) {
  const summary = String(
    book.notes ||
      (book.subjects || []).join(" · ") ||
      (book.available
        ? "经典文学作品，支持站内全文阅读、查词、标记和逐段译文。"
        : "版权书目，可查看书籍信息，或导入你合法拥有的文本。"),
  ).replace(/\s+/g, " ");
  const visibleTags = (book.tags || [book.primary || "文学"]).filter(Boolean).slice(0, 3);
  return `
    <article class="book-card explore-book-card" style="--card-index:${Math.min(index, 16)}">
      <button class="book-card-hit" type="button" data-book-id="${escapeHtml(book.id)}" aria-label="打开 ${escapeHtml(book.title)}">
        <span class="explore-book-top">
          <span>
            <strong class="explore-book-title">${escapeHtml(book.title)}</strong>
            ${book.titleZh && book.titleZh !== book.title ? `<span class="explore-book-title-zh">${escapeHtml(book.titleZh)}</span>` : ""}
          </span>
          <span class="explore-book-status ${book.available ? "is-readable" : "is-catalog"}">${isEpubBook(book) ? fileBookFormat(book) : book.available ? "全文" : "书目"}</span>
        </span>
        <span class="explore-book-summary">${escapeHtml(summary.slice(0, 190))}${summary.length > 190 ? "…" : ""}</span>
        <span class="explore-book-meta">
          ${escapeHtml(book.author || "未知作者")}
          <i aria-hidden="true"></i>
          <span>${book.year || "未标年份"}</span>
          <i aria-hidden="true"></i>
          <span>${escapeHtml(book.primary || "文学")}</span>
        </span>
        <span class="explore-book-footer">
          <span class="explore-book-tags">
            ${visibleTags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}
          </span>
          <span class="explore-book-open">开始阅读 <svg><use href="#i-arrow"></use></svg></span>
        </span>
      </button>
    </article>
  `;
}

function refreshCatalog() {
  const grid = document.querySelector("#book-grid");
  if (!grid) return;
  const books = filteredBooks();
  const visible = books.slice(0, state.visible);
  grid.innerHTML = visible.map(renderBookCard).join("");
  const count = document.querySelector("#catalog-result-count");
  if (count) count.textContent = books.length;
  const empty = document.querySelector("#catalog-empty");
  empty.innerHTML = books.length
    ? ""
    : `
      <div class="empty-state">
        <div>
          <div class="empty-state-mark"><svg><use href="#i-search"></use></svg></div>
          <h3>这一格还没有书</h3>
          <p>换一个类型、年代或搜索词试试。也可以清空筛选，回到完整书库。</p>
          <button class="button-secondary" type="button" data-action="clear-filters">清空筛选</button>
        </div>
      </div>
    `;
  const loadMore = document.querySelector("#load-more-wrap");
  loadMore.innerHTML =
    books.length > visible.length
      ? `<button class="button-secondary" type="button" data-action="load-more">再看 ${Math.min(30, books.length - visible.length)} 本</button>`
      : "";
  document.querySelectorAll("[data-genre]").forEach((chip) => {
    chip.classList.toggle("is-active", chip.dataset.genre === state.category);
  });
  document.querySelectorAll("[data-era-filter]").forEach((chip) => {
    chip.classList.toggle("is-active", chip.dataset.eraFilter === state.era);
  });
  document.querySelectorAll("[data-readable-filter]").forEach((chip) => {
    chip.classList.toggle(
      "is-active",
      chip.dataset.readableFilter === (state.readableOnly ? "readable" : "all"),
    );
  });
  syncGlassFilterCapsules();
}

/* Magazines */

function magazineAccessMeta(access) {
  const map = {
    free: { label: "免费", className: "is-free" },
    metered: { label: "部分免费", className: "is-metered" },
    paid: { label: "付费", className: "is-paid" },
    unknown: { label: "以官网为准", className: "is-unknown" },
  };
  return map[access] || map.unknown;
}

function findPublication(query) {
  const needle = String(query || "").trim().toLowerCase();
  if (!needle) return null;
  return (
    MAGAZINE_PUBLICATIONS.find((item) => {
      const names = [item.name, item.zh, ...(item.aliases || [])].map((name) =>
        String(name).toLowerCase(),
      );
      return names.some((name) => name === needle || name.includes(needle) || needle.includes(name));
    }) || null
  );
}

function magazineHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "外部链接";
  }
}

function magazineSearchLinks(query, publication) {
  const encoded = encodeURIComponent(query);
  const links = [
    { label: "百度搜索", url: `https://www.baidu.com/s?wd=${encoded}` },
    { label: "Bing 搜索", url: `https://www.bing.com/search?q=${encoded}` },
    { label: "Google 搜索", url: `https://www.google.com/search?q=${encoded}` },
    { label: "抖音搜索", url: `https://www.douyin.com/search/${encoded}` },
    {
      label: "小红书搜索",
      url: `https://www.xiaohongshu.com/search_result?keyword=${encoded}`,
    },
    {
      label: "微信搜索",
      url: `https://weixin.sogou.com/weixin?type=2&query=${encoded}`,
    },
  ];
  if (publication) {
    links.unshift({ label: "打开官网", url: publication.url });
    if (publication.freeUrl) links.splice(1, 0, { label: "免费入口", url: publication.freeUrl });
    links.push({
      label: "站内搜这篇",
      url: `https://www.google.com/search?q=${encodeURIComponent(`site:${magazineHost(publication.url)} ${query}`)}`,
    });
  }
  return links;
}

function runMagazineLookup(query) {
  const cleaned = String(query || "").trim();
  if (!cleaned) {
    state.magazineLookup = null;
    renderMagazines();
    return;
  }
  const needle = cleaned.toLowerCase();
  const publication = findPublication(cleaned);
  const articles = state.magazines
    .filter((article) =>
      [article.title, article.titleZh, article.reference, article.topic, article.summary]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(needle)),
    )
    .slice(0, 6);
  state.magazineLookup = {
    query: cleaned,
    publication,
    articles,
    links: magazineSearchLinks(cleaned, publication),
  };
  state.magazineQuery = cleaned;
  state.magazineVisible = 24;
  renderMagazines();
}

function magazineLookupMarkup(lookup) {
  if (!lookup) {
    return `
      <div class="magazine-lookup-empty">
        <span>搜索提示</span>
        <p>可以输入刊名（如 The Economist / 经济学人），也可以输入文章标题。找不到时会给官网和搜索引擎入口，不会假装有全文。</p>
      </div>
    `;
  }
  const publication = lookup.publication;
  const access = magazineAccessMeta(publication?.access || "unknown");
  return `
    <div class="magazine-lookup-results">
      ${
        publication
          ? `
            <div class="magazine-pub-result">
              <div class="magazine-pub-head">
                <div>
                  <span class="magazine-result-kicker">MATCHED PUBLICATION</span>
                  <h3>${escapeHtml(publication.name)}</h3>
                  <p>${escapeHtml(publication.zh)} · ${escapeHtml(publication.level)}</p>
                </div>
                <span class="magazine-access ${access.className}">${access.label}</span>
              </div>
              <p class="magazine-pub-note">${escapeHtml(publication.note)}</p>
              <div class="magazine-search-actions">
                ${lookup.links
                  .map(
                    (link) =>
                      `<a href="${escapeHtml(link.url)}" target="_blank" rel="noreferrer">${escapeHtml(link.label)}<svg><use href="#i-external"></use></svg></a>`,
                  )
                  .join("")}
              </div>
            </div>
          `
          : ""
      }
      ${
        lookup.articles.length
          ? `<div class="magazine-lookup-articles"><h3>站内马上能读的精读</h3><div class="magazine-mini-grid">${lookup.articles
              .map((article) => magazineCardMarkup(article, true))
              .join("")}</div></div>`
          : ""
      }
      ${
        !publication && !lookup.articles.length
          ? `<div class="magazine-no-result">
              <strong>站内还没有「${escapeHtml(lookup.query)}」这篇精读。</strong>
              <p>它可能是一篇文章标题、抖音/小红书账号名或刊物简称，不一定是刊名。站内目前收录 ${state.magazines.length || 520} 篇原创分级精读；先用下面的平台入口找到原文，再把链接存到「我的外刊链接」，用截图精读导入正文。也可以输入完整刊名，例如「经济学人」。</p>
            </div>`
          : ""
      }
      <div class="magazine-lookup-footer">
        <div class="magazine-search-actions">
          ${lookup.links
            .map(
              (link) =>
                `<a href="${escapeHtml(link.url)}" target="_blank" rel="noreferrer">${escapeHtml(link.label)}<svg><use href="#i-external"></use></svg></a>`,
            )
            .join("")}
        </div>
        <button class="button-secondary" type="button" data-action="open-magazine-link-dialog" data-prefill-query="${escapeHtml(lookup.query)}" data-prefill-source="${escapeHtml(publication?.name || "")}" data-prefill-level="${escapeHtml(publication?.level || "")}">
          把这篇存为我的外刊
        </button>
      </div>
      <p class="magazine-lookup-note">付费状态按刊物常规政策标注，具体以官网当前页面为准；站内不会绕过付费墙。</p>
    </div>
  `;
}

function magazineCardMarkup(article, compact = false, featured = false, index = 0) {
  const source = String(article.reference || article.source || "").trim();
  const sourceUrl = String(article.sourceHome || article.sourceUrl || "").trim();
  return `
    <article class="magazine-card ${compact ? "is-compact" : ""} ${featured ? "is-featured" : ""}" style="--card-index:${Math.min(index, 12)}">
      ${featured ? `<span class="magazine-featured-index" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span>` : ""}
      <div class="magazine-card-top">
        <span class="magazine-level ${article.level.toLowerCase()}">${escapeHtml(article.levelZh)}</span>
        ${source ? `<span>${escapeHtml(source)}</span>` : ""}
      </div>
      <h2>${escapeHtml(article.title)}</h2>
      ${article.titleZh && article.titleZh !== article.summary ? `<p class="magazine-card-zh">${escapeHtml(article.titleZh)}</p>` : ""}
      <p class="magazine-card-summary">${escapeHtml(article.summary)}</p>
      <div class="magazine-card-meta">
        <span>${escapeHtml(article.topic)}</span>
        <span>${article.wordCount || 0} 词</span>
        <span>完整正文</span>
      </div>
      <div class="magazine-card-actions">
        <button type="button" data-action="open-magazine" data-magazine-id="${escapeHtml(article.id)}">
          开始精读
          <svg><use href="#i-arrow"></use></svg>
        </button>
        ${
          source && sourceUrl
            ? `<a href="${escapeHtml(sourceUrl)}" target="_blank" rel="noreferrer" aria-label="打开 ${escapeHtml(source)} 官网">${escapeHtml(source)}<svg><use href="#i-external"></use></svg></a>`
            : ""
        }
      </div>
    </article>
  `;
}

function magazineLinkMarkup(link) {
  const access = magazineAccessMeta(link.access);
  return `
    <article class="magazine-link-card">
      <div class="magazine-link-top">
        <span class="magazine-access ${access.className}">${access.label}</span>
        <span>${escapeHtml(link.level || "未标注难度")}</span>
      </div>
      <h3>${escapeHtml(link.title || "未命名外刊")}</h3>
      ${link.titleZh ? `<p class="magazine-link-zh">${escapeHtml(link.titleZh)}</p>` : ""}
      <div class="magazine-link-meta">${escapeHtml(link.source || "我的外刊")} · ${escapeHtml(magazineHost(link.url))}</div>
      ${link.notes ? `<p class="magazine-link-notes">${escapeHtml(link.notes)}</p>` : ""}
      <div class="magazine-link-actions">
        <a href="${escapeHtml(link.url)}" target="_blank" rel="noreferrer">打开链接<svg><use href="#i-external"></use></svg></a>
        <button type="button" data-action="start-magazine-screenshot" data-link-id="${escapeHtml(link.id)}">截图精读</button>
        <button class="magazine-link-delete" type="button" data-action="delete-magazine-link" data-link-id="${escapeHtml(link.id)}" aria-label="删除这个外刊链接"><svg><use href="#i-trash"></use></svg></button>
      </div>
    </article>
  `;
}

function magazineSourceLabel(source) {
  const labels = {
    "VOA Learning English": "VOA 慢速 · 慢速英语",
    "VOA Learning": "VOA 慢速 · 慢速英语",
    "VOA News": "VOA · 美国之音",
    BNE: "BNE · 新闻英语",
    BBC: "BBC · 英国广播",
    NPR: "NPR · 公共广播",
    "The Conversation": "Conversation · 学术对话",
    "AP News": "AP · 美联社",
    "The Guardian": "The Guardian · 卫报",
    "National Geographic": "Nat Geo · 国家地理",
    "Scientific American": "Sci American · 科学美国人",
    YouTube: "YouTube · 视频",
    Englio: "Englio · 英语",
  };
  return labels[source] || source;
}

function magazineLengthBucket(words) {
  const count = Number(words) || 0;
  if (count < 150) return "quick";
  if (count < 350) return "short";
  if (count < 700) return "medium";
  return "long";
}

function magazineFilterOptions() {
  const preferredSources = [
    "VOA Learning",
    "VOA News",
    "BNE",
    "BBC",
    "NPR",
    "The Conversation",
    "AP News",
    "The Guardian",
    "National Geographic",
    "Scientific American",
    "YouTube",
    "Englio",
  ];
  const availableSources = [
    ...new Set(state.magazines.map((article) => article.reference).filter(Boolean)),
  ];
  const sources = [
    ...preferredSources.filter((source) => availableSources.includes(source)),
    ...availableSources.filter((source) => !preferredSources.includes(source)).sort(),
  ];
  const preferredTopics = ["经济", "政治", "社会", "科技", "娱乐", "文化", "教育", "健康", "体育", "环境", "生活", "其他"];
  const availableTopics = [
    ...new Set(state.magazines.map((article) => article.topic).filter(Boolean)),
  ];
  const topics = [
    ...preferredTopics.filter((topic) => availableTopics.includes(topic)),
    ...availableTopics.filter((topic) => !preferredTopics.includes(topic)).sort(),
  ];
  return {
    sources,
    topics,
    levels: ["all", "A1", "A2", "B1", "B2", "C1", "C2"],
    lengths: [
      ["all", "不限篇幅"],
      ["quick", "速读 · 150 词以下"],
      ["short", "短篇 · 150–350 词"],
      ["medium", "中篇 · 350–700 词"],
      ["long", "长篇 · 700 词以上"],
    ],
  };
}

function filteredMagazineData(options = magazineFilterOptions()) {
  const query = state.magazineQuery.trim().toLowerCase();
  const filtered = state.magazines.filter((article) => {
    const levelMatch = state.magazineLevel === "all" || article.level === state.magazineLevel;
    const sourceMatch =
      state.magazineSource === "all" || article.reference === state.magazineSource;
    const topicMatch = state.magazineTopic === "all" || article.topic === state.magazineTopic;
    const lengthMatch =
      state.magazineLength === "all" ||
      magazineLengthBucket(article.wordCount) === state.magazineLength;
    const queryMatch =
      !query ||
      [article.title, article.titleZh, article.reference, article.source, article.topic, article.summary]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query));
    return levelMatch && sourceMatch && topicMatch && lengthMatch && queryMatch;
  });
  return {
    ...options,
    filtered,
    visible: filtered.slice(0, state.magazineVisible),
  };
}

function activeMagazineFilters() {
  const filters = [];
  if (state.magazineLevel !== "all") filters.push({ key: "level", label: `难度 · ${state.magazineLevel}` });
  if (state.magazineSource !== "all") {
    filters.push({ key: "source", label: `来源 · ${magazineSourceLabel(state.magazineSource)}` });
  }
  if (state.magazineTopic !== "all") filters.push({ key: "topic", label: `分类 · ${state.magazineTopic}` });
  if (state.magazineLength !== "all") {
    const lengthLabel = {
      quick: "速读",
      short: "短篇",
      medium: "中篇",
      long: "长篇",
    }[state.magazineLength] || state.magazineLength;
    filters.push({ key: "length", label: `篇幅 · ${lengthLabel}` });
  }
  if (state.magazineQuery.trim()) {
    filters.push({ key: "query", label: `搜索 · ${state.magazineQuery.trim()}` });
  }
  return filters;
}

function magazineFilterSummaryMarkup() {
  const filters = activeMagazineFilters();
  return `
    <span class="magazine-filter-summary-label">当前条件</span>
    <div class="magazine-active-filter-list">
      ${
        filters.length
          ? filters.map((filter) => `<span>${escapeHtml(filter.label)}</span>`).join("")
          : `<span class="is-empty">全部文章</span>`
      }
    </div>
    ${
      filters.length
        ? `<button class="magazine-active-clear" type="button" data-action="clear-magazine-filters">一键清空</button>`
        : ""
    }
  `;
}

function magazineEditorialRowsMarkup(articles) {
  if (!articles.length) {
    return `<div class="magazine-no-result"><strong>没有找到匹配的外刊</strong><p>减少一个筛选条件，或换一个标题、主题、来源再试。</p></div>`;
  }
  const rows = [];
  for (let index = 0; index < articles.length; index += 3) {
    const group = articles.slice(index, index + 3);
    rows.push(`
      <section class="magazine-editorial-row" aria-label="第 ${Math.floor(index / 3) + 1} 组精读文章">
        ${magazineCardMarkup(group[0], false, true, index)}
        ${
          group.length > 1
            ? `<div class="magazine-secondary-stack">${group
                .slice(1)
                .map((article, nestedIndex) => magazineCardMarkup(article, false, false, index + nestedIndex + 1))
                .join("")}</div>`
            : ""
        }
      </section>
    `);
  }
  return `<div class="magazine-editorial-list">${rows.join("")}</div>`;
}

function magazineResultsMarkup(data) {
  return `
    <div class="magazine-results-status" aria-live="polite">
      <p><strong>${data.filtered.length}</strong> 篇文章</p>
      <span>${data.visible.length < data.filtered.length ? `当前显示 ${data.visible.length} 篇` : "已显示全部结果"}</span>
    </div>
    ${magazineEditorialRowsMarkup(data.visible)}
    ${
      data.filtered.length > data.visible.length
        ? `<div class="magazine-load-more"><button class="button-secondary" type="button" data-action="load-more-magazines">再看 ${Math.min(36, data.filtered.length - data.visible.length)} 篇</button></div>`
        : ""
    }
  `;
}

function magazineFilterSelectMarkup(key, label, options) {
  const activeValue = {
    level: state.magazineLevel,
    source: state.magazineSource,
    topic: state.magazineTopic,
    length: state.magazineLength,
  }[key];
  return `
    <label class="magazine-filter-select">
      <span>${label}</span>
      <select data-magazine-select-filter="${key}" aria-label="${label}筛选">
        ${options
          .map(
            ([value, text]) =>
              `<option value="${escapeHtml(value)}" ${value === activeValue ? "selected" : ""}>${escapeHtml(text)}</option>`,
          )
          .join("")}
      </select>
    </label>
  `;
}

function magazineFilterGroupMarkup(key, label, dataAttribute, options) {
  const activeValue = {
    level: state.magazineLevel,
    source: state.magazineSource,
    topic: state.magazineTopic,
    length: state.magazineLength,
  }[key];
  return `
    <section class="magazine-filter-group">
      <h3>${label}</h3>
      <div class="magazine-filter-chip-grid">
        ${options
          .map(
            ([value, text]) => `
              <button
                class="explore-filter-chip ${value === activeValue ? "is-active" : ""}"
                type="button"
                ${dataAttribute}="${escapeHtml(value)}"
              >${escapeHtml(text)}</button>
            `,
          )
          .join("")}
      </div>
    </section>
  `;
}

function syncMagazineFilterControls() {
  document.querySelectorAll("[data-magazine-select-filter]").forEach((select) => {
    const key = select.dataset.magazineSelectFilter;
    const value = {
      level: state.magazineLevel,
      source: state.magazineSource,
      topic: state.magazineTopic,
      length: state.magazineLength,
    }[key];
    if (value !== undefined) select.value = value;
  });
  [
    ["data-magazine-level", "magazineLevel"],
    ["data-magazine-source", "magazineSource"],
    ["data-magazine-topic", "magazineTopic"],
    ["data-magazine-length", "magazineLength"],
  ].forEach(([attribute, stateKey]) => {
    document.querySelectorAll(`[${attribute}]`).forEach((button) => {
      button.classList.toggle("is-active", button.getAttribute(attribute) === state[stateKey]);
    });
  });
  const summary = document.querySelector("[data-magazine-filter-summary]");
  if (summary) summary.innerHTML = magazineFilterSummaryMarkup();
  const filterPanel = document.querySelector(".magazine-filter-panel");
  const trigger = document.querySelector("[data-action='toggle-magazine-filters']");
  const drawer = document.querySelector("#magazine-filter-drawer");
  const activeCount = activeMagazineFilters().filter((item) => item.key !== "query").length;
  filterPanel?.classList.toggle("is-open", state.magazineFilterOpen);
  trigger?.classList.toggle("has-active", activeCount > 0);
  trigger?.setAttribute("aria-expanded", String(state.magazineFilterOpen));
  const badge = trigger?.querySelector(".magazine-filter-count");
  if (badge) {
    badge.textContent = String(activeCount);
    badge.hidden = activeCount === 0;
  }
  drawer?.setAttribute("aria-hidden", String(!state.magazineFilterOpen));
  if (drawer && state.magazineFilterOpen && !drawer.open) {
    drawer.showModal();
  } else if (drawer && !state.magazineFilterOpen && drawer.open) {
    drawer.close();
  }
  document.body.classList.toggle("magazine-sheet-open", state.magazineFilterOpen);
  const applyButton = drawer?.querySelector("[data-action='apply-magazine-filters']");
  if (applyButton) {
    const count = filteredMagazineData().filtered.length;
    applyButton.textContent = `查看 ${count} 篇文章`;
  }
}

function refreshMagazineResults({ animate = true } = {}) {
  if (state.view !== "magazines") return;
  const data = filteredMagazineData();
  const region = document.querySelector("#magazine-results-region");
  if (region) {
    region.innerHTML = magazineResultsMarkup(data);
    if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      region.classList.remove("is-refreshing");
      requestAnimationFrame(() => region.classList.add("is-refreshing"));
      window.setTimeout(() => region.classList.remove("is-refreshing"), 340);
    }
  }
  const resultCount = document.querySelector("#magazine-search-result");
  if (resultCount) resultCount.textContent = `${data.filtered.length} 篇`;
  const searchClear = document.querySelector("[data-action='clear-magazine-search']");
  if (searchClear) searchClear.hidden = !state.magazineQuery;
  syncMagazineFilterControls();
}

function setMagazineFilter(key, value) {
  const keyMap = {
    level: ["magazineLevel", "all"],
    source: ["magazineSource", "all"],
    topic: ["magazineTopic", "all"],
    length: ["magazineLength", "all"],
  };
  const target = keyMap[key];
  if (!target) return;
  state[target[0]] = value || target[1];
  state.magazineVisible = 36;
  refreshMagazineResults();
}

function toggleMagazineFilterSheet(force) {
  state.magazineFilterOpen =
    typeof force === "boolean" ? force : !state.magazineFilterOpen;
  syncMagazineFilterControls();
  if (state.magazineFilterOpen) {
    requestAnimationFrame(() => {
      document.querySelector("#magazine-filter-drawer [data-action='close-magazine-filters']")?.focus();
    });
  } else {
    document.querySelector("[data-action='toggle-magazine-filters']")?.focus();
  }
}

function clearMagazineFilters({ includeQuery = true } = {}) {
  state.magazineLevel = "all";
  state.magazineSource = "all";
  state.magazineTopic = "all";
  state.magazineLength = "all";
  if (includeQuery) {
    state.magazineQuery = "";
    const input = document.querySelector("#magazine-search-input");
    if (input) input.value = "";
  }
  state.magazineVisible = 36;
  refreshMagazineResults();
}

function renderMagazines() {
  wordNetworkController?.destroy();
  wordNetworkController = null;
  const data = filteredMagazineData();
  const activeFilterCount = activeMagazineFilters().filter((item) => item.key !== "query").length;
  const levelOptions = [
    ["all", "全部难度"],
    ...data.levels.slice(1).map((level) => [level, level]),
  ];
  const sourceOptions = [
    ["all", "全部来源"],
    ...data.sources.map((source) => [source, magazineSourceLabel(source)]),
  ];
  const topicOptions = [
    ["all", "全部分类"],
    ...data.topics.map((topic) => [topic, topic]),
  ];
  els.main.innerHTML = `
    <section class="magazine-view">
      <header class="magazine-hero">
        <div class="hero-intelligence-field" aria-hidden="true">
          <svg class="hero-intelligence-svg" viewBox="0 0 1400 330" preserveAspectRatio="none" focusable="false">
            <g class="hero-orbit-system">
              <ellipse class="hero-orbit hero-orbit-main" cx="1030" cy="268" rx="610" ry="196" transform="rotate(-9 1030 268)"></ellipse>
              <ellipse class="hero-orbit hero-orbit-secondary" cx="1040" cy="260" rx="480" ry="138" transform="rotate(7 1040 260)"></ellipse>
              <ellipse class="hero-orbit hero-orbit-faint" cx="1020" cy="255" rx="330" ry="88" transform="rotate(-17 1020 255)"></ellipse>
              <path class="hero-orbit-axis" d="M350 306C655 264 1035 229 1368 281"></path>
            </g>
            <g class="hero-stars">
              <circle cx="406" cy="263" r="2.2"></circle>
              <circle cx="492" cy="305" r="1.5"></circle>
              <circle cx="618" cy="252" r="1.8"></circle>
              <circle cx="735" cy="299" r="2.4"></circle>
              <circle cx="842" cy="231" r="1.6"></circle>
              <circle cx="956" cy="294" r="2"></circle>
              <circle cx="1112" cy="183" r="1.5"></circle>
              <circle cx="1248" cy="248" r="2.1"></circle>
              <circle cx="1302" cy="205" r="1.4"></circle>
            </g>
            <g class="hero-constellation">
              <path d="M406 263L492 305L618 252L735 299L842 231L956 294"></path>
              <path d="M618 252L735 299L842 231L956 294"></path>
              <path d="M1112 183L1248 248L1302 205"></path>
            </g>
            <g class="hero-formulas">
              <text class="hero-formula hero-formula-a" x="432" y="302">P(A|B) = P(B|A)P(A) / P(B)</text>
              <text class="hero-formula hero-formula-b" x="650" y="276">H(X) = −Σ p(x) log p(x)</text>
              <text class="hero-formula hero-formula-c hero-formula-secondary" x="821" y="310">F(ω) = ∫ f(t)e−iωt dt</text>
              <text class="hero-formula hero-formula-d hero-formula-secondary" x="1024" y="292">cos θ = (A·B) / (‖A‖‖B‖)</text>
              <text class="hero-formula hero-formula-e" x="1168" y="180">x ∈ ℝⁿ · ∂f/∂x</text>
            </g>
          </svg>
        </div>
        <div class="magazine-hero-copy">
          <h1><span class="magazine-wordmark">Eleven</span> 外刊精读</h1>
          <p class="magazine-motto">完整外刊，逐句读透。</p>
          <div class="magazine-hero-actions">
            <button class="button-primary" type="button" data-action="focus-magazine-search">
              <svg><use href="#i-search"></use></svg>
              搜索外刊
            </button>
          </div>
        </div>
        <aside class="word-network-panel" data-word-network aria-label="外刊词汇关系网络"></aside>
      </header>

      <section class="magazine-lookup-card magazine-search-card">
        <form class="magazine-lookup-form" id="magazine-search-form" role="search">
          <svg aria-hidden="true"><use href="#i-search"></use></svg>
          <input id="magazine-search-input" type="search" value="${escapeHtml(state.magazineQuery)}" placeholder="搜索标题、主题、来源或摘要" autocomplete="off" aria-label="搜索外刊" />
          <span class="magazine-search-result" id="magazine-search-result" aria-live="polite">${data.filtered.length} 篇</span>
          <button class="magazine-search-clear" type="button" data-action="clear-magazine-search" aria-label="清除搜索" ${state.magazineQuery ? "" : "hidden"}>
            <svg aria-hidden="true"><use href="#i-x"></use></svg>
          </button>
          <button class="magazine-search-submit" type="submit">搜索</button>
        </form>
        <p class="magazine-lookup-tip">已收录 ${state.magazines.length} 篇完整正文；输入时即时筛选。</p>
      </section>

      <section class="magazine-filter-panel ${state.magazineFilterOpen ? "is-open" : ""}" aria-label="外刊筛选">
        <div class="magazine-filter-toolbar">
          <div class="magazine-filter-selects">
            ${magazineFilterSelectMarkup("level", "难度", levelOptions)}
            ${magazineFilterSelectMarkup("source", "来源", sourceOptions)}
            ${magazineFilterSelectMarkup("topic", "分类", topicOptions)}
            ${magazineFilterSelectMarkup("length", "篇幅", data.lengths)}
          </div>
          <button class="magazine-filter-trigger ${activeFilterCount ? "has-active" : ""}" type="button" data-action="toggle-magazine-filters" aria-expanded="${state.magazineFilterOpen}" aria-controls="magazine-filter-drawer">
            <svg aria-hidden="true"><use href="#i-filter"></use></svg>
            <span>筛选</span>
            <b class="magazine-filter-count" ${activeFilterCount ? "" : "hidden"}>${activeFilterCount}</b>
          </button>
        </div>
        <div class="magazine-filter-summary" data-magazine-filter-summary>${magazineFilterSummaryMarkup()}</div>
        <dialog class="magazine-filter-drawer" id="magazine-filter-drawer" aria-labelledby="magazine-filter-title">
          <header>
            <div>
              <span>FILTER LIBRARY</span>
              <h2 id="magazine-filter-title">筛选外刊</h2>
            </div>
            <button type="button" data-action="close-magazine-filters" aria-label="关闭筛选">
              <svg aria-hidden="true"><use href="#i-x"></use></svg>
            </button>
          </header>
          <div class="magazine-filter-drawer-body">
            ${magazineFilterGroupMarkup(
              "level",
              "难度",
              "data-magazine-level",
              [["all", "不限"], ...data.levels.slice(1).map((level) => [level, level])],
            )}
            ${magazineFilterGroupMarkup(
              "source",
              "来源",
              "data-magazine-source",
              [["all", "不限"], ...data.sources.map((source) => [source, magazineSourceLabel(source)])],
            )}
            ${magazineFilterGroupMarkup(
              "topic",
              "分类",
              "data-magazine-topic",
              [["all", "不限"], ...data.topics.map((topic) => [topic, topic])],
            )}
            ${magazineFilterGroupMarkup(
              "length",
              "篇幅",
              "data-magazine-length",
              data.lengths,
            )}
          </div>
          <footer>
            <button class="button-secondary" type="button" data-action="clear-magazine-filters">清空筛选</button>
            <button class="button-primary" type="button" data-action="apply-magazine-filters">查看 ${data.filtered.length} 篇文章</button>
          </footer>
        </dialog>
      </section>

      <div class="magazine-results-region ${state.magazineFilterOpen ? "is-filter-open" : ""}" id="magazine-results-region">
        ${magazineResultsMarkup(data)}
      </div>

      <p class="magazine-copyright-note">
        站内收录 ${state.magazines.length || 820} 篇完整外刊正文，按原始媒体来源署名。旧版未经核验或不完整的外刊内容已全部移除。
      </p>
    </section>
  `;
  els.searchInput.value = "";
  const networkMount = els.main.querySelector("[data-word-network]");
  if (networkMount) {
    const mountWordNetwork = () => {
      if (!networkMount.isConnected || state.view !== "magazines") return;
      wordNetworkController = createWordNetwork(networkMount, {
        articles: state.magazines,
        onSelect(node) {
          if (!node.articleId) return;
          state.startContentForBookId = node.articleId;
          navigate(`#/read/${encodeURIComponent(node.articleId)}`);
        },
      });
    };
    if ("requestIdleCallback" in window) {
      window.requestIdleCallback(mountWordNetwork, { timeout: 900 });
    } else {
      window.setTimeout(mountWordNetwork, 120);
    }
  }
  syncMagazineFilterControls();
  document.querySelector("#magazine-filter-drawer")?.addEventListener("cancel", (event) => {
    event.preventDefault();
    toggleMagazineFilterSheet(false);
  });
  requestAnimationFrame(() => syncGlassFilterCapsules(els.main));
}

function openMagazineLinkDialog(draft = {}) {
  const dialog = document.querySelector("#magazine-link-dialog");
  if (!dialog) return;
  const set = (id, value) => {
    const field = dialog.querySelector(id);
    if (field) field.value = value || "";
  };
  const title = draft.title || draft.query || "";
  const source = draft.source || findPublication(draft.query || "")?.name || "";
  set("#mag-link-url", draft.url || "");
  set("#mag-link-title", title);
  set("#mag-link-title-zh", draft.titleZh || "");
  set("#mag-link-source", source);
  set("#mag-link-level", draft.level || "");
  set("#mag-link-access", draft.access || "unknown");
  set("#mag-link-notes", draft.notes || "");
  state.magazineLinkDraft = draft;
  dialog.showModal();
}

function saveMagazineLink() {
  const dialog = document.querySelector("#magazine-link-dialog");
  if (!dialog) return;
  let url = dialog.querySelector("#mag-link-url")?.value.trim() || "";
  if (url && !/^https?:\/\//i.test(url)) url = `https://${url}`;
  try {
    new URL(url);
  } catch {
    showToast("请填写一个有效的网页链接。", { icon: "i-x" });
    return;
  }
  const title = dialog.querySelector("#mag-link-title")?.value.trim() || magazineHost(url);
  const link = {
    id: `maglink-${Date.now().toString(36)}`,
    url,
    title,
    titleZh: dialog.querySelector("#mag-link-title-zh")?.value.trim() || "",
    source: dialog.querySelector("#mag-link-source")?.value.trim() || "我的外刊",
    level: dialog.querySelector("#mag-link-level")?.value || "",
    access: dialog.querySelector("#mag-link-access")?.value || "unknown",
    notes: dialog.querySelector("#mag-link-notes")?.value.trim() || "",
    createdAt: Date.now(),
  };
  state.magazineLinks = [link, ...(state.magazineLinks || [])];
  safeWrite(STORAGE.magazineLinks, state.magazineLinks);
  dialog.close();
  renderMagazines();
  showToast("外刊链接已保存。", { icon: "i-check" });
}

function deleteMagazineLink(id) {
  state.magazineLinks = (state.magazineLinks || []).filter((item) => item.id !== id);
  safeWrite(STORAGE.magazineLinks, state.magazineLinks);
  renderMagazines();
  showToast("已删除这个外刊链接。", { icon: "i-trash" });
}

function startMagazineScreenshot(linkId) {
  const link = (state.magazineLinks || []).find((item) => item.id === linkId);
  if (!link) return;
  state.pendingMagazine = link;
  state.pendingBookTitle = link.title;
  state.pendingBookSource = null;
  state.ocr.status = "idle";
  state.ocr.text = "";
  state.ocr.files = [];
  state.ocr.progress = 0;
  state.ocr.error = "";
  state.ocr.title = link.title;
  state.ocr.titleZh = link.titleZh || "";
  state.ocr.source = `${link.source}${link.level ? ` · ${link.level}` : ""}`;
  state.ocr.notes = link.notes || "";
  state.ocr.sourceBookId = "";
  navigate("#/import");
}

/* Reader */

async function openReader(bookId, options = {}) {
  stopSpeech();
  let book = findBook(bookId);
  if (!book && bookId.startsWith("import-")) {
    try {
      const response = await fetch(`/api/imports/${encodeURIComponent(bookId)}`);
      const payload = await response.json().catch(() => ({}));
      if (response.ok && payload.id) {
        book = sanitizeImports([payload])[0];
        state.imports = [book, ...state.imports.filter((item) => item.id !== book.id)];
        safeWrite(STORAGE.imports, state.imports);
      }
    } catch {
      // Fall through to the normal not-found message.
    }
  }
  if (!book && (bookId.startsWith("epub-") || bookId.startsWith("pdf-"))) {
    try {
      const payload = await epubDbRequest("readonly", (store) => store.get(bookId));
      if (payload) {
        book = sanitizeEpubBook(payload);
        state.epubs = [book, ...state.epubs.filter((item) => item.id !== book.id)];
      }
    } catch {
      // Fall through to the normal not-found message.
    }
  }
  if (!book) {
    showToast("没有找到这本书。", { icon: "i-x" });
    navigate("#/library");
    return;
  }
  if (book.deletedAt) {
    showToast("这篇文章在回收站里，请先到「我的」恢复。", { icon: "i-trash" });
    navigate("#/me");
    return;
  }

  state.view = "reading";
  setView("reading");
  state.currentBook = book;
  recordMagazineHistory(book);
  state.adaptation.level = "original";
  state.adaptation.busy = false;
  state.adaptation.keyVocabulary = [];
  state.adaptation.route = null;
  if (state.startContentForBookId === book.id) {
    state.startContentForBookId = "";
    options.startContent = true;
  }
  state.translations = {};
  state.translationLoading.clear();
  state.translationFailed.clear();
  state.expandedParagraphControls.clear();
  state.expandedTranslations.clear();
  state.visibleParagraphs = [];
  state.paragraphNoise = [];
  state.hiddenParagraphCount = 0;
  state.readerError = "";
  state.readerLoading = true;
  state.readProgressPercent = 0;
  state.dictionary = null;
  state.panelMode = null;
  state.dictionaryTab = "simple";
  state.pendingDictQuery = options.query || "";
  state.pendingDictMeta = options.query
    ? { bookId: book.id, bookTitle: book.title, paragraph: options.paragraph ?? null, origin: "lookup" }
    : null;
  const readerToken = Date.now() + Math.random();
  state.readerToken = readerToken;
  updateTopbar(book.title);
  const canReadDirectly = book.available || book.id.startsWith("import-") || book.kind === "magazine";
  if (!options.startContent && !canReadDirectly) {
    state.readerLoading = false;
    state.readerError = "";
    renderReaderCover();
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }
  renderReaderShell();
  window.scrollTo({ top: 0, behavior: "instant" });

  try {
    let text = "";
    let epubParagraphs = null;
    if (book.kind === "magazine" || book.kind === "recovered") {
      if (book.kind === "magazine" && book.articleFile && !book.paragraphs?.length) {
        const response = await fetch(book.articleFile);
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.error || "这篇外刊的完整正文读取失败。");
        book.paragraphs = Array.isArray(payload.paragraphs) ? payload.paragraphs : [];
        book.translations = Array.isArray(payload.translations) ? payload.translations : [];
        if (Array.isArray(payload.vocab) && payload.vocab.length) book.vocab = payload.vocab;
        book.wordCount = payload.wordCount || book.wordCount;
        book.summary = payload.summary || book.summary;
      }
      epubParagraphs = book.kind === "recovered" ? book.paragraphs || [] : null;
      text = (book.paragraphs || []).join("\n\n");
    } else if (isEpubBook(book)) {
      epubParagraphs = flattenEpubParagraphs(book);
      text = epubParagraphs.join("\n\n");
    } else if (book.id.startsWith("import-")) {
      text = book.text || "";
      if (!text) {
        const response = await fetch(`/api/imports/${encodeURIComponent(book.id)}`);
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload.error || "这篇文章的正文读取失败。");
        Object.assign(book, payload, {
          available: true,
          primary: "我的导入",
          tags: ["我的导入"],
          author: payload.source || "截图识别",
          cover: "",
        });
        text = payload.text || "";
        safeWrite(STORAGE.imports, state.imports);
      }
    } else {
      const response = await fetch(`/api/text/${encodeURIComponent(book.id)}`);
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.error || "全文载入失败。");
      text = payload.text || "";
    }
    if (state.readerToken !== readerToken) return;
    if (!text.trim()) throw new Error("这本书暂时没有可读取的正文。");

    state.currentText = text;
    state.adaptationOriginalText = text;
    state.paragraphs = epubParagraphs || parseParagraphs(text);
    state.readParagraphs = loadReadParagraphs(book.id);
    state.pendingReadingAnchor = null;
    state.paragraphNoise = analyzeParagraphNoise(state.paragraphs, book);
    rebuildParagraphView();
    state.readProgressPercent = computeReadingPercent();
    remapHighlights(book.id, state.paragraphs);
    const pendingAdaptation = state.pendingAdaptationJump;
    if (pendingAdaptation?.bookId === book.id) {
      state.pendingAdaptationJump = null;
      const cacheKey = adaptationCacheKey(book.id, pendingAdaptation.level);
      const cachedVariant = state.adaptationCache?.[cacheKey];
      if (
        cachedVariant?.paragraphs?.length &&
        cachedVariant.cacheVersion === ADAPTATION_CACHE_VERSION &&
        isEnglishAdaptation(cachedVariant)
      ) {
        state.adaptation.level = pendingAdaptation.level;
        state.adaptation.keyVocabulary = cachedVariant.keyVocabulary || [];
        state.currentText = cachedVariant.paragraphs.join("\n\n");
        state.paragraphs = parseParagraphs(state.currentText);
        state.paragraphNoise = analyzeParagraphNoise(state.paragraphs, book);
        rebuildParagraphView();
      }
    }
    applyBundledTranslations(book);
    const saved = safeRead(STORAGE.progress, {})[book.id];
    state.lastReadParagraph = resolveLastReadParagraph(saved, state.readParagraphs);
    const pendingParagraph = state.pendingPageByBook[book.id];
    delete state.pendingPageByBook[book.id];
    let requestedPage = Number.isFinite(options.page) ? options.page : null;
    if (requestedPage === null && Number.isFinite(pendingParagraph)) {
      const position = state.visibleParagraphs.findIndex((index) => index >= pendingParagraph);
      requestedPage = Math.floor(Math.max(0, position) / PAGE_SIZE);
    }
    if (
      requestedPage === null &&
      !state.pendingHighlightJump &&
      Number.isInteger(state.lastReadParagraph)
    ) {
      const resumeParagraph =
        nextUnreadParagraphAfter(state.lastReadParagraph) ?? state.lastReadParagraph;
      const position = state.visibleParagraphs.findIndex((index) => index >= resumeParagraph);
      if (position >= 0) {
        requestedPage = Math.floor(position / PAGE_SIZE);
        state.pendingReadingAnchor = state.visibleParagraphs[position];
      }
    }
    if (requestedPage === null) {
      if (saved?.layout === 2 && Number.isFinite(Number(saved?.paragraph))) {
        const position = state.visibleParagraphs.findIndex(
          (index) => index >= Number(saved.paragraph),
        );
        requestedPage = Math.floor(Math.max(0, position) / PAGE_SIZE);
      } else {
        requestedPage = Number(saved?.page || 0);
      }
      if (saved?.layout !== 2 && requestedPage > 0) {
        const legacyCount = String(text)
          .replace(/\r\n?/g, "\n")
          .split(/\n\s*\n+/)
          .filter((block) => block.trim()).length;
        const legacyPages = Math.max(1, Math.ceil(legacyCount / PAGE_SIZE));
        requestedPage = Math.round(
          (requestedPage / Math.max(1, legacyPages - 1)) * Math.max(0, state.totalPages - 1),
        );
      }
    }
    state.page = Math.max(0, Math.min(state.totalPages - 1, requestedPage));
    if (isEpubBook(book)) {
      state.readProgressPercent = Math.round(((state.page + 1) / Math.max(1, state.totalPages)) * 100);
    }
    state.readerLoading = false;
    renderReaderShell();
    saveProgress();
    scrollToPendingHighlight(book.id);
    scrollToPendingReadingAnchor(book.id);
    prefetchCurrentPageTranslations();
    prefetchCurrentPageHighlightWords();
    prefetchArticleReferenceData(book);
    scheduleReadingAudioPrefetch(0);
    if (book.id.startsWith("import-")) {
      prefetchAllImportedTranslations();
    }
    if (state.pendingDictQuery) {
      const query = state.pendingDictQuery;
      const meta = state.pendingDictMeta;
      state.pendingDictQuery = "";
      state.pendingDictMeta = null;
      openDictionary(query, meta);
    }
  } catch (error) {
    if (state.readerToken !== readerToken) return;
    state.readerLoading = false;
    state.readerError = error.message || "全文载入失败。";
    renderReaderShell();
  }
}

function renderReaderCover() {
  const book = state.currentBook;
  if (!book) return;
  const progress = safeRead(STORAGE.progress, {})[book.id];
  const savedPage = Math.max(0, Number(progress?.page || 0));
  const alternatives = state.books
    .filter(
      (item) =>
        item.available &&
        item.id !== book.id &&
        (item.primary === book.primary || (item.tags || []).some((tag) => (book.tags || []).includes(tag))),
    )
    .slice(0, 4);
  const isEpub = isEpubBook(book);
  const isRecovered = book.kind === "recovered";
  const canRead = book.available || book.id.startsWith("import-") || book.kind === "magazine";
  const isMagazine = book.kind === "magazine";
  els.main.innerHTML = `
    <section class="book-landing">
      <button class="landing-back" type="button" data-action="back-library">
        <svg><use href="#i-chevron-left"></use></svg>
        返回书库
      </button>
      <div class="book-landing-main">
        <div class="landing-cover-wrap">
          <div class="landing-cover">
            ${coverFallbackHtml(book)}
            ${coverImageHtml(book)}
          </div>
          <span class="landing-cover-caption">${isRecovered ? "旧版原文 · 已恢复" : isEpub ? `${fileBookFormat(book)} · 我的图书` : canRead ? (book.id.startsWith("import-") ? "我的文章" : "全文可读") : "版权书目"}</span>
        </div>
        <div class="landing-copy">
          <div class="reader-eyebrow">
            <span>${isRecovered ? "RESTORED · My Library" : isEpub ? `${fileBookFormat(book)} · My Library` : book.id.startsWith("import-") ? "Imported reading" : "English novel"}</span>
            <span>${book.year || ""}</span>
          </div>
          <h1 class="landing-title">${escapeHtml(book.title)}</h1>
          ${book.titleZh && book.titleZh !== book.title ? `<div class="landing-title-zh">${escapeHtml(book.titleZh)}</div>` : ""}
          <div class="landing-author">${escapeHtml(book.author)}</div>
          <div class="landing-tags">${(book.tags || [book.primary]).map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}</div>
          ${
            book.notes
              ? `<div class="landing-notes">备注 · ${escapeHtml(book.notes)}</div>`
              : isEpub && book.description
                ? `<p class="landing-subjects">${escapeHtml(book.description.slice(0, 320))}${book.description.length > 320 ? "…" : ""}</p>`
              : book.subjects?.length
                ? `<p class="landing-subjects">${escapeHtml(book.subjects.slice(0, 3).join(" · "))}</p>`
                : ""
          }
          ${
            progress && canRead
              ? `<div class="landing-progress"><span>${isEpub ? "阅读进度" : `上次读到第 ${savedPage + 1} 页`}</span><strong>${storedProgressPercent(progress)}%</strong></div>`
              : ""
          }
          <div class="landing-actions">
            ${
              canRead
                ? `<button class="button-primary landing-start" type="button" data-action="start-book-reading" data-page="${progress ? savedPage : 0}" data-resume="${progress ? "true" : "false"}">
                    <svg><use href="#i-reader"></use></svg>
                    ${progress ? "继续阅读" : "开始阅读"}
                  </button>
                  ${progress && savedPage > 0 ? `<button class="button-secondary" type="button" data-action="start-book-reading" data-page="0">从头开始</button>` : ""}`
                : `<button class="button-primary landing-start" type="button" data-action="import-for-book" data-book-id="${escapeHtml(book.id)}">
                    <svg><use href="#i-upload"></use></svg>
                    导入本书文本或截图
                  </button>
                  <span class="borrow-slot" data-borrow-slot>
                    <span class="button-secondary borrow-loading">正在查找完整借阅版…</span>
                  </span>`
                  + (book.sourceUrl
                    ? `<a class="button-secondary" href="${escapeHtml(book.sourceUrl)}" target="_blank" rel="noreferrer">查看书目信息 <svg><use href="#i-external"></use></svg></a>`
                    : "")
            }
          </div>
          ${
            !canRead
              ? `<p class="landing-copyright">这本书仍在版权保护期，站点不内置全文。你可以导入自己合法拥有的内容，或先读下方可直接打开全文的书。</p>`
              : ""
          }
        </div>
      </div>
      ${
        !canRead && alternatives.length
          ? `<div class="landing-alternatives">
              <div class="landing-alternatives-head">
                <h2>可直接阅读全文</h2>
                <p>点任意一本，直接进入正文阅读。</p>
              </div>
              <div class="landing-alternative-grid">
                ${alternatives.map(landingAlternativeMarkup).join("")}
              </div>
            </div>`
          : ""
      }
    </section>
  `;
  if (!canRead) loadBorrowLink(book);
}

function landingAlternativeMarkup(book) {
  return `
    <button class="landing-alternative" type="button" data-book-id="${escapeHtml(book.id)}">
      <span class="landing-alternative-cover">
        ${coverFallbackHtml(book)}
        ${coverImageHtml(book)}
      </span>
      <span class="landing-alternative-copy">
        <strong>${escapeHtml(book.titleZh || book.title)}</strong>
        <small>${escapeHtml(book.title)}</small>
        <em>${escapeHtml(book.author)}</em>
      </span>
      <svg><use href="#i-arrow"></use></svg>
    </button>
  `;
}

async function loadBorrowLink(book) {
  const slot = document.querySelector("[data-borrow-slot]");
  if (!slot) return;
  try {
    const response = await fetch(
      `/api/borrow?title=${encodeURIComponent(book.title)}&author=${encodeURIComponent(book.author)}`,
    );
    const payload = await response.json().catch(() => ({}));
    if (state.currentBook?.id !== book.id) return;
    if (!response.ok) throw new Error(payload.error || "暂未找到可借阅完整版。");
    slot.innerHTML = `
      <a class="button-secondary borrow-link" href="${escapeHtml(payload.url)}" target="_blank" rel="noreferrer">
        <svg><use href="#i-reader"></use></svg>
        在线借阅完整版
      </a>
      <small>Internet Archive · 可能需要登录或等待借阅</small>
    `;
  } catch (error) {
    if (state.currentBook?.id !== book.id) return;
    slot.innerHTML = `<span class="borrow-unavailable">${escapeHtml(error.message)}</span>`;
  }
}

function parseParagraphs(text) {
  const normalized = String(text)
    .replace(/\r\n?/g, "\n")
    .replace(/\u00a0/g, " ")
    .replace(/\t/g, " ")
    .trim();
  const paragraphs = [];

  const splitLines = (block) =>
    block
      .split("\n")
      .map((line) => line.replace(/\s+/g, " ").trim())
      .filter(Boolean);

  const blankSeparated = normalized.split(/\n\s*\n+/).filter((block) => block.trim());
  const lineSpaced =
    blankSeparated.length > 30 &&
    (normalized.match(/\n{3,}/g) || []).length > 20 &&
    blankSeparated.filter((block) => {
      const value = block.trim();
      return value.length < 110 && !/[.!?…]["'”’]?$/.test(value);
    }).length /
      blankSeparated.length >
      0.35;

  const blocks = lineSpaced ? normalized.split(/\n{3,}/) : normalized.split(/\n\s*\n+/);
  let bodyStarted = !lineSpaced;

  for (const rawBlock of blocks) {
    const lines = splitLines(rawBlock);
    if (!lines.length) continue;
    const joined = lines
      .join(" ")
      .replace(/\s+([,.;:!?])/g, "$1")
      .replace(/([—–])\s+/g, "$1");
    if (
      lineSpaced &&
      !bodyStarted &&
      lines.length >= 2 &&
      joined.length >= 260 &&
      /[a-z]{3}/.test(joined)
    ) {
      bodyStarted = true;
    }
    if (lineSpaced && !bodyStarted) {
      // 版权页、书名清单等前置内容通常每组只有几行，逐行保留，便于按强度隐藏。
      paragraphs.push(...lines);
      continue;
    }
    if (lines.length === 1 && lines[0].length < 140) {
      paragraphs.push(lines[0]);
      continue;
    }
    const paragraph = joined;
    if (paragraph.length > 3000) {
      const sentences = paragraph.split(/(?<=[.!?])\s+(?=[A-Z“"'])/);
      let chunk = "";
      for (const sentence of sentences) {
        if ((chunk + " " + sentence).trim().length > 2200 && chunk) {
          paragraphs.push(chunk.trim());
          chunk = sentence;
        } else {
          chunk = `${chunk} ${sentence}`.trim();
        }
      }
      if (chunk) paragraphs.push(chunk.trim());
    } else {
      paragraphs.push(paragraph);
    }
  }

  return paragraphs.filter(Boolean);
}

function noiseWordSet(value) {
  return new Set(
    String(value || "")
      .toLowerCase()
      .match(/[a-z][a-z'’-]{2,}/g) || [],
  );
}

function analyzeParagraphNoise(paragraphs, book) {
  const total = paragraphs.length;
  const scores = new Array(total).fill(0);
  if (!total) return scores;

  const findBodyFrom = (start, end, step) => {
    for (let index = start; step > 0 ? index < end : index >= end; index += step) {
      const value = paragraphs[index] || "";
      const words = (value.match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;
      const stops = (value.match(/[.!?…]["'”’]?(\s|$)/g) || []).length;
      if (value.length >= 170 && words >= 28 && stops >= 2) return index;
    }
    return step > 0 ? Math.min(total - 1, end) : 0;
  };

  const firstBody = findBodyFrom(0, Math.min(total, 140), 1);
  const lastBody = findBodyFrom(total - 1, Math.max(firstBody, 0), -1);
  const importedBook = Boolean(
    book?.id?.startsWith("import-") ||
    book?.kind === "recovered" ||
    isEpubBook(book),
  );
  const usePosition =
    !importedBook && firstBody < total - 1 && lastBody > firstBody;
  const titleWords = noiseWordSet(`${book?.title || ""} ${book?.titleZh || ""}`);
  const authorWords = noiseWordSet(book?.author || "");
  const seen = new Map();

  paragraphs.forEach((paragraph) => {
    const value = paragraph.trim();
    if (value.length > 140) return;
    const key = value.toLowerCase().replace(/\s+/g, " ");
    seen.set(key, (seen.get(key) || 0) + 1);
  });

  paragraphs.forEach((paragraph, index) => {
    const value = paragraph.trim();
    if (!value) {
      scores[index] = 100;
      return;
    }
    if (
      /^(chapter|book|part)\s+(?:[ivxlcdm]+|\d+)\b/i.test(value) ||
      /^(prologue|epilogue|introduction|preface)$/i.test(value)
    ) {
      scores[index] = 0;
      return;
    }

    let score = 0;
    const words = (value.match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;
    const letters = (value.match(/[A-Za-z]/g) || []).length;
    const allCaps = /^[A-Z0-9 ,.'’&:;!?—-]+$/.test(value) && words >= 1 && words <= 12;
    const upper = value === value.toUpperCase() && /[A-Z]/.test(value);
    const frontMatter = usePosition && index < firstBody;
    const backMatter = usePosition && index > lastBody;
    const key = value.toLowerCase().replace(/\s+/g, " ");

    if (letters < 2 && !importedBook) score += 90;
    if (
      /^(?:\d{1,4}|[ivxlcdm]{1,7})[.)]?$/i.test(value) &&
      (!importedBook || frontMatter || backMatter)
    ) {
      score += 85;
    }
    if (value.length < 2 && !importedBook) score += 60;
    if (
      /(copyright|all rights reserved|printed in|isbn|library of congress|transcriber|proofread|produced by|project gutenberg|table of contents|list of illustrations|acknowledg|dedicat|also by|books by|published by|publisher|typeset|manufactured in|www\.|https?:)/i.test(
        value,
      )
    ) {
      score += 95;
    }
    if (/^(the end|end|finis|conclusion)[.!]?$/i.test(value)) score += 70;
    if ((seen.get(key) || 0) > 1 && value.length < 130 && (frontMatter || backMatter)) {
      score += 28;
    }
    if (upper && value.length < 96 && words <= 10 && !importedBook) score += 22;
    if (letters / value.length < 0.55 && !importedBook) score += 25;

    if (frontMatter) {
      score += 48;
      if (allCaps) score += 22;
      if (words < 10) score += 10;
      const tokens = noiseWordSet(value);
      if ([...tokens].some((word) => titleWords.has(word))) score += 20;
      if ([...tokens].some((word) => authorWords.has(word))) score += 20;
    }
    if (backMatter) {
      score += 34;
      if (allCaps) score += 18;
    }
    if (frontMatter || backMatter) {
      if (value.length < 30 && !/[.!?…]$/.test(value) && !/^["'“”‘’—]/.test(value)) score += 12;
    }

    scores[index] = Math.max(0, Math.min(100, score));
  });

  return scores;
}

function noiseCutoff(value = state.noiseFilter) {
  if (value <= 0) return 101;
  return Math.max(1, Math.round(101 - value));
}

function rebuildParagraphView() {
  if (!state.paragraphNoise.length || state.paragraphNoise.length !== state.paragraphs.length) {
    state.paragraphNoise = analyzeParagraphNoise(state.paragraphs, state.currentBook);
  }
  const cutoff = noiseCutoff();
  state.visibleParagraphs = state.paragraphs
    .map((_, index) => index)
    .filter((index) => (state.paragraphNoise[index] || 0) < cutoff);
  if (!state.visibleParagraphs.length && state.paragraphs.length) {
    state.visibleParagraphs = state.paragraphs.map((_, index) => index);
  }
  state.hiddenParagraphCount = state.paragraphs.length - state.visibleParagraphs.length;
  state.totalPages = Math.max(1, Math.ceil(state.visibleParagraphs.length / PAGE_SIZE));
}

function currentPageParagraphIndices() {
  const start = state.page * PAGE_SIZE;
  return state.visibleParagraphs.slice(start, start + PAGE_SIZE);
}

function isChapterHeading(text) {
  const clean = text.trim();
  if (!clean || clean.length > 100) return false;
  return (
    /^(chapter|book|part|canto|act|scene)\s+(?:[ivxlcdm]+|\d+)\b/i.test(clean) ||
    /^(prologue|epilogue|introduction|preface|contents|title page)$/i.test(clean) ||
    /^[IVXLCDM]+\.?$/.test(clean)
  );
}

function saveReaderLayout() {
  safeWrite(STORAGE.readerLayout, {
    version: READER_LAYOUT_VERSION,
    railWidth: state.readerRailWidth,
    dictWidth: state.readerDictWidth,
    railCollapsed: state.readerRailCollapsed,
    dictCollapsed: state.readerDictCollapsed,
  });
}

function positionReaderResizers() {
  const layout = document.querySelector(".reader-layout");
  if (!layout) return;
  const rect = layout.getBoundingClientRect();
  const rail = layout.querySelector(".reader-rail");
  const dictionary = layout.querySelector(".dictionary-panel");
  const left = layout.querySelector(".reader-resizer-left");
  const right = layout.querySelector(".reader-resizer-right");
  if (dictionary && typeof ResizeObserver === "function") {
    if (!readerPanelObserver) {
      readerPanelObserver = new ResizeObserver(() => positionReaderResizers());
    }
    if (readerPanelObserverTarget !== dictionary) {
      readerPanelObserver.disconnect();
      readerPanelObserver.observe(dictionary);
      readerPanelObserverTarget = dictionary;
    }
  }
  if (left) {
    const railRect = rail?.getBoundingClientRect();
    left.style.left = railRect && !state.readerRailCollapsed
      ? `${Math.round(railRect.right - rect.left + 6)}px`
      : "4px";
  }
  if (right) {
    const dictRect = dictionary?.getBoundingClientRect();
    if (dictRect && !state.readerDictCollapsed && window.innerWidth <= 900) {
      right.style.left = `${Math.max(2, Math.round(dictRect.left - 11))}px`;
    } else {
      right.style.left = dictRect && !state.readerDictCollapsed
        ? `${Math.round(dictRect.left - rect.left - 11)}px`
        : `${Math.max(4, Math.round(rect.width - 18))}px`;
    }
    right.setAttribute("aria-valuemin", "220");
    right.setAttribute("aria-valuemax", String(maxReaderDictWidth()));
    right.setAttribute("aria-valuenow", String(Math.round(state.readerDictWidth)));
  }
}

function applyReaderLayout() {
  const layout = document.querySelector(".reader-layout");
  if (!layout) return;
  layout.style.setProperty(
    "--reader-rail-width",
    `${state.readerRailCollapsed ? 0 : Math.round(state.readerRailWidth)}px`,
  );
  layout.style.setProperty(
    "--reader-dict-width",
    `${state.readerDictCollapsed ? 0 : Math.round(state.readerDictWidth)}px`,
  );
  const compact = window.innerWidth <= 860;
  layout.classList.toggle("is-rail-collapsed", !compact && state.readerRailCollapsed);
  layout.classList.toggle("is-dict-collapsed", !compact && state.readerDictCollapsed);
  requestAnimationFrame(positionReaderResizers);
}

function readingRoundControlMarkup(book) {
  if (!book) return "";
  const config = readingRoundConfig(book.id);
  const options = config.rounds
    .map((round) => {
      const count = getHighlights(readingScopeFor(book.id, state.adaptation.level, round.id)).length;
      return `<option value="${escapeHtml(round.id)}" ${round.id === config.active ? "selected" : ""}>${escapeHtml(round.label)} · ${count} 处高亮</option>`;
    })
    .join("");
  const activeRound = config.rounds.find((round) => round.id === config.active) || config.rounds[0];
  const activeCount = getHighlights(
    readingScopeFor(book.id, state.adaptation.level, activeRound.id),
  ).length;
  return `
    <div class="reader-round-bar" aria-label="阅读轮次">
      <label class="reader-round-picker">
        <span>阅读轮次</span>
        <select id="reader-round-select">${options}</select>
      </label>
      <button class="reader-new-round" type="button" data-action="new-reading-round">开始新一轮</button>
      <small>${escapeHtml(activeRound.label)} · ${activeCount} 处高亮 · 旧轮保留</small>
    </div>
  `;
}

function updateReadingRoundControl() {
  if (!state.currentBook) return;
  const current = document.querySelector(".reader-round-bar");
  if (!current) return;
  current.outerHTML = readingRoundControlMarkup(state.currentBook);
}

function saveReadingRoundConfig(config) {
  if (!config?.bookId) return;
  state.readingRounds[config.bookId] = {
    active: config.active,
    rounds: config.rounds,
  };
  safeWrite(STORAGE.readingRounds, state.readingRounds);
}

function switchReadingRound(roundId) {
  if (!state.currentBook) return;
  const config = readingRoundConfig(state.currentBook.id);
  const next = config.rounds.find((round) => round.id === roundId);
  if (!next || next.id === config.active) return;
  saveReadingRoundConfig({ ...config, active: next.id });
  state.panelMode = null;
  state.dictionary = null;
  state.expandedTranslations.clear();
  hideSelectionToolbar({ force: true });
  renderReaderShell();
  showToast(`${next.label}已打开；各轮高亮分别保存。`, { icon: "i-highlight", duration: 2600 });
}

function createReadingRound() {
  if (!state.currentBook) return;
  const config = readingRoundConfig(state.currentBook.id);
  const number = Math.max(...config.rounds.map((round) => round.number)) + 1;
  const next = {
    id: `r${number}-${Date.now().toString(36)}`,
    number,
    label: `第${number}轮`,
    createdAt: Date.now(),
  };
  saveReadingRoundConfig({ ...config, active: next.id, rounds: [...config.rounds, next] });
  state.panelMode = null;
  state.dictionary = null;
  state.expandedTranslations.clear();
  hideSelectionToolbar({ force: true });
  renderReaderShell();
  window.scrollTo({ top: 0, behavior: state.reduceMotion ? "auto" : "smooth" });
  showToast(
    `${next.label}已开始，本轮是空白标注；${config.rounds.length} 个旧轮全部保留。`,
    { icon: "i-highlight", duration: 3600 },
  );
}

function renderReaderShell() {
  const book = state.currentBook;
  if (!book) return;
  const userSubtitle = String(book.subtitle || "").trim();
  const progressPercent = Math.max(0, Math.min(100, Math.round(state.readProgressPercent || 0)));
  const savedSize = Number(safeRead(STORAGE.readerSize, 21)) || 21;
  const isEpub = isEpubBook(book);
  const isRecovered = book.kind === "recovered";
  const canRead = book.available || book.id.startsWith("import-") || book.kind === "magazine";
  const isMagazine = book.kind === "magazine";
  const studyClasses = [
    state.studyTools.sentenceChunks ? "sentence-chunks-active" : "",
    state.studyTools.wordHelp ? "word-help-active" : "",
    state.studyTools.highlightAssist ? "highlight-assist-active" : "",
    state.immersiveTranslation ? "immersive-translation-active" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const pageTranslationIndices = state.readerLoading ? [] : currentPageTranslationIndices();
  const pageTranslationsExpanded =
    pageTranslationIndices.length > 0 &&
    pageTranslationIndices.every((index) => state.expandedTranslations.has(translationKey(index)));
  const pageText = state.readerLoading
    ? readerLoadingMarkup()
    : state.readerError
      ? readerErrorMarkup(state.readerError)
      : readerTextMarkup();

  els.main.innerHTML = `
    <section class="reading-view ielts-reader ${studyClasses}">
      <div class="reader-progress-global" aria-hidden="true"><span style="width:${progressPercent}%"></span></div>
      <div class="reader-test-bar">
        <div class="reader-test-identity">
          <button type="button" data-action="back-library" aria-label="返回书库">
            <svg><use href="#i-chevron-left"></use></svg>
          </button>
          <span class="reader-test-label">阅读</span>
          <strong>${escapeHtml(book.title)}</strong>
          ${isEpub ? `<span class="reader-test-chapter" id="reader-test-chapter">${escapeHtml(epubChapterForParagraph(book, currentPageParagraphIndices()[0] ?? 0)?.title || "正文")}</span>` : ""}
        </div>
        <div class="reader-test-position">
          <span>第 ${state.page + 1} / ${state.totalPages} 页</span>
          <span>${state.readerLoading ? "读取中" : `${progressPercent}%`}</span>
        </div>
      </div>
      <div class="reader-layout">
        <div class="reader-resizer reader-resizer-left" data-reader-resizer="left" role="separator" aria-orientation="vertical" aria-label="拖动调整左侧封面宽度；双击收起或展开" tabindex="0"></div>
        <button class="reader-panel-tab reader-panel-tab-left" type="button" data-action="toggle-reader-rail" title="显示左侧封面">封面</button>
        <aside class="reader-rail">
          <div class="reader-rail-cover">
            ${coverFallbackHtml(book)}
            ${coverImageHtml(book)}
          </div>
          <h2 class="reader-rail-title">${escapeHtml(book.title)}</h2>
          ${book.titleZh && book.titleZh !== book.title ? `<div class="reader-rail-title-zh">${escapeHtml(book.titleZh)}</div>` : ""}
          <div class="reader-rail-author">${escapeHtml(book.author)}</div>
          <div class="reader-rail-meta">
            ${(book.tags || [book.primary]).slice(0, 3).map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}
            <span>${book.year || "—"}</span>
          </div>
          ${isEpub ? epubRailTocMarkup(book) : ""}
          <div class="reader-progress-block">
            <div class="reader-progress-labels">
              <span>阅读进度</span>
              <strong>${state.readerLoading ? "读取中" : `${progressPercent}%`}</strong>
            </div>
            <div class="reader-progress-track"><span style="width:${progressPercent}%"></span></div>
          </div>
          <div class="reader-rail-note">
            <strong>查词，或留下标记</strong>
            选中词后可先「查词」听发音；想记住再点「标记」。颜色留在原文，释义出现在右侧。
          </div>
        </aside>

        <article class="reader-sheet" style="--reader-size:${savedSize}px;--reader-size-mobile:${Math.max(18, savedSize - 1)}px;--reader-page-width:${state.readerPageWidth}%;--reader-line-height:${state.readerLineHeight}">
          <header class="reader-book-head">
            <div class="reader-eyebrow">
              <span>${isRecovered ? "RESTORED · My Library" : isMagazine ? "Weekly reading edition" : isEpub ? `${fileBookFormat(book)} · My Library` : book.id.startsWith("import-") ? "Imported reading" : "English novel"}</span>
              <span>${isRecovered ? `${formatEpubWords(book.wordCount)} · 旧版阅读记录恢复` : isMagazine ? `${escapeHtml(book.levelZh || "精读")}${book.reference || book.source ? ` · ${escapeHtml(book.reference || book.source)}` : ""} · 完整正文` : isEpub ? `${book.chapters.length} 章 · ${formatEpubWords(book.wordCount)}` : canRead ? (book.id.startsWith("import-") ? "已保存到后台" : "Project Gutenberg · 公版全文") : "Catalog only"}</span>
            </div>
            <h1 class="reader-title">${escapeHtml(book.title)}</h1>
            ${userSubtitle ? `<p class="reader-user-subtitle">${escapeHtml(userSubtitle)}</p>` : ""}
            ${isMagazine ? readerMagazineMetaMarkup(book) : book.titleZh ? `<div class="reader-title-zh">${escapeHtml(book.titleZh)}</div>` : ""}
            <div class="reader-book-actions">
              ${favoriteButtonMarkup(book)}
              ${readerPenButtonMarkup(book)}
            </div>
            ${readingRoundControlMarkup(book)}
            ${isEpub ? `<div class="reader-epub-chapter" id="reader-epub-chapter">${escapeHtml(epubChapterForParagraph(book, currentPageParagraphIndices()[0] ?? 0)?.title || "正文")}</div>` : ""}
            ${
              isMagazine
                ? `<p class="reader-magazine-summary">${escapeHtml(book.summary || "完整外刊正文。")}</p>`
                : ""
            }
            ${readerLevelSwitcherMarkup(book)}
            ${!isMagazine ? `<div class="reader-byline">${
              isEpub
                ? `${escapeHtml(book.author)}${book.year ? ` · ${book.year}` : ""} · 来自 ${escapeHtml(book.source || book.fileName || fileBookFormat(book))}`
                : book.id.startsWith("import-")
                  ? `来源 · ${escapeHtml(book.source || book.author || "我的导入")}`
                  : `${escapeHtml(book.author)}${book.year ? ` · ${book.year}` : ""}`
            }</div>` : ""}
            ${
              isMagazine && (book.vocab || []).length
                ? `<div class="reader-magazine-vocab">
                    <span>本篇重点词</span>
                    ${book.vocab
                      .map(
                        (item) =>
                          `<button type="button" data-action="lookup-magazine-word" data-word="${escapeHtml(item.word)}"><strong>${escapeHtml(item.word)}</strong><small>${escapeHtml(item.meaning)}</small></button>`,
                      )
                      .join("")}
                  </div>`
                : ""
            }
            ${
              book.id.startsWith("import-")
                ? `<button class="reader-append-inline" type="button" data-action="append-article"><svg><use href="#i-plus"></use></svg>继续添加内容</button>`
                : ""
            }
            ${book.notes ? `<div class="reader-notes">备注 · ${escapeHtml(book.notes)}</div>` : ""}
          </header>
          ${readerStudyBarMarkup()}
          <div class="reader-tools">
            <div class="reader-tools-left">
              <button class="reader-tool-button" type="button" data-action="back-library" aria-label="返回书库">
                <svg><use href="#i-chevron-left"></use></svg>
              </button>
              <span class="reader-tools-hint">选中英文，查看释义</span>
            </div>
            <button class="reader-tools-toggle" type="button" data-action="toggle-reader-tools" aria-expanded="false" aria-controls="reader-tools-drawer">
              <svg><use href="#i-sliders"></use></svg>
              <span>阅读工具</span>
            </button>
            <div class="reader-tools-drawer" id="reader-tools-drawer" hidden>
              ${
                canRead && !state.readerLoading
                  ? `<div class="reader-tool-section">
                      <span class="reader-tool-section-label">翻译</span>
                      <button class="reader-page-translation" type="button" data-action="toggle-page-translation" aria-label="${pageTranslationsExpanded ? "收起本页译文" : "显示本页译文"}">
                        <svg><use href="#i-translate"></use></svg>
                        <span>${pageTranslationsExpanded ? "收起本页译文" : "显示本页译文"}</span>
                      </button>
                    </div>`
                  : ""
              }
              ${
                canRead && !state.readerLoading
                  ? `<div class="reader-tool-section">
                      <span class="reader-tool-section-label">朗读</span>
                      <button class="reader-audio-button" type="button" data-action="toggle-full-read-aloud" aria-label="朗读全文" title="朗读全文">
                        <svg><use href="#i-volume"></use></svg>
                        <span>朗读全文</span>
                      </button>
                      <button class="reader-audio-reset" type="button" data-action="restart-full-read-aloud" aria-label="从头开始朗读全文" title="停止当前进度，从全文开头重新朗读">
                        <svg><use href="#i-restart"></use></svg>
                        <span>从头读</span>
                      </button>
                      <label class="reader-speed-control" title="调整段落、选句和全文朗读速度">
                        <span class="reader-speed-label">语速</span>
                        <select id="reading-speed-select" aria-label="朗读速度">
                          ${readingSpeedOptionsMarkup()}
                        </select>
                      </label>
                      <button class="reader-tool-button speech-stop" type="button" data-action="stop-read-aloud" aria-label="停止朗读" title="停止朗读" hidden>
                        <svg><use href="#i-x"></use></svg>
                      </button>
                    </div>`
                  : ""
              }
              <div class="reader-tool-section">
                <span class="reader-tool-section-label">阅读</span>
                <div class="reader-filter-wrap">
                  <button class="reader-tool-button has-label ${state.hiddenParagraphCount ? "has-filter" : ""}" type="button" data-action="toggle-noise-filter" aria-label="清理无关文字和广告" aria-expanded="false" title="隐藏广告、页眉页脚等无关文字">
                    <svg><use href="#i-filter"></use></svg>
                    <span>过滤文字</span>
                  </button>
                  <div class="reader-filter-popover" id="reader-filter-popover" hidden>
                    <div class="reader-filter-head">
                      <span>无关文字过滤</span>
                      <strong>${Math.round(state.noiseFilter)}%</strong>
                    </div>
                    <input id="noise-filter-range" type="range" min="0" max="100" step="5" value="${Math.round(state.noiseFilter)}" aria-label="无关文字过滤强度" />
                    <div class="reader-filter-scale"><span>全部保留</span><span>只留正文</span></div>
                    <p class="reader-filter-count">已隐藏 <strong>${state.hiddenParagraphCount}</strong> 段 · 本页显示 ${currentPageParagraphIndices().length} 段</p>
                    <button class="reader-filter-reset" type="button" data-action="reset-noise-filter">全部显示</button>
                  </div>
                </div>
                <button class="reader-tool-button" type="button" data-action="font-down" aria-label="缩小字号">A−</button>
                <button class="reader-tool-button" type="button" data-action="font-up" aria-label="放大字号">A+</button>
                <button class="reader-tool-button" type="button" data-action="toggle-reader-rail" aria-label="显示或隐藏左侧封面" title="显示或隐藏左侧封面">
                  <svg><use href="#i-books"></use></svg>
                </button>
                <button class="reader-tool-button has-label" type="button" data-action="toggle-dict" aria-label="显示或隐藏右侧词典" title="显示或隐藏右侧词典">
                  <svg><use href="#i-search"></use></svg>
                  <span>词典</span>
                </button>
                ${isEpub ? `<button class="reader-tool-button epub-toc-tool" type="button" data-action="open-epub-toc" aria-label="打开目录" title="打开目录"><span>目录</span></button>` : ""}
                ${
                  book.id.startsWith("import-")
                    ? `<button class="reader-tool-button has-label" type="button" data-action="append-article" aria-label="向这篇文章添加内容" title="添加新的截图或正文"><svg><use href="#i-plus"></use></svg><span>添加内容</span></button>
                       <button class="reader-tool-button has-label" type="button" data-action="edit-import-meta" aria-label="编辑文章正文、标题、子标题和来源" title="修改文章信息"><svg><use href="#i-edit"></use></svg><span>编辑文章</span></button>`
                    : ""
                }
              </div>
            </div>
          </div>
          <div id="reader-content">${pageText}</div>
          <div class="pen-surface" id="pen-surface" hidden>
            <canvas id="reader-pen-canvas" aria-label="手写笔记画布"></canvas>
            <div class="pen-ai-note-layer" id="pen-ai-note-layer" aria-live="polite"></div>
          </div>
        </article>

        <div class="reader-resizer reader-resizer-right" data-reader-resizer="right" role="separator" aria-orientation="vertical" aria-label="拖动调整右侧词典宽度；双击收起或展开" tabindex="0"></div>
        <button class="reader-panel-tab reader-panel-tab-right" type="button" data-action="toggle-dict" title="显示右侧词典">词典</button>
        <aside class="dictionary-panel ${state.panelMode ? "is-open" : ""} ${state.panelMode === "analysis" ? "is-analysis-panel" : ""}" id="dictionary-panel" aria-live="polite">
          ${sidePanelMarkup()}
        </aside>
      </div>
      <div class="pen-toolbar" id="pen-toolbar" hidden>
        <div class="pen-toolbar-group">
          <span class="pen-toolbar-title">平板手写</span>
          <span class="pen-input-status" id="pen-input-status">电子笔 / 鼠标</span>
          <button type="button" data-pen-tool="pen" class="is-active"><svg><use href="#i-highlight"></use></svg><span>笔</span></button>
          <button type="button" data-pen-tool="highlighter"><svg><use href="#i-highlight"></use></svg><span>荧光笔</span></button>
          <button type="button" data-pen-tool="eraser"><svg><use href="#i-x"></use></svg><span>橡皮</span></button>
        </div>
        <div class="pen-toolbar-group pen-colors">
          <button type="button" data-pen-color="#4b2d63" style="--pen-color:#4b2d63" class="is-active" aria-label="墨紫"></button>
          <button type="button" data-pen-color="#1f4f43" style="--pen-color:#1f4f43" aria-label="深绿"></button>
          <button type="button" data-pen-color="#a33f3f" style="--pen-color:#a33f3f" aria-label="红笔"></button>
          <button type="button" data-pen-color="#315b8a" style="--pen-color:#315b8a" aria-label="蓝色"></button>
          <button type="button" data-pen-color="#222326" style="--pen-color:#222326" aria-label="黑色"></button>
          <button type="button" data-pen-color="#f2ca54" style="--pen-color:#f2ca54" aria-label="黄色荧光"></button>
          <button class="pen-custom-color" type="button" data-action="toggle-pen-spectrum" aria-expanded="false" title="打开万色板">
            <i class="pen-spectrum-current" id="pen-spectrum-current"></i>
            <span>万色板</span>
          </button>
        </div>
        <label class="pen-size">
          <span>粗细</span>
          <span class="pen-size-preview" id="pen-size-preview" aria-hidden="true"><i></i></span>
          <input id="pen-size" type="range" min="1" max="12" step="1" value="3" />
          <output id="pen-size-value">3</output>
        </label>
        <div class="pen-toolbar-group">
          <button type="button" data-action="pen-undo" aria-keyshortcuts="${escapeHtml(state.penShortcuts.undo)}"><span>撤销</span></button>
          <button type="button" data-action="pen-redo" aria-keyshortcuts="${escapeHtml(state.penShortcuts.redo)}"><span>重做</span></button>
          <button type="button" data-action="pen-clear" aria-keyshortcuts="${escapeHtml(state.penShortcuts.clear)}"><span>清空</span></button>
          <button type="button" data-action="pen-save" aria-keyshortcuts="${escapeHtml(state.penShortcuts.save)}"><span>保存</span></button>
          <button type="button" data-action="pen-ai-recognize" aria-keyshortcuts="${escapeHtml(state.penShortcuts.ai)}"><svg><use href="#i-spark"></use></svg><span>AI 整理</span></button>
          <button type="button" data-action="pen-edit-ai" hidden><span>校对文字</span></button>
          <button type="button" data-action="pen-adjust-ai" hidden aria-pressed="false"><span>调整位置</span></button>
          <button type="button" data-action="pen-reject-ai" hidden><span>仅保留手写</span></button>
          <button type="button" data-action="pen-exit" aria-keyshortcuts="${escapeHtml(state.penShortcuts.exit)}"><span>退出</span></button>
        </div>
      </div>
      <div class="pen-spectrum-popover" id="pen-spectrum-popover" hidden>
        <div class="pen-spectrum-heading"><strong>万色板</strong><span id="pen-spectrum-value">#4b2d63</span></div>
        <div class="pen-spectrum-area" id="pen-spectrum-area" role="slider" tabindex="0" aria-label="画笔饱和度和明度">
          <i class="pen-spectrum-marker" id="pen-spectrum-marker"></i>
        </div>
        <label class="pen-spectrum-hue"><span>色相</span><input id="pen-spectrum-hue" type="range" min="0" max="359" step="1" value="${penState.spectrumHue}" /></label>
        <label class="pen-native-color"><span>精确颜色</span><input id="pen-custom-color" type="color" value="${penState.color}" aria-label="精确画笔颜色" /></label>
      </div>
      <div class="pen-text-review" id="pen-text-review" hidden>
        <div class="pen-text-review-head"><strong>校对识别结果</strong><small>只修改文字，不改变笔记位置。</small></div>
        <div class="pen-text-review-list" id="pen-text-review-list"></div>
        <div class="pen-text-review-actions">
          <button type="button" data-action="pen-close-text-review">取消</button>
          <button type="button" data-action="pen-save-text-review">保存文字</button>
        </div>
      </div>
    </section>
  `;
  applyReaderLayout();
  updateReaderProgressUi();
  updateSpeechUi();
}

function epubChapterForParagraph(book, paragraphIndex) {
  const chapters = book?.chapters || [];
  if (!chapters.length) return null;
  const value = Math.max(0, Number(paragraphIndex) || 0);
  for (let index = chapters.length - 1; index >= 0; index -= 1) {
    if (value >= Number(chapters[index].start || 0)) return { ...chapters[index], index };
  }
  return { ...chapters[0], index: 0 };
}

function isEpubChapterHeadingIndex(index) {
  if (!isEpubBook(state.currentBook)) return false;
  return (state.currentBook.chapters || []).some((chapter) => Number(chapter.start) === Number(index));
}

function epubRailTocMarkup(book) {
  const current = epubChapterForParagraph(book, currentPageParagraphIndices()[0] ?? 0);
  return `
    <details class="epub-rail-toc" ${book.chapters.length <= 12 ? "open" : ""}>
      <summary><span>目录</span><small>${book.chapters.length} 章</small></summary>
      <div class="epub-rail-toc-list">
        ${book.chapters
          .map(
            (chapter, index) => `
              <button type="button" data-action="jump-epub-chapter" data-paragraph-index="${chapter.start}" class="${current?.index === index ? "is-active" : ""}">
                <span>${String(index + 1).padStart(2, "0")}</span>
                <strong>${escapeHtml(chapter.title)}</strong>
              </button>
            `,
          )
          .join("")}
      </div>
    </details>
  `;
}

function readerStudyBarMarkup() {
  const tools = [
    ["sentenceChunks", "辅助分句", "Alt+1"],
    ["wordHelp", "辅助划词", "Alt+2"],
    ["highlightAssist", "辅助高亮", "Alt+3"],
  ];
  const bulkColors = [
    ["yellow", "黄色"],
    ["green", "绿色"],
    ["pink", "粉色"],
    ["blue", "蓝色"],
  ];
  const immersiveTranslation = state.immersiveTranslation;
  return `
    <div class="reader-study-bar ${state.studyBarPinned ? "is-pinned" : ""}" role="toolbar" aria-label="阅读辅助工具">
      <div class="study-tools">
        <button class="study-tool-toggle ${immersiveTranslation ? "is-active" : ""}" type="button" data-action="toggle-immersive-translation" aria-pressed="${immersiveTranslation}" aria-label="显示段落翻译箭头" title="显示段落翻译箭头；关闭后恢复紧凑段落">
          <span class="study-switch" aria-hidden="true"></span>
          <span>沉浸式翻译</span>
        </button>
        ${tools
          .map(
            ([key, label, shortcut]) => `
              <button class="study-tool-toggle ${state.studyTools[key] ? "is-active" : ""}" type="button" data-action="toggle-study-tool" data-study-tool="${key}" aria-pressed="${state.studyTools[key]}" aria-keyshortcuts="${shortcut}" title="${label}，快捷键 ${shortcut}">
                <span class="study-switch" aria-hidden="true"></span>
                <span>${label}</span>
              </button>
            `,
          )
          .join("")}
      </div>
      <span class="study-tool-divider" aria-hidden="true"></span>
      <div class="study-document-actions">
        <button type="button" data-action="open-article-flashcards">
          <svg><use href="#i-bookmark"></use></svg>
          <span>本文闪卡</span>
        </button>
        <button type="button" data-action="open-article-notes">
          <svg><use href="#i-notebook"></use></svg>
          <span>本文笔记</span>
        </button>
        <button class="study-bulk-highlight" type="button" data-action="toggle-bulk-highlight" aria-expanded="false" aria-controls="study-bulk-popover">
          <svg><use href="#i-highlight"></use></svg>
          <span>统一高亮</span>
        </button>
      </div>
      <div class="study-bar-right-actions">
        <label class="reader-page-width-control" title="调整文章页面宽度；双击恢复 80%">
          <span>页宽</span>
          <input id="reader-page-width" type="range" min="58" max="100" step="2" value="${state.readerPageWidth}" aria-label="调整文章页面宽度" />
          <output id="reader-page-width-value">${state.readerPageWidth}%</output>
        </label>
        <button class="study-bar-pin" type="button" data-action="toggle-study-bar-pin" aria-pressed="${state.studyBarPinned}" title="${state.studyBarPinned ? "取消固定，回到标题下" : "固定到页面顶部"}">
          <svg><use href="#i-pin"></use></svg>
          <span>${state.studyBarPinned ? "已固定" : "固定顶部"}</span>
        </button>
      </div>
    </div>
    <div class="study-bulk-popover" id="study-bulk-popover" role="dialog" aria-label="统一高亮颜色" hidden>
      <div class="study-bulk-head">
        <strong>统一高亮</strong>
        <button type="button" data-action="close-bulk-highlight" aria-label="关闭统一高亮面板">关闭</button>
      </div>
      <span class="study-bulk-label">本篇全部高亮</span>
      <div class="study-bulk-colors">
        ${bulkColors
          .map(
            ([color, label]) => `<button type="button" class="is-${color}" data-bulk-highlight-color="${color}" aria-label="${label}"><i></i><span>${label}</span></button>`,
          )
          .join("")}
      </div>
      <span class="study-bulk-label study-bulk-label-all">单词高亮</span>
      <p class="study-bulk-drag-tip">拖动色块到已高亮的单词上，即可只修改这个词的颜色。</p>
      <div class="study-bulk-colors">
        ${bulkColors
          .map(
            ([color, label]) => `<button type="button" class="is-${color} is-draggable" data-word-highlight-color="${color}" aria-label="拖动${label}到单词"><i></i><span>${label}</span></button>`,
          )
          .join("")}
      </div>
    </div>
  `;
}

function studyActiveCount() {
  return ["sentenceChunks", "wordHelp", "highlightAssist"].filter(
    (key) => state.studyTools[key],
  ).length;
}

function magazineLevelDescription(level) {
  return {
    A1: "入门",
    A2: "基础",
    B1: "中级",
    B2: "中高级",
    C1: "高级",
    C2: "精通",
  }[level] || "分级";
}

function formatMagazineDate(value) {
  const date = new Date(value || "");
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function isFavoriteBook(bookId) {
  return (state.favorites || []).some((item) => item.id === bookId);
}

function favoriteButtonMarkup(book) {
  const active = isFavoriteBook(book.id);
  return `
    <button class="reader-favorite-button ${active ? "is-favorite" : ""}" type="button" data-action="toggle-favorite" data-book-id="${escapeHtml(book.id)}" aria-pressed="${active}" title="${active ? "取消收藏" : "收藏这篇文章"}">
      <svg><use href="#i-star"></use></svg>
      <span>${active ? "已收藏" : "收藏"}</span>
    </button>
  `;
}

function readerPenButtonMarkup(book) {
  if (!book?.id) return "";
  return `
    <button class="reader-pen-mode-button ${state.readingPenMode ? "is-active" : ""}" type="button" data-action="toggle-pen-mode" aria-pressed="${state.readingPenMode}" title="平板手写模式">
      <svg><use href="#i-highlight"></use></svg>
      <span>${state.readingPenMode ? "退出手写" : "平板手写"}</span>
    </button>
  `;
}

function readerMagazineMetaMarkup(book) {
  const date = formatMagazineDate(book.createdAt);
  const sourceUrl = String(book.sourceHome || book.sourceUrl || "").trim();
  const sourceLabel = String(book.reference || book.source || "").trim();
  return `
    <div class="reader-magazine-meta" aria-label="文章信息">
      <span class="reader-meta-chip reader-meta-level level-${escapeHtml(String(book.level || "B1").toLowerCase())}">${escapeHtml(book.level || "B1")} ${magazineLevelDescription(book.level)}</span>
      ${book.topic ? `<span class="reader-meta-chip reader-meta-topic">${escapeHtml(book.topic)}</span>` : ""}
      ${
        sourceLabel && sourceUrl
          ? `<a class="reader-meta-chip reader-meta-source" href="${escapeHtml(sourceUrl)}" target="_blank" rel="noreferrer">${escapeHtml(sourceLabel)}</a>`
          : sourceLabel
            ? `<span class="reader-meta-chip reader-meta-source">${escapeHtml(sourceLabel)}</span>`
            : ""
      }
      ${book.wordCount ? `<span class="reader-meta-text">${Number(book.wordCount).toLocaleString("zh-CN")} 词</span>` : ""}
      ${date ? `<span class="reader-meta-text">${escapeHtml(date)}</span>` : ""}
    </div>
  `;
}

function toggleFavoriteBook(bookId) {
  const book = findBook(bookId);
  if (!book) return;
  const exists = isFavoriteBook(bookId);
  state.favorites = exists
    ? state.favorites.filter((item) => item.id !== bookId)
    : [
        {
          id: bookId,
          title: book.title || "",
          source: book.reference || book.source || "",
          level: book.level || "",
          createdAt: Date.now(),
        },
        ...(state.favorites || []),
      ];
  safeWrite(STORAGE.favorites, state.favorites);
  document.querySelectorAll(`[data-action="toggle-favorite"][data-book-id="${bookId}"]`).forEach((button) => {
    const active = !exists;
    button.classList.toggle("is-favorite", active);
    button.setAttribute("aria-pressed", String(active));
    button.title = active ? "取消收藏" : "收藏这篇文章";
    const label = button.querySelector("span");
    if (label) label.textContent = active ? "已收藏" : "收藏";
  });
  showToast(exists ? "已取消收藏。" : "已收藏这篇文章。", {
    icon: "i-star",
    duration: 1800,
  });
}

function magazineHistoryRecord(book) {
  if (!book || book.kind !== "magazine") return null;
  const existing = (state.magazineHistory || []).find((item) => item.id === book.id);
  return {
    id: book.id,
    title: book.title || existing?.title || "Untitled",
    titleZh: book.titleZh || existing?.titleZh || "",
    level: book.level || existing?.level || "",
    topic: book.topic || existing?.topic || "",
    source: book.reference || book.source || existing?.source || "",
    wordCount: Number(book.wordCount || existing?.wordCount || 0),
    page: Number(state.page || 0) + 1,
    progress: Number(state.readProgressPercent || existing?.progress || 0),
    createdAt: Number(existing?.createdAt) || Date.now(),
    updatedAt: Date.now(),
  };
}

function recordMagazineHistory(book = state.currentBook) {
  const record = magazineHistoryRecord(book);
  if (!record) return;
  state.magazineHistory = [
    record,
    ...(state.magazineHistory || []).filter((item) => item.id !== record.id),
  ].slice(0, 80);
  safeWrite(STORAGE.magazineHistory, state.magazineHistory);
}

function closeMagazineHistoryPanel() {
  const panel = document.querySelector("#magazine-history-panel");
  if (panel) panel.hidden = true;
  document.querySelectorAll('[data-action="toggle-magazine-history"]').forEach((button) => {
    button.setAttribute("aria-expanded", "false");
  });
}

function renderMagazineHistoryPanel() {
  const list = document.querySelector("#magazine-history-list");
  if (!list) return;
  const items = [...(state.magazineHistory || [])].sort(
    (left, right) => Number(right.updatedAt || 0) - Number(left.updatedAt || 0),
  );
  if (!items.length) {
    list.innerHTML = `
      <div class="magazine-history-empty">
        <strong>还没有外刊阅读记录</strong>
        <p>打开任意一篇外刊后，这里会保留英文标题、中文标题和阅读进度。</p>
      </div>
    `;
    return;
  }
  list.innerHTML = items
    .map(
      (item, index) => `
        <button class="magazine-history-item ${state.currentBook?.id === item.id ? "is-current" : ""}" type="button" data-action="open-history-magazine" data-book-id="${escapeHtml(item.id)}">
          <span class="magazine-history-index">${String(index + 1).padStart(2, "0")}</span>
          <span class="magazine-history-copy">
            <small>${escapeHtml([item.level, item.topic, item.source].filter(Boolean).join(" · "))}</small>
            <strong>${escapeHtml(item.title)}</strong>
            <span class="magazine-history-title-zh">${escapeHtml(item.titleZh || "正在准备中文标题…")}</span>
          </span>
          <span class="magazine-history-progress">${Math.max(0, Math.min(100, Number(item.progress) || 0))}%</span>
        </button>
      `,
    )
    .join("");
}

let historyTranslationPromise = null;

async function hydrateMagazineHistoryTitles() {
  if (historyTranslationPromise) return historyTranslationPromise;
  const missing = (state.magazineHistory || [])
    .filter((item) => !item.titleZh && item.title)
    .slice(0, 30);
  if (!missing.length) return;
  historyTranslationPromise = (async () => {
    try {
      const response = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ texts: missing.map((item) => item.title) }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) return;
      const translations = Array.isArray(payload.translations) ? payload.translations : [];
      const byId = new Map(missing.map((item, index) => [item.id, translations[index] || ""]));
      state.magazineHistory = state.magazineHistory.map((item) => {
        const titleZh = String(byId.get(item.id) || "").trim();
        return titleZh ? { ...item, titleZh } : item;
      });
      safeWrite(STORAGE.magazineHistory, state.magazineHistory);
      renderMagazineHistoryPanel();
    } catch {
      // The English title and reading record remain usable if translation is offline.
    } finally {
      historyTranslationPromise = null;
    }
  })();
  return historyTranslationPromise;
}

function toggleMagazineHistoryPanel() {
  const panel = document.querySelector("#magazine-history-panel");
  if (!panel) return;
  panel.hidden = !panel.hidden;
  document.querySelectorAll('[data-action="toggle-magazine-history"]').forEach((button) => {
    button.setAttribute("aria-expanded", String(!panel.hidden));
  });
  if (!panel.hidden) {
    recordMagazineHistory();
    renderMagazineHistoryPanel();
    hydrateMagazineHistoryTitles();
  }
}

function readerLevelSwitcherMarkup(book) {
  const supported =
    (book?.kind === "magazine" || book?.kind === "recovered" || book?.id?.startsWith("import-")) &&
    state.adaptationOriginalText.length <= 12000;
  if (!supported) return "";
  const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];
  const originalLevel =
    levels.find((level) => level === String(book?.level || "").toUpperCase()) || "B1";
  const active = state.adaptation.level === "original" ? originalLevel : state.adaptation.level;
  return `
    <div class="reader-level-switcher" aria-label="AI 分级改写">
      <span class="reader-level-label">AI 分级</span>
      <div class="reader-level-options" role="group" aria-label="选择文章难度">
        ${levels
          .map(
            (label) => `
              <button
                type="button"
                data-action="adapt-level"
                data-level="${label === originalLevel ? "original" : label}"
                data-original="${label === originalLevel ? "true" : "false"}"
                class="${active === label ? "is-active" : ""}"
                ${state.adaptation.busy ? "disabled" : ""}
                aria-pressed="${active === label}"
                title="${label === originalLevel ? `当前原文难度为 ${label}` : `生成 ${label} 难度版本`}"
              >${label}</button>
            `,
          )
          .join("")}
      </div>
      <small>${
        state.adaptation.busy
          ? "AI 正在改写英文…"
          : state.adaptation.route
            ? `${escapeHtml(
                state.adaptation.route.fallback
                  ? "已回退站点默认 AI"
                  : state.adaptation.route.usedUserKey
                    ? "你的 API"
                    : "站点 AI",
              )} · ${escapeHtml(state.adaptation.route.provider || "AI")}${state.adaptation.route.model ? ` · ${escapeHtml(state.adaptation.route.model)}` : ""}`
            : `原文难度 ${originalLevel}`
      }</small>
    </div>
  `;
}

function isEnglishAdaptation(payload) {
  const paragraphs = Array.isArray(payload?.paragraphs) ? payload.paragraphs : [];
  if (!paragraphs.length) return false;
  const body = paragraphs.join(" ");
  const latinWords = (body.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g) || []).length;
  const cjkCharacters = (body.match(/[\u3400-\u9fff]/g) || []).length;
  return latinWords >= 10 && cjkCharacters === 0;
}

function applyAdaptedReading(book, level, variant = null) {
  state.adaptation.busy = false;
  state.adaptation.level = level;
  state.adaptation.keyVocabulary = variant?.keyVocabulary || [];
  state.adaptation.route = variant?.aiRoute || null;
  state.dictionary = null;
  state.panelMode = null;
  state.dictionaryTab = "simple";
  state.selection = null;
  hideSelectionToolbar();
  state.translations = {};
  state.translationLoading.clear();
  state.translationFailed.clear();
  state.expandedTranslations.clear();
  if (level === "original") {
    state.currentText = state.adaptationOriginalText || state.currentText;
  } else if (variant?.paragraphs?.length) {
    state.currentText = variant.paragraphs.join("\n\n");
  }
  state.paragraphs = parseParagraphs(state.currentText);
  applyBundledTranslations(book);
  state.paragraphNoise = analyzeParagraphNoise(state.paragraphs, book);
  state.page = 0;
  state.readParagraphs = loadReadParagraphs(book.id);
  state.readProgressPercent = isEpubBook(book)
    ? Math.round((1 / Math.max(1, Math.ceil(state.paragraphs.length / PAGE_SIZE))) * 100)
    : computeReadingPercent();
  rebuildParagraphView();
  state.readProgressPercent = isEpubBook(book)
    ? Math.round((1 / Math.max(1, state.totalPages)) * 100)
    : computeReadingPercent();
  renderReaderShell();
  saveProgress();
}

async function adaptCurrentArticle(level) {
  const book = state.currentBook;
  if (!book || state.adaptation.busy) return;
  if (level === state.adaptation.level) return;
  if (!state.currentUser) {
    showToast("登录后即可使用 A1–C2 AI 分级改写。", { icon: "i-user" });
    openAuthDialog();
    return;
  }
  if (level === "original") {
    applyAdaptedReading(book, "original");
    return;
  }
  if (!["A1", "A2", "B1", "B2", "C1", "C2"].includes(level)) return;
  const cacheKey = adaptationCacheKey(book.id, level);
  const cached = state.adaptationCache?.[cacheKey];
  if (
    cached?.paragraphs?.length &&
    cached.cacheVersion === ADAPTATION_CACHE_VERSION &&
    isEnglishAdaptation(cached)
  ) {
    applyAdaptedReading(book, level, cached);
    showToast(`已切换到 ${level} 版本。`, { icon: "i-spark", duration: 1800 });
    return;
  }
  if (cached) {
    delete state.adaptationCache[cacheKey];
    safeWrite(STORAGE.adaptations, state.adaptationCache);
  }
  const sourceText = String(state.adaptationOriginalText || state.currentText || "").trim();
  if (!sourceText) return;
  if (sourceText.length > 12000) {
    showToast("这篇文章太长，AI 分级改写目前支持 12,000 字符以内的文章。", {
      icon: "i-x",
      duration: 7000,
    });
    return;
  }
  state.adaptation.busy = true;
  renderReaderShell();
  try {
    const response = await fetch("/api/adapt", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ text: sourceText, level }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "AI 分级改写失败。");
    if (
      payload.cacheVersion !== ADAPTATION_CACHE_VERSION ||
      !isEnglishAdaptation(payload)
    ) {
      throw new Error("AI 返回的不是英文改写，已拒绝使用，请重试。");
    }
    state.adaptationCache[cacheKey] = payload;
    safeWrite(STORAGE.adaptations, state.adaptationCache);
    applyAdaptedReading(book, level, payload);
    showToast(
      payload.aiRoute?.fallback
        ? payload.aiRoute.fallbackReason || `已回退站点默认 AI，并生成 ${level} 版本。`
        : `已由 ${payload.aiRoute?.provider || "AI"} 生成 ${level} 版本。`,
      { icon: "i-spark", duration: payload.aiRoute?.fallback ? 5200 : 2600 },
    );
  } catch (error) {
    state.adaptation.busy = false;
    renderReaderShell();
    showToast(error.message || "AI 分级改写失败。", { icon: "i-x", duration: 7000 });
  }
}

function studyToolHintMarkup() {
  const hints = [];
  if (state.studyTools.sentenceChunks) {
    hints.push("悬停整句着色 · 点击句子打开 AI 解析");
  }
  if (state.studyTools.wordHelp) {
    hints.push("悬停单词着色 · 点击单词查义");
  }
  if (state.studyTools.highlightAssist) {
    hints.push("悬停预览 · 点击高亮 · 长按后向外拖取消");
  }
  if (hints.length) {
    return `<i class="study-hover-swatch" aria-hidden="true"></i>${hints.join(" · ")}`;
  }
  return "Alt+1 分句 · Alt+2 划词 · Alt+3 点高亮";
}

function updateStudyToolUi() {
  const reader = document.querySelector(".ielts-reader");
  if (reader) {
    reader.classList.toggle("sentence-chunks-active", Boolean(state.studyTools.sentenceChunks));
    reader.classList.toggle("word-help-active", Boolean(state.studyTools.wordHelp));
    reader.classList.toggle("highlight-assist-active", Boolean(state.studyTools.highlightAssist));
  }
  document.querySelectorAll("[data-study-tool]").forEach((button) => {
    const active = Boolean(state.studyTools[button.dataset.studyTool]);
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  updatePageTranslationButton();
}

function setStudyBarPinned(pinned) {
  state.studyBarPinned = pinned === true;
  safeWrite(STORAGE.studyBarPinned, state.studyBarPinned);
  const bar = document.querySelector(".reader-study-bar");
  bar?.classList.toggle("is-pinned", state.studyBarPinned);
  const button = document.querySelector('[data-action="toggle-study-bar-pin"]');
  if (button) {
    button.setAttribute("aria-pressed", String(state.studyBarPinned));
    button.title = state.studyBarPinned ? "取消固定，回到标题下" : "固定到页面顶部";
    const label = button.querySelector("span");
    if (label) label.textContent = state.studyBarPinned ? "已固定" : "固定顶部";
  }
}

function toggleStudyTool(tool) {
  if (!STUDY_TOOL_KEYS.includes(tool)) return;
  const enabled = !state.studyTools[tool];
  const labels = {
    sentenceChunks: "辅助分句",
    wordHelp: "辅助划词",
    highlightAssist: "辅助高亮",
  };
  const conflicts = enabled
    ? STUDY_TOOL_KEYS.filter((key) => key !== tool && state.studyTools[key]).map((key) => labels[key])
    : [];
  STUDY_TOOL_KEYS.forEach((key) => {
    state.studyTools[key] = enabled && key === tool;
  });
  safeWrite(STORAGE.studyTools, state.studyTools);
  updateStudyToolUi();
  renderReaderPage();
  showToast(
    `${labels[tool]}已${enabled ? "开启" : "关闭"}${conflicts.length ? `，已关闭${conflicts.join("、")}` : ""}`,
    {
    icon: enabled ? "i-check" : "i-x",
    duration: 1600,
    },
  );
}

function disableStudyTools() {
  state.studyTools = {
    sentenceChunks: false,
    wordHelp: false,
    highlightAssist: false,
  };
  safeWrite(STORAGE.studyTools, state.studyTools);
  updateStudyToolUi();
  renderReaderPage();
  showToast("阅读辅助已全部关闭。", { icon: "i-x", duration: 1700 });
}

function openEpubTocDialog() {
  const book = state.currentBook;
  if (!isEpubBook(book) || !els.epubTocDialog) return;
  const current = epubChapterForParagraph(book, currentPageParagraphIndices()[0] ?? 0);
  els.epubTocDialogTitle.textContent = `${book.title} · 目录`;
  els.epubTocDialogList.innerHTML = book.chapters
    .map(
      (chapter, index) => `
        <button type="button" data-action="jump-epub-chapter" data-paragraph-index="${chapter.start}" class="${current?.index === index ? "is-active" : ""}">
          <span>${String(index + 1).padStart(2, "0")}</span>
          <strong>${escapeHtml(chapter.title)}</strong>
          <svg><use href="#i-chevron-right"></use></svg>
        </button>
      `,
    )
    .join("");
  els.epubTocDialog.showModal();
}

function jumpToEpubChapter(startParagraph) {
  if (!isEpubBook(state.currentBook)) return;
  const paragraph = Math.max(0, Number(startParagraph) || 0);
  const position = state.visibleParagraphs.findIndex((index) => index >= paragraph);
  if (position < 0) return;
  state.expandedTranslations.clear();
  state.page = Math.floor(position / PAGE_SIZE);
  els.epubTocDialog?.close();
  renderReaderPage();
  updateEpubChapterUi();
  prefetchCurrentPageTranslations();
  window.setTimeout(() => {
    document.querySelector(`[data-paragraph="${paragraph}"]`)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, 60);
}

function updateEpubChapterUi() {
  if (!isEpubBook(state.currentBook)) return;
  const current = epubChapterForParagraph(state.currentBook, currentPageParagraphIndices()[0] ?? 0);
  const label = document.querySelector("#reader-epub-chapter");
  if (label && current) label.textContent = current.title;
  const testLabel = document.querySelector("#reader-test-chapter");
  if (testLabel && current) testLabel.textContent = current.title;
  document.querySelectorAll(".epub-rail-toc-list button").forEach((button, index) => {
    button.classList.toggle("is-active", current?.index === index);
  });
}

function readerLoadingMarkup() {
  const importedBook = isEpubBook(state.currentBook);
  return `
    <div class="reader-loading">
      <div class="reader-loading-inner">
        <div class="loading-quill"><span></span></div>
        <h3>${importedBook ? "正在打开你的书" : "正在把书页铺开"}</h3>
        <p>${importedBook ? "封面、目录和正文正在从本机图书库读取。" : "全文从 Project Gutenberg 读取，首次打开后会缓存在本机。"}</p>
      </div>
    </div>
  `;
}

function readerErrorMarkup(message) {
  const importedBook = isEpubBook(state.currentBook);
  return `
    <div class="reader-error">
      <h3>这一页暂时没有打开</h3>
      <p>${escapeHtml(message)}</p>
      <div class="reader-error-actions">
        <button class="button-secondary" type="button" data-action="back-library">回到书架</button>
        <button class="button-primary" type="button" data-action="${importedBook ? "open-epub-picker" : "open-import"}">${importedBook ? "重新导入图书" : "导入自己的文本"}</button>
      </div>
    </div>
  `;
}

function readerTextMarkup() {
  const indices = currentPageParagraphIndices();
  const highlights = getHighlights(currentReadingScope());
  const body = indices
    .map((index) => {
      const text = state.paragraphs[index] || "";
      const heading = isChapterHeading(text) || isEpubChapterHeadingIndex(index);
      const classes = ["reader-paragraph"];
      if (heading) classes.push("chapter-heading");
      const paragraphHighlights = highlights.filter((item) => Number(item.paragraph) === index);
      const paragraphBody =
        (state.studyTools.sentenceChunks ||
          state.studyTools.wordHelp ||
          state.studyTools.highlightAssist) &&
        !heading
          ? sentenceChunkedParagraphHtml(text, paragraphHighlights)
          : highlightedParagraphHtml(text, paragraphHighlights);
      const paragraph = `<p class="${classes.join(" ")}" data-paragraph="${index}">${paragraphBody}</p>`;
      if (heading) return paragraph;
      const key = translationKey(index);
      const translation = state.translations[key];
      const expanded = state.expandedTranslations.has(key);
      const loading = state.translationLoading.has(key);
      const failed = state.translationFailed.has(key);
      const read = state.readParagraphs.has(index);
      const showParagraphTools = state.immersiveTranslation;
      return `
        <div class="translation-block ${read ? "is-read" : ""}" data-translation-index="${index}">
          ${paragraph}
          ${
            showParagraphTools
              ? `<div class="translation-controls ${expanded ? "is-expanded" : ""}">
                  <button class="read-check ${read ? "is-read" : ""}" type="button" data-action="toggle-read-paragraph" data-paragraph-index="${index}" aria-pressed="${read}" aria-label="${read ? "已读完这段" : "标记这段为已读"}">
                    <svg><use href="#i-check"></use></svg>
                    <span class="control-label-long">${read ? "这段已读" : "读完这段"}</span>
                    <span class="control-label-short" aria-hidden="true">${read ? "已" : "读"}</span>
                  </button>
                  <button class="read-aloud-button" type="button" data-action="read-paragraph-aloud" data-paragraph-index="${index}" aria-label="朗读这一段">
                    <svg><use href="#i-volume"></use></svg>
                    <span class="control-label-long">朗读</span>
                    <span class="control-label-short" aria-hidden="true">听</span>
                  </button>
                  <button class="read-aloud-button replay-paragraph-button" type="button" data-action="replay-paragraph-audio" data-paragraph-index="${index}" aria-label="从本段开头重新播放" hidden>
                    <svg><use href="#i-restart"></use></svg>
                    <span class="control-label-long">重播</span>
                    <span class="control-label-short" aria-hidden="true">重</span>
                  </button>
                  <button class="translation-toggle ${expanded ? "is-open" : ""}" type="button" data-action="toggle-translation" data-paragraph-index="${index}" aria-expanded="${expanded}" aria-label="${expanded ? "收起本段译文" : "查看本段译文"}">
                    <svg><use href="#i-translate"></use></svg>
                    <span class="control-label-long">${expanded ? "收起译文" : "查看译文"}</span>
                    <span class="control-label-short" aria-hidden="true">译</span>
                  </button>
                  <button class="translation-controls-expand" type="button" data-action="toggle-translation" data-paragraph-index="${index}" aria-expanded="${expanded}" aria-label="${expanded ? "收起本段译文" : "展开本段译文"}" title="${expanded ? "收起本段译文" : "展开本段译文"}">
                    <svg><use href="#i-chevron-right"></use></svg>
                  </button>
                </div>`
              : ""
          }
          ${
            expanded
              ? `<div class="paragraph-translation">${
                  translation
                    ? escapeHtml(translation)
                    : loading
                      ? "正在翻译…"
                      : failed
                        ? `<button class="translation-retry" type="button" data-action="retry-translation" data-paragraph-index="${index}">翻译服务暂时没有响应，点此重试。</button>`
                        : "正在准备译文…"
                }</div>`
              : ""
          }
        </div>
      `;
    })
    .join("");
  return `
    <div class="reader-text" id="reader-text">${body}</div>
    <div class="reader-pagination">
      <span>PAGE ${state.page + 1} / ${state.totalPages}</span>
      <div class="page-buttons">
        <button class="page-button" type="button" data-action="page-prev" ${state.page === 0 ? "disabled" : ""} aria-label="上一页">
          <svg><use href="#i-chevron-left"></use></svg>
        </button>
        <span class="page-number">${state.page + 1} / ${state.totalPages}</span>
        <button class="page-button" type="button" data-action="page-next" ${state.page >= state.totalPages - 1 ? "disabled" : ""} aria-label="下一页">
          <svg><use href="#i-chevron-right"></use></svg>
        </button>
      </div>
    </div>
  `;
}

function highlightedParagraphHtml(text, highlights) {
  const valid = highlights
    .filter((item) => Number.isInteger(Number(item.start)) && Number(item.end) > Number(item.start))
    .map((item) => ({
      ...item,
      start: Math.max(0, Number(item.start)),
      end: Math.min(text.length, Number(item.end)),
    }))
    .filter((item) => item.start < item.end)
    .sort((a, b) => a.start - b.start);
  if (!valid.length) return escapeHtml(text);

  const pieces = [];
  let cursor = 0;
  for (const highlight of valid) {
    if (highlight.start < cursor) continue;
    pieces.push(escapeHtml(text.slice(cursor, highlight.start)));
    pieces.push(
      `<mark class="hl-${escapeHtml(highlight.color || "yellow")}" data-highlight-id="${escapeHtml(highlight.id)}">${escapeHtml(
        text.slice(highlight.start, highlight.end),
      )}</mark>`,
    );
    cursor = highlight.end;
  }
  pieces.push(escapeHtml(text.slice(cursor)));
  return pieces.join("");
}

function sentenceChunkedParagraphHtml(text, highlights) {
  const source = String(text || "");
  const segments = [];
  if (typeof Intl.Segmenter === "function") {
    const segmenter = new Intl.Segmenter("en", { granularity: "sentence" });
    for (const item of segmenter.segment(source)) {
      if (item.segment.trim()) segments.push({ text: item.segment, index: item.index });
    }
  } else {
    const matcher = /[^.!?…]+(?:[.!?…]+[”’"']?|$)|\s+$/g;
    for (const match of source.matchAll(matcher)) {
      if (match[0].trim()) segments.push({ text: match[0], index: match.index || 0 });
    }
  }
  // A one-sentence paragraph is still a sentence. The previous two-sentence
  // threshold left short paragraphs without hover/click behaviour entirely.
  if (!segments.length) return highlightedParagraphHtml(source, highlights);
  return segments
    .map((segment) => {
      const localHighlights = highlights
        .filter((item) => Number(item.end) > segment.index && Number(item.start) < segment.index + segment.text.length)
        .map((item) => ({
          ...item,
          start: Math.max(0, Number(item.start) - segment.index),
          end: Math.min(segment.text.length, Number(item.end) - segment.index),
        }))
        .filter((item) => item.start < item.end);
      return `
        <span class="sentence-unit">
          <span class="sentence-chunk" data-sentence-start="${segment.index}">${
            (state.studyTools.wordHelp || state.studyTools.highlightAssist)
              ? wordSegmentedHtml(segment.text, localHighlights, segment.index)
              : highlightedParagraphHtml(segment.text, localHighlights)
          }</span>
        </span>
      `;
    })
    .join("");
}

function wordSegmentedHtml(text, highlights, baseOffset = 0) {
  const source = String(text || "");
  const sortedHighlights = [...highlights].sort((a, b) => Number(a.start) - Number(b.start));
  let cursor = 0;
  let html = "";
  for (const match of source.matchAll(/[A-Za-z][A-Za-z'’-]*/g)) {
    const start = match.index || 0;
    const end = start + match[0].length;
    html += escapeHtml(source.slice(cursor, start));
    const word = escapeHtml(match[0]);
    const absoluteStart = Number(baseOffset) + start;
    const absoluteEnd = Number(baseOffset) + end;
    const wordHtml = `<span class="word-token" data-word="${word}" data-word-start="${absoluteStart}" data-word-end="${absoluteEnd}">${word}</span>`;
    const highlight = sortedHighlights.find(
      (item) => Number(item.end) > start && Number(item.start) < end,
    );
    html += highlight
      ? `<mark class="hl-${escapeHtml(highlight.color || "yellow")}" data-highlight-id="${escapeHtml(highlight.id)}">${wordHtml}</mark>`
      : wordHtml;
    cursor = end;
  }
  html += escapeHtml(source.slice(cursor));
  return html;
}

function translationKey(index) {
  return `${state.currentBook?.id || "book"}::${index}`;
}

function applyBundledTranslations(book = state.currentBook) {
  state.translations = {};
  if (state.adaptation.level !== "original") return;
  const translations = Array.isArray(book?.translations) ? book.translations : [];
  if (!translations.length) return;
  const limit = Math.min(state.paragraphs.length, translations.length);
  for (let index = 0; index < limit; index += 1) {
    const translation = String(translations[index] || "").trim();
    if (translation) state.translations[translationKey(index)] = translation;
  }
}

function currentPageTranslationIndices() {
  return currentPageParagraphIndices().filter((index) => !isChapterHeading(state.paragraphs[index]));
}

async function ensureTranslations(indices, options = {}) {
  if (!state.currentBook) return;
  const bookId = state.currentBook.id;
  const uniqueIndices = [...new Set(indices.filter((index) => Number.isInteger(index)))];
  const keys = uniqueIndices.map((index) => translationKey(index));
  const waitForPending = async () => {
    const started = Date.now();
    while (
      Date.now() - started < 15000 &&
      state.currentBook?.id === bookId &&
      keys.some((key) => state.translationLoading.has(key))
    ) {
      await new Promise((resolve) => setTimeout(resolve, 120));
    }
  };
  const missing = uniqueIndices.filter((index) => {
    const key = translationKey(index);
    return !state.translations[key] && !state.translationLoading.has(key);
  });
  if (!missing.length) {
    await waitForPending();
    return;
  }
  missing.forEach((index) => state.translationLoading.add(translationKey(index)));

  const requestChunk = async (chunk) => {
    const response = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ texts: chunk.map((index) => state.paragraphs[index]) }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "翻译失败。");
    if (state.currentBook?.id !== bookId) return false;
    (payload.translations || []).forEach((translation, offset) => {
      const index = chunk[offset];
      if (!Number.isInteger(index)) return;
      const key = translationKey(index);
      if (translation) {
        state.translations[key] = translation;
        state.translationFailed.delete(key);
      }
    });
    return true;
  };

  try {
    for (let start = 0; start < missing.length; start += 120) {
      const chunk = missing.slice(start, start + 120);
      if (!(await requestChunk(chunk))) return;
    }

    const stillEmpty = missing.filter((index) => !state.translations[translationKey(index)]);
    if (stillEmpty.length) {
      await new Promise((resolve) => setTimeout(resolve, 450));
      if (state.currentBook?.id !== bookId) return;
      for (let start = 0; start < stillEmpty.length; start += 120) {
        const chunk = stillEmpty.slice(start, start + 120);
        if (!(await requestChunk(chunk))) return;
      }
    }
    missing.forEach((index) => {
      const key = translationKey(index);
      if (state.translations[key]) state.translationFailed.delete(key);
      else state.translationFailed.add(key);
    });
  } catch (error) {
    missing.forEach((index) => state.translationFailed.add(translationKey(index)));
    if (!options.silent) showToast(`译文暂时没有生成：${error.message}`, { icon: "i-x", duration: 6000 });
  } finally {
    missing.forEach((index) => state.translationLoading.delete(translationKey(index)));
  }
  await waitForPending();
}

async function prefetchCurrentPageTranslations() {
  if (!state.currentBook || state.readerLoading) return;
  const bookId = state.currentBook.id;
  const page = state.page;
  const indices = currentPageTranslationIndices();
  await ensureTranslations(indices, { silent: true });
  if (indices.some((index) => state.expandedTranslations.has(translationKey(index)))) {
    renderReaderPage();
  }
  window.setTimeout(() => {
    if (
      state.view === "reading" &&
      state.currentBook?.id === bookId &&
      state.page === page
    ) {
      prefetchNextPageTranslations();
    }
  }, 700);
}

async function prefetchNextPageTranslations() {
  if (!state.currentBook || state.page >= state.totalPages - 1) return;
  const start = (state.page + 1) * PAGE_SIZE;
  const indices = state.visibleParagraphs
    .slice(start, start + PAGE_SIZE)
    .filter((index) => !isChapterHeading(state.paragraphs[index]));
  if (indices.length) await ensureTranslations(indices, { silent: true });
}

async function prefetchAllImportedTranslations() {
  if (!state.currentBook?.id.startsWith("import-")) return;
  const indices = state.visibleParagraphs
    .filter((index) => !isChapterHeading(state.paragraphs[index]))
    .slice(0, 200);
  await ensureTranslations(indices, { silent: true });
  if (indices.some((index) => state.expandedTranslations.has(translationKey(index)))) {
    renderReaderPage();
  }
}

async function toggleParagraphTranslation(index) {
  const key = translationKey(index);
  if (state.expandedTranslations.has(key)) {
    state.expandedTranslations.delete(key);
    renderReaderPage();
    return;
  }
  state.expandedTranslations.add(key);
  renderReaderPage();
  if (!state.translations[key]) {
    await ensureTranslations([index]);
    renderReaderPage();
    if (!state.translations[key]) {
      showToast("翻译服务暂时没有响应，已自动重试一次。", { icon: "i-x", duration: 4200 });
    }
  }
}

async function togglePageTranslation() {
  const indices = currentPageTranslationIndices();
  if (!indices.length) return;
  const keys = indices.map((index) => translationKey(index));
  const allExpanded = keys.every((key) => state.expandedTranslations.has(key));
  if (allExpanded) {
    keys.forEach((key) => state.expandedTranslations.delete(key));
    renderReaderPage();
    return;
  }
  keys.forEach((key) => state.expandedTranslations.add(key));
  renderReaderPage();
  state.pageTranslationBusy = true;
  updatePageTranslationButton();
  try {
    await ensureTranslations(indices);
  } finally {
    state.pageTranslationBusy = false;
    renderReaderPage();
  }
}

function toggleImmersiveTranslation() {
  state.immersiveTranslation = !state.immersiveTranslation;
  safeWrite(STORAGE.immersiveTranslation, state.immersiveTranslation);
  if (!state.immersiveTranslation) {
    state.expandedTranslations.clear();
    state.expandedParagraphControls.clear();
  }
  document.querySelector(".ielts-reader")?.classList.toggle(
    "immersive-translation-active",
    state.immersiveTranslation,
  );
  renderReaderPage();
  updatePageTranslationButton();
  showToast(
    state.immersiveTranslation
      ? "已显示段落翻译箭头"
      : "已恢复紧凑正文；译文已收起",
    { icon: "i-translate", duration: 1800 },
  );
}

function toggleReadParagraph(index) {
  if (!state.currentBook) return;
  if (state.readParagraphs.has(index)) {
    state.readParagraphs.delete(index);
    if (state.lastReadParagraph === index) {
      const previous = [...state.readParagraphs]
        .filter((item) => Number.isInteger(item) && item < index)
        .sort((a, b) => b - a);
      state.lastReadParagraph = previous[0] ?? null;
    }
  } else {
    state.readParagraphs.add(index);
    state.lastReadParagraph = index;
  }
  persistReadParagraphs();
  state.readProgressPercent = computeReadingPercent();
  renderReaderPage();
  saveProgress();
  const stats = readParagraphStats();
  showToast(
    state.readParagraphs.has(index)
      ? `这段已读 · ${stats.read} / ${stats.total} 段`
      : `已取消这段的已读标记 · ${stats.read} / ${stats.total} 段`,
    { icon: "i-check", duration: 1800 },
  );
}

function updateReaderProgressUi() {
  if (state.view !== "reading" || !state.currentBook) return;
  const progress = Math.max(0, Math.min(100, Math.round(state.readProgressPercent || 0)));
  const top = document.querySelector(".reader-progress-global span");
  const rail = document.querySelector(".reader-progress-track span");
  const label = document.querySelector(".reader-progress-labels strong");
  if (top) top.style.width = `${progress}%`;
  if (rail) rail.style.width = `${progress}%`;
  if (label) label.textContent = state.readerLoading ? "读取中" : `${progress}%`;
}

function renderReaderPage() {
  const content = document.querySelector("#reader-content");
  if (!content) return;
  if (isEpubBook(state.currentBook)) {
    state.readProgressPercent = Math.round(((state.page + 1) / Math.max(1, state.totalPages)) * 100);
  }
  document.querySelector("body > #study-bulk-popover")?.remove();
  content.innerHTML = readerTextMarkup();
  updateReadingRoundControl();
  const pageNumber = document.querySelector(".reader-pagination .page-number");
  if (pageNumber) pageNumber.textContent = `${state.page + 1} / ${state.totalPages}`;
  updateReaderProgressUi();
  updatePageTranslationButton();
  updateSpeechUi();
  updateEpubChapterUi();
  saveProgress();
  hideSelectionToolbar({ force: true });
  prefetchCurrentPageHighlightWords();
  scheduleReadingAudioPrefetch();
  requestAnimationFrame(() => {
    if (state.readingPenMode) {
      loadPenPage();
      syncPenSurface();
    }
  });
}

function openPrivateKnowledgeDb() {
  if (!("indexedDB" in window)) {
    return Promise.reject(new Error("这个浏览器不支持私人资料库。"));
  }
  if (privateKnowledgeDbPromise) return privateKnowledgeDbPromise;
  privateKnowledgeDbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(PRIVATE_KNOWLEDGE_DB_NAME, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(PRIVATE_KNOWLEDGE_SOURCE_STORE)) {
        database.createObjectStore(PRIVATE_KNOWLEDGE_SOURCE_STORE, { keyPath: "id" });
      }
      if (!database.objectStoreNames.contains(PRIVATE_KNOWLEDGE_PAGE_STORE)) {
        const pages = database.createObjectStore(PRIVATE_KNOWLEDGE_PAGE_STORE, { keyPath: "id" });
        pages.createIndex("sourceId", "sourceId", { unique: false });
      }
      if (!database.objectStoreNames.contains(PRIVATE_KNOWLEDGE_FILE_STORE)) {
        database.createObjectStore(PRIVATE_KNOWLEDGE_FILE_STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("私人资料库无法打开。"));
  });
  return privateKnowledgeDbPromise;
}

function privateKnowledgeDbRequest(storeName, mode, operation) {
  return openPrivateKnowledgeDb().then(
    (database) =>
      new Promise((resolve, reject) => {
        const transaction = database.transaction(storeName, mode);
        const store = transaction.objectStore(storeName);
        let result;
        try {
          result = operation(store);
        } catch (error) {
          reject(error);
          return;
        }
        transaction.oncomplete = () =>
          resolve(result && "result" in result ? result.result : result);
        transaction.onerror = () =>
          reject(transaction.error || new Error("私人资料库操作失败。"));
      }),
  );
}

async function loadPrivateKnowledgeSources() {
  const sources = await privateKnowledgeDbRequest(
    PRIVATE_KNOWLEDGE_SOURCE_STORE,
    "readonly",
    (store) => store.getAll(),
  );
  state.privateSources = (Array.isArray(sources) ? sources : [])
    .filter((item) => item.ownerScope === storageScope)
    .map((item) =>
      item.status === "processing"
        ? { ...item, status: "paused", updatedAt: Date.now() }
        : item,
    )
    .sort((left, right) => Number(right.updatedAt || 0) - Number(left.updatedAt || 0));
  return state.privateSources;
}

async function savePrivateKnowledgeSource(source) {
  await privateKnowledgeDbRequest(
    PRIVATE_KNOWLEDGE_SOURCE_STORE,
    "readwrite",
    (store) => store.put(source),
  );
  const index = state.privateSources.findIndex((item) => item.id === source.id);
  if (index >= 0) state.privateSources[index] = source;
  else state.privateSources.unshift(source);
}

async function savePrivateKnowledgePage(page) {
  await privateKnowledgeDbRequest(
    PRIVATE_KNOWLEDGE_PAGE_STORE,
    "readwrite",
    (store) => store.put(page),
  );
}

async function loadPrivateKnowledgePages() {
  const records = await privateKnowledgeDbRequest(
    PRIVATE_KNOWLEDGE_PAGE_STORE,
    "readonly",
    (store) => store.getAll(),
  );
  return Array.isArray(records) ? records : [];
}

function privateKnowledgeStatusText(source) {
  if (source.status === "processing") return `正在本机索引 · ${Math.round(Number(source.progress) || 0)}%`;
  const unit = source.kind === "pdf" ? "页" : "段";
  if (source.status === "paused") return `已暂停 · ${source.indexedPages || 0} / ${source.pageCount || "?"} ${unit}`;
  if (source.status === "error") return `索引中断 · ${source.error || "请继续处理"}`;
  if (source.status === "ready") return `可用于检索 · ${source.indexedPages || 0} ${unit}`;
  return "等待本机索引";
}

function privateKnowledgeSourceMarkup(source) {
  const busy = state.privateKnowledgeBusyId === source.id;
  const complete = source.status === "ready";
  const renaming = state.privateKnowledgeRenamingId === source.id;
  return `
    <article class="private-source-row">
      <span class="private-source-icon" aria-hidden="true">
        <svg><use href="#${source.kind === "pdf" ? "i-reader" : "i-notebook"}"></use></svg>
      </span>
      <span class="private-source-copy">
        ${
          renaming
            ? `<input class="private-source-rename-input" data-private-rename-input="${escapeHtml(source.id)}" value="${escapeHtml(source.name)}" maxlength="120" aria-label="修改资料名称" />`
            : `<strong>${escapeHtml(source.name)}</strong>`
        }
        <small>${escapeHtml(privateKnowledgeStatusText(source))}</small>
      </span>
      <span class="private-source-actions">
        ${
          renaming
            ? `<button type="button" data-action="save-private-knowledge-name" data-private-source-id="${escapeHtml(source.id)}">保存</button>
               <button type="button" data-action="cancel-private-knowledge-rename" data-private-source-id="${escapeHtml(source.id)}">取消</button>`
            : `<button type="button" data-action="rename-private-knowledge" data-private-source-id="${escapeHtml(source.id)}">改名</button>`
        }
        ${
          busy
            ? `<button type="button" data-action="pause-private-knowledge" data-private-source-id="${escapeHtml(source.id)}">暂停</button>`
            : !complete
              ? `<button type="button" data-action="resume-private-knowledge" data-private-source-id="${escapeHtml(source.id)}">${source.status === "processing" ? "处理中" : "继续索引"}</button>`
              : `<span class="private-source-ready">已索引</span>`
        }
        <button class="private-source-delete" type="button" data-action="delete-private-knowledge" data-private-source-id="${escapeHtml(source.id)}" aria-label="删除私人资料">删除</button>
      </span>
    </article>
  `;
}

function privateKnowledgeContentMarkup() {
  return `
    <div class="private-knowledge-intro">
      <span class="private-knowledge-badge">仅当前浏览器</span>
      <p>可导入你合法持有的 PDF、TXT 或 Markdown。原文件和索引只保存在本机 IndexedDB，不上传 Cloudflare，也不会向其他访客显示。</p>
    </div>
    <div class="private-knowledge-actions">
      <button class="button-primary" type="button" data-action="pick-private-knowledge">
        <svg><use href="#i-upload"></use></svg>
        导入私人资料
      </button>
      <small>扫描版 PDF 会在浏览器内逐页 OCR，可随时暂停，关闭后可继续索引。</small>
      <input id="private-knowledge-file" type="file" accept="application/pdf,.pdf,.txt,.md,text/plain,text/markdown" hidden />
    </div>
    ${
      state.privateSources.length
        ? `<div class="private-source-list">${state.privateSources.map(privateKnowledgeSourceMarkup).join("")}</div>`
        : `<div class="private-source-empty"><strong>还没有私人资料</strong><span>导入后，查词时会单独显示来自该资料的原文摘录、书名和页码。</span></div>`
    }
    <p class="private-knowledge-footnote">私人资料只作为独立参考展示，不会改写原有 AI 词义、词根词缀和词源结论。</p>
  `;
}

function refreshPrivateKnowledgePanel() {
  if (state.view !== "settings") return;
  const target = document.querySelector("#private-knowledge-content");
  if (target) target.innerHTML = privateKnowledgeContentMarkup();
}

function privateKnowledgeSourceId(file) {
  return `private-${storageScope}-${hashString(`${file.name}:${file.size}:${file.lastModified || 0}`).toString(36)}`;
}

function privateKnowledgeDefaultName(fileName) {
  const base = String(fileName || "")
    .replace(/\.(?:pdf|txt|md)$/i, "")
    .trim();
  let cleaned = base
    .replace(/\s*[([（【]\s*(?:z-library|1lib|z-lib|libgen|pdfdrive)\.[^)\]）】]*[)\]）】]\s*/gi, " ")
    .replace(/\s*[([（【]\s*(?:z-library|1lib|z-lib|libgen|pdfdrive)[^)\]）】]*[)\]）】]\s*/gi, " ")
    .replace(/（[^（）]*《[^（）]*》[^（）]*）/g, " ");
  let previous = "";
  while (cleaned !== previous) {
    previous = cleaned;
    cleaned = cleaned.replace(/\s*\([^()]*\)\s*$/g, "");
  }
  return (
    cleaned
      .replace(/\s+/g, " ")
      .replace(/[\s_\-–—]+$/g, "")
      .trim() ||
    base ||
    "私人资料"
  );
}

function normalizePrivateKnowledgeText(text) {
  return String(text || "")
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{4,}/g, "\n\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim()
    .slice(0, 16000);
}

async function ensurePrivateKnowledgeOcrWorker() {
  if (privateKnowledgeWorker) return privateKnowledgeWorker;
  const Tesseract = await ensureTesseract();
  try {
    privateKnowledgeWorker = await Tesseract.createWorker("eng+chi_sim", 1, { logger: () => {} });
  } catch {
    privateKnowledgeWorker = await Tesseract.createWorker("eng", 1, { logger: () => {} });
  }
  await privateKnowledgeWorker.setParameters({
    preserve_interword_spaces: "1",
    user_defined_dpi: "220",
  });
  return privateKnowledgeWorker;
}

async function extractPrivatePdfPageText(page, worker) {
  const content = await page.getTextContent({
    includeMarkedContent: false,
    disableNormalization: false,
  });
  const embedded = normalizePrivateKnowledgeText(
    (content.items || [])
      .map((item) => item.str || "")
      .join(" ")
      .replace(/\s+/g, " "),
  );
  if ((embedded.match(/[A-Za-z]/g) || []).length >= 30 || (embedded.match(/[\u3400-\u9fff]/g) || []).length >= 20) {
    return embedded;
  }
  const base = page.getViewport({ scale: 1 });
  const scale = Math.min(2, Math.max(1.25, 1800 / Math.max(base.width, base.height)));
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  const context = canvas.getContext("2d", { alpha: false });
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvasContext: context, viewport }).promise;
  const result = await worker.recognize(canvas);
  canvas.width = 0;
  canvas.height = 0;
  const text = normalizePrivateKnowledgeText(result?.data?.text || "");
  return text;
}

async function processPrivateKnowledgeSource(sourceId) {
  if (state.privateKnowledgeBusyId) return;
  await loadPrivateKnowledgeSources();
  const source = state.privateSources.find((item) => item.id === sourceId);
  if (!source) return;
  const fileRecord = await privateKnowledgeDbRequest(
    PRIVATE_KNOWLEDGE_FILE_STORE,
    "readonly",
    (store) => store.get(sourceId),
  );
  if (!fileRecord?.blob) {
    source.status = "error";
    source.error = "原始文件不在本机，请重新导入。";
    await savePrivateKnowledgeSource(source);
    refreshPrivateKnowledgePanel();
    return;
  }
  state.privateKnowledgeBusyId = sourceId;
  source.status = "processing";
  source.error = "";
  source.updatedAt = Date.now();
  await savePrivateKnowledgeSource(source);
  refreshPrivateKnowledgePanel();
  try {
    if (source.kind === "pdf") {
      const pdfjs = await ensurePdfJs();
      const pdf = await pdfjs.getDocument({
        data: new Uint8Array(await fileRecord.blob.arrayBuffer()),
        cMapUrl: new URL("./vendor/pdfjs/cmaps/", import.meta.url).href,
        cMapPacked: true,
        standardFontDataUrl: new URL("./vendor/pdfjs/standard_fonts/", import.meta.url).href,
        isEvalSupported: false,
        useSystemFonts: true,
      }).promise;
      source.pageCount = pdf.numPages;
      const existingPages = (await loadPrivateKnowledgePages())
        .filter((page) => page.sourceId === sourceId)
        .map((page) => Number(page.page));
      const indexed = new Set(existingPages);
      const worker = await ensurePrivateKnowledgeOcrWorker();
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
        if (privateKnowledgeStopId === sourceId) {
          source.status = "paused";
          break;
        }
        if (!indexed.has(pageNumber)) {
          const page = await pdf.getPage(pageNumber);
          const text = await extractPrivatePdfPageText(page, worker);
          if (text) {
            await savePrivateKnowledgePage({
              id: `${sourceId}:${pageNumber}`,
              sourceId,
              page: pageNumber,
              text,
              updatedAt: Date.now(),
            });
            indexed.add(pageNumber);
          }
        }
        source.indexedPages = indexed.size;
        source.progress = Math.round((pageNumber / pdf.numPages) * 100);
        source.updatedAt = Date.now();
        if (pageNumber % 4 === 0 || pageNumber === pdf.numPages) {
          await savePrivateKnowledgeSource(source);
          refreshPrivateKnowledgePanel();
        }
        await new Promise((resolve) => window.setTimeout(resolve, 0));
      }
      if (source.status !== "paused") {
        source.status = "ready";
        source.progress = 100;
      }
    } else {
      const text = normalizePrivateKnowledgeText(await fileRecord.blob.text());
      const chunks = text
        .split(/\n\s*\n/)
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 2000);
      source.pageCount = chunks.length;
      for (let index = 0; index < chunks.length; index += 1) {
        if (privateKnowledgeStopId === sourceId) {
          source.status = "paused";
          break;
        }
        await savePrivateKnowledgePage({
          id: `${sourceId}:${index + 1}`,
          sourceId,
          page: index + 1,
          text: chunks[index],
          updatedAt: Date.now(),
        });
        source.indexedPages = index + 1;
        source.progress = Math.round(((index + 1) / Math.max(1, chunks.length)) * 100);
      }
      if (source.status !== "paused") {
        source.status = "ready";
        source.progress = 100;
      }
    }
  } catch (error) {
    const fallback = source.status === "processing" ? "error" : source.status;
    source.status = fallback;
    source.error = error.message || "私人资料处理失败。";
  } finally {
    privateKnowledgeStopId = "";
    state.privateKnowledgeBusyId = "";
    source.updatedAt = Date.now();
    await savePrivateKnowledgeSource(source);
    refreshPrivateKnowledgePanel();
    updateSettingsStorageUsage();
  }
}

async function importPrivateKnowledgeFiles(files) {
  const accepted = [...files].filter((file) =>
    /\.(?:pdf|txt|md)$/i.test(file.name) || /^(?:application\/pdf|text\/plain|text\/markdown)$/i.test(file.type),
  );
  if (!accepted.length) {
    showToast("请选择 PDF、TXT 或 Markdown 文件。", { icon: "i-upload" });
    return;
  }
  for (const file of accepted) {
    if (file.size > 80 * 1024 * 1024) {
      showToast(`${file.name} 超过 80MB，请先拆分文件。`, { icon: "i-x", duration: 5000 });
      continue;
    }
    const id = privateKnowledgeSourceId(file);
    await loadPrivateKnowledgeSources();
    let source = state.privateSources.find((item) => item.id === id);
    if (!source) {
      source = {
        id,
        ownerScope: storageScope,
        name: privateKnowledgeDefaultName(file.name),
        fileName: file.name,
        kind: /\.pdf$/i.test(file.name) || file.type === "application/pdf" ? "pdf" : "text",
        pageCount: 0,
        indexedPages: 0,
        progress: 0,
        status: "queued",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
      await savePrivateKnowledgeSource(source);
      await privateKnowledgeDbRequest(
        PRIVATE_KNOWLEDGE_FILE_STORE,
        "readwrite",
        (store) => store.put({ id, name: file.name, blob: file, updatedAt: Date.now() }),
      );
    }
    refreshPrivateKnowledgePanel();
    await processPrivateKnowledgeSource(id);
  }
}

function beginPrivateKnowledgeRename(sourceId) {
  const source = state.privateSources.find((item) => item.id === sourceId);
  if (!source) return;
  state.privateKnowledgeRenamingId = sourceId;
  refreshPrivateKnowledgePanel();
  requestAnimationFrame(() => {
    const input = document.querySelector("[data-private-rename-input]");
    input?.focus();
    input?.select();
  });
}

function cancelPrivateKnowledgeRename() {
  state.privateKnowledgeRenamingId = "";
  refreshPrivateKnowledgePanel();
}

async function savePrivateKnowledgeName(sourceId) {
  const source = state.privateSources.find((item) => item.id === sourceId);
  if (!source) return;
  const input = document.querySelector("[data-private-rename-input]");
  const name = String(input?.value || "").trim().replace(/\s+/g, " ").slice(0, 120);
  if (!name) {
    showToast("资料名不能为空。", { icon: "i-x", duration: 2200 });
    input?.focus();
    return;
  }
  source.name = name;
  source.updatedAt = Date.now();
  state.privateKnowledgeRenamingId = "";
  await savePrivateKnowledgeSource(source);
  refreshPrivateKnowledgePanel();
  showToast(`资料名已改为「${name}」`, { icon: "i-check", duration: 2200 });
}

async function deletePrivateKnowledgeSource(sourceId) {
  const source = state.privateSources.find((item) => item.id === sourceId);
  if (!source) return;
  if (state.privateKnowledgeBusyId === sourceId) {
    showToast("请先暂停索引，再删除这本私人资料。", { icon: "i-clock", duration: 2600 });
    return;
  }
  if (!window.confirm(`删除私人资料「${source.name}」及其本机索引？`)) return;
  const database = await openPrivateKnowledgeDb();
  await new Promise((resolve, reject) => {
    const transaction = database.transaction(
      [PRIVATE_KNOWLEDGE_SOURCE_STORE, PRIVATE_KNOWLEDGE_PAGE_STORE, PRIVATE_KNOWLEDGE_FILE_STORE],
      "readwrite",
    );
    transaction.objectStore(PRIVATE_KNOWLEDGE_SOURCE_STORE).delete(sourceId);
    transaction.objectStore(PRIVATE_KNOWLEDGE_FILE_STORE).delete(sourceId);
    const pages = transaction.objectStore(PRIVATE_KNOWLEDGE_PAGE_STORE);
    pages.index("sourceId").openCursor(IDBKeyRange.only(sourceId)).onsuccess = (event) => {
      const cursor = event.target.result;
      if (!cursor) return;
      cursor.delete();
      cursor.continue();
    };
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error || new Error("私人资料删除失败。"));
  });
  state.privateSources = state.privateSources.filter((item) => item.id !== sourceId);
  refreshPrivateKnowledgePanel();
  updateSettingsStorageUsage();
}

function privateKnowledgeTerms(data, query) {
  const forms = new Set(
    [
      query,
      data?.word,
      data?.morphology?.base,
      ...(data?.morphology?.candidates || []),
      data?.rootAnalysis?.base,
    ]
      .map((value) => String(value || "").toLowerCase().trim())
      .filter((value) => value.length >= 3),
  );
  return [...forms];
}

function privateKnowledgeSnippet(text, terms) {
  const source = String(text || "").replace(/\s+/g, " ").trim();
  const lower = source.toLowerCase();
  let index = -1;
  let matched = "";
  for (const term of terms) {
    const found = lower.indexOf(term);
    if (found >= 0 && (index < 0 || found < index)) {
      index = found;
      matched = term;
    }
  }
  if (index < 0) return "";
  const start = Math.max(0, index - 80);
  const end = Math.min(source.length, index + Math.max(220, matched.length + 170));
  return `${start > 0 ? "…" : ""}${source.slice(start, end)}${end < source.length ? "…" : ""}`;
}

function privateKnowledgeRootHints(text) {
  const source = String(text || "").replace(/\s+/g, " ");
  const hints = [];
  const seen = new Set();
  const pattern =
    /(?:^|[\s;；[])([A-Za-z][A-Za-z,\-\s]{0,22})\s*(?:\[[^\]]{0,28}\]\s*)?=\s*([^;；\]\n]{2,90})/g;
  let match;
  while ((match = pattern.exec(source)) && hints.length < 4) {
    const root = match[1].replace(/\s+/g, " ").trim();
    const meaning = match[2]
      .replace(/→.*$/, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!root || !meaning) continue;
    const key = `${root}=${meaning}`.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    hints.push({ root, meaning: meaning.slice(0, 70) });
  }
  return hints;
}

function privateKnowledgeExampleSentence(text, terms) {
  const source = String(text || "")
    .replace(/[▽▼▲△]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  for (const term of terms) {
    const escaped = escapeRegExp(term);
    const sentence = source.match(
      new RegExp(
        `(?:^|/\\s+|[.!?]\\s+)([A-Z][^.!?]{0,120}\\b${escaped}(?:s|ed|ing)?\\b[^.!?]{0,150}[.!?])`,
        "i",
      ),
    )?.[1];
    if (sentence) {
      return sentence
        .replace(/^.*?\s\/\s+(?=[A-Z])/, "")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 280);
    }
  }
  return "";
}

function privateKnowledgeReadableSummary(text, terms) {
  const source = String(text || "")
    .replace(/[▽▼▲△]/g, " ")
    .replace(/[{}[\]]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const lower = source.toLowerCase();
  const indexes = terms
    .map((term) => lower.indexOf(term))
    .filter((index) => index >= 0);
  const index = indexes.length ? Math.min(...indexes) : -1;
  if (index < 0) return source.slice(0, 220);
  const start = Math.max(0, index - 90);
  const end = Math.min(source.length, index + 220);
  return `${start > 0 ? "…" : ""}${source.slice(start, end)}${end < source.length ? "…" : ""}`;
}

function privateReferenceReadableMarkup(item) {
  return `
    ${
      item.rootHints?.length
        ? `<div class="private-reference-roots">
            <span>书中的词根线索</span>
            <div>${item.rootHints
              .map(
                (hint) =>
                  `<p><strong>${escapeHtml(hint.root)}</strong><span>${escapeHtml(hint.meaning)}</span></p>`,
              )
              .join("")}</div>
          </div>`
        : ""
    }
    ${
      !item.rootHints?.length && item.summary
        ? `<p class="private-reference-summary-copy">${escapeHtml(item.summary)}</p>`
        : ""
    }
    ${
      item.example
        ? `<p class="private-reference-example"><span>书中例句</span>${escapeHtml(item.example)}</p>`
        : ""
    }
    <details class="private-reference-raw">
      <summary>查看 OCR 原文</summary>
      <p>${escapeHtml(item.fullText || item.text)}</p>
    </details>
  `;
}

async function searchPrivateKnowledge(data, query) {
  const sources = await loadPrivateKnowledgeSources();
  const usable = sources.filter((source) => Number(source.indexedPages || 0) > 0);
  if (!usable.length) return [];
  const sourceMap = new Map(usable.map((source) => [source.id, source]));
  const terms = privateKnowledgeTerms(data, query);
  if (!terms.length) return [];
  const pages = await loadPrivateKnowledgePages();
  return pages
    .filter((page) => sourceMap.has(page.sourceId))
    .map((page) => {
      const lower = String(page.text || "").toLowerCase();
      const score = terms.reduce(
        (total, term) => total + (lower.includes(term) ? 1 + Math.min(4, lower.split(term).length - 1) : 0),
        0,
      );
      return { ...page, score };
    })
    .filter((page) => page.score > 0)
    .sort((left, right) => right.score - left.score || Number(left.page) - Number(right.page))
    .slice(0, 3)
    .map((page) => {
      const source = sourceMap.get(page.sourceId);
      const rawText = privateKnowledgeSnippet(page.text, terms);
      return {
        sourceId: page.sourceId,
        sourceName: source?.name || "私人资料",
        sourceKind: source?.kind || "text",
        page: page.page,
        pageLabel: source?.kind === "pdf" ? `PDF 第 ${page.page} 页` : `文档第 ${page.page} 段`,
        text: rawText,
        fullText: normalizePrivateKnowledgeText(page.text),
        rootHints: privateKnowledgeRootHints(rawText),
        example: privateKnowledgeExampleSentence(rawText, terms),
        summary: privateKnowledgeReadableSummary(rawText, terms),
      };
    })
    .filter((item) => item.text);
}

async function enrichDictionaryWithPrivateReferences(request, data, query) {
  const sources = await loadPrivateKnowledgeSources();
  if (!sources.some((source) => Number(source.indexedPages || 0) > 0)) return;
  request.privateReferenceLoading = true;
  renderDictionaryPanel();
  const references = await searchPrivateKnowledge(data, query);
  if (state.dictionary !== request) return;
  request.privateReferences = references;
  request.privateReferenceLoading = false;
  renderDictionaryPanel();
}

function privateKnowledgeReferenceMarkup() {
  const loading = Boolean(state.dictionary?.privateReferenceLoading);
  const references = state.dictionary?.privateReferences || [];
  if (!loading && !references.length) return "";
  return `
    <details class="englio-word-card private-reference-card">
      <summary class="englio-card-title private-reference-summary">
        <span>书中补充参考</span>
        <small>${loading ? "本机检索中" : `${references.length} 处 · 仅本机`}</small>
        <span class="englio-fold-mark" aria-hidden="true"></span>
      </summary>
      <div class="private-reference-body">
        <p class="private-reference-note">以下是书籍原文摘录，只作补充参考。上方原 AI 词形与词源分析保持原样。</p>
        ${
          loading
            ? `<p class="private-reference-empty">正在当前浏览器中检索私人资料…</p>`
            : references
                .map(
                  (item) => `
                    <article class="private-reference-item">
                      ${privateReferenceReadableMarkup(item)}
                      <div class="private-reference-actions">
                        <button type="button" data-action="preview-private-reference" data-private-source-id="${escapeHtml(item.sourceId)}" data-private-page="${item.page}">放大预览</button>
                        ${
                          item.sourceKind === "pdf"
                            ? `<button type="button" data-action="open-private-reference-page" data-private-source-id="${escapeHtml(item.sourceId)}" data-private-page="${item.page}">查找原页</button>`
                            : ""
                        }
                      </div>
                      <footer><span>来源书</span><strong>《${escapeHtml(item.sourceName)}》</strong><span>${escapeHtml(item.pageLabel || `第 ${item.page} 页`)}</span></footer>
                    </article>
                  `,
                )
                .join("")
        }
      </div>
    </details>
  `;
}

function cleanupPrivateReferencePreview() {
  privateReferenceRenderTask?.cancel?.();
  privateReferenceRenderTask = null;
  privateReferencePdf?.destroy?.();
  privateReferencePdf = null;
  if (privateReferencePreview?.sourceUrl) {
    URL.revokeObjectURL(privateReferencePreview.sourceUrl);
  }
  privateReferencePreview = null;
}

function closePrivateReferencePreview() {
  const dialog = document.querySelector("#private-reference-dialog");
  cleanupPrivateReferencePreview();
  if (dialog?.open) dialog.close();
}

function privateReferencePdfUrl(sourceId, pageNumber) {
  if (!privateReferencePreview?.sourceUrl) return "";
  return `${privateReferencePreview.sourceUrl}#page=${pageNumber}`;
}

async function openPrivateReferencePreview(sourceId, pageNumber, mode = "text") {
  const item = (state.dictionary?.privateReferences || []).find(
    (reference) =>
      reference.sourceId === sourceId && Number(reference.page) === Number(pageNumber),
  );
  const source = state.privateSources.find((entry) => entry.id === sourceId);
  if (!item || !source) {
    showToast("这条书摘已经失效，请重新查词。", { icon: "i-x" });
    return;
  }
  const dialog = document.querySelector("#private-reference-dialog");
  if (!dialog) return;
  privateReferenceRenderTask?.cancel?.();
  privateReferenceRenderTask = null;
  privateReferencePdf?.destroy?.();
  privateReferencePdf = null;
  if (privateReferencePreview?.sourceUrl) {
    URL.revokeObjectURL(privateReferencePreview.sourceUrl);
  }
  privateReferencePreview = {
    sourceId,
    page: Math.max(1, Number(pageNumber) || 1),
    source,
    item,
    mode,
    sourceUrl: "",
  };
  document.querySelector("#private-reference-word").textContent =
    state.dictionary?.data?.word || state.dictionary?.query || "";
  document.querySelector("#private-reference-source").textContent =
    `《${source.name}》 · ${item.pageLabel || `PDF 第 ${pageNumber} 页`}`;
  document.querySelector("#private-reference-text-content").innerHTML =
    privateReferenceReadableMarkup(item);
  if (!dialog.open) dialog.showModal();
  await showPrivateReferenceMode(mode);
}

async function showPrivateReferenceMode(mode) {
  if (!privateReferencePreview) return;
  privateReferencePreview.mode = mode === "page" ? "page" : "text";
  const textPanel = document.querySelector("#private-reference-text-panel");
  const pagePanel = document.querySelector("#private-reference-page-panel");
  const textButton = document.querySelector('[data-action="show-private-reference-text"]');
  const pageButton = document.querySelector('[data-action="show-private-reference-page"]');
  if (!textPanel || !pagePanel) return;
  const showPage = privateReferencePreview.mode === "page";
  textPanel.hidden = showPage;
  pagePanel.hidden = !showPage;
  textButton?.classList.toggle("is-active", !showPage);
  pageButton?.classList.toggle("is-active", showPage);
  pageButton?.toggleAttribute("disabled", privateReferencePreview.source.kind !== "pdf");
  if (showPage && privateReferencePreview.source.kind === "pdf") {
    await renderPrivateReferencePdfPage(privateReferencePreview.page);
  }
}

async function loadPrivateReferencePdf() {
  if (privateReferencePdf) return privateReferencePdf;
  const sourceId = privateReferencePreview?.sourceId;
  if (!sourceId) throw new Error("没有找到原书文件。");
  const fileRecord = await privateKnowledgeDbRequest(
    PRIVATE_KNOWLEDGE_FILE_STORE,
    "readonly",
    (store) => store.get(sourceId),
  );
  if (!fileRecord?.blob) throw new Error("原 PDF 不在当前浏览器，请重新导入。");
  if (!privateReferencePreview.sourceUrl) {
    privateReferencePreview.sourceUrl = URL.createObjectURL(fileRecord.blob);
  }
  const pdfjs = await ensurePdfJs();
  privateReferencePdf = await pdfjs.getDocument({
    data: new Uint8Array(await fileRecord.blob.arrayBuffer()),
    cMapUrl: new URL("./vendor/pdfjs/cmaps/", import.meta.url).href,
    cMapPacked: true,
    standardFontDataUrl: new URL("./vendor/pdfjs/standard_fonts/", import.meta.url).href,
    isEvalSupported: false,
    useSystemFonts: true,
  }).promise;
  return privateReferencePdf;
}

async function renderPrivateReferencePdfPage(pageNumber) {
  if (!privateReferencePreview || privateReferencePreview.source.kind !== "pdf") return;
  const canvas = document.querySelector("#private-reference-pdf-canvas");
  const loading = document.querySelector("#private-reference-pdf-status");
  const label = document.querySelector("#private-reference-page-label");
  if (!canvas || !loading || !label) return;
  const targetPage = Math.max(
    1,
    Math.min(Number(privateReferencePreview.source.pageCount) || pageNumber, Number(pageNumber) || 1),
  );
  privateReferencePreview.page = targetPage;
  label.textContent = `PDF 第 ${targetPage} 页`;
  loading.hidden = false;
  loading.textContent = `正在读取 PDF 第 ${targetPage} 页…`;
  try {
    const pdf = await loadPrivateReferencePdf();
    if (!privateReferencePreview) return;
    const page = await pdf.getPage(targetPage);
    const baseViewport = page.getViewport({ scale: 1 });
    const dialogWidth = Math.max(
      320,
      document.querySelector("#private-reference-dialog")?.clientWidth - 40 || 720,
    );
    const availableHeight = Math.max(320, window.innerHeight - 230);
    const scale = Math.max(
      0.8,
      Math.min(3.2, dialogWidth / baseViewport.width, availableHeight / baseViewport.height),
    );
    const viewport = page.getViewport({ scale });
    const outputScale = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.ceil(viewport.width * outputScale);
    canvas.height = Math.ceil(viewport.height * outputScale);
    canvas.style.width = `${Math.ceil(viewport.width)}px`;
    canvas.style.height = `${Math.ceil(viewport.height)}px`;
    const context = canvas.getContext("2d", { alpha: false });
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    privateReferenceRenderTask?.cancel?.();
    const renderOptions = {
      canvasContext: context,
      viewport,
    };
    if (outputScale !== 1) {
      renderOptions.transform = [outputScale, 0, 0, outputScale, 0, 0];
    }
    privateReferenceRenderTask = page.render(renderOptions);
    await privateReferenceRenderTask.promise;
    privateReferenceRenderTask = null;
    loading.hidden = true;
    const openButton = document.querySelector('[data-action="open-private-pdf-tab"]');
    if (openButton) {
      openButton.dataset.pdfUrl = privateReferencePdfUrl(
        privateReferencePreview.sourceId,
        targetPage,
      );
      openButton.hidden = !openButton.dataset.pdfUrl;
    }
    const previous = document.querySelector('[data-action="private-pdf-previous"]');
    const next = document.querySelector('[data-action="private-pdf-next"]');
    previous?.toggleAttribute("disabled", targetPage <= 1);
    next?.toggleAttribute(
      "disabled",
      targetPage >= (Number(privateReferencePreview.source.pageCount) || targetPage),
    );
  } catch (error) {
    loading.textContent = error?.message || "PDF 页面读取失败。";
    loading.hidden = false;
  }
}

function penPageKey() {
  return `${state.currentBook?.id || "unknown"}::${state.page}`;
}

function penPageStore() {
  return safeRead(STORAGE.penNotes, {}) || {};
}

function savePenPage() {
  if (!state.currentBook || !state.readingPenMode) return;
  const store = penPageStore();
  store[penPageKey()] = {
    strokes: penState.strokes,
    redoStrokes: penState.redoStrokes,
    aiNotes: penState.aiNotes,
    showAi: penState.showAi,
    updatedAt: Date.now(),
  };
  safeWrite(STORAGE.penNotes, store);
}

function loadPenPage() {
  const saved = penPageStore()[penPageKey()];
  penState.strokes = Array.isArray(saved?.strokes) ? saved.strokes : [];
  penState.redoStrokes = Array.isArray(saved?.redoStrokes) ? saved.redoStrokes : [];
  penState.aiNotes = Array.isArray(saved?.aiNotes) ? saved.aiNotes : [];
  penState.showAi = Boolean(saved?.showAi);
  penState.drawing = null;
  redrawPenCanvas();
  renderPenAiLayer();
  updatePenToolbarState();
}

function syncPenSurface() {
  const sheet = document.querySelector(".reader-sheet");
  const content = document.querySelector("#reader-content");
  const surface = document.querySelector("#pen-surface");
  const canvas = document.querySelector("#reader-pen-canvas");
  if (!sheet || !content || !surface || !canvas || !state.readingPenMode) return;
  const sheetRect = sheet.getBoundingClientRect();
  const contentRect = content.getBoundingClientRect();
  const width = Math.max(1, Math.round(contentRect.width));
  const height = Math.max(1, Math.round(contentRect.height));
  Object.assign(surface.style, {
    left: `${Math.round(contentRect.left - sheetRect.left)}px`,
    top: `${Math.round(contentRect.top - sheetRect.top)}px`,
    width: `${width}px`,
    height: `${height}px`,
  });
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  redrawPenCanvas();
  renderPenAiLayer();
}

function strokeBounds(stroke) {
  const points = stroke?.points || [];
  if (!points.length) return { x: 0, y: 0, width: 1, height: 1 };
  const xs = points.map((point) => Number(point[0]) || 0);
  const ys = points.map((point) => Number(point[1]) || 0);
  const pad = Math.max(2, Number(stroke.size) || 2);
  const x = Math.min(...xs) - pad;
  const y = Math.min(...ys) - pad;
  return {
    x: Math.max(0, x),
    y: Math.max(0, y),
    width: Math.max(1, Math.max(...xs) + pad - x),
    height: Math.max(1, Math.max(...ys) + pad - y),
  };
}

function drawPenStroke(context, stroke, scale = 1) {
  const points = stroke?.points || [];
  if (!points.length) return;
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";
  if (stroke.tool === "highlighter") {
    context.globalAlpha = 0.26;
    context.lineWidth = Math.max(14, Number(stroke.size || 3) * 5) * scale;
    context.strokeStyle = stroke.color;
  } else {
    context.globalAlpha = 1;
    context.lineWidth = Math.max(1, Number(stroke.size) || 3) * scale;
    context.strokeStyle = stroke.color || "#4b2d63";
  }
  const baseWidth = context.lineWidth;
  const pressureAware = stroke.tool !== "highlighter" && points.some((point) => typeof point[2] === "number");
  if (pressureAware && points.length > 1) {
    for (let index = 1; index < points.length; index += 1) {
      const previous = points[index - 1];
      const current = points[index];
      context.beginPath();
      context.lineWidth = baseWidth * (0.5 + Number(current[2] || 0.5) * 0.9);
      context.moveTo(previous[0] * scale, previous[1] * scale);
      context.lineTo(current[0] * scale, current[1] * scale);
      context.stroke();
    }
    context.restore();
    return;
  }
  context.beginPath();
  context.moveTo(points[0][0] * scale, points[0][1] * scale);
  if (points.length === 1) {
    context.lineTo(points[0][0] * scale + 0.1, points[0][1] * scale + 0.1);
  } else {
    for (let index = 1; index < points.length - 1; index += 1) {
      const current = points[index];
      const next = points[index + 1];
      context.quadraticCurveTo(
        current[0] * scale,
        current[1] * scale,
        ((current[0] + next[0]) / 2) * scale,
        ((current[1] + next[1]) / 2) * scale,
      );
    }
    const last = points[points.length - 1];
    context.lineTo(last[0] * scale, last[1] * scale);
  }
  context.stroke();
  context.restore();
}

function redrawPenCanvas() {
  const canvas = document.querySelector("#reader-pen-canvas");
  if (!canvas) return;
  const context = canvas.getContext("2d");
  if (!context) return;
  context.setTransform(1, 0, 0, 1, 0, 0);
  context.clearRect(0, 0, canvas.width, canvas.height);
  const scale = canvas.clientWidth ? canvas.width / canvas.clientWidth : 1;
  const hidden = new Set(
    penState.showAi
      ? penState.aiNotes.flatMap((note) => note.strokeIds || [])
      : [],
  );
  for (const stroke of penState.strokes) {
    if (hidden.has(stroke.id)) continue;
    drawPenStroke(context, stroke, scale);
  }
  if (penState.drawing) drawPenStroke(context, penState.drawing, scale);
}

function renderPenAiLayer() {
  const layer = document.querySelector("#pen-ai-note-layer");
  if (!layer) return;
  if (!penState.showAi || !penState.aiNotes.length) {
    layer.replaceChildren();
    return;
  }
  layer.innerHTML = penState.aiNotes
    .map((note, noteIndex) => {
      if (note.type === "arrow") {
        const dx = note.x2 - note.x1;
        const dy = note.y2 - note.y1;
        const length = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        return `<span class="pen-clean-arrow" style="--clean-color:${escapeHtml(note.color || "#4b2d63")};--clean-width:${Math.max(2.5, note.width || 3)}px;left:${note.x1}px;top:${note.y1}px;width:${length}px;transform:rotate(${angle}deg)"><i></i></span>`;
      }
      if (note.type === "line") {
        const dx = note.x2 - note.x1;
        const dy = note.y2 - note.y1;
        const length = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx) * (180 / Math.PI);
        const centerX = (note.x1 + note.x2) / 2;
        const centerY = (note.y1 + note.y2) / 2;
        return `<span class="pen-clean-line" style="--clean-color:${escapeHtml(note.color || "#f2ca54")};--clean-width:${Math.max(4.5, note.width || 4.5)}px;left:${centerX}px;top:${centerY}px;width:${length}px;transform:translate(-50%,-50%) rotate(${angle}deg)"></span>`;
      }
      const visualTop = Math.max(0, note.box.y + Math.max(0, (note.box.height - 16) / 2));
      return `<span class="pen-ai-note kind-${escapeHtml(note.kind || "annotation")}" data-pen-note-index="${noteIndex}" style="--pen-note-color:${escapeHtml(note.color || "#553463")};left:${Math.max(0, note.box.x)}px;top:${visualTop}px;max-width:${Math.max(80, note.box.width + 100)}px">${escapeHtml(note.text)}</span>`;
    })
    .join("");
}

function penHsvToHex(hue, saturation, value) {
  const h = ((Number(hue) % 360) + 360) % 360;
  const s = Math.max(0, Math.min(1, Number(saturation) || 0));
  const v = Math.max(0, Math.min(1, Number(value) || 0));
  const chroma = v * s;
  const segment = h / 60;
  const x = chroma * (1 - Math.abs((segment % 2) - 1));
  let red = 0;
  let green = 0;
  let blue = 0;
  if (segment < 1) [red, green] = [chroma, x];
  else if (segment < 2) [red, green] = [x, chroma];
  else if (segment < 3) [green, blue] = [chroma, x];
  else if (segment < 4) [green, blue] = [x, chroma];
  else if (segment < 5) [red, blue] = [x, chroma];
  else [red, blue] = [chroma, x];
  const match = v - chroma;
  return `#${[red, green, blue]
    .map((channel) => Math.round((channel + match) * 255).toString(16).padStart(2, "0"))
    .join("")}`;
}

function penHexToHsv(color) {
  const match = /^#([0-9a-f]{6})$/i.exec(String(color || ""));
  if (!match) return { hue: 276, saturation: 0.55, value: 0.5 };
  const value = Number.parseInt(match[1], 16);
  const red = ((value >> 16) & 255) / 255;
  const green = ((value >> 8) & 255) / 255;
  const blue = (value & 255) / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  let hue = 0;
  if (delta) {
    if (max === red) hue = 60 * (((green - blue) / delta) % 6);
    else if (max === green) hue = 60 * ((blue - red) / delta + 2);
    else hue = 60 * ((red - green) / delta + 4);
  }
  return {
    hue: (hue + 360) % 360,
    saturation: max ? delta / max : 0,
    value: max,
  };
}

function syncPenSpectrum() {
  const panel = document.querySelector("#pen-spectrum-popover");
  if (!panel) return;
  const hsv = penHexToHsv(penState.color);
  penState.spectrumHue = hsv.hue;
  penState.spectrumSaturation = hsv.saturation;
  penState.spectrumValue = hsv.value;
  const area = panel.querySelector("#pen-spectrum-area");
  const marker = panel.querySelector("#pen-spectrum-marker");
  const hue = panel.querySelector("#pen-spectrum-hue");
  const current = document.querySelector("#pen-spectrum-current");
  const value = panel.querySelector("#pen-spectrum-value");
  area?.style.setProperty("--pen-hue", `${hsv.hue}`);
  if (marker) {
    marker.style.left = `${hsv.saturation * 100}%`;
    marker.style.top = `${(1 - hsv.value) * 100}%`;
    marker.style.background = penState.color;
  }
  if (hue) hue.value = String(Math.round(hsv.hue));
  if (current) current.style.background = penState.color;
  if (value) value.textContent = penState.color.toUpperCase();
}

function syncPenSizePreview() {
  const preview = document.querySelector("#pen-size-preview i");
  const output = document.querySelector("#pen-size-value");
  const previewScale = Math.max(0.2, Math.min(1.5, Number(penState.size) / 8));
  if (preview) {
    preview.style.setProperty("--pen-preview-scale", String(previewScale));
    preview.style.background = penState.color;
  }
  if (output) output.textContent = String(penState.size);
}

function setPenNoteAdjustMode(active) {
  penState.adjustingNotes = Boolean(
    active && penState.aiNotes.some((note) => note.type === "text"),
  );
  document
    .querySelector("#pen-ai-note-layer")
    ?.classList.toggle("is-adjusting", penState.adjustingNotes);
  document.body.classList.toggle("pen-note-adjusting", penState.adjustingNotes);
  const button = document.querySelector('[data-action="pen-adjust-ai"]');
  if (button) {
    button.classList.toggle("is-active", penState.adjustingNotes);
    button.setAttribute("aria-pressed", String(penState.adjustingNotes));
  }
}

function openPenTextReview() {
  const panel = document.querySelector("#pen-text-review");
  const list = document.querySelector("#pen-text-review-list");
  if (!panel || !list) return;
  const entries = penState.aiNotes
    .map((note, index) => ({ note, index }))
    .filter(({ note }) => note.type === "text");
  if (!entries.length) {
    showToast("还没有可校对的手写文字。", { icon: "i-x", duration: 1800 });
    return;
  }
  list.innerHTML = entries
    .map(
      ({ note, index }, order) => `
        <label class="pen-text-review-row">
          <span>第 ${order + 1} 条</span>
          <input data-pen-note-index="${index}" maxlength="220" value="${escapeHtml(note.text || "")}" />
        </label>
      `,
    )
    .join("");
  panel.hidden = false;
  requestAnimationFrame(() => list.querySelector("input")?.focus());
}

function closePenTextReview() {
  const panel = document.querySelector("#pen-text-review");
  if (panel) panel.hidden = true;
}

function savePenTextReview() {
  const panel = document.querySelector("#pen-text-review");
  if (!panel) return;
  panel.querySelectorAll("[data-pen-note-index]").forEach((input) => {
    const index = Number(input.dataset.penNoteIndex);
    const note = penState.aiNotes[index];
    if (!note || note.type !== "text") return;
    const text = String(input.value || "").replace(/\s+/g, " ").trim();
    if (text) {
      note.text = text;
      note.kind = text.includes(" ") ? "phrase" : "word";
    } else {
      note.remove = true;
    }
  });
  penState.aiNotes = penState.aiNotes.filter((note) => !note.remove);
  renderPenAiLayer();
  updatePenToolbarState();
  savePenPage();
  closePenTextReview();
  showToast("识别文字已更新。", { icon: "i-check", duration: 1800 });
}

function updatePenToolbarState() {
  const toolbar = document.querySelector("#pen-toolbar");
  if (!toolbar) return;
  toolbar.querySelectorAll("[data-pen-tool]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.penTool === penState.tool);
  });
  toolbar.querySelectorAll("[data-pen-color]").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.penColor === penState.color);
  });
  const customColor = document.querySelector("#pen-custom-color");
  if (customColor) customColor.value = penState.color;
  const size = toolbar.querySelector("#pen-size");
  if (size) size.value = String(penState.size);
  syncPenSizePreview();
  syncPenSpectrum();
  const redo = toolbar.querySelector('[data-action="pen-redo"]');
  if (redo) redo.disabled = !penState.redoStrokes.length;
  const shortcutActions = {
    "pen-undo": "undo",
    "pen-redo": "redo",
    "pen-clear": "clear",
    "pen-save": "save",
    "pen-ai-recognize": "ai",
    "pen-exit": "exit",
  };
  for (const [action, shortcutAction] of Object.entries(shortcutActions)) {
    const control = toolbar.querySelector(`[data-action="${action}"]`);
    const shortcut = state.penShortcuts[shortcutAction];
    if (!control || !shortcut) continue;
    control.setAttribute("aria-keyshortcuts", shortcut);
    control.title = `${PEN_SHORTCUT_LABELS[shortcutAction]}（${formatShortcutLabel(shortcut)}）`;
  }
  const hasVisibleAiNotes = Boolean(penState.showAi && penState.aiNotes.length);
  const reject = toolbar.querySelector('[data-action="pen-reject-ai"]');
  if (reject) reject.hidden = !hasVisibleAiNotes;
  const editText = toolbar.querySelector('[data-action="pen-edit-ai"]');
  if (editText) {
    editText.hidden = !hasVisibleAiNotes || !penState.aiNotes.some((note) => note.type === "text");
  }
  const adjustText = toolbar.querySelector('[data-action="pen-adjust-ai"]');
  if (adjustText) {
    adjustText.hidden = !hasVisibleAiNotes || !penState.aiNotes.some((note) => note.type === "text");
  }
  if (!hasVisibleAiNotes && penState.adjustingNotes) setPenNoteAdjustMode(false);
}

function setPenMode(active) {
  if (active && !document.querySelector("#reader-content")) return;
  if (!active) savePenPage();
  state.readingPenMode = Boolean(active);
  document.body.classList.toggle("pen-mode", state.readingPenMode);
  const surface = document.querySelector("#pen-surface");
  const toolbar = document.querySelector("#pen-toolbar");
  const spectrum = document.querySelector("#pen-spectrum-popover");
  const spectrumButton = document.querySelector('[data-action="toggle-pen-spectrum"]');
  const entry = document.querySelector(".reader-pen-mode-button");
  if (surface) surface.hidden = !state.readingPenMode;
  if (toolbar) toolbar.hidden = !state.readingPenMode;
  if (!state.readingPenMode) {
    if (spectrum) spectrum.hidden = true;
    closePenTextReview();
    setPenNoteAdjustMode(false);
    spectrumButton?.setAttribute("aria-expanded", "false");
  }
  if (entry) {
    entry.classList.toggle("is-active", state.readingPenMode);
    entry.setAttribute("aria-pressed", String(state.readingPenMode));
    const label = entry.querySelector("span");
    if (label) label.textContent = state.readingPenMode ? "退出手写" : "平板手写";
  }
  if (state.readingPenMode) {
    loadPenPage();
    requestAnimationFrame(() => {
      syncPenSurface();
      initPenCanvasEvents();
      const reader = document.querySelector(".reader-layout");
      reader?.scrollIntoView({ behavior: state.reduceMotion ? "auto" : "smooth", block: "start" });
    });
  }
}

function penPoint(event) {
  const canvas = document.querySelector("#reader-pen-canvas");
  const rect = canvas?.getBoundingClientRect();
  const pressure =
    event.pointerType === "pen"
      ? Math.max(0.15, Math.min(1, Number(event.pressure) || 0.45))
      : 0.8;
  return [
    Math.max(0, Math.round((event.clientX - (rect?.left || 0)) * 10) / 10),
    Math.max(0, Math.round((event.clientY - (rect?.top || 0)) * 10) / 10),
    Math.round(pressure * 100) / 100,
  ];
}

function erasePenAt(point) {
  const radius = Math.max(12, penState.size * 4);
  const next = penState.strokes.filter((stroke) =>
    !(stroke.points || []).some(([x, y]) => Math.hypot(x - point[0], y - point[1]) <= radius),
  );
  if (next.length === penState.strokes.length) return;
  penState.strokes = next;
  penState.redoStrokes = [];
  penState.aiNotes = [];
  penState.showAi = false;
  redrawPenCanvas();
  renderPenAiLayer();
  updatePenToolbarState();
}

function refreshPenAfterHistoryChange() {
  penState.aiNotes = [];
  penState.showAi = false;
  redrawPenCanvas();
  renderPenAiLayer();
  updatePenToolbarState();
  savePenPage();
}

function undoPenStroke() {
  const stroke = penState.strokes.pop();
  if (!stroke) {
    showToast("没有可撤销的笔迹。", { icon: "i-x", duration: 1600 });
    return;
  }
  penState.redoStrokes.push(stroke);
  refreshPenAfterHistoryChange();
}

function redoPenStroke() {
  const stroke = penState.redoStrokes.pop();
  if (!stroke) {
    showToast("没有可重做的笔迹。", { icon: "i-x", duration: 1600 });
    return;
  }
  penState.strokes.push(stroke);
  refreshPenAfterHistoryChange();
}

function initPenCanvasEvents() {
  const canvas = document.querySelector("#reader-pen-canvas");
  if (!canvas || canvas.dataset.penBound === "1") return;
  canvas.dataset.penBound = "1";
  const spectrumArea = document.querySelector("#pen-spectrum-area");
  if (spectrumArea && spectrumArea.dataset.penBound !== "1") {
    spectrumArea.dataset.penBound = "1";
    const applySpectrumPoint = (event) => {
      const rect = spectrumArea.getBoundingClientRect();
      const saturation = Math.max(0, Math.min(1, (event.clientX - rect.left) / Math.max(1, rect.width)));
      const value = Math.max(0, Math.min(1, 1 - (event.clientY - rect.top) / Math.max(1, rect.height)));
      penState.color = penHsvToHex(penState.spectrumHue, saturation, value);
      updatePenToolbarState();
    };
    spectrumArea.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      spectrumArea.setPointerCapture?.(event.pointerId);
      applySpectrumPoint(event);
    });
    spectrumArea.addEventListener("pointermove", (event) => {
      if (!event.buttons) return;
      event.preventDefault();
      applySpectrumPoint(event);
    });
  }
  const hue = document.querySelector("#pen-spectrum-hue");
  if (hue && hue.dataset.penBound !== "1") {
    hue.dataset.penBound = "1";
    hue.addEventListener("input", () => {
      const hsv = penHexToHsv(penState.color);
      penState.color = penHsvToHex(
        Number(hue.value) || 0,
        Math.max(0.38, hsv.saturation),
        Math.max(0.45, hsv.value),
      );
      updatePenToolbarState();
    });
  }
  const noteLayer = document.querySelector("#pen-ai-note-layer");
  if (noteLayer && noteLayer.dataset.penDragBound !== "1") {
    noteLayer.dataset.penDragBound = "1";
    let drag = null;
    noteLayer.addEventListener("pointerdown", (event) => {
      if (!penState.adjustingNotes) return;
      const element = event.target.closest(".pen-ai-note");
      if (!element) return;
      const note = penState.aiNotes[Number(element.dataset.penNoteIndex)];
      if (!note || note.type !== "text") return;
      event.preventDefault();
      event.stopPropagation();
      noteLayer.setPointerCapture?.(event.pointerId);
      drag = {
        pointerId: event.pointerId,
        element,
        note,
        startClientX: event.clientX,
        startClientY: event.clientY,
        startX: Number(note.box.x) || 0,
        startY: Number(note.box.y) || 0,
        startLeft: Number.parseFloat(element.style.left) || 0,
        startTop: Number.parseFloat(element.style.top) || 0,
      };
      element.classList.add("is-dragging");
    });
    noteLayer.addEventListener("pointermove", (event) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      event.preventDefault();
      const dx = event.clientX - drag.startClientX;
      const dy = event.clientY - drag.startClientY;
      drag.element.style.left = `${Math.max(0, drag.startLeft + dx)}px`;
      drag.element.style.top = `${Math.max(0, drag.startTop + dy)}px`;
    });
    const finishNoteDrag = (event) => {
      if (!drag || drag.pointerId !== event.pointerId) return;
      const dx = event.clientX - drag.startClientX;
      const dy = event.clientY - drag.startClientY;
      drag.note.box.x = Math.max(0, drag.startX + dx);
      drag.note.box.y = Math.max(0, drag.startY + dy);
      drag.element.classList.remove("is-dragging");
      drag = null;
      renderPenAiLayer();
      savePenPage();
    };
    noteLayer.addEventListener("pointerup", finishNoteDrag);
    noteLayer.addEventListener("pointercancel", finishNoteDrag);
  }
  let frame = 0;
  const scheduleDraw = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      redrawPenCanvas();
    });
  };
  canvas.addEventListener("pointerdown", (event) => {
    if (!state.readingPenMode) return;
    if (event.pointerType === "pen") {
      penState.penDetected = true;
      penState.lastPenAt = Date.now();
      const status = document.querySelector("#pen-input-status");
      if (status) status.textContent = event.pressure > 0 ? "Apple Pencil · 压感" : "Apple Pencil";
    }
    if (
      event.pointerType === "touch" &&
      penState.penDetected &&
      Date.now() - penState.lastPenAt < 1600
    ) {
      return;
    }
    if (event.pointerType !== "pen") {
      const status = document.querySelector("#pen-input-status");
      if (status) status.textContent = event.pointerType === "touch" ? "触控" : "鼠标";
    }
    event.preventDefault();
    try {
      canvas.setPointerCapture?.(event.pointerId);
    } catch {
      // Synthetic events and some embedded browsers do not expose an active pointer.
    }
    const point = penPoint(event);
    if (penState.tool === "eraser") {
      penState.drawing = null;
      erasePenAt(point);
      return;
    }
    penState.drawing = {
      id: `s-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      tool: penState.tool,
      color: penState.color,
      size: penState.size,
      points: [point],
      createdAt: Date.now(),
    };
    scheduleDraw();
  });
  canvas.addEventListener("pointermove", (event) => {
    if (!state.readingPenMode) return;
    const point = penPoint(event);
    if (penState.tool === "eraser" && event.buttons) {
      erasePenAt(point);
      return;
    }
    if (!penState.drawing) return;
    event.preventDefault();
    const samples =
      typeof event.getCoalescedEvents === "function"
        ? event.getCoalescedEvents()
        : [event];
    const points = samples.length ? samples.map(penPoint) : [point];
    penState.drawing.points.push(...points);
    scheduleDraw();
  });
  const finishStroke = () => {
    if (!penState.drawing) return;
    if (penState.drawing.points.length) {
      penState.strokes.push(penState.drawing);
      penState.redoStrokes = [];
    }
    penState.drawing = null;
    penState.aiNotes = [];
    penState.showAi = false;
    redrawPenCanvas();
    renderPenAiLayer();
    updatePenToolbarState();
    savePenPage();
  };
  canvas.addEventListener("pointerup", finishStroke);
  canvas.addEventListener("pointercancel", finishStroke);
  window.addEventListener("resize", () => {
    if (state.readingPenMode) syncPenSurface();
  }, { passive: true });
}

function clusterPenStrokes() {
  const candidates = penState.strokes
    .filter((stroke) => stroke.tool !== "highlighter")
    .map((stroke) => ({ stroke, box: strokeBounds(stroke) }))
    .sort((a, b) => (a.stroke.createdAt || 0) - (b.stroke.createdAt || 0));
  const overlaps = (a, b) => {
    const gap = 18;
    return !(
      a.x + a.width + gap < b.x ||
      b.x + b.width + gap < a.x ||
      a.y + a.height + gap < b.y ||
      b.y + b.height + gap < a.y
    );
  };
  const nearInSequence = (a, b) => {
    const gap = 24;
    return !(
      a.x + a.width + gap < b.x ||
      b.x + b.width + gap < a.x ||
      a.y + a.height + gap < b.y ||
      b.y + b.height + gap < a.y
    );
  };
  const groups = [];
  for (const candidate of candidates) {
    const current = groups[groups.length - 1];
    const lastStroke = current?.items?.[current.items.length - 1]?.stroke;
    const closeInTime =
      lastStroke && (candidate.stroke.createdAt || 0) - (lastStroke.createdAt || 0) < 650;
    const nearLastStroke =
      current && nearInSequence(current.items[current.items.length - 1].box, candidate.box);
    const touchesGroup =
      current &&
      current.items.some((item) => overlaps(item.box, candidate.box));
    if (current && ((closeInTime && nearLastStroke) || touchesGroup)) {
      current.items.push(candidate);
    } else {
      groups.push({ items: [candidate] });
    }
  }
  return groups
    .map((group) => group.items)
    .map((items) => {
      const xs = items.flatMap((item) => [item.box.x, item.box.x + item.box.width]);
      const ys = items.flatMap((item) => [item.box.y, item.box.y + item.box.height]);
      return {
        strokeIds: items.map((item) => item.stroke.id),
        box: {
          x: Math.min(...xs),
          y: Math.min(...ys),
          width: Math.max(...xs) - Math.min(...xs),
          height: Math.max(...ys) - Math.min(...ys),
        },
      };
    })
    .filter((cluster) => cluster.box.width > 4 && cluster.box.height > 4)
    .sort((a, b) => a.box.y - b.box.y || a.box.x - b.box.x);
}

function penStrokeMetrics(points) {
  const valid = (points || []).filter(
    (point) => Array.isArray(point) && Number.isFinite(Number(point[0])) && Number.isFinite(Number(point[1])),
  );
  if (valid.length < 2) return null;
  const start = valid[0];
  const end = valid[valid.length - 1];
  const distance = Math.hypot(end[0] - start[0], end[1] - start[1]);
  let pathLength = 0;
  for (let index = 1; index < valid.length; index += 1) {
    pathLength += Math.hypot(
      valid[index][0] - valid[index - 1][0],
      valid[index][1] - valid[index - 1][1],
    );
  }
  const denom = Math.max(1, distance);
  let maxDeviation = 0;
  for (const point of valid) {
    const cross = Math.abs(
      (end[0] - start[0]) * (start[1] - point[1]) -
        (start[0] - point[0]) * (end[1] - start[1]),
    );
    maxDeviation = Math.max(maxDeviation, cross / denom);
  }
  return {
    start,
    end,
    distance,
    pathLength,
    straightness: distance / Math.max(1, pathLength),
    maxDeviation,
    angle: Math.atan2(end[1] - start[1], end[0] - start[0]),
  };
}

function strictPenLineMetrics(stroke) {
  const metrics = penStrokeMetrics(stroke?.points);
  if (!metrics) return null;
  const size = Math.max(1, Number(stroke.size) || 3);
  const straightnessFloor = stroke.tool === "highlighter" ? 0.9 : 0.955;
  const deviationLimit = stroke.tool === "highlighter" ? Math.max(5, size * 1.8) : Math.max(3.8, size * 1.15);
  if (metrics.straightness < straightnessFloor || metrics.maxDeviation > deviationLimit) return null;
  return metrics;
}

function penColorIsYellow(color) {
  const match = /^#([0-9a-f]{6})$/i.exec(String(color || ""));
  if (!match) return false;
  const value = Number.parseInt(match[1], 16);
  const red = (value >> 16) & 255;
  const green = (value >> 8) & 255;
  const blue = value & 255;
  return red > 175 && green > 130 && blue < 150 && red - blue > 70;
}

function cleanPenStrokeWidth(stroke, type = "line") {
  if (stroke?.tool === "highlighter") return type === "line" ? 5 : 3;
  const size = Math.max(1, Number(stroke?.size) || 3);
  return type === "line" ? Math.max(4.5, size + 1.8) : Math.max(2.5, size);
}

function readerWordRectsRelativeTo(surfaceRect) {
  const words = [];
  const pattern = /[A-Za-z]+(?:['’-][A-Za-z]+)*/g;
  for (const paragraph of document.querySelectorAll(".reader-paragraph")) {
    const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      const text = node.nodeValue || "";
      pattern.lastIndex = 0;
      let match;
      while ((match = pattern.exec(text))) {
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const rect = range.getBoundingClientRect();
        if (rect.width > 1 && rect.height > 1) {
          words.push({
            paragraph,
            left: rect.left - surfaceRect.left,
            right: rect.right - surfaceRect.left,
            top: rect.top - surfaceRect.top,
            bottom: rect.bottom - surfaceRect.top,
            width: rect.width,
            height: rect.height,
          });
        }
      }
      node = walker.nextNode();
    }
  }
  return words;
}

function snapPenSeparatorToWordGap(note) {
  if (!note || note.type !== "line" || !note.x1 || !note.x2) return note;
  const dx = Number(note.x2) - Number(note.x1);
  const dy = Number(note.y2) - Number(note.y1);
  const length = Math.hypot(dx, dy);
  if (length < 14) return note;
  const angle = Math.abs((Math.atan2(dy, dx) * 180) / Math.PI) % 180;
  if (angle <= 16 || angle >= 164) return note;

  const surface = document.querySelector("#pen-surface");
  const surfaceRect = surface?.getBoundingClientRect();
  if (!surfaceRect) return note;
  const tokens = readerWordRectsRelativeTo(surfaceRect);
  if (tokens.length < 2) return note;

  const midpoint = {
    x: (Number(note.x1) + Number(note.x2)) / 2,
    y: (Number(note.y1) + Number(note.y2)) / 2,
  };
  const candidates = [];
  for (let index = 1; index < tokens.length; index += 1) {
    const leftWord = tokens[index - 1];
    const rightWord = tokens[index];
    if (leftWord.paragraph !== rightWord.paragraph) continue;
    const gap = rightWord.left - leftWord.right;
    if (gap < -3 || gap > 80) continue;
    const centerY = (leftWord.top + leftWord.bottom + rightWord.top + rightWord.bottom) / 4;
    const tokenHeight = Math.max(leftWord.height, rightWord.height);
    if (Math.abs(midpoint.y - centerY) > Math.max(38, tokenHeight * 2.2)) continue;
    const gapCenter = (leftWord.right + rightWord.left) / 2;
    if (Math.abs(midpoint.x - gapCenter) > Math.max(68, tokenHeight * 4.2)) continue;
    candidates.push({ centerX: gapCenter, centerY, tokenHeight, gapWidth: gap });
  }
  candidates.sort((a, b) => {
    const scoreA =
      Math.abs(midpoint.x - a.centerX) + Math.abs(midpoint.y - a.centerY) * 0.35;
    const scoreB =
      Math.abs(midpoint.x - b.centerX) + Math.abs(midpoint.y - b.centerY) * 0.35;
    return scoreA - scoreB;
  });
  const target = candidates[0];
  if (!target) return note;
  const signX = dx >= 0 ? 1 : -1;
  const signY = dy >= 0 ? 1 : -1;
  const separatorHeight = Math.max(18, Math.min(40, target.tokenHeight * 0.95));
  const separatorWidth = Math.max(
    4,
    Math.min(14, separatorHeight * 0.34, target.gapWidth * 0.72),
  );
  return {
    ...note,
    separator: true,
    x1: target.centerX - (separatorWidth / 2) * signX,
    y1: target.centerY - (separatorHeight / 2) * signY,
    x2: target.centerX + (separatorWidth / 2) * signX,
    y2: target.centerY + (separatorHeight / 2) * signY,
  };
}

function isSeparatorStroke(stroke, metrics = strictPenLineMetrics(stroke)) {
  if (!metrics) return false;
  const normalizedAngle = Math.abs((metrics.angle * 180) / Math.PI) % 180;
  const diagonal = normalizedAngle >= 10 && normalizedAngle <= 80;
  const horizontal = normalizedAngle <= 12 || normalizedAngle >= 168;
  const yellowSlash = penColorIsYellow(stroke.color) && metrics.distance >= 30;
  if (stroke.tool === "highlighter") {
    return (diagonal && metrics.distance >= 18) || (horizontal && metrics.distance >= 42);
  }
  return (diagonal && metrics.distance >= 16) || (horizontal && metrics.distance >= 42) || yellowSlash;
}

function singleStrokeArrowGeometry(stroke) {
  const points = stroke?.points || [];
  if (points.length < 6) return null;
  const whole = strictPenLineMetrics(stroke);
  if (whole) return null;
  for (const fraction of [0.7, 0.76, 0.82, 0.88]) {
    const cut = Math.max(4, Math.min(points.length - 2, Math.round(points.length * fraction)));
    const shaftPoints = points.slice(0, cut + 1);
    const shaft = penStrokeMetrics(shaftPoints);
    if (!shaft || shaft.distance < 38 || shaft.straightness < 0.95 || shaft.maxDeviation > 5.5) continue;
    const tip = points.slice(cut).reduce((best, point) => {
      const bestDistance = Math.hypot(best[0] - shaft.start[0], best[1] - shaft.start[1]);
      const pointDistance = Math.hypot(point[0] - shaft.start[0], point[1] - shaft.start[1]);
      return pointDistance > bestDistance ? point : best;
    }, points[cut]);
    const tailLength = Math.hypot(tip[0] - shaft.end[0], tip[1] - shaft.end[1]);
    if (tailLength < 6 || tailLength > shaft.distance * 0.38) continue;
    const tipAngle = Math.atan2(tip[1] - shaft.end[1], tip[0] - shaft.end[0]);
    const delta = Math.abs(Math.atan2(Math.sin(tipAngle - shaft.angle), Math.cos(tipAngle - shaft.angle)));
    if (delta < 0.38 || delta > 2.3) continue;
    return {
      type: "arrow",
      x1: shaft.start[0],
      y1: shaft.start[1],
      x2: tip[0],
      y2: tip[1],
      color: stroke.color || "#4b2d63",
      width: cleanPenStrokeWidth(stroke, "arrow"),
      strokeIds: [stroke.id],
      text: "arrow",
    };
  }
  return null;
}

function attachedArrowHeadIds(stem, strokes, stemMetrics) {
  const endpoint = stemMetrics.end;
  const headIds = [];
  for (const other of strokes) {
    if (other.id === stem.id || other.tool === "highlighter" || (other.points || []).length < 2) continue;
    if (String(other.color || "").toLowerCase() !== String(stem.color || "").toLowerCase()) continue;
    const otherPoints = other.points;
    const nearStart = Math.hypot(otherPoints[0][0] - endpoint[0], otherPoints[0][1] - endpoint[1]);
    const nearEnd = Math.hypot(
      otherPoints.at(-1)[0] - endpoint[0],
      otherPoints.at(-1)[1] - endpoint[1],
    );
    if (Math.min(nearStart, nearEnd) > 22) continue;
    const otherMetrics = penStrokeMetrics(otherPoints);
    if (!otherMetrics || otherMetrics.distance < 5 || otherMetrics.distance > Math.max(38, stemMetrics.distance * 0.6)) {
      continue;
    }
    const delta = Math.abs(
      Math.atan2(
        Math.sin(otherMetrics.angle - stemMetrics.angle),
        Math.cos(otherMetrics.angle - stemMetrics.angle),
      ),
    );
    if (delta > 0.35 && delta < 2.8) headIds.push(other.id);
  }
  if (headIds.length >= 2) return headIds.slice(0, 2);
  return headIds.length === 1 && stemMetrics.distance >= 48 ? headIds : [];
}

function detectCleanGeometry(clusters) {
  const result = [];
  const used = new Set();
  for (const cluster of clusters) {
    const strokes = cluster.strokeIds
      .map((id) => penState.strokes.find((stroke) => stroke.id === id))
      .filter(Boolean);
    if (!strokes.length) continue;

    if (strokes.length === 1) {
      const stroke = strokes[0];
      const arrow = singleStrokeArrowGeometry(stroke);
      if (arrow) {
        result.push(arrow);
        used.add(stroke.id);
        continue;
      }
      const metrics = strictPenLineMetrics(stroke);
      if (isSeparatorStroke(stroke, metrics)) {
        result.push(snapPenSeparatorToWordGap({
          type: "line",
          x1: metrics.start[0],
          y1: metrics.start[1],
          x2: metrics.end[0],
          y2: metrics.end[1],
          color: stroke.color || "#f2ca54",
          width: cleanPenStrokeWidth(stroke, "line"),
          strokeIds: [stroke.id],
          text: "line",
        }));
        used.add(stroke.id);
      }
      continue;
    }

    const stems = strokes
      .map((stroke) => ({ stroke, metrics: strictPenLineMetrics(stroke) }))
      .filter((item) => item.metrics && item.metrics.distance >= 42)
      .sort((a, b) => b.metrics.distance - a.metrics.distance);
    for (const item of stems) {
      if (used.has(item.stroke.id)) continue;
      const headIds = attachedArrowHeadIds(item.stroke, strokes, item.metrics);
      if (!headIds.length) continue;
      result.push({
        type: "arrow",
        x1: item.metrics.start[0],
        y1: item.metrics.start[1],
        x2: item.metrics.end[0],
        y2: item.metrics.end[1],
        color: item.stroke.color || "#4b2d63",
        width: cleanPenStrokeWidth(item.stroke, "arrow"),
        strokeIds: [item.stroke.id, ...headIds],
        text: "arrow",
      });
      used.add(item.stroke.id);
      headIds.forEach((id) => used.add(id));
      break;
    }

    const remaining = strokes.filter((stroke) => !used.has(stroke.id));
    if (remaining.length !== strokes.length) continue;
    const longSeparator = stems.find(
      (item) => {
        if (!isSeparatorStroke(item.stroke, item.metrics)) return false;
        const angle = Math.abs((item.metrics.angle * 180) / Math.PI) % 180;
        const horizontal = angle <= 12 || angle >= 168;
        return (
          penColorIsYellow(item.stroke.color) ||
          item.metrics.distance >= 82 ||
          (horizontal && item.metrics.distance >= 48)
        );
      },
    );
    if (!longSeparator) continue;
    result.push(snapPenSeparatorToWordGap({
      type: "line",
      x1: longSeparator.metrics.start[0],
      y1: longSeparator.metrics.start[1],
      x2: longSeparator.metrics.end[0],
      y2: longSeparator.metrics.end[1],
      color: longSeparator.stroke.color || "#f2ca54",
      width: cleanPenStrokeWidth(longSeparator.stroke, "line"),
      strokeIds: [longSeparator.stroke.id],
      text: "line",
    }));
    used.add(longSeparator.stroke.id);
  }
  for (const stroke of penState.strokes.filter((item) => item.tool === "highlighter")) {
    if (used.has(stroke.id)) continue;
    const metrics = strictPenLineMetrics(stroke);
    if (!isSeparatorStroke(stroke, metrics) || metrics.distance > 180) continue;
    result.push(snapPenSeparatorToWordGap({
      type: "line",
      x1: metrics.start[0],
      y1: metrics.start[1],
      x2: metrics.end[0],
      y2: metrics.end[1],
      color: stroke.color || "#f2ca54",
      width: cleanPenStrokeWidth(stroke, "line"),
      strokeIds: [stroke.id],
      text: "line",
    }));
    used.add(stroke.id);
  }
  return result;
}

function textClustersAfterGeometry(clusters, geometry) {
  const geometryIds = new Set(geometry.flatMap((item) => item.strokeIds || []));
  return clusters
    .map((cluster) => {
      const strokes = cluster.strokeIds
        .filter((id) => !geometryIds.has(id))
        .map((id) => penState.strokes.find((stroke) => stroke.id === id))
        .filter(Boolean);
      if (!strokes.length) return null;
      const boxes = strokes.map(strokeBounds);
      const x = Math.min(...boxes.map((box) => box.x));
      const y = Math.min(...boxes.map((box) => box.y));
      const right = Math.max(...boxes.map((box) => box.x + box.width));
      const bottom = Math.max(...boxes.map((box) => box.y + box.height));
      return {
        strokeIds: strokes.map((stroke) => stroke.id),
        box: { x, y, width: right - x, height: bottom - y },
        color: strokes[0]?.color || "#4b2d63",
      };
    })
    .filter((cluster) => cluster && cluster.box.width > 4 && cluster.box.height > 4)
    .sort((a, b) => a.box.y - b.box.y || a.box.x - b.box.x);
}

function handwritingCanvasElement(options = {}) {
  const main = document.querySelector("#reader-pen-canvas");
  if (!main) return null;
  const canvas = document.createElement("canvas");
  canvas.width = main.width;
  canvas.height = main.height;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  const scale = main.clientWidth ? main.width / main.clientWidth : 1;
  penState.strokes
    .filter((stroke) => stroke.tool !== "highlighter")
    .forEach((stroke) =>
      drawPenStroke(
        context,
        options.monochrome ? { ...stroke, color: "#111111" } : stroke,
        scale,
      ),
    );
  return canvas;
}

function handwritingImageDataUrl() {
  return handwritingCanvasElement()?.toDataURL("image/jpeg", 0.86) || "";
}

function handwritingClusterCanvas(cluster, options = {}) {
  const strokes = (cluster?.strokeIds || [])
    .map((id) => penState.strokes.find((stroke) => stroke.id === id))
    .filter(Boolean);
  if (!strokes.length) return null;
  const padding = Number(options.padding) || 18;
  const width = Math.max(24, cluster.box.width + padding * 2);
  const height = Math.max(24, cluster.box.height + padding * 2);
  const scale = Math.max(
    2,
    Math.min(5, 920 / Math.max(1, width), 300 / Math.max(1, height)),
  );
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(80, Math.round(width * scale));
  canvas.height = Math.max(50, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.translate(
    -(cluster.box.x - padding) * scale,
    -(cluster.box.y - padding) * scale,
  );
  for (const stroke of strokes) {
    drawPenStroke(
      context,
      options.monochrome === false ? stroke : { ...stroke, color: "#111111" },
      scale,
    );
  }
  return canvas;
}

function handwritingClusterDataUrl(cluster) {
  return handwritingClusterCanvas(cluster, { monochrome: true, padding: 24 })?.toDataURL("image/png") || "";
}

function handwritingContactSheetDataUrl(clusters) {
  if (!clusters.length) return "";
  const sheetWidth = 1200;
  const margin = 22;
  const labelWidth = 96;
  const availableWidth = sheetWidth - margin * 2 - labelWidth;
  const rows = clusters
    .map((cluster, index) => {
      const source = handwritingClusterCanvas(cluster, { monochrome: true, padding: 18 });
      if (!source) return null;
      const scale = Math.min(1, availableWidth / source.width, 170 / source.height);
      return {
        index,
        source,
        width: Math.max(60, Math.round(source.width * scale)),
        height: Math.max(46, Math.round(source.height * scale)),
      };
    })
    .filter(Boolean);
  if (!rows.length) return "";
  const sheetHeight = margin + rows.reduce((total, row) => total + row.height + 28, 0);
  const canvas = document.createElement("canvas");
  canvas.width = sheetWidth;
  canvas.height = Math.max(120, sheetHeight);
  const context = canvas.getContext("2d");
  if (!context) return "";
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  let y = margin;
  for (const row of rows) {
    context.fillStyle = "#ede5f1";
    context.fillRect(margin, y, labelWidth - 14, row.height);
    context.fillStyle = "#3f2b4b";
    context.font = '600 19px "Segoe UI", sans-serif';
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillText(`BOX ${row.index}`, margin + (labelWidth - 14) / 2, y + row.height / 2);
    context.drawImage(row.source, margin + labelWidth, y, row.width, row.height);
    context.strokeStyle = "#e8e0ec";
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(margin, y + row.height + 13.5);
    context.lineTo(sheetWidth - margin, y + row.height + 13.5);
    context.stroke();
    y += row.height + 28;
  }
  return canvas.toDataURL("image/jpeg", 0.9);
}

function handwritingCropDataUrl(box, options = {}) {
  const source = handwritingCanvasElement({ monochrome: Boolean(options.monochrome) });
  const main = document.querySelector("#reader-pen-canvas");
  if (!source || !main) return "";
  const scale = main.clientWidth ? main.width / main.clientWidth : 1;
  const padding = 10;
  const sx = Math.max(0, (box.x - padding) * scale);
  const sy = Math.max(0, (box.y - padding) * scale);
  const sw = Math.min(source.width - sx, (box.width + padding * 2) * scale);
  const sh = Math.min(source.height - sy, (box.height + padding * 2) * scale);
  if (sw < 2 || sh < 2) return "";
  const outputScale = Math.max(2, Math.min(4, 900 / Math.max(sw, sh)));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(80, Math.round(sw * outputScale));
  canvas.height = Math.max(44, Math.round(sh * outputScale));
  const context = canvas.getContext("2d");
  if (!context) return "";
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(source, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/png");
}

async function recognizePenTextLocally(clusters) {
  if (!clusters.length) return [];
  const Tesseract = await ensureTesseract();
  const worker = await Tesseract.createWorker("eng", 1, { logger: () => {} });
  const notes = [];
  try {
    await worker.setParameters({
      tessedit_pageseg_mode: "7",
      preserve_interword_spaces: "1",
      user_defined_dpi: "300",
    });
    for (const cluster of clusters) {
      const image = handwritingClusterDataUrl(cluster);
      if (!image) continue;
      const result = await worker.recognize(image);
      const text = String(result?.data?.text || "")
        .replace(/[|¦]/g, "I")
        .replace(/[“”]/g, '"')
        .replace(/\s+/g, " ")
        .trim();
      const confidence = Number(result?.data?.confidence || 0);
      if (text.length >= 1 && confidence >= 12) {
        notes.push({
          type: "text",
          kind: text.includes(" ") ? "phrase" : "word",
          text,
          box: cluster.box,
          color: cluster.color,
          strokeIds: cluster.strokeIds,
          source: "local-ocr",
        });
      }
    }
  } finally {
    await worker.terminate().catch(() => {});
  }
  return notes;
}

async function cleanPenNotes() {
  const allClusters = clusterPenStrokes();
  const geometry = detectCleanGeometry(allClusters);
  const clusters = textClustersAfterGeometry(allClusters, geometry);
  if (!clusters.length && !geometry.length) {
    showToast("还没有可整理的手写内容。", { icon: "i-highlight", duration: 2000 });
    return;
  }
  const button = document.querySelector('[data-action="pen-ai-recognize"]');
  if (button) button.disabled = true;
  let textNotes = [];
  try {
    if (clusters.length) {
      try {
        const response = await fetch("/api/ink-notes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            image: handwritingContactSheetDataUrl(clusters),
            boxes: clusters.map((cluster) => cluster.box),
            context: [...document.querySelectorAll(".reader-paragraph")]
              .map((paragraph) => paragraph.textContent.trim())
              .join("\n")
              .slice(0, 9000),
          }),
        });
        const payload = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(payload?.error || "AI 没有整理手写内容。");
        textNotes = (payload.notes || [])
          .map((note) => {
            const cluster = clusters[Number(note.boxIndex)];
            if (!cluster) return null;
            if (["arrow", "line"].includes(note.kind)) {
              const stroke =
                penState.strokes.find(
                  (item) => cluster.strokeIds.includes(item.id) && item.tool !== "highlighter",
                ) || penState.strokes.find((item) => cluster.strokeIds.includes(item.id));
              if (!stroke?.points?.length) return null;
              if (!strictPenLineMetrics(stroke) && !singleStrokeArrowGeometry(stroke)) return null;
              return {
                type: note.kind,
                x1: stroke.points[0][0],
                y1: stroke.points[0][1],
                x2: stroke.points.at(-1)[0],
                y2: stroke.points.at(-1)[1],
                color: stroke.color || "#4b2d63",
                width: cleanPenStrokeWidth(stroke, note.kind),
                strokeIds: cluster.strokeIds,
                text: note.kind,
              };
            }
            if (!note.text) return null;
            return {
              ...note,
              type: "text",
              box: cluster.box,
              color: cluster.color,
              strokeIds: cluster.strokeIds,
            };
          })
          .filter(Boolean);
      } catch (visionError) {
        try {
          textNotes = await recognizePenTextLocally(clusters);
          if (!textNotes.length) throw visionError;
          showToast("视觉 AI 不可用，已改用本地英文 OCR 整理。", {
            icon: "i-check",
            duration: 3600,
          });
        } catch {
          showToast(`${visionError.message} 已保留原始手写。`, { icon: "i-x", duration: 5000 });
        }
      }
    }
  } finally {
    if (button) button.disabled = false;
  }
  const aiGeometry = textNotes.filter((note) => ["arrow", "line"].includes(note.type));
  const aiText = textNotes.filter((note) => note.type === "text");
  if (!aiText.length && !geometry.length && !aiGeometry.length) return;
  const geometryKeys = new Set(geometry.flatMap((note) => note.strokeIds || []));
  penState.aiNotes = [
    ...geometry,
    ...aiGeometry.filter((note) => !(note.strokeIds || []).every((id) => geometryKeys.has(id))),
    ...aiText,
  ];
  penState.showAi = true;
  redrawPenCanvas();
  renderPenAiLayer();
  updatePenToolbarState();
  savePenPage();
  showToast(
    aiText.length
      ? `AI 已整理 ${aiText.length} 条手写笔记`
      : "几何标记已拉直；手写文字暂未识别",
    { icon: "i-spark", duration: 2600 },
  );
}

function updatePageTranslationButton() {
  const indices = currentPageTranslationIndices();
  const expanded =
    indices.length > 0 &&
    indices.every((index) => state.expandedTranslations.has(translationKey(index)));
  const text = state.pageTranslationBusy
    ? "正在翻译…"
    : expanded
      ? "收起本页译文"
      : "显示本页译文";
  const button = document.querySelector("[data-action=toggle-page-translation]");
  if (button) {
    const label = button.querySelector("span");
    if (label) label.textContent = text;
    button.setAttribute("aria-label", text);
    button.classList.toggle("is-busy", state.pageTranslationBusy);
  }
  const immersive = document.querySelector('[data-action="toggle-immersive-translation"]');
  if (immersive) {
    immersive.classList.toggle("is-active", state.immersiveTranslation);
    immersive.classList.toggle("is-busy", false);
    immersive.setAttribute("aria-pressed", String(state.immersiveTranslation));
  }
}

function storedProgressPercent(item) {
  if (!item) return 0;
  if (Number.isFinite(Number(item.percent))) {
    return Math.max(0, Math.min(100, Math.round(Number(item.percent))));
  }
  const page = Math.max(0, Number(item.page || 0));
  const total = Math.max(1, Number(item.totalPages || 1));
  return total > 1 ? Math.round((page / total) * 100) : 0;
}

function readableParagraphIndices() {
  return state.paragraphs
    .map((text, index) => ({ text: String(text || "").trim(), index }))
    .filter((item) => item.text && !isChapterHeading(item.text))
    .map((item) => item.index);
}

function readParagraphStats() {
  const indices = readableParagraphIndices();
  const read = indices.filter((index) => state.readParagraphs.has(index)).length;
  return { read, total: indices.length, percent: indices.length ? Math.round((read / indices.length) * 100) : 0 };
}

function computeReadingPercent() {
  return readParagraphStats().percent;
}

function resolveLastReadParagraph(saved, readParagraphs) {
  const stored = Number(saved?.lastReadParagraph);
  if (Number.isInteger(stored) && stored >= 0) return stored;
  const read = [...readParagraphs].filter((value) => Number.isInteger(value) && value >= 0);
  return read.length ? Math.max(...read) : null;
}

function nextUnreadParagraphAfter(anchorParagraph) {
  if (!Number.isInteger(anchorParagraph) || anchorParagraph < 0) return null;
  const start = state.visibleParagraphs.findIndex((index) => index > anchorParagraph);
  if (start < 0) return null;
  for (let position = start; position < state.visibleParagraphs.length; position += 1) {
    const index = state.visibleParagraphs[position];
    if (!state.readParagraphs.has(index) && !isChapterHeading(state.paragraphs[index] || "")) {
      return index;
    }
  }
  return null;
}

function loadReadParagraphs(bookId) {
  const stored = safeRead(STORAGE.readParagraphs, {});
  const values = Array.isArray(stored?.[bookId]) ? stored[bookId] : [];
  return new Set(values.map((value) => Number(value)).filter(Number.isInteger));
}

function persistReadParagraphs() {
  if (!state.currentBook) return;
  const stored = safeRead(STORAGE.readParagraphs, {});
  stored[state.currentBook.id] = [...state.readParagraphs].sort((a, b) => a - b);
  safeWrite(STORAGE.readParagraphs, stored);
}

function saveProgress() {
  if (!state.currentBook || state.readerLoading) return;
  const progress = safeRead(STORAGE.progress, {});
  progress[state.currentBook.id] = {
    bookId: state.currentBook.id,
    title: state.currentBook.title,
    titleZh: state.currentBook.titleZh || "",
    author: state.currentBook.author,
    source: state.currentBook.source || state.currentBook.reference || "",
    sourceUrl: state.currentBook.sourceUrl || "",
    kind: state.currentBook.kind || "",
    page: state.page,
    paragraph: currentPageParagraphIndices()[0] ?? 0,
    lastReadParagraph: Number.isInteger(state.lastReadParagraph) ? state.lastReadParagraph : null,
    lastViewedParagraph: currentPageParagraphIndices()[0] ?? 0,
    layout: 2,
    totalPages: state.totalPages,
    percent: state.readProgressPercent || 0,
    updatedAt: Date.now(),
  };
  safeWrite(STORAGE.progress, progress);
  if (state.currentBook.kind === "magazine") recordMagazineHistory(state.currentBook);
}

function goToPage(page) {
  if (!state.visibleParagraphs.length) return;
  const next = Math.max(0, Math.min(state.totalPages - 1, page));
  if (next === state.page) return;
  state.page = next;
  state.expandedTranslations.clear();
  renderReaderPage();
  prefetchCurrentPageTranslations();
  const sheet = document.querySelector(".reader-sheet");
  if (sheet) {
    const top = sheet.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({ top, behavior: "smooth" });
  }
}

function changeReaderFont(delta) {
  const current = Number(safeRead(STORAGE.readerSize, 21)) || 21;
  const next = Math.max(18, Math.min(28, current + delta));
  safeWrite(STORAGE.readerSize, next);
  const sheet = document.querySelector(".reader-sheet");
  if (sheet) {
    sheet.style.setProperty("--reader-size", `${next}px`);
    sheet.style.setProperty("--reader-size-mobile", `${Math.max(18, next - 1)}px`);
  }
  showToast(`正文字号 ${next.toFixed(1)} px`, { icon: "i-sliders", duration: 1600 });
}

function applyReaderPageWidth(value, options = {}) {
  const width = Math.max(58, Math.min(100, Number(value) || 100));
  state.readerPageWidth = width;
  document
    .querySelector(".reader-sheet")
    ?.style.setProperty("--reader-page-width", `${width}%`);
  const output = document.querySelector("#reader-page-width-value");
  if (output) output.textContent = `${width}%`;
  const range = document.querySelector("#reader-page-width");
  if (range) range.value = String(width);
  if (options.persist !== false) safeWrite(STORAGE.readerPageWidth, width);
  return width;
}

function beginReaderPageWidthDrag(target, event) {
  const control = target.closest?.(".reader-page-width-control");
  if (!control || readerPageWidthDrag) return;
  const range = control.querySelector("input");
  if (!range) return;
  event.preventDefault();
  const rect = control.getBoundingClientRect();
  const rangeRect = range.getBoundingClientRect();
  const clone = control.cloneNode(true);
  clone.classList.add("reader-page-width-floating");
  clone.removeAttribute("id");
  clone.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
  clone.style.width = `${rect.width}px`;
  clone.style.height = `${rect.height}px`;
  Object.assign(clone.style, {
    position: "fixed",
    zIndex: "9000",
    top: `${rect.top}px`,
    left: `${rect.left}px`,
    margin: "0",
    pointerEvents: "none",
  });
  document.body.append(clone);
  control.style.visibility = "hidden";
  document.body.classList.add("reader-page-width-adjusting");
  readerPageWidthDrag = {
    control,
    clone,
    rangeRect,
    min: Number(range.min) || 58,
    max: Number(range.max) || 100,
    step: Number(range.step) || 1,
  };
  updateReaderPageWidthDrag(event);
}

function updateReaderPageWidthDrag(event) {
  if (!readerPageWidthDrag) return;
  const { rangeRect, min, max, step, clone } = readerPageWidthDrag;
  const ratio = Math.max(
    0,
    Math.min(1, (event.clientX - rangeRect.left) / Math.max(1, rangeRect.width)),
  );
  const raw = min + ratio * (max - min);
  const value = Math.max(min, Math.min(max, Math.round(raw / step) * step));
  applyReaderPageWidth(value, { persist: false });
  const cloneRange = clone.querySelector("input");
  const cloneOutput = clone.querySelector("output");
  if (cloneRange) cloneRange.value = String(value);
  if (cloneOutput) cloneOutput.textContent = `${value}%`;
}

function endReaderPageWidthDrag() {
  if (!readerPageWidthDrag) return;
  const { control, clone } = readerPageWidthDrag;
  control.style.removeProperty("visibility");
  clone.remove();
  safeWrite(STORAGE.readerPageWidth, state.readerPageWidth);
  document.body.classList.remove("reader-page-width-adjusting");
  readerPageWidthDrag = null;
}

let noiseFilterTimer = 0;

function applyNoiseFilter(value, options = {}) {
  const anchor = currentPageParagraphIndices()[0] ?? 0;
  state.noiseFilter = Math.max(0, Math.min(100, Math.round(Number(value) || 0)));
  safeWrite(STORAGE.noiseFilter, state.noiseFilter);
  rebuildParagraphView();
  let position = state.visibleParagraphs.findIndex((index) => index >= anchor);
  if (position < 0) position = Math.max(0, state.visibleParagraphs.length - 1);
  state.page = Math.max(0, Math.min(state.totalPages - 1, Math.floor(position / PAGE_SIZE)));
  state.expandedTranslations.clear();
  updateNoiseFilterUi();
  if (options.render !== false) {
    renderReaderPage();
    prefetchCurrentPageTranslations();
  }
}

function updateNoiseFilterUi() {
  const popover = document.querySelector("#reader-filter-popover");
  if (!popover) return;
  const range = popover.querySelector("#noise-filter-range");
  if (range) range.value = String(state.noiseFilter);
  const strength = popover.querySelector(".reader-filter-head strong");
  if (strength) strength.textContent = `${state.noiseFilter}%`;
  const count = popover.querySelector(".reader-filter-count");
  if (count) {
    count.innerHTML = `已隐藏 <strong>${state.hiddenParagraphCount}</strong> 段 · 本页显示 ${currentPageParagraphIndices().length} 段`;
  }
  const button = document.querySelector("[data-action=toggle-noise-filter]");
  if (button) button.classList.toggle("has-filter", state.hiddenParagraphCount > 0);
}

/* Highlights */

const ADAPTATION_SCOPE_SEPARATOR = "::adaptation::";
const READING_ROUND_SEPARATOR = "::round::";

function canonicalBookIdFromScope(scopeId) {
  return String(scopeId || "")
    .split(READING_ROUND_SEPARATOR)[0]
    .split(ADAPTATION_SCOPE_SEPARATOR)[0];
}

function readingVariantFromScope(scopeId) {
  const parts = String(scopeId || "")
    .split(READING_ROUND_SEPARATOR)[0]
    .split(ADAPTATION_SCOPE_SEPARATOR);
  return parts.length > 1 ? parts[1] : "original";
}

function readingRoundFromScope(scopeId) {
  const parts = String(scopeId || "").split(READING_ROUND_SEPARATOR);
  return parts.length > 1 ? parts[1] : "r1";
}

function readingRoundConfig(bookId) {
  const canonical = canonicalBookIdFromScope(bookId);
  const stored = state.readingRounds?.[canonical];
  const sourceRounds =
    Array.isArray(stored?.rounds) && stored.rounds.length ? stored.rounds : [];
  const rounds = sourceRounds
    .map((round, index) => ({
      id: String(round?.id || `r${index + 1}`),
      number: Math.max(1, Number(round?.number) || index + 1),
      label: String(round?.label || `第${Math.max(1, Number(round?.number) || index + 1)}轮`),
      createdAt: Number(round?.createdAt) || 0,
    }))
    .filter((round, index, all) => all.findIndex((item) => item.id === round.id) === index);
  if (!rounds.length) {
    rounds.push({ id: "r1", number: 1, label: "第1轮", createdAt: 0 });
  }
  const active = rounds.some((round) => round.id === stored?.active)
    ? stored.active
    : rounds[rounds.length - 1].id;
  return { bookId: canonical, active, rounds };
}

function activeReadingRoundFor(bookId) {
  return readingRoundConfig(bookId);
}

function readingScopeFor(bookId, level = "original", roundId = "") {
  const canonical = canonicalBookIdFromScope(bookId);
  if (!canonical) return "";
  const config = activeReadingRoundFor(canonical);
  const round = String(roundId || readingRoundFromScope(bookId) || config.active);
  const base = level && level !== "original"
    ? `${canonical}${ADAPTATION_SCOPE_SEPARATOR}${level}`
    : canonical;
  return round && round !== "r1" ? `${base}${READING_ROUND_SEPARATOR}${round}` : base;
}

function currentReadingScope() {
  return state.currentBook
    ? readingScopeFor(state.currentBook.id, state.adaptation.level, activeReadingRoundFor(state.currentBook.id).active)
    : "";
}

function highlightFieldText(value) {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) {
    return value.map(highlightFieldText).filter(Boolean).join(" ").trim();
  }
  if (value && typeof value === "object") {
    return highlightFieldText(
      value.text || value.content || value.value || value.quote || value.note || "",
    );
  }
  return value === null || value === undefined ? "" : String(value).trim();
}

function normalizeHighlightRecord(item) {
  const record = item && typeof item === "object" ? item : { text: item };
  const ignoredFields = new Set([
    "id",
    "bookId",
    "book_id",
    "highlightId",
    "paragraph",
    "paragraphNumber",
    "page",
    "start",
    "end",
    "color",
    "kind",
    "createdAt",
    "created_at",
    "updatedAt",
    "timestamp",
    "note",
    "personNote",
    "comment",
    "annotation",
  ]);
  const genericText = Object.entries(record)
    .filter(([key]) => !ignoredFields.has(key))
    .map(([, value]) => highlightFieldText(value))
    .filter((value) => value.length >= 2 && !/^[a-z0-9_-]{18,}$/i.test(value))
    .sort((left, right) => right.length - left.length)[0];
  const candidates = [
    record.text,
    record.selectedText,
    record.selectionText,
    record.quote,
    record.quoteText,
    record.highlightText,
    record.anchorText,
    record.rangeText,
    record.originalText,
    record.content,
    record.value,
    record.snippet,
    record.term,
    record.word,
    record.selection,
    record.highlighted,
    record.quotedText,
    record.body,
    genericText,
  ];
  const selectedText = candidates.map(highlightFieldText).find(Boolean) || "";
  const note = highlightFieldText(
    record.personNote || record.noteText || record.comment || record.note || record.annotation,
  );
  const text = selectedText || note || "旧版笔记未保存划线文字";
  const createdAt = Math.max(
    0,
    Number(record.createdAt) || 0,
    Number(record.created_at) || 0,
    Number(record.timestamp) || 0,
    Number(record.updatedAt) || 0,
  );
  return {
    ...record,
    id: record.id || `legacy-highlight-${hashString(JSON.stringify(record))}`,
    text,
    personNote: selectedText && note && note !== selectedText ? note : record.personNote || "",
    createdAt,
  };
}

function getHighlights(bookId) {
  const all = safeRead(STORAGE.highlights, {});
  const canonicalBookId = canonicalBookIdFromScope(bookId);
  const readingVariant = readingVariantFromScope(bookId);
  return Array.isArray(all[bookId])
    ? all[bookId].map((item) => ({
        ...normalizeHighlightRecord(item),
        bookId: canonicalBookId,
        scopeId: bookId,
        readingVariant,
        readingRound: readingRoundFromScope(bookId),
      }))
    : [];
}

function saveHighlights(bookId, highlights) {
  const all = safeRead(STORAGE.highlights, {});
  const canonicalBookId = canonicalBookIdFromScope(bookId);
  const readingVariant = readingVariantFromScope(bookId);
  all[bookId] = highlights.map((item) => ({
    ...item,
    bookId: canonicalBookId,
    scopeId: bookId,
    readingVariant,
    readingRound: readingRoundFromScope(bookId),
  }));
  safeWrite(STORAGE.highlights, all);
}

function remapHighlights(bookId, paragraphs) {
  const highlights = getHighlights(bookId);
  if (!highlights.length) return;
  let changed = false;
  const updated = highlights.map((item) => {
    const text = String(item.text || "");
    const index = Number(item.paragraph);
    const start = Number(item.start);
    const end = Number(item.end);
    const current = paragraphs[index] || "";
    if (Number.isInteger(index) && current.slice(start, end) === text) return item;
    if (!text) return item;
    const foundIndex = paragraphs.findIndex((paragraph, paragraphIndex) => {
      if (paragraphIndex === index) return false;
      return paragraph.includes(text);
    });
    if (foundIndex < 0) return item;
    const foundStart = paragraphs[foundIndex].indexOf(text);
    changed = true;
    return { ...item, paragraph: foundIndex, start: foundStart, end: foundStart + text.length };
  });
  if (changed) saveHighlights(bookId, updated);
}

function addHighlight(highlight, options = {}) {
  if (!state.currentBook) return false;
  const scopeId = currentReadingScope();
  const all = getHighlights(scopeId);
  const overlaps = all.some(
    (item) =>
      Number(item.paragraph) === Number(highlight.paragraph) &&
      Number(highlight.start) < Number(item.end) &&
      Number(highlight.end) > Number(item.start),
  );
  if (overlaps) {
    showToast("这里已经有标记了。", { icon: "i-highlight" });
    return false;
  }
  all.push(highlight);
  saveHighlights(scopeId, all);
  if (options.render !== false) renderReaderPage();
  if (highlight.kind !== "person") queueHighlightAnalysis(highlight);
  return true;
}

function removeHighlightById(bookId, highlightId, options = {}) {
  const all = getHighlights(bookId).filter((item) => item.id !== highlightId);
  saveHighlights(bookId, all);
  const people = getPeople();
  const remainingPeople = people.filter(
    (item) =>
      !(
        (item.scopeId || item.bookId) === bookId &&
        item.highlightId === highlightId
      ),
  );
  if (remainingPeople.length !== people.length) savePeople(remainingPeople);
  if (currentReadingScope() === bookId && options.render !== false) renderReaderPage();
}

function togglePointHighlight(clickedWord, paragraphIndex) {
  const start = Number(clickedWord?.dataset.wordStart);
  const end = Number(clickedWord?.dataset.wordEnd);
  if (
    !clickedWord ||
    !Number.isInteger(paragraphIndex) ||
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    end <= start
  ) {
    return false;
  }

  const scopeId = currentReadingScope();
  const highlights = getHighlights(scopeId);
  const wrappingMark = clickedWord.closest("mark[data-highlight-id]");
  const wrappingId = wrappingMark?.dataset.highlightId || "";
  const existing =
    highlights.find((item) => item.id === wrappingId) ||
    highlights.find(
      (item) =>
        Number(item.paragraph) === paragraphIndex &&
        Number(item.start) === start &&
        Number(item.end) === end,
    );

  if (existing) {
    removeHighlightById(scopeId, existing.id, { render: false });
    if (wrappingMark) {
      wrappingMark.classList.remove("is-highlight-entering");
      wrappingMark.classList.add("is-highlight-leaving");
      wrappingMark.setAttribute("aria-busy", "true");
      window.setTimeout(() => {
        if (!wrappingMark.isConnected) return;
        wrappingMark.replaceWith(...wrappingMark.childNodes);
      }, window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 0 : 130);
    }
    return true;
  }

  const text = clickedWord.dataset.word || clickedWord.textContent || "";
  const highlight = {
    id: `hl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    kind: "word-point",
    paragraph: paragraphIndex,
    start,
    end,
    text,
    page: state.page + 1,
    paragraphNumber: paragraphIndex + 1,
    color: state.selectedColor || "yellow",
    createdAt: Date.now(),
  };
  if (!addHighlight(highlight, { render: false })) return false;

  const mark = document.createElement("mark");
  mark.className = `hl-${highlight.color} is-highlight-entering`;
  mark.dataset.highlightId = highlight.id;
  clickedWord.replaceWith(mark);
  mark.append(clickedWord);
  window.setTimeout(() => mark.classList.remove("is-highlight-entering"), 190);
  return true;
}

const HIGHLIGHT_CANCEL_HOLD_MS = 420;
const HIGHLIGHT_CANCEL_DRAG_DISTANCE = 26;

function clearHighlightCancelGesture() {
  if (highlightCancelGesture?.timer) window.clearTimeout(highlightCancelGesture.timer);
  document
    .querySelectorAll("mark.is-highlight-holding, mark.is-highlight-cancel-armed")
    .forEach((mark) => mark.classList.remove("is-highlight-holding", "is-highlight-cancel-armed"));
  highlightCancelGesture = null;
}

function armHighlightCancelGesture() {
  const gesture = highlightCancelGesture;
  if (!gesture) return;
  gesture.armed = true;
  gesture.timer = 0;
  gesture.mark.classList.remove("is-highlight-holding");
  gesture.mark.classList.add("is-highlight-cancel-armed");
  window.getSelection()?.removeAllRanges();
}

function startHighlightCancelGesture(event, mark) {
  if (event.button !== 0 || state.view !== "reading" || state.readerLoading) return;
  clearHighlightCancelGesture();
  highlightCancelGesture = {
    mark,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    armed: false,
    timer: 0,
  };
  mark.classList.add("is-highlight-holding");
  highlightCancelGesture.timer = window.setTimeout(armHighlightCancelGesture, HIGHLIGHT_CANCEL_HOLD_MS);
}

function cancelHeldHighlight(event) {
  const gesture = highlightCancelGesture;
  if (!gesture) return false;
  const highlightId = gesture.mark.dataset.highlightId;
  const scopeId = currentReadingScope();
  const target = getHighlights(scopeId).find((item) => item.id === highlightId);
  if (!target) {
    clearHighlightCancelGesture();
    return false;
  }
  event.preventDefault();
  event.stopPropagation();
  suppressHighlightClickUntil = Date.now() + 800;
  clearHighlightCancelGesture();
  removeHighlightById(scopeId, highlightId);
  return true;
}

function moveHighlightCancelGesture(event) {
  const gesture = highlightCancelGesture;
  if (!gesture || event.pointerId !== gesture.pointerId) return;
  const distance = Math.hypot(event.clientX - gesture.startX, event.clientY - gesture.startY);
  if (!gesture.armed) {
    if (distance > 9) clearHighlightCancelGesture();
    return;
  }
  event.preventDefault();
  if (distance >= HIGHLIGHT_CANCEL_DRAG_DISTANCE) cancelHeldHighlight(event);
}

function changeHighlightColor(bookId, highlightId, color, options = {}) {
  if (!HIGHLIGHT_COLOR_LABELS[color]) return false;
  const highlights = getHighlights(bookId);
  const target = highlights.find((item) => item.id === highlightId);
  if (!target) return false;
  if (target.kind === "person") {
    showToast("人名备注保持绿色，请通过人物备注管理。", { icon: "i-user" });
    return false;
  }
  setHighlightColor(color);
  if ((target.color || "yellow") === color) return false;
  const updated = highlights.map((item) =>
    item.id === highlightId ? { ...item, color, updatedAt: Date.now() } : item,
  );
  saveHighlights(bookId, updated);
  if (currentReadingScope() === bookId && options.render !== false) renderReaderPage();
  if (options.renderDictionary !== false && state.panelMode) renderDictionaryPanel();
  if (options.toast !== false) {
    showToast(`已将「${target.text || target.id}」改为${HIGHLIGHT_COLOR_LABELS[color]}高亮`, {
      icon: "i-highlight",
    });
  }
  return true;
}

function applyHighlightColorToCurrent(color) {
  if (!HIGHLIGHT_COLOR_LABELS[color] || !state.currentBook) return;
  const scopeId = currentReadingScope();
  const highlights = getHighlights(scopeId);
  let changed = 0;
  const updated = highlights.map((item) => {
    if (item.kind === "person" || (item.color || "yellow") === color) return item;
    changed += 1;
    return { ...item, color, updatedAt: Date.now() };
  });
  setHighlightColor(color);
  if (changed) saveHighlights(scopeId, updated);
  renderReaderPage();
  if (state.panelMode) renderDictionaryPanel();
  showToast(
    changed
      ? `本篇 ${changed} 处高亮已统一为${HIGHLIGHT_COLOR_LABELS[color]}`
      : `本篇高亮已经是${HIGHLIGHT_COLOR_LABELS[color]}`,
    { icon: "i-highlight", duration: 2200 },
  );
}

function applyHighlightColorToAll(color) {
  if (!HIGHLIGHT_COLOR_LABELS[color]) return;
  const all = safeRead(STORAGE.highlights, {}) || {};
  let changed = 0;
  for (const [scopeId, items] of Object.entries(all)) {
    if (!Array.isArray(items)) continue;
    all[scopeId] = items.map((item) => {
      if (item.kind === "person" || (item.color || "yellow") === color) return item;
      changed += 1;
      return { ...item, color, updatedAt: Date.now() };
    });
  }
  setHighlightColor(color);
  safeWrite(STORAGE.highlights, all);
  if (state.view === "reading") renderReaderPage();
  if (state.panelMode) renderDictionaryPanel();
  showToast(
    changed
      ? `全部文章共有 ${changed} 处高亮已统一为${HIGHLIGHT_COLOR_LABELS[color]}`
      : `全部文章高亮已经是${HIGHLIGHT_COLOR_LABELS[color]}`,
    { icon: "i-highlight", duration: 2400 },
  );
}

function clearBulkHighlightDropTarget() {
  document
    .querySelectorAll(".is-bulk-color-drop-target")
    .forEach((item) => item.classList.remove("is-bulk-color-drop-target"));
}

function bulkHighlightDropTargetAt(x, y) {
  const element = document.elementFromPoint(x, y);
  return (
    element?.closest(".reader-paragraph mark[data-highlight-id]") ||
    element?.closest(".reader-paragraph .word-token") ||
    null
  );
}

function applyDraggedHighlightColor(target, color) {
  if (!target || !HIGHLIGHT_COLOR_LABELS[color] || !state.currentBook) return;
  const scopeId = currentReadingScope();
  const mark = target.closest("mark[data-highlight-id]");
  if (mark) {
    const changed = changeHighlightColor(scopeId, mark.dataset.highlightId, color, {
      render: false,
      renderDictionary: false,
      toast: false,
    });
    if (!changed) return;
    Object.keys(HIGHLIGHT_COLOR_LABELS).forEach((name) => mark.classList.remove(`hl-${name}`));
    mark.classList.add(`hl-${color}`);
    showToast(`已将「${mark.innerText || mark.textContent}」改为${HIGHLIGHT_COLOR_LABELS[color]}高亮`, {
      icon: "i-highlight",
      duration: 2200,
    });
    return;
  }
  const word = target.closest(".word-token");
  const paragraph = word?.closest(".reader-paragraph");
  if (!word || !paragraph) {
    showToast("请把颜色拖到一个单词上。", { icon: "i-highlight" });
    return;
  }
  const start = Number(word.dataset.wordStart);
  const end = Number(word.dataset.wordEnd);
  const paragraphIndex = Number(paragraph.dataset.paragraph);
  if (!Number.isFinite(start) || !Number.isFinite(end) || !Number.isInteger(paragraphIndex)) {
    showToast("这个单词暂时无法添加高亮。", { icon: "i-x" });
    return;
  }
  const text = word.dataset.word || word.textContent || "";
  const highlight = {
    id: `hl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    kind: "word-point",
    paragraph: paragraphIndex,
    start,
    end,
    text,
    page: state.page + 1,
    paragraphNumber: paragraphIndex + 1,
    color,
    createdAt: Date.now(),
  };
  const added = addHighlight(highlight, { render: false });
  if (added) {
    const addedMark = document.createElement("mark");
    addedMark.className = `hl-${color} is-highlight-entering`;
    addedMark.dataset.highlightId = highlight.id;
    word.replaceWith(addedMark);
    addedMark.append(word);
    window.setTimeout(() => addedMark.classList.remove("is-highlight-entering"), 190);
    setHighlightColor(color);
    showToast(`已将「${text}」标为${HIGHLIGHT_COLOR_LABELS[color]}高亮`, {
      icon: "i-highlight",
      duration: 2200,
    });
  }
}

function beginBulkHighlightColorDrag(button, event) {
  const color = button?.dataset.wordHighlightColor || "";
  if (!HIGHLIGHT_COLOR_LABELS[color] || event.button !== 0) return;
  const rect = button.getBoundingClientRect();
  bulkHighlightColorDrag = {
    color,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    active: false,
    ghost: null,
    width: rect.width,
    height: rect.height,
  };
  button.setPointerCapture?.(event.pointerId);
}

function updateBulkHighlightColorDrag(event) {
  const drag = bulkHighlightColorDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  const distance = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
  if (!drag.active && distance < 5) return;
  if (!drag.active) {
    drag.active = true;
    const ghost = document.createElement("span");
    ghost.className = `bulk-highlight-color-ghost is-${drag.color}`;
    ghost.style.width = `${Math.min(42, drag.width)}px`;
    ghost.style.height = "18px";
    ghost.innerHTML = "<i></i>";
    document.body.append(ghost);
    drag.ghost = ghost;
    document.body.classList.add("bulk-highlight-color-dragging");
  }
  const target = bulkHighlightDropTargetAt(event.clientX, event.clientY);
  clearBulkHighlightDropTarget();
  target?.classList.add("is-bulk-color-drop-target");
  drag.ghost.style.left = `${event.clientX + 12}px`;
  drag.ghost.style.top = `${event.clientY - 10}px`;
  event.preventDefault();
}

function finishBulkHighlightColorDrag(event) {
  const drag = bulkHighlightColorDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  const target = bulkHighlightDropTargetAt(event.clientX, event.clientY);
  bulkHighlightColorDrag = null;
  drag.ghost?.remove();
  clearBulkHighlightDropTarget();
  document.body.classList.remove("bulk-highlight-color-dragging");
  if (drag.active) {
    event.preventDefault();
    suppressBulkHighlightColorClickUntil = Date.now() + 350;
    if (target) applyDraggedHighlightColor(target, drag.color);
    else showToast("请把颜色拖到一个高亮单词上。", { icon: "i-highlight", duration: 2200 });
  }
  setHighlightColor(drag.color);
}

function closeBulkHighlightPopover() {
  const popover = document.querySelector("#study-bulk-popover");
  const trigger = document.querySelector('[data-action="toggle-bulk-highlight"]');
  if (popover) popover.hidden = true;
  trigger?.setAttribute("aria-expanded", "false");
}

function positionBulkHighlightPopover(trigger) {
  const popover = document.querySelector("#study-bulk-popover");
  if (!popover || !trigger) return;
  if (popover.parentElement !== document.body) {
    document.body.appendChild(popover);
  }
  const margin = 12;
  const gap = 8;
  const triggerRect = trigger.getBoundingClientRect();
  const width = Math.min(320, window.innerWidth - margin * 2);
  const left = Math.min(
    window.innerWidth - width - margin,
    Math.max(margin, triggerRect.left),
  );
  popover.style.width = `${width}px`;
  popover.style.left = `${left}px`;
  const height = popover.offsetHeight;
  const below = triggerRect.bottom + gap;
  const above = triggerRect.top - height - gap;
  const top =
    below + height <= window.innerHeight - margin
      ? below
      : Math.max(margin, above);
  popover.style.top = `${top}px`;
}

function handleSelectionChange() {
  window.clearTimeout(selectionTimer);
  selectionTimer = window.setTimeout(inspectSelection, 100);
}

function inspectSelection() {
  if (state.view !== "reading" || state.readerLoading) {
    hideSelectionToolbar();
    return;
  }
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || !selection.rangeCount) {
    hideSelectionToolbar();
    return;
  }
  const range = selection.getRangeAt(0);
  const startParagraph = closestParagraph(range.startContainer);
  const endParagraph = closestParagraph(range.endContainer);
  if (!startParagraph || !endParagraph || startParagraph !== endParagraph) {
    hideSelectionToolbar();
    if (!selection.isCollapsed && selection.toString().trim().length > 3) {
      els.selectionHint.textContent = "请在同一段内选中一个词";
    }
    return;
  }

  const text = selection.toString().replace(/\s+/g, " ").trim();
  const query = normalizeWord(text);
  if (!query || text.length > 600 || query.split(/\s+/).length > 100) {
    hideSelectionToolbar();
    return;
  }

  const paragraphIndex = Number(startParagraph.dataset.paragraph);
  const fullText = state.paragraphs[paragraphIndex] || startParagraph.textContent || "";
  const start = offsetWithin(startParagraph, range.startContainer, range.startOffset);
  const end = offsetWithin(startParagraph, range.endContainer, range.endOffset);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    hideSelectionToolbar();
    return;
  }

  const rect = range.getBoundingClientRect();
  state.selection = {
    paragraph: paragraphIndex,
    start,
    end,
    rawText: text,
    query,
    text: fullText.slice(start, end),
  };
  state.selection.text = state.selection.text || text;
  positionSelectionToolbar(rect);
}

function closestParagraph(node) {
  const element = node?.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement;
  return element?.closest?.(".reader-paragraph") || null;
}

function offsetWithin(paragraph, node, offset) {
  try {
    const range = document.createRange();
    range.setStart(paragraph, 0);
    range.setEnd(node, offset);
    // The rendered markup contains indentation between sentence spans. Collapse
    // it before mapping back to the clean paragraph text used by highlights.
    return range
      .toString()
      .replace(/^\s+/, "")
      .replace(/\s+/g, " ").length;
  } catch {
    return null;
  }
}

function updateSelectionPinUi() {
  const button = els.toolbar?.querySelector('[data-action="toggle-selection-pin"]');
  if (!button) return;
  button.classList.toggle("is-active", state.selectionPinned);
  button.setAttribute("aria-pressed", String(state.selectionPinned));
  const label = button.querySelector("span");
  if (label) label.textContent = state.selectionPinned ? "已固定" : "固定";
  els.toolbar.classList.toggle("is-pinned", state.selectionPinned);
}

function updateSelectionToolbarCopy() {
  const text = String(state.selection?.rawText || state.selection?.text || "").trim();
  if (!text) return;
  const profile = classifySelectionText(text);
  els.toolbar.dataset.selectionKind = profile.kind;
  const preview = truncate(text, profile.kind === "sentence" ? 52 : 26);
  els.selectionHint.innerHTML = `
    <span class="selection-kind">${profile.label}</span>
    <strong>${escapeHtml(preview)}</strong>
    <span>${profile.hint}</span>
  `;
  const lookupLabel = els.toolbar.querySelector(".selection-lookup .optional-label");
  const aiLabel = els.toolbar.querySelector(".selection-ai .optional-label");
  const lookupButton = els.toolbar.querySelector(".selection-lookup");
  const aiButton = els.toolbar.querySelector(".selection-ai");
  if (lookupLabel) lookupLabel.textContent = profile.lookupLabel;
  if (aiLabel) aiLabel.textContent = profile.aiLabel;
  lookupButton?.setAttribute("aria-label", `${profile.lookupLabel}：${preview}`);
  aiButton?.setAttribute("aria-label", `${profile.aiLabel}：${preview}`);
}

function clampSelectionToolbarPosition(position = {}) {
  const width = els.toolbar.offsetWidth || 320;
  const height = els.toolbar.offsetHeight || 88;
  const fallbackX = Math.max(8, (window.innerWidth - width) / 2);
  const fallbackY = Math.max(76, window.innerHeight - height - 86);
  return {
    x: Math.max(8, Math.min(window.innerWidth - width - 8, Number(position.x) || fallbackX)),
    y: Math.max(76, Math.min(window.innerHeight - height - 8, Number(position.y) || fallbackY)),
  };
}

function applySelectionToolbarPosition() {
  const position = clampSelectionToolbarPosition(
    state.selectionToolbarPosition || {
      x: (window.innerWidth - (els.toolbar.offsetWidth || 320)) / 2,
      y: window.innerHeight - (els.toolbar.offsetHeight || 88) - 86,
    },
  );
  state.selectionToolbarPosition = position;
  els.toolbar.style.left = `${Math.round(position.x)}px`;
  els.toolbar.style.top = `${Math.round(position.y)}px`;
}

function positionSelectionToolbar(rect) {
  els.toolbar.hidden = false;
  updateSelectionToolbarCopy();
  updateSelectionPinUi();
  if (state.selectionPinned) {
    applySelectionToolbarPosition();
    return;
  }
  const width = els.toolbar.offsetWidth || 310;
  const estimatedHeight = 66;
  const left = Math.max(12, Math.min(window.innerWidth - width - 12, rect.left + rect.width / 2 - width / 2));
  let top = rect.top - estimatedHeight - 10;
  if (top < 76) top = Math.min(window.innerHeight - estimatedHeight - 12, rect.bottom + 12);
  top = Math.max(76, top);
  els.toolbar.style.left = `${left}px`;
  els.toolbar.style.top = `${top}px`;
}

function toggleSelectionPin() {
  state.selectionPinned = !state.selectionPinned;
  safeWrite(STORAGE.selectionPinned, state.selectionPinned);
  if (state.selectionPinned) {
    if (!state.selectionToolbarPosition) {
      const rect = els.toolbar.getBoundingClientRect();
      state.selectionToolbarPosition = { x: rect.left, y: rect.top };
    }
    state.selectionToolbarPosition = clampSelectionToolbarPosition(state.selectionToolbarPosition);
    safeWrite(STORAGE.selectionToolbarPosition, state.selectionToolbarPosition);
    updateSelectionPinUi();
    applySelectionToolbarPosition();
    return;
  }
  els.toolbar.style.left = "";
  els.toolbar.style.top = "";
  safeWrite(STORAGE.selectionToolbarPosition, state.selectionToolbarPosition);
  const selection = window.getSelection();
  if (selection && !selection.isCollapsed && selection.rangeCount) {
    positionSelectionToolbar(selection.getRangeAt(0).getBoundingClientRect());
  } else {
    updateSelectionPinUi();
  }
}

function hideSelectionToolbar(options = {}) {
  const force = options === true || options?.force === true;
  if (
    !force &&
    state.view === "reading" &&
    state.panelMode === "dictionary" &&
    !els.toolbar.hidden
  ) {
    return;
  }
  els.toolbar.hidden = true;
  state.selection = null;
}

const SELECTION_PREVIEW_COLORS = {
  yellow: "rgba(242, 202, 84, 0.58)",
  green: "rgba(145, 181, 140, 0.56)",
  pink: "rgba(226, 160, 170, 0.54)",
  blue: "rgba(148, 180, 206, 0.52)",
};

function applySelectionPreviewColor(color) {
  const background = SELECTION_PREVIEW_COLORS[color] || SELECTION_PREVIEW_COLORS.yellow;
  document.documentElement.style.setProperty("--selection-color", background);
}

function setHighlightColor(color) {
  state.selectedColor = color;
  safeWrite(STORAGE.selectedColor, color);
  applySelectionPreviewColor(color);
  document.querySelectorAll("[data-highlight-color]").forEach((dot) => {
    const active = dot.dataset.highlightColor === color;
    dot.classList.toggle("is-active", active);
    dot.setAttribute("aria-checked", String(active));
  });
}

async function confirmHighlight() {
  if (!state.selection || !state.currentBook) return;
  const current = state.selection;
  const selection = window.getSelection();
  if (selection) selection.removeAllRanges();
  const highlight = {
    id: `hl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    paragraph: current.paragraph,
    start: current.start,
    end: current.end,
    text: current.text,
    page: state.page + 1,
    paragraphNumber: current.paragraph + 1,
    color: state.selectedColor || "yellow",
    createdAt: Date.now(),
  };
  const added = addHighlight(highlight);
  hideSelectionToolbar({ force: true });
  if (!added) return;
  const previousCount = priorHighlightRecordsFor(current.query).length;

  showToast(
    previousCount
      ? `已标记「${current.query}」；前面还有 ${previousCount} 处，右侧已列出原位置`
      : `已标记「${current.query}」`,
    {
      icon: "i-highlight",
      actionLabel: "撤销",
      onAction: () => removeHighlightById(readingScopeFor(state.currentBook.id, state.adaptation.level), highlight.id),
    },
  );

  openDictionary(current.query, {
    bookId: state.currentBook.id,
    bookTitle: state.currentBook.title,
    highlightScope: readingScopeFor(state.currentBook.id, state.adaptation.level),
    paragraph: current.paragraph,
    start: current.start,
    end: current.end,
    text: current.text,
    highlightId: highlight.id,
    origin: "highlight",
  });
}

function readSelectionAction() {
  const current = state.selection;
  if (!current) return null;
  const selection = window.getSelection();
  if (selection) selection.removeAllRanges();
  hideSelectionToolbar({ force: true });
  return current;
}

function dictionaryAudioUrl(word, type = 2) {
  return `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(word)}&type=${type}`;
}

function lookupSelection() {
  const current = readSelectionAction();
  if (!current || !state.currentBook) return;
  if (current.query.length > 80 || current.query.split(/\s+/).length > 8) {
    showToast("一次可查询一个单词或短词组，长句会自动翻译。", {
      icon: "i-search",
      duration: 4200,
    });
    return;
  }
  openDictionary(current.query, {
    bookId: state.currentBook.id,
    bookTitle: state.currentBook.title,
    highlightScope: currentReadingScope(),
    paragraph: current.paragraph,
    start: current.start,
    end: current.end,
    text: current.text,
    origin: "lookup",
  });
}

function classifySelectionText(value) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  const words = text.match(/[A-Za-z][A-Za-z'’-]*/g) || [];
  if (words.length <= 1) {
    return {
      kind: "word",
      label: "单词",
      lookupLabel: "查词典",
      aiLabel: "AI 解词",
      hint: "查询语境义、发音、词性与搭配",
    };
  }
  if (words.length <= 3) {
    return {
      kind: "short",
      label: `${words.length} 个词`,
      lookupLabel: "查短语",
      aiLabel: "AI 辨析",
      hint: "AI 自动判断是短语还是连续单词",
    };
  }
  return {
    kind: "sentence",
    label: "句子",
    lookupLabel: "翻译句子",
    aiLabel: "AI 精读",
    hint: "翻译并拆解句型、语法与重点词汇",
  };
}

function lookupOrTranslateSelection() {
  const current = state.selection;
  if (!current || !state.currentBook) return;
  const text = String(current.rawText || current.text || current.query || "").trim();
  if (classifySelectionText(text).kind === "sentence") {
    translateSelection();
    return;
  }
  lookupSelection();
}

function pronounceSelection() {
  const current = readSelectionAction();
  if (!current || !state.currentBook) return;
  playAudio(dictionaryAudioUrl(current.query, 2), current.query);
}

function sentenceSpanAt(text, offset) {
  const source = String(text || "");
  const target = Math.max(0, Math.min(Number(offset) || 0, source.length));
  // Treat clause punctuation as a read-aloud boundary too, so selecting a
  // clause after a comma does not fall back to the whole paragraph.
  const pattern = /[^.!?;；,，:：—–…]+(?:[.!?;；,，:：—–…]+(?:["”’']+)?|$)/g;
  let match;
  let previous = null;
  while ((match = pattern.exec(source))) {
    const leading = (match[0].match(/^\s*/) || [""])[0].length;
    const start = match.index + leading;
    const end = match.index + match[0].length;
    const span = { start, end, text: source.slice(start, end).trim() };
    if (target >= start && target < end) return span;
    if (start <= target) previous = span;
    if (start > target) break;
  }
  return previous || { start: 0, end: source.length, text: source.trim() };
}

function fullSentenceSpanAt(text, offset = 0) {
  const source = String(text || "");
  const target = Math.max(0, Math.min(Number(offset) || 0, source.length));
  const pattern = /[^.!?;；]+(?:[.!?;；]+(?:["”’']+)?|$)/g;
  let match;
  let previous = null;
  while ((match = pattern.exec(source))) {
    const leading = (match[0].match(/^\s*/) || [""])[0].length;
    const start = match.index + leading;
    const end = match.index + match[0].length;
    const span = { start, end, text: source.slice(start, end).trim() };
    if (target >= start && target < end) return span;
    if (start <= target) previous = span;
    if (start > target) break;
  }
  return previous || { start: 0, end: source.length, text: source.trim() };
}

function speakTextOnly(text, paragraphIndex, mode = "selection") {
  const clean = cleanSpeechText(text);
  if (!clean) return false;
  stopSpeech();
  const token = speechState.token;
  speechState.mode = mode;
  speechState.paragraphIndex = paragraphIndex;
  speechState.text = clean;
  speechState.paused = false;
  playUnifiedSpeech(
    clean,
    token,
    () => {
      if (speechState.token !== token) return;
      speechState.mode = null;
      speechState.paragraphIndex = null;
      speechState.text = "";
      updateSpeechUi();
    },
    () => {
      if (speechState.token !== token) return;
      stopSpeech();
      showToast("这句暂时无法朗读。", { icon: "i-volume" });
    },
  );
  updateSpeechUi();
  return true;
}

function speakAnalysisSentence() {
  const sentence = cleanSpeechText(state.analysis?.sentence || "");
  if (!sentence) {
    showToast("当前还没有可朗读的讲解句子。", { icon: "i-volume" });
    return;
  }
  const active =
    speechState.mode === "selection" &&
    cleanSpeechText(speechState.text) === sentence;
  if (active) {
    toggleActiveSpeechAudio();
    return;
  }
  const paragraphIndex = Number(state.analysis?.meta?.paragraph);
  if (speakTextOnly(sentence, Number.isInteger(paragraphIndex) ? paragraphIndex : null, "selection")) {
    showToast("正在朗读句子讲解。", { icon: "i-volume", duration: 1800 });
  }
}

function readSelectionOnly() {
  const current = readSelectionAction();
  if (!current || !state.currentBook) return;
  const sentence = sentenceSpanAt(state.paragraphs[current.paragraph] || "", current.start);
  if (!sentence.text) return;
  if (speakTextOnly(sentence.text, current.paragraph, "selection")) {
    showToast(`只读这句 · ${truncate(sentence.text, 36)}`, { icon: "i-volume", duration: 2400 });
  }
}

function readFromSelection() {
  const current = readSelectionAction();
  if (!current || !state.currentBook) return;
  const paragraph = state.paragraphs[current.paragraph] || "";
  const sentence = sentenceSpanAt(paragraph, current.start);
  const firstText = paragraph.slice(sentence.start).trim();
  if (!firstText) return;
  stopSpeech();
  const position = state.visibleParagraphs.indexOf(current.paragraph);
  const queue = [{ index: current.paragraph, text: firstText }];
  state.visibleParagraphs
    .slice(Math.max(0, position) + 1)
    .filter((index) => !isChapterHeading(state.paragraphs[index] || ""))
    .forEach((index) => {
      const text = String(state.paragraphs[index] || "").trim();
      if (text) queue.push({ index, text });
    });
  speechState.mode = "full";
  speechState.queue = queue;
  speechState.queueIndex = 0;
  speechState.paused = false;
  speakNextFull(speechState.token);
  showToast("从这一句开始往后朗读。", { icon: "i-volume", duration: 2400 });
}

let selectionTranslationRequest = 0;

function selectionTextForTranslation(current) {
  const selected = String(current.text || current.rawText || "").trim();
  if (!selected) return "";
  const words = selected.match(/[A-Za-z][A-Za-z'’-]*/g) || [];
  if (words.length > 1 || /[.!?;；,，:：]/.test(selected)) return selected;
  return sentenceSpanAt(state.paragraphs[current.paragraph] || "", current.start).text || selected;
}

let analysisRequestId = 0;

function analysisSectionMarkup(title, body) {
  if (!body) return "";
  return `
    <details class="analysis-section englio-word-card" open>
      <summary class="englio-card-title analysis-section-summary">
        <span>${escapeHtml(title)}</span>
        <span class="englio-fold-mark" aria-hidden="true"></span>
      </summary>
      <div class="analysis-section-body englio-fold-body">${body}</div>
    </details>
  `;
}

function renderAnalysisLoading(sentence) {
  if (!els.analysisContent) return;
  const profile = classifySelectionText(sentence);
  const analysisTitle = document.querySelector("#ai-analysis-title");
  if (analysisTitle) {
    analysisTitle.textContent =
      profile.kind === "word"
        ? "单词讲解"
        : profile.kind === "short"
          ? "短语辨析"
          : "句子讲解";
  }
  const title =
    profile.kind === "word"
      ? "正在解析单词"
      : profile.kind === "short"
        ? "正在判断短语与逐词含义"
        : "正在拆解句子";
  const description =
    profile.kind === "sentence"
      ? "生成翻译、句型结构、语法知识点和重点词汇…"
      : "生成语境释义、用法、搭配和例句…";
  els.analysisContent.innerHTML = `
    <p class="analysis-sentence">${escapeHtml(sentence)}</p>
    <div class="analysis-loading englio-word-card">
      <strong>${title}</strong>
      <p>${description}</p>
      <div class="analysis-skeleton-line"></div>
      <div class="analysis-skeleton-line"></div>
      <div class="analysis-skeleton-line"></div>
      <div class="analysis-skeleton-line"></div>
    </div>
  `;
}

async function ensureStructureTranslations(result) {
  if (result?.selectionType !== "sentence" || !Array.isArray(result.structure)) return result;
  const genericRole = /句子谈论的对象|核心动作或状态|宾语、修饰语或补充信息/;
  const texts = [];
  for (const clause of result.structure) {
    if (!String(clause.translation || "").trim() && clause.text) texts.push(clause.text);
    for (const part of clause.parts || []) {
      if (
        part.word &&
        (!String(part.meaning || "").trim() || genericRole.test(String(part.meaning || "")))
      ) {
        texts.push(part.word);
      }
    }
  }
  const unique = [...new Set(texts.map((item) => String(item).trim()).filter(Boolean))];
  if (!unique.length) return result;
  const translated = await translateTextsFallback(unique);
  const translations = new Map(unique.map((text, index) => [text, translated[index] || ""]));
  result.structure = result.structure.map((clause) => ({
    ...clause,
    translation:
      String(clause.translation || "").trim() || translations.get(String(clause.text || "").trim()) || "",
    parts: (clause.parts || []).map((part) => ({
      ...part,
      meaning:
        translations.get(String(part.word || "").trim()) ||
        String(part.meaning || "").trim(),
    })),
  }));
  return result;
}

function renderAnalysisResult(result, sentence) {
  if (!els.analysisContent) return;
  const translation = String(result?.translation || "").trim();
  const meaning = String(result?.meaning || "").trim();
  const whyConfusing = String(result?.whyConfusing || "").trim();
  const selectionType = ["word", "phrase", "words", "sentence"].includes(
    result?.selectionType,
  )
    ? result.selectionType
    : classifySelectionText(sentence).kind;
  const structure = Array.isArray(result?.structure) ? result.structure : [];
  const grammar = Array.isArray(result?.grammar) ? result.grammar : [];
  const vocabulary = Array.isArray(result?.vocabulary) ? result.vocabulary : [];
  const imitation = Array.isArray(result?.imitation) ? result.imitation : [];
  const analysisTitle = document.querySelector("#ai-analysis-title");
  if (analysisTitle) {
    analysisTitle.textContent = {
      word: "单词讲解",
      phrase: "短语讲解",
      words: "逐词辨析",
      sentence: "句子讲解",
    }[selectionType];
  }

  const translationBody = `
    <p class="analysis-translation">${escapeHtml(translation || "暂时没有生成译文。")}</p>
    ${meaning ? `<p class="analysis-meaning">${escapeHtml(meaning)}</p>` : ""}
    ${whyConfusing ? `<p class="analysis-why">${escapeHtml(whyConfusing)}</p>` : ""}
  `;
  const structureBody = structure.length
    ? structure
        .map(
          (clause) => `
            <div class="analysis-clause">
              <p class="analysis-clause-title">${escapeHtml(clause.type || "句子成分")}</p>
              <p class="analysis-clause-text">${escapeHtml(clause.text || "")}</p>
              ${clause.translation ? `<p class="analysis-clause-translation">${escapeHtml(clause.translation)}</p>` : ""}
              <ul class="analysis-parts">
                ${(clause.parts || [])
                  .map(
                    (part) => `
                      <li>
                        <b>${escapeHtml(part.label || "成分")}</b>
                        <span>${escapeHtml(part.word || "")}${part.meaning ? ` <small>（${escapeHtml(part.meaning)}）</small>` : ""}</span>
                      </li>
                    `,
                  )
                  .join("")}
              </ul>
            </div>
          `,
        )
        .join("")
    : `<p class="analysis-meaning">暂时没有生成结构分析。</p>`;
  const grammarBody = grammar.length
    ? grammar
        .map(
          (item) => `
            <div class="analysis-grammar-item">
              <strong>${escapeHtml(item.title || "语法知识点")}</strong>
              <p>${escapeHtml(item.explanation || "")}</p>
              ${item.example ? `<p><em>${escapeHtml(item.example)}</em></p>` : ""}
            </div>
          `,
        )
        .join("")
    : "";
  const vocabularyBody = vocabulary.length
    ? vocabulary
        .map(
          (item) => `
            <div class="analysis-vocab-item">
              <button type="button" data-action="lookup-word" data-word="${escapeHtml(item.word)}">
                <strong>${escapeHtml(item.word)}</strong>
                <span>${escapeHtml([item.phonetic, item.role].filter(Boolean).join(" · "))}</span>
              </button>
              <p>${escapeHtml(item.meaning || "")}</p>
            </div>
          `,
        )
        .join("")
    : "";
  const imitationBody = imitation.length
    ? imitation
        .map(
          (item) => `
            <div class="analysis-imitation-item">
              <p>${escapeHtml(item)}</p>
            </div>
          `,
        )
        .join("")
    : "";
  const notice = result?.notice
    ? `<div class="analysis-tip englio-word-card"><svg><use href="#i-spark"></use></svg><span>${escapeHtml(result.notice)}</span></div>`
    : "";
  const selectionLabels = {
    word: "单词解析",
    phrase: "短语解析",
    words: "连续单词",
    sentence: "句子解析",
  };
  els.analysisContent.innerHTML = `
    <div class="analysis-selection-head englio-word-card">
      <span class="analysis-selection-type">${selectionLabels[selectionType]}</span>
      <p class="analysis-sentence">${escapeHtml(sentence)}</p>
    </div>
    ${chatRouteMarkup(result?.aiRoute)}
    ${notice}
    ${analysisSectionMarkup(selectionType === "sentence" ? "中文翻译" : "语境释义", translationBody)}
    ${selectionType === "sentence" ? analysisSectionMarkup("句型结构分析", structureBody) : ""}
    ${analysisSectionMarkup(selectionType === "sentence" ? "语法知识点" : "用法与搭配", grammarBody)}
    ${analysisSectionMarkup(selectionType === "sentence" ? "重点词汇" : "选词详解", vocabularyBody)}
    ${analysisSectionMarkup(selectionType === "sentence" ? "仿写练习" : "例句与仿写", imitationBody)}
  `;
}

function showAnalysisPanel() {
  closeDeepSeekChat();
  const wasHidden = state.panelMode !== "analysis";
  state.panelMode = "analysis";
  renderDictionaryPanel();
  const panel = document.querySelector("#dictionary-panel");
  els.analysisPanel = panel;
  els.analysisContent = panel?.querySelector("#ai-analysis-content") || null;
  if (!panel) return;
  panel.classList.add("is-open", "is-analysis-panel");
  panel.scrollTop = 0;
  if (wasHidden) expandDetail(panel);
  window.setTimeout(positionReaderResizers, 480);
  window.setTimeout(() => {
    panel.querySelector('[data-action="close-analysis"]')?.focus();
  }, 30);
}

function closeAnalysis() {
  analysisRequestId += 1;
  const panel = document.querySelector("#dictionary-panel");
  if (state.panelMode !== "analysis" || !panel) {
    state.analysis.status = "idle";
    return;
  }
  const finish = () => {
    state.panelMode = null;
    panel.classList.remove("is-open", "is-analysis-panel");
    state.analysis.status = "idle";
    els.analysisPanel = null;
    els.analysisContent = null;
  };
  retractDetail(panel, finish);
}

const MAX_ANALYSIS_CACHE_ENTRIES = 300;
const ANALYSIS_CACHE_VERSION = 4;
const analysisPrefetchQueue = [];
const analysisPrefetchQueued = new Set();
let analysisPrefetchActive = 0;

function analysisCacheKey(selection, context = "") {
  const normalizedSelection = String(selection || "").replace(/\s+/g, " ").trim().toLowerCase();
  const normalizedContext = String(context || "").replace(/\s+/g, " ").trim().toLowerCase();
  return `v${ANALYSIS_CACHE_VERSION}-${aiRoutingCacheScope()}-${hashString(normalizedSelection)}-${hashString(normalizedContext)}`;
}

function storeAnalysisCache(key, selection, context, result) {
  if (!key || !result || result?.source?.fallback) return;
  state.analysisCache[key] = {
    selection,
    context,
    result,
    createdAt: Date.now(),
  };
  const entries = Object.entries(state.analysisCache);
  if (entries.length > MAX_ANALYSIS_CACHE_ENTRIES) {
    state.analysisCache = Object.fromEntries(
      entries
        .sort((left, right) => Number(right[1]?.createdAt || 0) - Number(left[1]?.createdAt || 0))
        .slice(0, MAX_ANALYSIS_CACHE_ENTRIES),
    );
  }
  safeWrite(STORAGE.analysisCache, state.analysisCache);
}

async function requestSelectionAnalysis(selection, meta = {}) {
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      sentence: selection,
      selectionType: meta.selectionType || classifySelectionText(selection).kind,
      context: String(meta.context || "").slice(0, 600),
    }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || "分析服务暂时不可用。");
  return payload;
}

function runAnalysisPrefetchQueue() {
  while (analysisPrefetchActive < 2 && analysisPrefetchQueue.length) {
    const job = analysisPrefetchQueue.shift();
    if (!job || state.analysisCache[job.key]) {
      if (job) analysisPrefetchQueued.delete(job.key);
      continue;
    }
    analysisPrefetchActive += 1;
    requestSelectionAnalysis(job.selection, job.meta)
      .then((payload) => {
        storeAnalysisCache(job.key, job.selection, job.meta.context, payload);
      })
      .catch(() => {})
      .finally(() => {
        analysisPrefetchActive -= 1;
        analysisPrefetchQueued.delete(job.key);
        runAnalysisPrefetchQueue();
      });
  }
}

function queueAnalysisPrefetch(selection, context = "") {
  const cleanSelection = String(selection || "").replace(/\s+/g, " ").trim().slice(0, 1000);
  if (!cleanSelection) return;
  const key = analysisCacheKey(cleanSelection, context);
  if (state.analysisCache[key] || analysisPrefetchQueued.has(key)) return;
  analysisPrefetchQueued.add(key);
  analysisPrefetchQueue.push({
    key,
    selection: cleanSelection,
    meta: {
      selectionType: classifySelectionText(cleanSelection).kind,
      context,
    },
  });
  runAnalysisPrefetchQueue();
}

function queueHighlightAnalysis(highlight) {
  if (!state.currentBook || !highlight) return;
  const paragraph = state.paragraphs[Number(highlight.paragraph)] || "";
  const context = sentenceSpanAt(paragraph, Number(highlight.start) || 0).text;
  window.setTimeout(() => queueAnalysisPrefetch(highlight.text || "", context), 120);
}

async function openAnalysisForText(sentence, meta = {}, options = {}) {
  const cleanSentence = String(sentence || "").replace(/\s+/g, " ").trim().slice(0, 1000);
  if (!cleanSentence) {
    showToast("先选中英文词句，再开始 AI 解析。", { icon: "i-spark" });
    return;
  }
  const profile = classifySelectionText(cleanSentence);
  const requestId = ++analysisRequestId;
  const context = String(meta.context || "").slice(0, 600);
  const cacheKey = analysisCacheKey(cleanSentence, context);
  const cached = options.force ? null : state.analysisCache[cacheKey];
  state.analysis = {
    sentence: cleanSentence,
    status: cached?.result ? "ready" : "loading",
    result: cached?.result || null,
    error: "",
    meta: {
      ...meta,
      selectionType: meta.selectionType || profile.kind,
    },
  };
  showAnalysisPanel();
  const source = document.querySelector("#ai-analysis-source");
  if (cached?.result) {
    if (source) source.textContent = cached.result.source?.name || "已预解析";
    renderAnalysisResult(cached.result, cleanSentence);
    return;
  }
  if (source) source.textContent = "正在分析";
  renderAnalysisLoading(cleanSentence);
  try {
    const payload = await requestSelectionAnalysis(cleanSentence, state.analysis.meta);
    if (requestId !== analysisRequestId) return;
    await ensureStructureTranslations(payload);
    if (requestId !== analysisRequestId) return;
    state.analysis.status = "ready";
    state.analysis.result = payload;
    storeAnalysisCache(cacheKey, cleanSentence, context, payload);
    renderAnalysisResult(payload, cleanSentence);
  } catch (error) {
    if (requestId !== analysisRequestId) return;
    state.analysis.status = "error";
    state.analysis.error = error.message || "分析失败。";
    if (els.analysisContent) {
      els.analysisContent.innerHTML = `
        <p class="analysis-sentence">${escapeHtml(cleanSentence)}</p>
        <div class="analysis-tip">
          <svg><use href="#i-x"></use></svg>
          <span>${escapeHtml(state.analysis.error)}</span>
        </div>
        <button class="button-primary" type="button" data-action="retry-analysis">重新分析</button>
      `;
    }
  }
}

function openSelectionAnalysis() {
  const current = state.selection;
  if (!current || !state.currentBook) {
    showToast("先选中一段英文，再开始 AI 解析。", { icon: "i-spark" });
    return;
  }
  const text = String(current.rawText || current.text || current.query || "").trim();
  if (!text) {
    showToast("先选中一段英文，再开始 AI 解析。", { icon: "i-spark" });
    return;
  }
  const context = sentenceSpanAt(
    state.paragraphs[current.paragraph] || "",
    current.start,
  ).text;
  const meta = {
    bookId: state.currentBook.id,
    bookTitle: state.currentBook.title,
    paragraph: current.paragraph,
    selectionType: classifySelectionText(text).kind,
    context,
  };
  hideSelectionToolbar({ force: true });
  openAnalysisForText(text, meta);
}

function openCurrentAnalysis() {
  if (state.selection) {
    openSelectionAnalysis();
    return;
  }
  const firstParagraph = currentPageParagraphIndices().find(
    (index) => !isChapterHeading(state.paragraphs[index] || ""),
  );
  if (!Number.isInteger(firstParagraph)) {
    showToast("当前页没有可分析的正文。", { icon: "i-spark" });
    return;
  }
  const paragraphText = state.paragraphs[firstParagraph] || "";
  const sentence = fullSentenceSpanAt(paragraphText, 0).text || paragraphText;
  openAnalysisForText(sentence, {
    bookId: state.currentBook?.id || "",
    bookTitle: state.currentBook?.title || "",
    paragraph: firstParagraph,
  });
}

function analysisAsPlainText() {
  const analysis = state.analysis;
  if (!analysis.result) return analysis.sentence || "";
  const result = analysis.result;
  const lines = [
    analysis.sentence,
    "",
    result.selectionType === "sentence" ? "中文翻译" : "语境释义",
    result.translation || "",
  ];
  if (result.meaning) lines.push("", result.meaning);
  if (result.whyConfusing) lines.push("", result.whyConfusing);
  if (result.structure?.length) {
    lines.push("", "句型结构分析");
    for (const clause of result.structure) {
      lines.push(`${clause.type}：${clause.text}`);
      if (clause.translation) lines.push(`中文：${clause.translation}`);
      for (const part of clause.parts || []) {
        lines.push(`- ${part.label}：${part.word}${part.meaning ? `（${part.meaning}）` : ""}`);
      }
    }
  }
  if (result.grammar?.length) {
    lines.push("", "语法知识点");
    for (const item of result.grammar) lines.push(`- ${item.title}：${item.explanation}`);
  }
  if (result.vocabulary?.length) {
    lines.push("", "重点词汇");
    for (const item of result.vocabulary) lines.push(`- ${item.word} ${item.phonetic || ""}：${item.meaning}`);
  }
  if (result.imitation?.length) {
    lines.push("", "仿写练习");
    for (const item of result.imitation) lines.push(`- ${item}`);
  }
  return lines.join("\n");
}

function readerChatContext() {
  const selected = state.selection?.rawText || "";
  const pageText = currentPageParagraphIndices()
    .slice(0, 24)
    .map((index) => state.paragraphs[index] || "")
    .filter(Boolean)
    .join("\n\n");
  return [
    state.currentBook ? `书名：${state.currentBook.title}` : "",
    state.currentBook?.author ? `作者：${state.currentBook.author}` : "",
    selected ? `用户选中的内容：${selected}` : "",
    pageText ? `当前页正文：\n${pageText}` : "",
  ]
    .filter(Boolean)
    .join("\n\n")
    .slice(0, 10000);
}

function normalizeChatSession(value, index = 0) {
  if (!value || typeof value !== "object") return null;
  const messages = Array.isArray(value.messages)
    ? value.messages
        .filter((message) => message && ["user", "assistant"].includes(message.role))
        .map((message) => ({
          role: message.role,
          content: String(message.content || "").slice(0, 12000),
          ...(message.route ? { route: message.route } : {}),
          ...(message.error ? { error: true } : {}),
          createdAt: Number(message.createdAt) || Date.now(),
        }))
        .slice(-80)
    : [];
  if (!messages.length && !value.id) return null;
  const createdAt = Number(value.createdAt) || messages[0]?.createdAt || Date.now();
  return {
    id: String(value.id || `chat-${createdAt}-${index}`).slice(0, 100),
    title: String(value.title || "").trim().slice(0, 60) || "未命名对话",
    context: String(value.context || "").slice(0, 10000),
    messages,
    createdAt,
    updatedAt: Number(value.updatedAt) || messages.at(-1)?.createdAt || createdAt,
  };
}

function ensureChatSessions() {
  const sessions = [];
  const seen = new Set();
  for (const [index, value] of (Array.isArray(state.chat.sessions) ? state.chat.sessions : []).entries()) {
    const session = normalizeChatSession(value, index);
    if (!session || seen.has(session.id)) continue;
    seen.add(session.id);
    sessions.push(session);
  }
  if (!sessions.length && Array.isArray(state.chat.messages) && state.chat.messages.length) {
    const legacyMessages = normalizeChatSession({
      id: `chat-legacy-${Date.now()}`,
      title: state.chat.messages.find((item) => item?.role === "user")?.content || "旧对话",
      messages: state.chat.messages,
    });
    if (legacyMessages) sessions.push(legacyMessages);
  }
  state.chat.sessions = sessions.sort(
    (left, right) => Number(right.updatedAt || 0) - Number(left.updatedAt || 0),
  );
  const savedActiveId = String(state.chat.activeId || "");
  state.chat.activeId =
    state.chat.sessions.find((session) => session.id === savedActiveId)?.id ||
    state.chat.sessions[0]?.id ||
    "";
  state.chat.messages =
    state.chat.sessions.find((session) => session.id === state.chat.activeId)?.messages || [];
  safeWrite(STORAGE.chatSessions, state.chat.sessions);
  safeWrite(STORAGE.activeChatId, state.chat.activeId);
  renderChatSessions();
  renderChatMessages();
}

function activeChatSession() {
  return (
    state.chat.sessions.find((session) => session.id === state.chat.activeId) || null
  );
}

function createChatSession({ title = "", context = "" } = {}) {
  const now = Date.now();
  const session = {
    id: `chat-${now.toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    title: String(title || "新对话").trim().slice(0, 60) || "新对话",
    context: String(context || "").slice(0, 10000),
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
  state.chat.sessions.unshift(session);
  state.chat.activeId = session.id;
  state.chat.messages = session.messages;
  saveChatHistory();
  renderChatSessions();
  renderChatMessages();
  return session;
}

function selectChatSession(id) {
  const session = state.chat.sessions.find((item) => item.id === id);
  if (!session) return;
  state.chat.activeId = session.id;
  state.chat.messages = session.messages;
  state.chat.context = session.context || state.chat.context;
  safeWrite(STORAGE.activeChatId, state.chat.activeId);
  if (window.innerWidth <= 900) state.chat.historyVisible = false;
  renderChatSessions();
  renderChatMessages();
  els.chatInput?.focus();
}

function toggleChatHistory(force = null) {
  state.chat.historyVisible =
    force === null ? !state.chat.historyVisible : Boolean(force);
  els.chatPanel?.classList.toggle("is-history-open", state.chat.historyVisible);
  els.chatHistoryToggle?.setAttribute(
    "aria-expanded",
    String(state.chat.historyVisible),
  );
  renderChatSessions();
}

function saveChatHistory() {
  let session = activeChatSession();
  if (!session && state.chat.messages.length) {
    session = createChatSession({ context: state.chat.context });
  }
  if (!session) {
    safeWrite(STORAGE.chatHistory, []);
    return;
  }
  session.messages = state.chat.messages.slice(-80);
  session.updatedAt = Date.now();
  session.context = state.chat.context || session.context || "";
  state.chat.sessions.sort(
    (left, right) => Number(right.updatedAt || 0) - Number(left.updatedAt || 0),
  );
  state.chat.sessions = state.chat.sessions.slice(0, 60);
  state.chat.activeId = session.id;
  safeWrite(STORAGE.chatSessions, state.chat.sessions);
  safeWrite(STORAGE.activeChatId, state.chat.activeId);
  safeWrite(STORAGE.chatHistory, session.messages);
  renderChatSessions();
}

function chatRouteMarkup(route = null, error = false) {
  if (!route && !error) return "";
  if (route?.provider === "基础词典" && !route?.fallback) return "";
  if (error) {
    return `<div class="chat-route is-error"><span>回答失败</span><small>输入已保留，可重新发送。</small></div>`;
  }
  const fallback = Boolean(route?.fallback);
  return `
    <div class="chat-route ${fallback ? "is-fallback" : route?.usedUserKey ? "is-user-key" : "is-site-ai"}">
      <span>${fallback ? "已回退站点默认 AI" : route?.usedUserKey ? "本次使用你的 API Key" : "本次使用站点默认 AI"}</span>
      <small>${escapeHtml(route?.provider || "AI")}${route?.model ? ` · ${escapeHtml(route.model)}` : ""}</small>
      ${fallback && route?.fallbackReason ? `<p>${escapeHtml(route.fallbackReason)}</p>` : ""}
    </div>
  `;
}

function renderChatMarkdown(value) {
  return escapeHtml(String(value || ""))
    .replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`\n]+)`/g, "<code>$1</code>")
    .replace(/\n{2,}/g, "<br><br>")
    .replace(/\n/g, "<br>");
}

function renderChatSessions() {
  if (!els.chatSessionList) return;
  ensureChatSessionsIfNeededLite();
  const sessions = state.chat.sessions || [];
  if (!sessions.length) {
    els.chatSessionList.innerHTML = `
      <div class="ai-chat-session-empty">
        <svg><use href="#i-history"></use></svg>
        <strong>还没有历史对话</strong>
        <p>发送第一个问题后会自动存档。</p>
      </div>
    `;
    return;
  }
  els.chatSessionList.innerHTML = sessions
    .map((session) => {
      const preview =
        session.messages.find((message) => message.role === "assistant" && !message.error)
          ?.content || "等待第一个回答";
      return `
        <button
          class="ai-chat-session ${session.id === state.chat.activeId ? "is-active" : ""}"
          type="button"
          data-action="select-chat-session"
          data-chat-id="${escapeHtml(session.id)}"
          aria-current="${session.id === state.chat.activeId ? "true" : "false"}"
        >
          <span>${escapeHtml(session.title || "未命名对话")}</span>
          <small>${escapeHtml(truncate(String(preview).replace(/\s+/g, " "), 46))}</small>
          <time>${escapeHtml(formatShortDate(session.updatedAt))}</time>
        </button>
      `;
    })
    .join("");
}

let chatSessionsEnsuring = false;
function ensureChatSessionsIfNeededLite() {
  if (chatSessionsEnsuring || state.chat.sessions.length) return;
  if (!Array.isArray(state.chat.messages) || !state.chat.messages.length) return;
  chatSessionsEnsuring = true;
  ensureChatSessions();
  chatSessionsEnsuring = false;
}

function renderChatMessages() {
  if (!els.chatMessages) return;
  if (!state.chat.messages.length) {
    els.chatMessages.innerHTML = `
      <div class="deepseek-chat-empty">
        <span class="chat-empty-core"><svg><use href="#i-cyber-core"></use></svg></span>
        <strong>问词汇、语法、句意，或让 AI 改写</strong>
        <p>对话会结合当前阅读内容，并在回答完成后自动存档。</p>
        <div>
          <button type="button" data-chat-prompt="解释这段文字的主要意思">解释主要意思</button>
          <button type="button" data-chat-prompt="分析这句话的语法结构">分析句子结构</button>
          <button type="button" data-chat-prompt="总结这一页的核心观点">总结这一页</button>
        </div>
      </div>
    `;
    return;
  }
  els.chatMessages.innerHTML = state.chat.messages
    .map(
      (message) => `
        <article class="deepseek-message is-${message.role} ${message.error ? "is-error" : ""}">
          <span class="deepseek-message-author">
            ${message.role === "assistant" ? '<svg aria-hidden="true"><use href="#i-cyber-core"></use></svg>' : ""}
            ${message.role === "user" ? "你" : "AI"}
          </span>
          <div>
            <div class="deepseek-message-copy">${renderChatMarkdown(message.content)}</div>
            ${chatRouteMarkup(message.route, Boolean(message.error))}
          </div>
        </article>
      `,
    )
    .join("");
  els.chatMessages.scrollTop = els.chatMessages.scrollHeight;
}

function syncChatBusyState() {
  const submit = els.chatForm?.querySelector('button[type="submit"]');
  if (submit) {
    submit.disabled = state.chat.busy;
    submit.setAttribute("aria-busy", String(state.chat.busy));
  }
  els.chatForm?.classList.toggle("is-busy", state.chat.busy);
}

const AI_CHAT_WIDTH_MIN = 320;
const AI_CHAT_CONTENT_MIN = 380;

function aiChatWidthLimits() {
  const viewport = window.innerWidth || 1280;
  if (viewport <= 900) return { min: AI_CHAT_WIDTH_MIN, max: viewport };
  const maxByContent = viewport - AI_CHAT_CONTENT_MIN - 24;
  const maxByRatio = Math.round(viewport * 0.72);
  return {
    min: AI_CHAT_WIDTH_MIN,
    max: Math.max(AI_CHAT_WIDTH_MIN, Math.min(maxByContent, maxByRatio)),
  };
}

function applyAiChatWidth() {
  if (!state.aiChatWidth) {
    document.documentElement.style.removeProperty("--ai-chat-width");
    return;
  }
  const { min, max } = aiChatWidthLimits();
  const width = Math.round(Math.min(max, Math.max(min, state.aiChatWidth)));
  document.documentElement.style.setProperty("--ai-chat-width", `${width}px`);
}

function initAiChatResize() {
  const panel = els.chatPanel;
  const handle = panel?.querySelector(".ai-drawer-resizer");
  if (!panel || !handle) return;
  let dragging = false;

  const applyWidth = (width) => {
    const { min, max } = aiChatWidthLimits();
    const next = Math.round(Math.min(max, Math.max(min, width)));
    state.aiChatWidth = next;
    document.documentElement.style.setProperty("--ai-chat-width", `${next}px`);
    return next;
  };

  const stop = () => {
    if (!dragging) return;
    dragging = false;
    document.body.classList.remove("ai-drawer-resizing");
    if (state.aiChatWidth) safeWrite(STORAGE.aiChatWidth, state.aiChatWidth);
  };

  handle.addEventListener("pointerdown", (event) => {
    if (window.innerWidth <= 900) return;
    event.preventDefault();
    dragging = true;
    handle.setPointerCapture?.(event.pointerId);
    document.body.classList.add("ai-drawer-resizing");
  });

  handle.addEventListener("pointermove", (event) => {
    if (!dragging) return;
    applyWidth(window.innerWidth - event.clientX);
  });

  handle.addEventListener("pointerup", stop);
  handle.addEventListener("pointercancel", stop);

  handle.addEventListener("dblclick", () => {
    state.aiChatWidth = 0;
    safeWrite(STORAGE.aiChatWidth, 0);
    applyAiChatWidth();
  });

  handle.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const current = Math.round(panel.getBoundingClientRect().width);
    const next = applyWidth(current + (event.key === "ArrowLeft" ? 24 : -24));
    safeWrite(STORAGE.aiChatWidth, next);
  });

  window.addEventListener("resize", applyAiChatWidth, { passive: true });
  applyAiChatWidth();
}

function openDeepSeekChat() {
  if (!state.currentUser) {
    showToast("登录后即可使用 AI 问答。", { icon: "i-user" });
    openAuthDialog();
    return;
  }
  if (els.chatPanel) {
    if (state.panelMode === "analysis") closeAnalysis();
    if (state.panelMode === "notes") closeArticleNotesPanel();
    ensureChatSessions();
    state.chat.open = true;
    state.chat.context = readerChatContext();
    if (els.chatContext) {
      els.chatContext.textContent = state.currentUser?.ai
        ? `${state.currentUser.ai.label} · ${state.currentUser.ai.model} · 你的 API`
        : "站点默认 AI · 可选配置自己的 API";
    }
    els.chatPanel.hidden = false;
    document.body.classList.add("chat-open");
    toggleChatHistory(false);
    renderChatMessages();
    syncChatBusyState();
    window.setTimeout(() => els.chatInput?.focus(), 30);
  }
}

function closeDeepSeekChat() {
  state.chat.open = false;
  state.chat.historyVisible = false;
  if (els.chatPanel) els.chatPanel.hidden = true;
  document.body.classList.remove("chat-open");
}

function clearDeepSeekChat() {
  const session = activeChatSession();
  if (!session?.messages.length) return;
  if (!window.confirm(`要删除当前对话「${session.title}」吗？`)) return;
  state.chat.sessions = state.chat.sessions.filter((item) => item.id !== session.id);
  const next = state.chat.sessions[0] || null;
  state.chat.activeId = next?.id || "";
  state.chat.messages = next?.messages || [];
  safeWrite(STORAGE.chatSessions, state.chat.sessions);
  safeWrite(STORAGE.activeChatId, state.chat.activeId);
  safeWrite(STORAGE.chatHistory, state.chat.messages);
  renderChatSessions();
  renderChatMessages();
}

async function sendDeepSeekChat(message) {
  const content = String(message || els.chatInput?.value || "").trim();
  if (!content || state.chat.busy) return;
  if (!state.currentUser) {
    openAuthDialog();
    return;
  }
  let session = activeChatSession();
  if (!session) {
    session = createChatSession({
      title: truncate(content.replace(/\s+/g, " "), 34),
      context: state.chat.context || readerChatContext(),
    });
  }
  if (!session.title || session.title === "新对话" || session.title === "未命名对话") {
    session.title = truncate(content.replace(/\s+/g, " "), 34);
  }
  state.chat.context = session.context || state.chat.context || readerChatContext();
  state.chat.messages.push({ role: "user", content });
  if (els.chatInput) els.chatInput.value = "";
  state.chat.busy = true;
  syncChatBusyState();
  saveChatHistory();
  renderChatMessages();
  const pending = document.createElement("article");
  pending.className = "deepseek-message is-assistant is-pending";
  pending.innerHTML = `
    <span class="deepseek-message-author"><svg aria-hidden="true"><use href="#i-cyber-core"></use></svg>AI</span>
    <div>
      <span class="chat-thinking"><i></i><i></i><i></i></span>
      正在结合上下文思考…
    </div>
  `;
  els.chatMessages?.append(pending);
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        messages: state.chat.messages,
        context: state.chat.context || readerChatContext(),
      }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "AI 暂时没有响应。");
    state.chat.messages.push({
      role: "assistant",
      content: payload.answer || "AI 没有返回内容。",
      route: payload.aiRoute || {
        usedUserKey: false,
        provider: payload.provider || "站点默认 AI",
        model: payload.model || "",
        fallback: false,
      },
      createdAt: Date.now(),
    });
    if (payload.aiRoute?.fallback) {
      showToast(payload.aiRoute.fallbackReason || "本次回答已回退站点默认 AI。", {
        icon: "i-spark",
        duration: 5000,
      });
    }
  } catch (error) {
    state.chat.messages.push({
      role: "assistant",
      content: error.message || "AI 暂时没有响应，请稍后重试。",
      error: true,
      createdAt: Date.now(),
    });
  } finally {
    state.chat.busy = false;
    syncChatBusyState();
    saveChatHistory();
    renderChatMessages();
  }
}

async function translateSelection() {
  const current = readSelectionAction();
  if (!current || !state.currentBook) return;
  const text = selectionTextForTranslation(current);
  if (!text) return;
  const dialog = document.querySelector("#selection-translation-dialog");
  const original = document.querySelector("#selection-translation-original");
  const result = document.querySelector("#selection-translation-result");
  if (!dialog || !original || !result) return;
  const requestId = ++selectionTranslationRequest;
  original.textContent = text;
  result.classList.remove("is-error");
  result.textContent = "正在翻译…";
  if (!dialog.open) {
    dialog.showModal();
    expandDetail(dialog);
  }
  try {
    const response = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ texts: [text] }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "翻译暂时不可用。");
    if (requestId !== selectionTranslationRequest) return;
    const translation = String((payload.translations || [])[0] || "").trim();
    if (!translation) throw new Error("翻译服务没有返回内容。");
    result.textContent = translation;
  } catch (error) {
    if (requestId !== selectionTranslationRequest) return;
    result.classList.add("is-error");
    result.textContent = `翻译失败：${error.message || "请稍后重试。"}`;
  }
}

function getPeople() {
  const items = safeRead(STORAGE.people, []);
  return Array.isArray(items) ? items : [];
}

function savePeople(items) {
  safeWrite(STORAGE.people, items.slice(0, 500));
}

function openPersonDialog() {
  const current = state.selection;
  if (!current || !state.currentBook) return;
  state.personDraft = {
    ...current,
    bookId: state.currentBook.id,
    bookTitle: state.currentBook.title,
    scopeId: currentReadingScope(),
  };
  hideSelectionToolbar({ force: true });
  const dialog = document.querySelector("#person-dialog");
  const nameInput = document.querySelector("#person-name-input");
  const noteInput = document.querySelector("#person-note-input");
  if (!dialog || !nameInput || !noteInput) return;
  nameInput.value = current.text.trim() || current.query;
  noteInput.value = "";
  dialog.showModal();
  window.setTimeout(() => noteInput.focus(), 40);
}

function savePersonNote() {
  const draft = state.personDraft;
  if (!draft) return;
  if (!state.currentBook || state.currentBook.id !== draft.bookId) {
    showToast("请回到标记所在的书页后再保存人名。", { icon: "i-x" });
    return;
  }
  const name = document.querySelector("#person-name-input")?.value.trim() || draft.text.trim() || draft.query;
  const note = document.querySelector("#person-note-input")?.value.trim() || "";
  if (!name) return;
  const highlight = {
    id: `hl-person-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    paragraph: draft.paragraph,
    start: draft.start,
    end: draft.end,
    text: draft.text,
    page: state.page + 1,
    paragraphNumber: draft.paragraph + 1,
    color: "green",
    createdAt: Date.now(),
    kind: "person",
    personName: name,
    personNote: note,
  };
  if (!addHighlight(highlight)) return;
  const people = getPeople();
  people.unshift({
    id: `person-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    name,
    note,
    bookId: draft.bookId,
    scopeId: draft.scopeId,
    bookTitle: draft.bookTitle,
    paragraph: draft.paragraph,
    start: draft.start,
    end: draft.end,
    highlightId: highlight.id,
    createdAt: Date.now(),
  });
  savePeople(people);
  const dialog = document.querySelector("#person-dialog");
  if (dialog) dialog.close();
  state.personDraft = null;
  showToast(`已用绿色记录人名「${name}」`, { icon: "i-check" });
}

function deletePerson(personId) {
  const people = getPeople();
  const target = people.find((item) => item.id === personId);
  if (!target) return;
  savePeople(people.filter((item) => item.id !== personId));
  if (target.highlightId) {
    const scopeId = target.scopeId || target.bookId;
    const highlights = getHighlights(scopeId).filter((item) => item.id !== target.highlightId);
    saveHighlights(scopeId, highlights);
    if (currentReadingScope() === scopeId) renderReaderPage();
  }
  renderMyPage();
  showToast(`已删除人名备注「${target.name}」`, { icon: "i-trash" });
}

const IRREGULAR_FORM_BASES = {
  went: "go",
  gone: "go",
  was: "be",
  were: "be",
  been: "be",
  had: "have",
  did: "do",
  done: "do",
  made: "make",
  said: "say",
  found: "find",
  thought: "think",
  brought: "bring",
  bought: "buy",
  caught: "catch",
  taught: "teach",
  took: "take",
  taken: "take",
  came: "come",
  saw: "see",
  seen: "see",
  knew: "know",
  known: "know",
  gave: "give",
  given: "give",
  left: "leave",
  felt: "feel",
  kept: "keep",
  slept: "sleep",
  ran: "run",
  began: "begin",
  begun: "begin",
  drank: "drink",
  drunk: "drink",
  swam: "swim",
  swum: "swim",
  wrote: "write",
  written: "write",
  spoke: "speak",
  spoken: "speak",
  broke: "break",
  broken: "break",
  chose: "choose",
  chosen: "choose",
  drove: "drive",
  driven: "drive",
  ate: "eat",
  eaten: "eat",
  fell: "fall",
  fallen: "fall",
  flew: "fly",
  flown: "fly",
  grew: "grow",
  grown: "grow",
  threw: "throw",
  thrown: "throw",
  wore: "wear",
  worn: "wear",
  won: "win",
  lost: "lose",
  paid: "pay",
  met: "meet",
  sent: "send",
  spent: "spend",
  built: "build",
  held: "hold",
  told: "tell",
  sold: "sell",
  stood: "stand",
  understood: "understand",
  lying: "lie",
  dying: "die",
  tying: "tie",
};

const COMMON_FORM_BASES = {
  preserving: "preserve",
  making: "make",
  taking: "take",
  writing: "write",
  using: "use",
  dancing: "dance",
  changing: "change",
  closing: "close",
  creating: "create",
  increasing: "increase",
  arguing: "argue",
  continuing: "continue",
  producing: "produce",
  choosing: "choose",
  driving: "drive",
  giving: "give",
  having: "have",
  living: "live",
  loving: "love",
  moving: "move",
  saving: "save",
  serving: "serve",
  sharing: "share",
  smiling: "smile",
  opening: "open",
  walking: "walk",
  talking: "talk",
  visiting: "visit",
  developing: "develop",
  listening: "listen",
  happening: "happen",
  traveling: "travel",
  cancelling: "cancel",
  beginning: "begin",
  running: "run",
  stopping: "stop",
  getting: "get",
  putting: "put",
  sitting: "sit",
  swimming: "swim",
  preserved: "preserve",
  used: "use",
  created: "create",
  increased: "increase",
  argued: "argue",
  continued: "continue",
  produced: "produce",
  opened: "open",
  walked: "walk",
  talked: "talk",
  visited: "visit",
  developed: "develop",
  listened: "listen",
  happened: "happen",
  travelled: "travel",
  canceled: "cancel",
  cancelled: "cancel",
};

const FORM_NOUN_STOPLIST = new Set([
  "thing",
  "king",
  "spring",
  "bring",
  "sing",
  "ring",
  "wing",
  "string",
  "morning",
  "evening",
  "during",
  "ceiling",
  "building",
  "wedding",
  "meeting",
  "nothing",
  "something",
  "anything",
  "everything",
  "bed",
  "red",
  "need",
  "hundred",
  "is",
  "was",
  "has",
  "this",
  "his",
  "us",
  "yes",
  "news",
  "series",
  "business",
  "glass",
  "class",
  "pass",
  "process",
  "access",
  "success",
  "address",
  "stress",
  "press",
  "dress",
  "boss",
  "loss",
  "cross",
  "miss",
  "kiss",
  "plus",
  "gas",
  "bus",
  "campus",
  "focus",
  "status",
  "virus",
  "analysis",
  "basis",
  "crisis",
  "thesis",
  "species",
  "means",
  "physics",
  "mathematics",
  "economics",
  "politics",
  "ethics",
  "always",
  "perhaps",
  "towards",
  "besides",
  "across",
  "unless",
  "indeed",
  "sacred",
  "wicked",
  "naked",
  "rugged",
  "beloved",
  "aged",
  "sterling",
  "darling",
  "only",
  "early",
  "family",
  "likely",
  "friendly",
]);

function analyzeWordForm(value) {
  const word = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[’']/g, "'");
  if (!word || word.includes(" ") || word.includes("-") || /\d/.test(word)) return null;
  if (IRREGULAR_FORM_BASES[word]) {
    const base = IRREGULAR_FORM_BASES[word];
    return {
      base,
      suffix: "",
      label: "不规则词形",
      explanation: `${word} 是不规则变化形式，原形是 ${base}。`,
    };
  }
  if (COMMON_FORM_BASES[word]) {
    const base = COMMON_FORM_BASES[word];
    const suffix = word.endsWith("ing") ? "-ing" : word.endsWith("ed") ? "-ed" : "";
    return {
      base,
      suffix,
      label: suffix === "-ing" ? "现在分词 / 动名词" : "过去式 / 过去分词",
      explanation: `${base} 是原形；${suffix} 在这里构成${
        suffix === "-ing" ? "现在分词或动名词" : "过去式或过去分词"
      }。`,
    };
  }
  if (FORM_NOUN_STOPLIST.has(word)) return null;

  if (word.endsWith("ing") && word.length > 4) {
    const stem = word.slice(0, -3);
    let base = stem;
    if (/[^aeiou]y$/.test(stem)) base = stem;
    else if (/([b-df-hj-np-tv-z])\1$/.test(stem)) base = stem.slice(0, -1);
    if (base.length >= 2) {
      return {
        base,
        suffix: "-ing",
        label: "现在分词 / 动名词",
        explanation: `${base} 可能是动词原形；-ing 在这里构成现在分词或动名词。`,
        candidates: base.endsWith("e") || base.endsWith("y") ? [base] : [base, `${base}e`],
      };
    }
  }

  if (word.endsWith("ied") && word.length > 4) {
    return {
      base: `${word.slice(0, -3)}y`,
      suffix: "-ed",
      label: "过去式 / 过去分词",
      explanation: `以辅音字母 + y 结尾的动词，变 y 为 i 再加 -ed；原形是 ${word.slice(0, -3)}y。`,
    };
  }
  if (word.endsWith("ed") && word.length > 4) {
    const stem = word.slice(0, -2);
    let base = stem;
    if (/([b-df-hj-np-tv-z])\1$/.test(stem)) base = stem.slice(0, -1);
    else if (/[bcdfgklmnprstvz]$/.test(stem)) base = `${stem}e`;
    return {
      base,
      suffix: "-ed",
      label: "过去式 / 过去分词",
      explanation: `${base} 可能是动词原形；-ed 在这里构成过去式或过去分词。`,
      candidates: base.endsWith("e") ? [base] : [base, `${base}e`],
    };
  }

  if (word.endsWith("ies") && word.length > 3) {
    return {
      base: `${word.slice(0, -3)}y`,
      suffix: "-ies",
      label: "第三人称单数 / 复数",
      explanation: `以辅音字母 + y 结尾的词，变 y 为 i 再加 -es；原形是 ${word.slice(0, -3)}y。`,
    };
  }
  if (word.endsWith("oes") && word.length > 3) {
    return {
      base: word.slice(0, -2),
      suffix: "-es",
      label: "第三人称单数 / 复数",
      explanation: `原形是 ${word.slice(0, -2)}；以 o 结尾的动词常加 -es。`,
    };
  }
  if (word.endsWith("es") && word.length > 3) {
    const base = word.slice(0, -2);
    return {
      base,
      suffix: "-es",
      label: "第三人称单数 / 复数",
      explanation: `${base} 是原形；以 -ch、-sh、-s、-x、-z 结尾时通常加 -es。`,
    };
  }
  if (word.endsWith("s") && word.length > 3) {
    return {
      base: word.slice(0, -1),
      suffix: "-s",
      label: "第三人称单数 / 复数",
      explanation: `${word.slice(0, -1)} 是原形；-s 表示第三人称单数或复数。`,
    };
  }

  const prefixes = [
    ["un", "不、相反"],
    ["re", "再一次、返回"],
    ["dis", "否定、分开"],
    ["pre", "在……之前"],
    ["inter", "在……之间"],
    ["trans", "跨越、转变"],
    ["sub", "在下面、次级"],
    ["over", "过度、在上方"],
    ["under", "不足、在下面"],
    ["anti", "反对"],
    ["auto", "自己"],
    ["bio", "生命"],
    ["geo", "地球"],
    ["tele", "远距离"],
    ["micro", "微小"],
    ["multi", "多个"],
  ];
  for (const [prefix, meaning] of prefixes) {
    if (word.startsWith(prefix) && word.length > prefix.length + 3) {
      return {
        base: word.slice(prefix.length),
        suffix: "",
        prefix: `${prefix}-`,
        label: `前缀 ${prefix}-`,
        explanation: `${prefix}- 常表示“${meaning}”；词干部分是 ${word.slice(prefix.length)}。`,
      };
    }
  }
  return null;
}

function analyzeWordRoot(value) {
  const word = String(value || "").trim().toLowerCase();
  if (!word || word.length < 5 || word.includes(" ") || word.includes("-")) return null;
  const suffixes = [
    ["tion", "名词后缀 -tion", "常把动词变成表示行为或结果的名词"],
    ["sion", "名词后缀 -sion", "常把动词变成表示行为或结果的名词"],
    ["ment", "名词后缀 -ment", "常表示行为、结果或状态"],
    ["ness", "名词后缀 -ness", "常把形容词变成表示性质的名词"],
    ["ity", "名词后缀 -ity", "常把形容词变成表示性质的名词"],
    ["able", "形容词后缀 -able", "表示“能够被……的”"],
    ["ible", "形容词后缀 -ible", "表示“能够被……的”"],
    ["ful", "形容词后缀 -ful", "表示“充满……的”"],
    ["less", "形容词后缀 -less", "表示“没有……的”"],
    ["ous", "形容词后缀 -ous", "表示“具有……性质的”"],
    ["ive", "形容词后缀 -ive", "常表示“具有……倾向或作用的”"],
    ["al", "形容词后缀 -al", "常表示“与……有关的”"],
    ["ly", "后缀 -ly", "常把形容词变成副词；也可构成形容词"],
  ];
  for (const [suffix, label, meaning] of suffixes) {
    if (!word.endsWith(suffix) || word.length <= suffix.length + 3) continue;
    let base = word.slice(0, -suffix.length);
    if (base.endsWith("i")) base = `${base.slice(0, -1)}y`;
    return {
      base,
      suffix: `-${suffix}`,
      label,
      explanation: `${base} + ${suffix}；${meaning}。这是按现代拼写做的构词观察。`,
    };
  }
  return null;
}

function dictionaryMorphologyMarkup(data) {
  const form = data.morphology;
  if (!form) return "";
  const base = form.base || data.word;
  const baseMeaning = data.baseEntry?.meanings?.[0]?.text || "";
  return `
    <div class="dict-morphology">
      <span class="dict-morphology-kicker">词形 / 词根</span>
      <span class="dict-morphology-chain">
        <button type="button" data-action="lookup-word" data-word="${escapeHtml(base)}">${escapeHtml(base)}</button>
        ${form.suffix ? `<span>+ ${escapeHtml(form.suffix)}</span>` : ""}
      </span>
      <em>${escapeHtml(form.label || "构词")}</em>
      ${baseMeaning ? `<small>原形释义 · ${escapeHtml(baseMeaning)}</small>` : ""}
    </div>
  `;
}

function dictionaryMorphologyDetailMarkup(data) {
  const etymology = data.etymology || [];
  const rootAnalysis = data.morphology || data.rootAnalysis;
  const word = data.word || state.dictionary?.query || "";
  return `
    ${dictionaryMorphologyMarkup(data)}
    ${
      etymology.length
        ? `<div class="etymology-list">${etymology.map((item) => `<p class="etymology-item"><strong>${escapeHtml(item.lang === "zh" ? "中文" : "EN")}</strong>${escapeHtml(item.text)}</p>`).join("")}</div>`
        : `<div class="word-formation">
            <p><strong>构词分析</strong> ${
              rootAnalysis
                ? `${escapeHtml(rootAnalysis.base || word)}${rootAnalysis.suffix ? ` + ${escapeHtml(rootAnalysis.suffix)}` : ""}`
                : "没有明显的常见前后缀"
            }</p>
            <p>${escapeHtml(rootAnalysis?.explanation || "词典没有收录更早的词源；可以先从这个词的原形和例句记忆。")}</p>
            ${
              data.baseEntry?.meanings?.length
                ? `<p><strong>原形释义</strong> ${escapeHtml(
                    data.baseEntry.meanings
                      .slice(0, 2)
                      .map((item) => `${item.pos ? `${item.pos} ` : ""}${item.text}`)
                      .join("；"),
                  )}</p>`
                : ""
            }
          </div>`
    }
  `;
}

function openMorphologyPreview() {
  const data = state.dictionary?.data;
  const dialog = document.querySelector("#morphology-preview-dialog");
  const content = document.querySelector("#morphology-preview-content");
  const word = document.querySelector("#morphology-preview-word");
  if (!data || !dialog || !content || !word) return;
  word.textContent = data.word || state.dictionary?.query || "";
  content.innerHTML = dictionaryMorphologyDetailMarkup(data);
  if (!dialog.open) dialog.showModal();
}

async function enrichWordForm(data, request) {
  const form = data.morphology;
  if (!form?.base || form.base === String(data.word || "").toLowerCase()) return;
  const candidates = [...new Set([form.base, ...(form.candidates || [])].filter(Boolean))];
  for (const candidate of candidates) {
    try {
      const response = await fetch(`/api/dictionary?word=${encodeURIComponent(candidate)}`);
      const base = await response.json().catch(() => ({}));
      if (!response.ok || state.dictionary !== request) continue;
      if (!Array.isArray(base.meanings) || !base.meanings.length) continue;
      data.baseEntry = {
        word: base.word || candidate,
        meanings: base.meanings || [],
        preview: base.preview || "",
      };
      data.morphology.base = base.word || candidate;
      if (!data.etymology?.length && base.etymology?.length) data.etymology = base.etymology;
      if (!data.forms?.length && base.forms?.length) data.forms = base.forms;
      renderDictionaryPanel();
      break;
    } catch {
      // Try the next spelling candidate.
    }
  }
  try {
    const response = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(form.base)}`,
    );
    if (!response.ok) return;
    const payload = await response.json();
    const origin = Array.isArray(payload) ? payload.find((entry) => entry.origin)?.origin : "";
    if (origin && !data.etymology?.length && state.dictionary === request) {
      data.etymology = [{ lang: "EN", text: origin }];
      renderDictionaryPanel();
    }
  } catch {
    // Origin lookup is optional; morphology remains available offline.
  }
}

async function enrichEtymology(data, word, request) {
  if (data.etymology?.length) return;
  try {
    const response = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`,
    );
    if (!response.ok) return;
    const payload = await response.json();
    const origin = Array.isArray(payload) ? payload.find((entry) => entry.origin)?.origin : "";
    if (origin && state.dictionary === request && !data.etymology?.length) {
      data.etymology = [{ lang: "EN", text: origin }];
      renderDictionaryPanel();
    }
  } catch {
    // The construction analysis remains available if this optional source fails.
  }
}

/* Dictionary */

function getRecentWords() {
  const words = safeRead(STORAGE.recentWords, []);
  return Array.isArray(words) ? words.slice(0, 8) : [];
}

function addRecentWord(word) {
  const normalized = word.toLowerCase();
  const words = getRecentWords().filter((item) => item.toLowerCase() !== normalized);
  words.unshift(word);
  safeWrite(STORAGE.recentWords, words.slice(0, 20));
}

function sidePanelMarkup() {
  if (state.panelMode === "analysis") return analysisPanelMarkup();
  if (state.panelMode === "notes") return articleNotesPanelMarkup();
  return dictionaryPanelMarkup();
}

function analysisPanelMarkup() {
  const sentence = String(state.analysis?.sentence || "");
  const kind = classifySelectionText(sentence).kind;
  const title = {
    word: "单词讲解",
    short: "短语辨析",
    sentence: "句子讲解",
  }[kind] || "句子讲解";
  return `
    <div class="side-analysis-shell englio-analysis-shell">
      <header class="ai-analysis-head englio-analysis-head">
        <div>
          <span class="ai-analysis-icon englio-analysis-icon">
            <svg aria-hidden="true"><use href="#i-analysis-note"></use></svg>
          </span>
          <div>
            <h2 id="ai-analysis-title">${escapeHtml(title)}</h2>
          </div>
        </div>
        <div class="ai-analysis-head-actions">
          <button class="analysis-speak-action" type="button" data-action="speak-analysis-sentence" aria-label="朗读当前讲解的句子" title="朗读当前讲解的句子">
            <svg><use href="#i-volume"></use></svg>
            <span>朗读</span>
          </button>
          <button type="button" data-action="copy-analysis" aria-label="复制分析结果" title="复制分析">
            <svg><use href="#i-notebook"></use></svg>
          </button>
          <button type="button" data-action="close-analysis" aria-label="关闭 AI 分析">
            <svg><use href="#i-x"></use></svg>
          </button>
        </div>
      </header>
      <div class="ai-analysis-content" id="ai-analysis-content" aria-live="polite"></div>
    </div>
  `;
}

function dictionaryPanelMarkup() {
  if (!state.dictionary) return dictionaryHomeMarkup();
  if (state.dictionary.status === "loading") return dictionaryLoadingMarkup();
  if (state.dictionary.status === "error") return dictionaryErrorMarkup();
  return dictionaryEntryMarkup(state.dictionary.data);
}

function dictionarySearchFormMarkup(value = "", className = "") {
  return `
    <form class="dict-search-form ${className}" id="dict-search-form">
      <svg><use href="#i-search"></use></svg>
      <input id="dict-search-input" name="word" type="search" value="${escapeHtml(value)}" placeholder="输入英文单词" autocomplete="off" aria-label="搜索英文单词" />
      <button class="dict-search-submit" type="submit">查询</button>
      <button class="dict-search-clear" type="button" data-action="clear-dictionary-query" ${value ? "" : "disabled"}>清空</button>
    </form>
  `;
}

function dictionaryHomeMarkup() {
  const recent = getRecentWords();
  return `
    <div class="dict-home">
      <div class="dict-home-mark"><svg><use href="#i-search"></use></svg></div>
      <h3>查词与翻译</h3>
      <p>选中单词或句子使用工具栏，也可以开启「辅助划词」后直接点击正文中的单词。</p>
      ${dictionarySearchFormMarkup()}
      ${
        recent.length
          ? `
            <div class="dict-recent">
              <div class="dict-recent-label">最近查过</div>
              <div class="recent-word-list">
                ${recent.map((word) => `<button class="recent-word" type="button" data-recent-word="${escapeHtml(word)}">${escapeHtml(word)}</button>`).join("")}
              </div>
            </div>
          `
          : ""
      }
      <div class="dict-hint">
        <strong>阅读快捷方式</strong>
        选中句子后按 Alt+A 可打开完整 AI 分析；Alt+1、Alt+2、Alt+3 可独立切换三项辅助功能。
      </div>
    </div>
  `;
}

function dictionaryLoadingMarkup() {
  return `
    <div class="dict-loading" aria-label="正在查询词典">
      ${dictionarySearchFormMarkup(state.dictionary?.query || "", "dict-entry-search")}
      ${
        state.dictionary?.fastTranslation
          ? `<div class="dict-fast-preview">
              <span>快速释义</span>
              <strong>${escapeHtml(state.dictionary.fastTranslation)}</strong>
              <small>详细释义继续加载中…</small>
            </div>`
          : ""
      }
      <div class="dict-loading-head"></div>
      <div class="dict-loading-line"></div>
      <div class="dict-loading-line"></div>
      <div class="dict-loading-block"></div>
      <div class="dict-loading-line"></div>
      <div class="dict-loading-line"></div>
      <p class="dict-loading-note">正在查询「${escapeHtml(state.dictionary?.query || "")}」…</p>
      ${dictionaryHighlightCancelMarkup()}
    </div>
  `;
}

function dictionaryErrorMarkup() {
  return `
    <div class="dict-error">
      ${dictionarySearchFormMarkup(state.dictionary?.query || "", "dict-entry-search")}
      <h3>词典没有回应</h3>
      <p>${escapeHtml(state.dictionary?.error || "请检查网络后再试。")}</p>
      <div class="reader-error-actions">
        <button class="button-primary" type="button" data-action="retry-dict">重新查询</button>
        <button class="button-secondary" type="button" data-action="close-dict">先继续阅读</button>
      </div>
      ${dictionaryHighlightCancelMarkup()}
    </div>
  `;
}

function dictionaryHighlightCancelMarkup() {
  if (!state.dictionary?.meta?.highlightId) return "";
  return `
    <button class="dict-cancel-highlight" type="button" data-action="remove-current-highlight">
      <svg><use href="#i-trash"></use></svg>
      取消这个原文标记
    </button>
  `;
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function dictionaryContextFor(query, meta = {}) {
  const paragraphIndex = Number(meta.paragraph);
  if (!Number.isInteger(paragraphIndex) || paragraphIndex < 0) return null;
  const paragraph = String(state.paragraphs[paragraphIndex] || "");
  if (!paragraph.trim()) return null;

  let start = Number(meta.start);
  let end = Number(meta.end);
  let target = String(meta.text || query || "").trim();
  if ((!Number.isFinite(start) || !Number.isFinite(end)) && meta.highlightId) {
    const highlight = getHighlights(meta.highlightScope || meta.bookId || currentReadingScope()).find(
      (item) => item.id === meta.highlightId,
    );
    if (highlight) {
      start = Number(highlight.start);
      end = Number(highlight.end);
      target = String(highlight.text || target).trim();
    }
  }
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    const match = new RegExp(escapeRegExp(query), "i").exec(paragraph);
    if (!match) return null;
    start = match.index;
    end = start + match[0].length;
    target = match[0];
  }

  const sentence = sentenceSpanAt(paragraph, start);
  if (!sentence.text) return null;
  const targetPattern = new RegExp(escapeRegExp(target || query), "i");
  const taggedSentence = sentence.text.replace(targetPattern, (match) => `[[${match}]]`);
  return {
    sentence: sentence.text,
    taggedSentence: taggedSentence === sentence.text ? sentence.text : taggedSentence,
    target: target || query,
    meaning: "",
    translation: "",
    status: "loading",
  };
}

function inferDictionaryPos(sentence, word) {
  const source = String(sentence || "");
  const normalizedWord = String(word || "").toLowerCase();
  const index = source.toLowerCase().indexOf(normalizedWord);
  if (index < 0) return "";
  const before = source.slice(Math.max(0, index - 36), index).toLowerCase();
  const after = source.slice(index + normalizedWord.length, index + normalizedWord.length + 36).toLowerCase();
  if (
    normalizedWord === "that" &&
    /\b(?:say|said|says|think|thought|know|knew|believe|believed|hope|hoped|find|found|show|shows|suggest|suggests|notice|noticed|feel|felt)\s*$/.test(before) &&
    /^\s+(?:a|an|the|it|he|she|they|we|you|i|there)\b/.test(after)
  ) {
    return "conj";
  }
  if (
    ["that", "which", "who", "whom", "whose"].includes(normalizedWord) &&
    /\b(?:the|a|an|this|that|these|those|person|people|place|thing|room|book|man|woman|child)\s*$/.test(before)
  ) {
    return "pron";
  }
  if (/(?:ing|ed)$/.test(normalizedWord) && /\b(?:am|is|are|was|were|be|been|being)\s+$/.test(before)) return "v";
  if (/\b(?:to|will|would|can|could|should|may|might|must|do|does|did|not)\s+$/.test(before)) return "v";
  if (/\b(?:is|are|was|were|be|been|being|seems?|looks?|becomes?|feels?)\s+$/.test(before)) return "adj";
  if (/\b(?:a|an|the|this|that|these|those|his|her|their|our|my|your|its|some|any|many|few|most|several)\s+$/.test(before)) return "n";
  if (/\b(?:very|more|most|less|quite|rather|extremely)\s+$/.test(before)) return "adj";
  return "";
}

function dictionaryPosGroup(pos = "") {
  const value = String(pos).toLowerCase();
  if (/^n|^noun|^名/.test(value)) return "n";
  if (/^v|^vi|^vt|^动/.test(value)) return "v";
  if (/^adj|^形/.test(value)) return "adj";
  if (/^adv|^副/.test(value)) return "adv";
  if (/^conj|^连/.test(value)) return "conj";
  if (/^pron|^代/.test(value)) return "pron";
  if (/^det|^限/.test(value)) return "det";
  return "";
}

function contextualMeaningFor(data, context, markedMeaning = "") {
  const meanings = data?.meanings || [];
  if (!meanings.length) return String(markedMeaning || "").trim();
  const guessed = inferDictionaryPos(context.sentence, context.target);
  const matching = guessed ? meanings.find((item) => dictionaryPosGroup(item.pos) === guessed) : null;
  if (matching) {
    const marker = String(markedMeaning || "").trim();
    if (marker && matching.text.includes(marker)) return marker;
    return String(matching.text || "")
      .split(/[；;]/)
      .slice(0, 2)
      .join("；")
      .trim();
  }
  if (markedMeaning) return String(markedMeaning).trim();
  return String(meanings[0].text || "")
    .split(/[；;]/)
    .slice(0, 2)
    .join("；")
    .trim();
}

function contextSentenceMarkup(context) {
  const sentence = String(context.sentence || "");
  const target = String(context.target || "");
  const pattern = target ? new RegExp(escapeRegExp(target), "i") : null;
  const match = pattern?.exec(sentence);
  if (!match) return escapeHtml(sentence);
  const before = sentence.slice(0, match.index);
  const after = sentence.slice(match.index + match[0].length);
  return `${escapeHtml(before)}<mark>${escapeHtml(match[0])}</mark>${escapeHtml(after)}`;
}

function dictionaryContextMarkup() {
  const context = state.dictionary?.context;
  if (!context) return "";
  return `
    <section class="dict-context" aria-label="文章中的语境释义">
      <div class="dict-context-head">
        <span>文中释义</span>
        ${context.status === "loading" ? "<small>正在结合当前句子判断…</small>" : ""}
      </div>
      ${context.meaning ? `<strong class="dict-context-meaning">${escapeHtml(context.meaning)}</strong>` : ""}
      <p class="dict-context-sentence">${contextSentenceMarkup(context)}</p>
      ${
        context.translation
          ? `<p class="dict-context-translation">${escapeHtml(context.translation)}</p>`
          : ""
      }
    </section>
  `;
}

const HIGHLIGHT_COLOR_LABELS = {
  yellow: "黄色",
  green: "绿色",
  pink: "粉色",
  blue: "蓝色",
};

function currentDictionaryHighlight() {
  const meta = state.dictionary?.meta || {};
  const scopeId = meta.highlightScope || meta.bookId || currentReadingScope();
  if (!meta.highlightId || !scopeId) return null;
  return getHighlights(scopeId).find((item) => item.id === meta.highlightId) || null;
}

function dictionaryHighlightColorMarkup(highlight) {
  if (!highlight) return "";
  const activeColor = highlight.color || "yellow";
  if (highlight.kind === "person") {
    return `
      <div class="dict-color-row dict-color-row-person">
        <span class="dict-color-label">标记颜色</span>
        <span class="dict-color-person-note"><i aria-hidden="true"></i>人名备注保持绿色，可在「我的」中修改或删除备注。</span>
      </div>
    `;
  }
  return `
    <div class="dict-color-row">
      <span class="dict-color-label">当前标记</span>
      <strong class="dict-color-current-word" title="${escapeHtml(highlight.text || "")}">「${escapeHtml(String(highlight.text || "").slice(0, 48))}${String(highlight.text || "").length > 48 ? "…" : ""}」</strong>
      <div class="dict-color-choices" role="group" aria-label="更换当前标记颜色">
        ${Object.entries(HIGHLIGHT_COLOR_LABELS)
          .map(
            ([color, label]) => `
              <button
                class="dict-color-choice ${activeColor === color ? "is-active" : ""}"
                type="button"
                data-action="change-highlight-color"
                data-book-id="${escapeHtml(state.dictionary?.meta?.highlightScope || state.dictionary?.meta?.bookId || currentReadingScope())}"
                data-highlight-id="${escapeHtml(highlight.id)}"
                data-mark-color="${color}"
                aria-pressed="${activeColor === color}"
                aria-label="改为${label}高亮"
                title="改为${label}"
              >
                <i class="hl-${color}" aria-hidden="true"></i>
                <span>${label}</span>
              </button>
            `,
          )
          .join("")}
      </div>
      <small class="dict-prefetch-note">这里只修改当前这个单词的高亮颜色，不影响其他标记。</small>
    </div>
  `;
}

function highlightPageNumber(item) {
  const storedPage = Number(item?.page);
  if (Number.isFinite(storedPage) && storedPage > 0) return storedPage;
  const paragraph = Number(item?.paragraph);
  if (!Number.isInteger(paragraph) || paragraph < 0) return 1;
  if (item.scopeId === currentReadingScope() && state.visibleParagraphs.length) {
    const position = state.visibleParagraphs.indexOf(paragraph);
    if (position >= 0) return Math.floor(position / PAGE_SIZE) + 1;
  }
  return Math.floor(paragraph / PAGE_SIZE) + 1;
}

function highlightParagraphNumber(item) {
  const paragraph = Number(item?.paragraph);
  if (!Number.isInteger(paragraph) || paragraph < 0) return 1;
  if (item.scopeId === currentReadingScope() && state.visibleParagraphs.length) {
    const position = state.visibleParagraphs.indexOf(paragraph);
    if (position >= 0) return position + 1;
  }
  return paragraph + 1;
}

function priorHighlightRecordsFor(word, currentHighlightId = "") {
  const normalized = normalizeWord(word).toLowerCase();
  if (!normalized) return [];
  return allHighlightRecords().filter(
    (item) =>
      item.id !== currentHighlightId &&
      normalizeWord(item.text).toLowerCase() === normalized,
  );
}

function dictionaryPriorHighlightsMarkup(data, currentHighlightId = "") {
  const records = priorHighlightRecordsFor(data?.word || state.dictionary?.query || "", currentHighlightId);
  if (!records.length) return "";
  return `
    <details class="dict-prior-marks" open>
      <summary>
        <span>这个单词的过往标记</span>
        <strong>${records.length} 处</strong>
      </summary>
      <div class="dict-prior-list">
        ${records
          .map((item) => {
            const book = findBook(item.bookId);
            const bookLabel = book?.titleZh
              ? `${book.titleZh} · ${book.title}`
              : book?.title || "已移除的书";
            const page = highlightPageNumber(item);
            const paragraph = highlightParagraphNumber(item);
            return `
              <button
                class="dict-prior-row"
                type="button"
                data-action="open-highlight-source"
                data-highlight-id="${escapeHtml(item.id)}"
                aria-label="回到 ${escapeHtml(bookLabel)} 第 ${page} 页第 ${paragraph} 段的原文"
              >
                <span class="dict-prior-swatch hl-${escapeHtml(item.color || "yellow")}" aria-hidden="true"></span>
                <span class="dict-prior-copy">
                  <strong>${escapeHtml(bookLabel)}</strong>
                  <small>第 ${page} 页 · 第 ${paragraph} 段 · ${formatShortDate(item.createdAt)}</small>
                </span>
                <svg><use href="#i-arrow"></use></svg>
              </button>
            `;
          })
          .join("")}
      </div>
    </details>
  `;
}

function dictionaryLegacyEntryMarkup(data) {
  if (!data) return dictionaryErrorMarkup();
  const saved = isWordSaved(data.word);
  const uk = data.phonetic?.uk || "";
  const us = data.phonetic?.us || "";
  const meanings = data.meanings || [];
  const examples = data.examples || [];
  const phrases = data.phrases || [];
  const etymology = data.etymology || [];
  const rootAnalysis = data.morphology || data.rootAnalysis;
  const linkedHighlight = state.dictionary?.meta?.highlightId;
  const activeHighlight = currentDictionaryHighlight();
  const context = state.dictionary?.context;
  const word = data.word || state.dictionary?.query || "";
  const primaryMeaning =
    String(context?.meaning || "").trim() ||
    String(meanings[0]?.text || "").trim() ||
    "暂无可用的简明释义。";
  const contextTranslation = String(context?.translation || "").trim();
  return `
    <div class="dictionary-entry dict-study-panel">
      <header class="dict-study-header">
        <div class="dict-study-title">
          <span>单词讲解</span>
          <h2 class="dict-word">${escapeHtml(word)}</h2>
        </div>
        <div class="dict-head-actions">
          ${
            linkedHighlight
              ? `<button class="dict-icon-btn" type="button" data-action="remove-current-highlight" aria-label="取消这个标记" title="取消这个标记"><svg><use href="#i-trash"></use></svg></button>`
              : ""
          }
          <a class="dict-icon-btn" href="${escapeHtml(data.source?.url || "#")}" target="_blank" rel="noreferrer" aria-label="打开词典来源">
            <svg><use href="#i-external"></use></svg>
          </a>
          <button class="dict-icon-btn dict-mobile-close" type="button" data-action="close-dict" aria-label="关闭单词讲解" title="关闭单词讲解">
            <svg><use href="#i-x"></use></svg>
          </button>
        </div>
      </header>
      <div class="dict-pronunciation-row">
        ${uk ? `<span><b>UK</b> /${escapeHtml(uk)}/ <button type="button" data-audio="${escapeHtml(data.audio?.uk || "")}" data-audio-text="${escapeHtml(word)}" aria-label="播放英式发音"><svg><use href="#i-volume"></use></svg></button></span>` : ""}
        ${us ? `<span><b>US</b> /${escapeHtml(us)}/ <button type="button" data-audio="${escapeHtml(data.audio?.us || "")}" data-audio-text="${escapeHtml(word)}" aria-label="播放美式发音"><svg><use href="#i-volume"></use></svg></button></span>` : ""}
        ${!uk && !us && data.audio?.us ? `<button class="dict-pronounce-wide" type="button" data-audio="${escapeHtml(data.audio.us)}" data-audio-text="${escapeHtml(word)}"><svg><use href="#i-volume"></use></svg>播放发音</button>` : ""}
      </div>

      <section class="dict-core-meaning" aria-label="${context ? "本句释义" : "常用释义"}">
        <div class="dict-core-head">
          <span><svg><use href="#i-translate"></use></svg>${context ? "本句释义" : "常用释义"}</span>
          <small>${context ? "结合当前句子判断" : "优先显示最常用含义"}</small>
        </div>
        <div class="dict-core-word">
          <strong>${escapeHtml(word)}</strong>
          <span>${escapeHtml([data.meanings?.[0]?.pos, us || uk].filter(Boolean).join(" · "))}</span>
        </div>
        <p class="dict-core-meaning-line"><b>本句释义</b><strong>${escapeHtml(primaryMeaning)}</strong></p>
        ${
          context?.sentence
            ? `<blockquote class="dict-core-sentence">${contextSentenceMarkup(context)}</blockquote>`
            : ""
        }
        ${
          contextTranslation
            ? `<p class="dict-core-translation">${escapeHtml(contextTranslation)}</p>`
            : ""
        }
      </section>

      ${dictionarySaveMarkup(data, saved, linkedHighlight)}
      ${dictionaryHighlightColorMarkup(activeHighlight)}
      ${dictionaryPriorHighlightsMarkup(data, linkedHighlight)}

      <details class="dict-fold">
        <summary>
          <span>其他常见释义</span>
          <small>${meanings.length} 项</small>
        </summary>
        <div class="dict-fold-body">
          ${data.fallbackTranslation ? `<p class="dict-fallback-note">词典暂时没有返回完整词条，这里先显示整词翻译。</p>` : ""}
          <ul class="meaning-list">
            ${
              meanings.length
                ? meanings
                    .map(
                      (item) =>
                        `<li class="meaning"><span class="meaning-pos">${escapeHtml(item.pos || "—")}</span><span>${escapeHtml(item.text)}</span></li>`,
                    )
                    .join("")
                : `<li class="meaning"><span class="meaning-pos">—</span><span>暂无可用的简明释义。</span></li>`
            }
          </ul>
          ${(data.examTags || []).length ? `<div class="exam-tags">${data.examTags.map((tag) => `<span class="exam-tag">${escapeHtml(tag)}</span>`).join("")}</div>` : ""}
          ${(data.forms || []).length ? `<div class="word-forms">${data.forms.map((form) => `${escapeHtml(form.name)} <span>${escapeHtml(form.value)}</span>`).join(" ")}</div>` : ""}
          ${
            (data.englishDefinitions || []).length
              ? `<div class="dict-fold-subhead">English definitions</div>
                 <div class="example-list">${data.englishDefinitions
                   .map(
                     (item) =>
                       `<p class="example-en"><span class="meaning-pos">${escapeHtml(item.pos || "")}</span> ${escapeHtml(item.text)}</p>`,
                   )
                   .join("")}</div>`
              : ""
          }
        </div>
      </details>

      <details class="dict-fold">
        <summary>
          <span>例句</span>
          <small>${examples.length ? `${examples.length} 条` : "暂无"}</small>
        </summary>
        <div class="dict-fold-body">
          ${
            examples.length
              ? `<div class="example-list">${examples
                  .map(
                    (item) =>
                      `<figure class="example"><p class="example-en">${escapeHtml(item.en)}</p>${item.zh ? `<figcaption class="example-zh">${escapeHtml(item.zh)}</figcaption>` : ""}</figure>`,
                  )
                  .join("")}</div>`
              : `<p class="example-zh">这个词暂时没有可用例句。</p>`
          }
        </div>
      </details>

      <details class="dict-fold">
        <summary>
          <span>常见用法</span>
          <small>${phrases.length + (data.synonyms || []).length} 项</small>
        </summary>
        <div class="dict-fold-body">
          ${
            phrases.length
              ? `<div class="dict-fold-subhead">词组短语</div>
                 <ul class="phrase-list">${phrases.map((item) => `<li class="phrase-row"><strong>${escapeHtml(item.text)}</strong><span>${escapeHtml(item.meaning || "")}</span></li>`).join("")}</ul>`
              : ""
          }
          ${
            (data.synonyms || []).length
              ? `<div class="dict-fold-subhead">近义词</div>
                 <ul class="synonym-list">${data.synonyms.map((item) => `<li class="synonym-row"><strong>${escapeHtml(item.words.join(", "))}</strong><span>${escapeHtml(item.meaning || item.pos || "")}</span></li>`).join("")}</ul>`
              : ""
          }
          ${!phrases.length && !(data.synonyms || []).length ? `<p class="example-zh">暂无相关短语或近义词。</p>` : ""}
        </div>
      </details>

      <details class="dict-fold" open>
        <summary>
          <span>词形与词源</span>
          <small>原 AI 分析保留</small>
        </summary>
        <div class="dict-fold-body">
          ${dictionaryMorphologyMarkup(data)}
          ${
            etymology.length
              ? `<div class="etymology-list">${etymology.map((item) => `<p class="etymology-item"><strong>${escapeHtml(item.lang === "zh" ? "中文" : "EN")}</strong>${escapeHtml(item.text)}</p>`).join("")}</div>`
              : `<div class="word-formation">
                  <p><strong>构词分析</strong> ${
                    rootAnalysis
                      ? `${escapeHtml(rootAnalysis.base || word)}${rootAnalysis.suffix ? ` + ${escapeHtml(rootAnalysis.suffix)}` : ""}`
                      : "没有明显的常见前后缀"
                  }</p>
                  <p>${escapeHtml(rootAnalysis?.explanation || "词典没有收录更早的词源；可以先从这个词的原形和例句记忆。")}</p>
                  ${
                    data.baseEntry?.meanings?.length
                      ? `<p><strong>原形释义</strong> ${escapeHtml(
                          data.baseEntry.meanings
                            .slice(0, 2)
                            .map((item) => `${item.pos ? `${item.pos} ` : ""}${item.text}`)
                            .join("；"),
                        )}</p>`
                      : ""
                  }
                </div>`
          }
          <div class="morphology-card-actions">
            <button class="morphology-preview-button" type="button" data-action="open-morphology-preview">
              放大预览
            </button>
          </div>
        </div>
      </details>

      ${linkedHighlight ? `<button class="dict-remove-highlight" type="button" data-action="remove-current-highlight"><svg><use href="#i-trash"></use></svg>取消这个原文标记</button>` : ""}
      <div class="dict-source">
        <span>${data.fallbackTranslation ? "词典未收录 · 以下为整词翻译" : data.fallback ? "本地简释 · 网络恢复后会重新查询" : "释义与发音来自有道词典"}</span>
        ${
          data.source?.url
            ? `<a href="${escapeHtml(data.source.url)}" target="_blank" rel="noreferrer">查看原页 <svg><use href="#i-external"></use></svg></a>`
            : ""
        }
      </div>
    </div>
  `;
}

function dictionaryEntryMarkup(data) {
  if (!data) return dictionaryErrorMarkup();
  const saved = isWordSaved(data.word);
  const uk = data.phonetic?.uk || "";
  const us = data.phonetic?.us || "";
  const meanings = data.meanings || [];
  const examples = data.examples || [];
  const phrases = data.phrases || [];
  const etymology = data.etymology || [];
  const rootAnalysis = data.morphology || data.rootAnalysis;
  const linkedHighlight = state.dictionary?.meta?.highlightId;
  const activeHighlight = currentDictionaryHighlight();
  const context = state.dictionary?.context;
  const word = data.word || state.dictionary?.query || "";
  const englishDefinitions = data.englishDefinitions || [];
  const primaryMeaning =
    String(context?.meaning || "").trim() ||
    String(meanings[0]?.text || "").trim() ||
    "暂无可用的简明释义。";
  const contextTranslation = String(context?.translation || "").trim();
  const hasUsage = phrases.length || (data.synonyms || []).length;
  const hasMorphology = etymology.length || rootAnalysis || data.baseEntry?.meanings?.length;
  return `
    <div class="dictionary-entry dict-study-panel englio-word-panel">
      <header class="englio-word-head">
        <div class="englio-word-title">
          <span class="englio-word-kind">单词</span>
          <h2 class="dict-word">单词讲解</h2>
        </div>
        <div class="dict-head-actions englio-word-actions">
          ${
            linkedHighlight
              ? `<button class="dict-icon-btn" type="button" data-action="remove-current-highlight" aria-label="取消这个标记" title="取消这个标记"><svg><use href="#i-trash"></use></svg></button>`
              : ""
          }
          <a class="dict-icon-btn" href="${escapeHtml(data.source?.url || "#")}" target="_blank" rel="noreferrer" aria-label="打开词典来源">
            <svg><use href="#i-external"></use></svg>
          </a>
          <button class="dict-close-text dict-mobile-close" type="button" data-action="close-dict" aria-label="关闭单词讲解" title="关闭单词讲解">
            <span>关闭</span>
            <svg aria-hidden="true"><use href="#i-x"></use></svg>
          </button>
        </div>
      </header>
      ${dictionarySearchFormMarkup(word, "dict-entry-search")}
      ${chatRouteMarkup(data.aiRoute)}
      <div class="englio-word-content">
        <section class="englio-word-card">
          <div class="englio-card-title">
            <span>释义</span>
            <small>${meanings.length} 项</small>
          </div>
          <details class="englio-word-fold englio-primary-definition" open>
            <summary>
              <span>${context ? "本句释义" : "常用释义"}</span>
              <span class="englio-fold-mark" aria-hidden="true"></span>
            </summary>
            <div class="englio-fold-body">
              <p class="englio-definition-line"><span>单词：</span><strong>${escapeHtml(word)}</strong></p>
              ${
                uk || us
                  ? `<div class="englio-definition-pronunciation">
                      ${uk ? `<span><span>音标：</span>/${escapeHtml(uk)}/ <button type="button" data-audio="${escapeHtml(data.audio?.uk || "")}" data-audio-text="${escapeHtml(word)}" aria-label="播放英式发音"><svg><use href="#i-volume"></use></svg></button></span>` : ""}
                      ${us ? `<span><span>美式：</span>/${escapeHtml(us)}/ <button type="button" data-audio="${escapeHtml(data.audio?.us || "")}" data-audio-text="${escapeHtml(word)}" aria-label="播放美式发音"><svg><use href="#i-volume"></use></svg></button></span>` : ""}
                    </div>`
                  : data.audio?.us
                    ? `<button class="dict-pronounce-wide" type="button" data-audio="${escapeHtml(data.audio.us)}" data-audio-text="${escapeHtml(word)}"><svg><use href="#i-volume"></use></svg>播放发音</button>`
                    : ""
              }
              <p class="englio-definition-line"><span>本句释义：</span><strong>${escapeHtml(primaryMeaning)}</strong></p>
              ${
                context?.sentence
                  ? `<blockquote class="englio-context-sentence">${contextSentenceMarkup(context)}</blockquote>`
                  : ""
              }
              ${
                contextTranslation
                  ? `<p class="englio-definition-line"><span>简单理解：</span>${escapeHtml(contextTranslation)}</p>`
                  : ""
              }
            </div>
          </details>
          <details class="englio-word-fold">
            <summary>
              <span>其他常见释义</span>
              <span class="englio-fold-mark" aria-hidden="true"></span>
            </summary>
            <div class="englio-fold-body">
              ${data.fallbackTranslation ? `<p class="dict-fallback-note">词典暂时没有返回完整词条，这里先显示整词翻译。</p>` : ""}
              <ul class="englio-definition-list">
                ${
                  meanings.length
                    ? meanings
                        .map(
                          (item) =>
                            `<li><span class="meaning-pos">${escapeHtml(item.pos || "—")}</span><span>${escapeHtml(item.text)}</span></li>`,
                        )
                        .join("")
                    : `<li><span class="meaning-pos">—</span><span>暂无可用的简明释义。</span></li>`
                }
              </ul>
              ${
                englishDefinitions.length
                  ? `<div class="englio-subheading">ENGLISH DEFINITION</div>
                     <div class="englio-english-definitions">${englishDefinitions
                       .map(
                         (item) =>
                           `<p><span class="meaning-pos">${escapeHtml(item.pos || "")}</span><span>${escapeHtml(item.text)}</span></p>`,
                       )
                       .join("")}</div>`
                  : ""
              }
              ${(data.examTags || []).length ? `<div class="exam-tags">${data.examTags.map((tag) => `<span class="exam-tag">${escapeHtml(tag)}</span>`).join("")}</div>` : ""}
              ${(data.forms || []).length ? `<div class="word-forms">${data.forms.map((form) => `${escapeHtml(form.name)} <span>${escapeHtml(form.value)}</span>`).join(" ")}</div>` : ""}
            </div>
          </details>
        </section>

        <div class="englio-word-tools">
          ${dictionarySaveMarkup(data, saved, linkedHighlight)}
        </div>
        ${dictionaryHighlightColorMarkup(activeHighlight)}
        ${dictionaryPriorHighlightsMarkup(data, linkedHighlight)}

        ${
          data.aiInsight &&
          (data.aiInsight.meaning ||
            data.aiInsight.usage ||
            data.aiInsight.collocations?.length ||
            data.aiInsight.example?.en)
            ? `<section class="englio-word-card dictionary-ai-insight">
                <div class="englio-card-title">
                  <span>AI 词汇补充</span>
                  <small>${escapeHtml(data.aiRoute?.usedUserKey ? "你的 Key" : "站点 AI")}</small>
                </div>
                ${
                  data.aiInsight.meaning
                    ? `<p class="dictionary-ai-meaning">${escapeHtml(data.aiInsight.meaning)}</p>`
                    : ""
                }
                ${
                  data.aiInsight.usage
                    ? `<p class="dictionary-ai-copy">${escapeHtml(data.aiInsight.usage)}</p>`
                    : ""
                }
                ${
                  data.aiInsight.collocations?.length
                    ? `<div class="dictionary-ai-tags">${data.aiInsight.collocations
                        .map((item) => `<span>${escapeHtml(item)}</span>`)
                        .join("")}</div>`
                    : ""
                }
                ${
                  data.aiInsight.example?.en
                    ? `<blockquote class="dictionary-ai-example">
                        <p>${escapeHtml(data.aiInsight.example.en)}</p>
                        ${data.aiInsight.example.zh ? `<small>${escapeHtml(data.aiInsight.example.zh)}</small>` : ""}
                      </blockquote>`
                    : ""
                }
              </section>`
            : ""
        }

        <section class="englio-word-card">
          <div class="englio-card-title">
            <span>例句</span>
            <small>${examples.length ? `${examples.length} 条` : "暂无"}</small>
          </div>
          <div class="englio-example-list">
            ${
              examples.length
                ? examples
                    .map(
                      (item) =>
                        `<div class="englio-example-row"><p>${escapeHtml(item.en)}</p>${item.zh ? `<small>${escapeHtml(item.zh)}</small>` : ""}</div>`,
                    )
                    .join("")
                : `<p class="englio-empty-copy">这个词暂时没有可用例句。</p>`
            }
          </div>
        </section>

        <section class="englio-word-card">
          <div class="englio-card-title">
            <span>常见用法</span>
            <small>${phrases.length + (data.synonyms || []).length} 项</small>
          </div>
          <div class="englio-usage-list">
            ${
              phrases.length
                ? phrases
                    .map(
                      (item) =>
                        `<div class="englio-usage-row"><strong>${escapeHtml(item.text)}</strong>${item.meaning ? `<span>${escapeHtml(item.meaning)}</span>` : ""}</div>`,
                    )
                    .join("")
                : ""
            }
            ${
              (data.synonyms || []).length
                ? data.synonyms
                    .map(
                      (item) =>
                        `<div class="englio-usage-row"><strong>${escapeHtml(item.words.join(", "))}</strong><span>${escapeHtml(item.meaning || item.pos || "近义词")}</span></div>`,
                    )
                    .join("")
                : ""
            }
            ${!hasUsage ? `<p class="englio-empty-copy">暂无相关短语或近义词。</p>` : ""}
          </div>
        </section>

        ${
          hasMorphology
            ? `<details class="englio-word-card englio-morphology-card" open>
                <summary class="englio-card-title">
                  <span>词形与词源</span>
                  <small>原 AI 分析保留</small>
                  <span class="englio-fold-mark" aria-hidden="true"></span>
                </summary>
                <div class="englio-fold-body">
                  ${dictionaryMorphologyMarkup(data)}
                  ${
                    etymology.length
                      ? `<div class="etymology-list">${etymology.map((item) => `<p class="etymology-item"><strong>${escapeHtml(item.lang === "zh" ? "中文" : "EN")}</strong>${escapeHtml(item.text)}</p>`).join("")}</div>`
                      : `<div class="word-formation">
                          <p><strong>构词分析</strong> ${
                            rootAnalysis
                              ? `${escapeHtml(rootAnalysis.base || word)}${rootAnalysis.suffix ? ` + ${escapeHtml(rootAnalysis.suffix)}` : ""}`
                              : "没有明显的常见前后缀"
                          }</p>
                          <p>${escapeHtml(rootAnalysis?.explanation || "词典没有收录更早的词源；可以先从这个词的原形和例句记忆。")}</p>
                          ${
                            data.baseEntry?.meanings?.length
                              ? `<p><strong>原形释义</strong> ${escapeHtml(
                                  data.baseEntry.meanings
                                    .slice(0, 2)
                                    .map((item) => `${item.pos ? `${item.pos} ` : ""}${item.text}`)
                                    .join("；"),
                                )}</p>`
                              : ""
                          }
                        </div>`
                  }
                  <div class="morphology-card-actions">
                    <button class="morphology-preview-button" type="button" data-action="open-morphology-preview">
                      放大预览
                    </button>
                  </div>
                </div>
              </details>`
            : ""
        }
        ${privateKnowledgeReferenceMarkup()}
      </div>

      ${linkedHighlight ? `<button class="dict-remove-highlight" type="button" data-action="remove-current-highlight"><svg><use href="#i-trash"></use></svg>取消这个原文标记</button>` : ""}
      <div class="dict-source">
        <span>${data.fallbackTranslation ? "词典未收录 · 以下为整词翻译" : data.fallback ? "本地简释 · 网络恢复后会重新查询" : "释义与发音来自有道词典"}</span>
        ${
          data.source?.url
            ? `<a href="${escapeHtml(data.source.url)}" target="_blank" rel="noreferrer">查看原页 <svg><use href="#i-external"></use></svg></a>`
            : ""
        }
      </div>
    </div>
  `;
}

function dictionarySaveMarkup(data, saved, linkedHighlight) {
  return `
    <div class="dict-save-row">
      <button class="dict-save-word ${saved ? "is-saved" : ""}" type="button" data-action="save-word">
        <svg><use href="#${saved ? "i-check" : "i-bookmark"}"></use></svg>
        <span>${saved ? "已在生词本 · 点击移出" : "加入生词本"}</span>
      </button>
      ${
        linkedHighlight && !saved
          ? `<span class="dict-save-note">这个标记只保留颜色，手动加入后才会进入生词本和背单词。</span>`
          : ""
      }
    </div>
  `;
}

function dictionaryTab(id, label, active) {
  return `<button class="dict-tab ${active === id ? "is-active" : ""}" type="button" role="tab" aria-selected="${active === id}" data-dict-tab="${id}">${escapeHtml(label)}</button>`;
}

async function translateTextsFallback(texts) {
  try {
    const response = await fetch("/api/translate", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ texts }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) return [];
    return Array.isArray(payload.translations) ? payload.translations : [];
  } catch {
    return [];
  }
}

async function translateDictionaryFallback(query) {
  const [translation = ""] = await translateTextsFallback([query]);
  return String(translation || "").trim();
}

async function enrichDictionaryContext(request) {
  const context = request?.context;
  if (!context) return;
  const [taggedTranslation = "", sentenceTranslation = ""] = await translateTextsFallback([
    context.taggedSentence,
    context.sentence,
  ]);
  if (state.dictionary !== request) return;
  const taggedMatch = /\[\[([\s\S]+?)\]\]/.exec(String(taggedTranslation));
  const markedMeaning = String(taggedMatch?.[1] || "").trim();
  context.meaning = contextualMeaningFor(
    request.data,
    context,
    /[\u3400-\u9fff]/.test(markedMeaning) ? markedMeaning : "",
  );
  context.translation = String(sentenceTranslation || taggedTranslation || "")
    .replace(/\[\[|\]\]/g, "")
    .trim();
  context.status = "ready";
  renderDictionaryPanel();
}

const DICTIONARY_CACHE_TTL = 30 * 24 * 60 * 60 * 1000;
const DICTIONARY_CACHE_LIMIT = 180;
const dictionaryPrefetchRequests = new Map();

function dictionaryCacheStore() {
  const value = safeRead(STORAGE.dictionaryCache, {});
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function readCachedDictionary(word) {
  const key = normalizeWord(word).toLowerCase();
  if (!key) return null;
  const entry = dictionaryCacheStore()[key];
  if (!entry?.data || !Number.isFinite(Number(entry.savedAt))) return null;
  if (Date.now() - Number(entry.savedAt) > DICTIONARY_CACHE_TTL) return null;
  return entry.data;
}

function writeCachedDictionary(word, data) {
  const key = normalizeWord(word).toLowerCase();
  if (!key || !data || typeof data !== "object") return;
  const store = dictionaryCacheStore();
  store[key] = { savedAt: Date.now(), data };
  const entries = Object.entries(store)
    .sort((left, right) => Number(right[1]?.savedAt || 0) - Number(left[1]?.savedAt || 0))
    .slice(0, DICTIONARY_CACHE_LIMIT);
  safeWrite(STORAGE.dictionaryCache, Object.fromEntries(entries));
}

async function fetchDictionaryBase(word, context = "") {
  const key = normalizeWord(word).toLowerCase();
  if (!key) throw new Error("请输入要查询的单词。");
  const cached = readCachedDictionary(key);
  if (cached) return cached;
  if (dictionaryPrefetchRequests.has(key)) return dictionaryPrefetchRequests.get(key);
  const request = (async () => {
    const params = new URLSearchParams({ word: key, ai: "0" });
    if (context) params.set("context", String(context).slice(0, 600));
    const response = await fetch(`/api/dictionary?${params.toString()}`);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "词典服务暂时不可用。");
    writeCachedDictionary(key, data);
    return data;
  })();
  dictionaryPrefetchRequests.set(key, request);
  try {
    return await request;
  } finally {
    dictionaryPrefetchRequests.delete(key);
  }
}

function prefetchDictionaryWord(word, context = "") {
  const cleaned = normalizeWord(word);
  if (!cleaned || cleaned.length > 80 || cleaned.split(/\s+/).length > 8) {
    return Promise.resolve(null);
  }
  const cached = readCachedDictionary(cleaned);
  if (cached) return Promise.resolve(cached);
  return fetchDictionaryBase(cleaned, context).catch(() => null);
}

function prefetchCurrentPageHighlightWords() {
  if (state.view !== "reading" || state.readerLoading || !state.currentBook) return;
  const pageParagraphs = new Set(currentPageParagraphIndices());
  const words = [
    ...new Set(
      getHighlights(currentReadingScope())
        .filter((item) => pageParagraphs.has(Number(item.paragraph)))
        .map((item) => normalizeWord(item.text))
        .filter(Boolean),
    ),
  ].slice(0, 16);
  let cursor = 0;
  const runQueue = async () => {
    while (cursor < words.length) {
      const word = words[cursor];
      cursor += 1;
      await prefetchDictionaryWord(word);
    }
  };
  void Promise.all(
    Array.from({ length: Math.min(4, words.length) }, () => runQueue()),
  );
}

function prefetchArticleReferenceData(book) {
  const words = [
    ...new Set(
      (book?.vocab || [])
        .map((item) => normalizeWord(item?.word || ""))
        .filter(Boolean),
    ),
  ].slice(0, 16);
  let cursor = 0;
  const runQueue = async () => {
    while (cursor < words.length) {
      const word = words[cursor];
      cursor += 1;
      await prefetchDictionaryWord(word);
    }
  };
  void Promise.all(Array.from({ length: Math.min(3, words.length) }, () => runQueue()));
}

async function openDictionary(query, meta = {}) {
  const cleaned = normalizeWord(query);
  if (!cleaned) return;
  analysisRequestId += 1;
  state.panelMode = "dictionary";
  state.dictionaryTab = "simple";
  const scopedMeta = {
    ...meta,
    highlightScope:
      meta.highlightScope || (state.view === "reading" ? currentReadingScope() : ""),
  };
  const context = dictionaryContextFor(cleaned, scopedMeta);
  const cachedData = readCachedDictionary(cleaned);
  const request = {
    query: cleaned,
    status: cachedData ? "loaded" : "loading",
    data: cachedData,
    meta: scopedMeta,
    context,
    privateReferences: [],
    privateReferenceLoading: false,
    error: "",
  };
  state.dictionary = request;
  renderDictionaryPanel();
  const panel = document.querySelector("#dictionary-panel");
  if (panel) {
    panel.classList.add("is-open");
    panel.scrollTop = 0;
    expandDetail(panel);
    requestAnimationFrame(() => {
      applyReaderLayout();
      positionReaderResizers();
    });
    window.setTimeout(positionReaderResizers, 480);
  }
  if (cachedData) {
    cachedData.morphology ||= analyzeWordForm(cleaned);
    cachedData.rootAnalysis ||= analyzeWordRoot(cleaned);
    addRecentWord(cachedData.word || cleaned);
    renderDictionaryPanel();
    enrichDictionaryContext(request);
    void enrichDictionaryWithPrivateReferences(request, cachedData, cleaned);
    return;
  }
  void translateDictionaryFallback(cleaned).then((translation) => {
    if (state.dictionary !== request || request.status !== "loading" || !translation) return;
    request.fastTranslation = translation;
    renderDictionaryPanel();
  });
  try {
    const data = await fetchDictionaryBase(cleaned, context?.sentence || "");
    if (state.dictionary !== request) return;
    request.status = "loaded";
    request.data = data;
    request.data.morphology = analyzeWordForm(cleaned);
    request.data.rootAnalysis = analyzeWordRoot(cleaned);
    addRecentWord(data.word || cleaned);
    renderDictionaryPanel();
    enrichDictionaryContext(request);
    void enrichDictionaryWithPrivateReferences(request, request.data, cleaned);
    enrichWordForm(request.data, request);
    if (!request.data.morphology) enrichEtymology(request.data, cleaned, request);
  } catch (error) {
    if (state.dictionary !== request) return;
    const translated = await translateDictionaryFallback(cleaned);
    if (state.dictionary !== request) return;
    if (translated) {
      request.status = "loaded";
      request.data = {
        query: cleaned,
        word: cleaned,
        phonetic: { uk: "", us: "" },
        audio: {
          uk: dictionaryAudioUrl(cleaned, 1),
          us: dictionaryAudioUrl(cleaned, 2),
        },
        meanings: [{ pos: "翻译", text: translated }],
        examples: [],
        phrases: [],
        etymology: [],
        englishDefinitions: [],
        source: { name: "整词翻译备用", url: "https://translate.google.com/" },
        fallbackTranslation: true,
      };
      request.data.morphology = analyzeWordForm(cleaned);
      request.data.rootAnalysis = analyzeWordRoot(cleaned);
      writeCachedDictionary(cleaned, request.data);
      addRecentWord(cleaned);
      renderDictionaryPanel();
      void enrichDictionaryWithPrivateReferences(request, request.data, cleaned);
      enrichWordForm(request.data, request);
      if (!request.data.morphology) enrichEtymology(request.data, cleaned, request);
      return;
    }
    request.status = "error";
    request.error = error.message || "词典服务暂时不可用。";
    renderDictionaryPanel();
  }
}

function renderDictionaryPanel() {
  const panel = document.querySelector("#dictionary-panel");
  if (!panel) return;
  panel.classList.toggle("is-open", Boolean(state.panelMode));
  panel.classList.toggle("is-analysis-panel", state.panelMode === "analysis");
  panel.classList.toggle("is-notes-panel", state.panelMode === "notes");
  const nextMarkup = sidePanelMarkup();
  const renderKey =
    state.panelMode === "analysis"
      ? `analysis:${state.analysis?.sentence || ""}:${state.analysis?.status || ""}`
      : state.panelMode === "notes"
        ? `notes:${state.currentBook?.id || ""}:${currentArticleNote().updatedAt || 0}`
      : `dictionary:${state.dictionary?.query || "home"}:${state.dictionary?.status || "home"}`;
  const previousKey = panel.dataset.renderKey || "";
  const canAnimate =
    panel.classList.contains("is-open") &&
    panel.firstElementChild &&
    previousKey &&
    previousKey !== renderKey &&
    !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  panel.dataset.renderKey = renderKey;
  if (!canAnimate) {
    panel.innerHTML = nextMarkup;
    return;
  }

  panel.getAnimations?.({ subtree: true }).forEach((animation) => animation.cancel());
  panel.querySelectorAll(".dictionary-swap-ghost").forEach((node) => node.remove());
  const previousHeight = Math.min(panel.scrollHeight, panel.clientHeight);
  const previousScrollTop = panel.scrollTop;
  const ghost = document.createElement("div");
  ghost.className = "dictionary-swap-ghost";
  ghost.setAttribute("aria-hidden", "true");
  ghost.style.height = `${previousHeight}px`;
  ghost.innerHTML = panel.innerHTML;
  ghost.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
  ghost.querySelectorAll("button, a, input, select, textarea").forEach((node) => {
    node.setAttribute("tabindex", "-1");
    if ("disabled" in node) node.disabled = true;
  });
  panel.innerHTML = nextMarkup;
  panel.append(ghost);

  const nextView = [...panel.children].find((node) => node !== ghost);
  const ease = "cubic-bezier(0.16, 1, 0.3, 1)";
  ghost.animate(
    [
      { opacity: 0.92, transform: "translate3d(0, 0, 0)" },
      { opacity: 0, transform: "translate3d(-12px, 0, 0)" },
    ],
    { duration: 150, easing: "cubic-bezier(0.4, 0, 1, 1)", fill: "forwards" },
  );
  if (nextView) {
    nextView.animate(
      [
        { opacity: 0.2, transform: "translate3d(12px, 0, 0)", filter: "blur(3px)" },
        { opacity: 1, transform: "translate3d(0, 0, 0)", filter: "blur(0)" },
      ],
      { duration: 260, easing: ease, fill: "both" },
    );
  }
  panel.scrollTop = previousScrollTop;
  window.setTimeout(() => ghost.remove(), 280);
}

function switchDictionaryTab(tab) {
  state.dictionaryTab = tab;
  renderDictionaryPanel();
}

let lockedSpeechVoice = null;
let speechState = {
  mode: null,
  paragraphIndex: null,
  text: "",
  paused: false,
  token: 0,
  queue: [],
  queueIndex: 0,
  audio: null,
  requestController: null,
};
let pronunciationAudio = null;
let pronunciationEpoch = 0;
const SPEECH_AUDIO_CACHE_LIMIT = 160;
const speechAudioCache = new Map();
const speechAudioCacheOrder = [];
let speechPrefetchObserver = null;
let speechPrefetchTimer = 0;
let speechPrefetchActive = 0;
const speechPrefetchQueue = [];
const speechPrefetchQueued = new Set();
const pronunciationPreloadCache = new Map();
const pronunciationPreloadOrder = [];
const PRONUNCIATION_PRELOAD_LIMIT = 80;
let wordMeaningSpeechTimer = 0;
let wordMeaningSpeechToken = 0;

function cleanSpeechText(value) {
  return String(value || "")
    .replace(/[_*#`~]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function releaseSpeechAudio() {
  const audio = speechState.audio;
  speechState.audio = null;
  if (!audio) return;
  audio.onended = null;
  audio.onerror = null;
  audio.pause();
}

function stopPronunciationAudio() {
  pronunciationEpoch += 1;
  const audio = pronunciationAudio;
  pronunciationAudio = null;
  if (!audio) return;
  audio.onended = null;
  audio.onerror = null;
  audio.pause();
  audio.removeAttribute("src");
  audio.load?.();
}

function pronunciationSources(spokenText, preferredUrl = "") {
  return [
    preferredUrl,
    dictionaryAudioUrl(spokenText, 2),
    dictionaryAudioUrl(spokenText, 1),
  ]
    .filter(Boolean)
    .filter((value, index, values) => values.indexOf(value) === index);
}

function prunePronunciationPreloadCache() {
  while (pronunciationPreloadOrder.length > PRONUNCIATION_PRELOAD_LIMIT) {
    const url = pronunciationPreloadOrder.shift();
    const entry = pronunciationPreloadCache.get(url);
    pronunciationPreloadCache.delete(url);
    entry?.audio.pause();
    entry?.audio.removeAttribute("src");
    entry?.audio.load?.();
  }
}

function preloadPronunciationSource(url) {
  if (!url) return null;
  const cached = pronunciationPreloadCache.get(url);
  if (cached) return cached;
  const audio = new Audio();
  audio.preload = "auto";
  audio.volume = 1;
  let finishReady;
  const ready = new Promise((resolve) => {
    let settled = false;
    finishReady = (value) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      resolve(value);
    };
    const timeout = window.setTimeout(() => finishReady(false), 6000);
    audio.addEventListener("canplaythrough", () => finishReady(true), { once: true });
    audio.addEventListener("canplay", () => finishReady(true), { once: true });
    audio.addEventListener("loadeddata", () => finishReady(true), { once: true });
    audio.addEventListener("error", () => finishReady(false), { once: true });
  });
  audio.src = url;
  audio.load?.();
  const entry = { audio, ready, finishReady };
  pronunciationPreloadCache.set(url, entry);
  pronunciationPreloadOrder.push(url);
  prunePronunciationPreloadCache();
  return entry;
}

function preloadQuestionPronunciation(question) {
  const word = String(question?.baseWord || question?.word || "").trim();
  if (!word) return;
  pronunciationSources(word, dictionaryAudioUrl(word, 2)).forEach(preloadPronunciationSource);
}

function scheduleWordSessionAudioPreload() {
  const questions = state.wordSession?.questions || [];
  const index = Number(state.wordSession?.index) || 0;
  questions
    .slice(index, index + 8)
    .forEach((question, offset) => {
      window.setTimeout(() => preloadQuestionPronunciation(question), offset * 24);
    });
}

function waitForPronunciationSource(entries, timeout = 720) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (entry) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve(entry || null);
    };
    const timer = window.setTimeout(() => finish(null), timeout);
    entries.forEach((entry) => {
      entry.ready.then((ready) => {
        if (ready) finish(entry);
      });
    });
  });
}

function pruneSpeechAudioCache() {
  while (speechAudioCacheOrder.length > SPEECH_AUDIO_CACHE_LIMIT) {
    const key = speechAudioCacheOrder.shift();
    const pendingUrl = speechAudioCache.get(key);
    speechAudioCache.delete(key);
    Promise.resolve(pendingUrl)
      .then((url) => {
        if (typeof url === "string" && url.startsWith("blob:")) URL.revokeObjectURL(url);
      })
      .catch(() => {});
  }
}

async function loadSpeechAudioUrl(text, rate = state.readingSpeed, signal) {
  const spokenText = cleanSpeechText(text);
  if (!spokenText) throw new Error("没有可朗读的英文");
  const speed = normalizeReadingSpeed(rate);
  const key = `${speed}|${spokenText}`;
  const cached = speechAudioCache.get(key);
  if (cached) {
    const orderIndex = speechAudioCacheOrder.indexOf(key);
    if (orderIndex >= 0) speechAudioCacheOrder.splice(orderIndex, 1);
    speechAudioCacheOrder.push(key);
    return cached;
  }

  const pending = fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: spokenText, rate: speed }),
    signal,
  })
    .then(async (response) => {
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.error || "朗读服务暂时没有响应。");
      }
      const blob = await response.blob();
      if (!blob.size) throw new Error("朗读服务没有返回音频。");
      return URL.createObjectURL(blob);
    })
    .catch((error) => {
      if (speechAudioCache.get(key) === pending) speechAudioCache.delete(key);
      const index = speechAudioCacheOrder.indexOf(key);
      if (index >= 0) speechAudioCacheOrder.splice(index, 1);
      throw error;
    });
  speechAudioCache.set(key, pending);
  speechAudioCacheOrder.push(key);
  pruneSpeechAudioCache();
  return pending;
}

function prefetchParagraphAudio(index, rate = state.readingSpeed) {
  const text = state.paragraphs[index] || "";
  if (!text.trim() || isChapterHeading(text)) return;
  const key = `${normalizeReadingSpeed(rate)}|${index}`;
  if (speechPrefetchQueued.has(key)) return;
  speechPrefetchQueued.add(key);
  speechPrefetchQueue.push({ key, index, text, rate });
  runSpeechPrefetchQueue();
}

function runSpeechPrefetchQueue() {
  while (speechPrefetchActive < 2 && speechPrefetchQueue.length) {
    const job = speechPrefetchQueue.shift();
    if (!job) continue;
    speechPrefetchActive += 1;
    loadSpeechAudioUrl(job.text, job.rate)
      .catch(() => {})
      .finally(() => {
        speechPrefetchActive -= 1;
        speechPrefetchQueued.delete(job.key);
        runSpeechPrefetchQueue();
      });
  }
}

function scheduleReadingAudioPrefetch(delay = 450) {
  window.clearTimeout(speechPrefetchTimer);
  const bookId = state.currentBook?.id || "";
  const page = state.page;
  speechPrefetchTimer = window.setTimeout(() => {
    if (
      state.view !== "reading" ||
      state.readerLoading ||
      state.currentBook?.id !== bookId ||
      state.page !== page
    ) {
      return;
    }
    const paragraphs = [...document.querySelectorAll("#reader-content .reader-paragraph[data-paragraph]")];
    if (!paragraphs.length) return;
    const initial = paragraphs
      .slice(0, Math.min(6, paragraphs.length))
      .map((paragraph) => Number(paragraph.dataset.paragraph))
      .filter(Number.isInteger);
    initial.forEach((index) => prefetchParagraphAudio(index));
    speechPrefetchObserver?.disconnect();
    if (typeof IntersectionObserver !== "function") return;
    speechPrefetchObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = Number(entry.target.dataset.paragraph);
          if (Number.isInteger(index)) prefetchParagraphAudio(index);
        }
      },
      { root: null, rootMargin: "1200px 0px 1200px 0px", threshold: 0 },
    );
    paragraphs.forEach((paragraph) => speechPrefetchObserver.observe(paragraph));
  }, delay);
}

async function playUnifiedSpeech(text, token, onEnd, onError) {
  const spokenText = cleanSpeechText(text);
  if (!spokenText) {
    onError?.();
    return false;
  }
  const controller = new AbortController();
  speechState.requestController?.abort();
  speechState.requestController = controller;
  try {
    const url = await loadSpeechAudioUrl(spokenText, state.readingSpeed, controller.signal);
    if (speechState.token !== token) return false;
    releaseSpeechAudio();
    const audio = new Audio(url);
    audio.preload = "auto";
    audio.playbackRate = normalizeReadingSpeed(state.readingSpeed);
    audio.preservesPitch = true;
    audio.onended = () => {
      if (speechState.token !== token) return;
      if (speechState.audio === audio) speechState.audio = null;
      onEnd?.();
    };
    audio.onerror = () => {
      if (speechState.token !== token || speechState.audio !== audio) return;
      speechState.audio = null;
      onError?.();
    };
    speechState.audio = audio;
    await audio.play();
    if (speechState.token !== token) {
      audio.pause();
      return false;
    }
    speechState.paused = false;
    updateSpeechUi();
    return true;
  } catch (error) {
    if (speechState.token !== token || error?.name === "AbortError") return false;
    const browserFallback = await speakWithBrowser(spokenText);
    if (speechState.token !== token) return false;
    if (browserFallback) {
      onEnd?.();
      return true;
    }
    onError?.();
    return false;
  }
}

function toggleActiveSpeechAudio() {
  const audio = speechState.audio;
  if (!audio) return false;
  if (audio.paused) {
    audio
      .play()
      .then(() => {
        speechState.paused = false;
        updateSpeechUi();
      })
      .catch(() => {
        speechState.paused = true;
        updateSpeechUi();
      });
  } else {
    audio.pause();
    speechState.paused = true;
    updateSpeechUi();
  }
  return true;
}

function normalizeReadingSpeed(value) {
  const rate = Number(value);
  return READING_SPEEDS.includes(rate) ? rate : 1;
}

function formatReadingSpeed(value) {
  const rate = normalizeReadingSpeed(value);
  return `${Number.isInteger(rate) ? rate.toFixed(1) : rate}×`;
}

function readingSpeedOptionsMarkup() {
  return READING_SPEEDS.map(
    (rate) =>
      `<option value="${rate}" ${rate === state.readingSpeed ? "selected" : ""}>${formatReadingSpeed(rate)}</option>`,
  ).join("");
}

function audioTextFromUrl(url) {
  try {
    return new URL(url, location.href).searchParams.get("audio") || "";
  } catch {
    return "";
  }
}

function tryPlayAudioSource(url) {
  return new Promise((resolve) => {
    const audio = new Audio();
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      if (!ok) {
        audio.pause();
        audio.removeAttribute("src");
        resolve(null);
      } else {
        resolve(audio);
      }
    };
    const timeout = window.setTimeout(() => finish(false), 3600);
    audio.preload = "auto";
    audio.addEventListener("playing", () => finish(true), { once: true });
    audio.addEventListener("error", () => finish(false), { once: true });
    audio.src = url;
    audio
      .play()
      .then(() => {
        window.setTimeout(() => {
          if (!settled && !audio.paused && audio.currentTime > 0) finish(true);
        }, 420);
      })
      .catch(() => finish(false));
  });
}

function speakWithBrowser(text) {
  return new Promise((resolve) => {
    if (!text || !("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      resolve(false);
      return;
    }
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(
      String(text)
        .replace(/[_*#]+/g, " ")
        .replace(/\s+/g, " ")
        .trim(),
    );
    utterance.lang = "en-US";
    utterance.rate = Math.min(2, Math.max(0.5, state.readingSpeed));
    utterance.pitch = 1;
    const preferred = chooseAmericanVoice(synth);
    if (preferred) utterance.voice = preferred;
    let settled = false;
    const finish = (ok) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      resolve(ok);
    };
    const timeout = window.setTimeout(() => finish(true), Math.max(4500, String(text).length * 140));
    utterance.onend = () => finish(true);
    utterance.onerror = () => finish(false);
    synth.speak(utterance);
  });
}

function chooseAmericanVoice(synth) {
  const voices = synth.getVoices();
  if (!voices.length) return lockedSpeechVoice;
  if (lockedSpeechVoice && voices.some((voice) => voice.name === lockedSpeechVoice.name)) {
    return lockedSpeechVoice;
  }
  const preferredPatterns = [
    /Microsoft Aria Online.*Natural/i,
    /Microsoft Jenny Online.*Natural/i,
    /Microsoft Ava Online.*Natural/i,
    /Microsoft Guy Online.*Natural/i,
    /Google US English/i,
    /samantha/i,
    /Microsoft Zira/i,
  ];
  const preferred =
    preferredPatterns
      .map((pattern) => voices.find((voice) => /en[-_]US/i.test(voice.lang) && pattern.test(voice.name)))
      .find(Boolean) ||
    voices.find((voice) => /en[-_]US/i.test(voice.lang) && voice.default) ||
    voices.find((voice) => /en[-_]US/i.test(voice.lang)) ||
    voices.find((voice) => /^en/i.test(voice.lang)) ||
    null;
  lockedSpeechVoice = preferred;
  return preferred;
}

function primeSpeechVoice() {
  const synth = "speechSynthesis" in window ? window.speechSynthesis : null;
  if (!synth) return;
  chooseAmericanVoice(synth);
  synth.addEventListener?.(
    "voiceschanged",
    () => {
      lockedSpeechVoice = null;
      chooseAmericanVoice(synth);
    },
    { once: true },
  );
}

function makeReadUtterance(text) {
  const utterance = new SpeechSynthesisUtterance(
    String(text || "")
      .replace(/[_*#]+/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  );
  utterance.lang = "en-US";
  utterance.rate = state.readingSpeed;
  utterance.pitch = 1;
  utterance.volume = 1;
  const synth = window.speechSynthesis;
  const voice = chooseAmericanVoice(synth);
  if (voice) utterance.voice = voice;
  return utterance;
}

function updateSpeechUi() {
  const fullButton = document.querySelector('[data-action="toggle-full-read-aloud"]');
  const stopButton = document.querySelector('[data-action="stop-read-aloud"]');
  if (fullButton) {
    const label = fullButton.querySelector("span");
    fullButton.classList.toggle("is-speaking", speechState.mode === "full");
    if (label) {
      label.textContent =
        speechState.mode === "full"
          ? speechState.paused
            ? "继续朗读"
            : "暂停朗读"
          : "朗读全文";
    }
    fullButton.setAttribute(
      "aria-label",
      speechState.mode === "full" ? (speechState.paused ? "继续朗读全文" : "暂停朗读全文") : "朗读全文",
    );
  }
  if (stopButton) stopButton.hidden = !speechState.mode;
  const analysisSpeechButton = document.querySelector('[data-action="speak-analysis-sentence"]');
  if (analysisSpeechButton) {
    const sentence = cleanSpeechText(state.analysis?.sentence || "");
    const active =
      Boolean(sentence) &&
      speechState.mode === "selection" &&
      cleanSpeechText(speechState.text) === sentence;
    analysisSpeechButton.classList.toggle("is-speaking", active);
    const label = analysisSpeechButton.querySelector("span");
    if (label) label.textContent = active ? (speechState.paused ? "继续" : "暂停") : "朗读";
    analysisSpeechButton.setAttribute(
      "aria-label",
      active ? (speechState.paused ? "继续朗读句子讲解" : "暂停句子讲解") : "朗读当前讲解的句子",
    );
  }
  document.querySelectorAll('[data-action="read-paragraph-aloud"]').forEach((button) => {
    const index = Number(button.dataset.paragraphIndex);
    const active = speechState.paragraphIndex === index && Boolean(speechState.mode);
    button.classList.toggle("is-speaking", active);
    const label = button.querySelector(".control-label-long");
    if (label) label.textContent = active ? (speechState.paused ? "继续" : "暂停") : "朗读";
    const shortLabel = button.querySelector(".control-label-short");
    if (shortLabel) shortLabel.textContent = active ? (speechState.paused ? "续" : "停") : "听";
    const replay = document.querySelector(
      `[data-action="replay-paragraph-audio"][data-paragraph-index="${index}"]`,
    );
    if (replay) replay.hidden = !active;
  });
  document.querySelectorAll(".translation-block[data-translation-index]").forEach((block) => {
    block.classList.toggle(
      "is-speaking",
      speechState.paragraphIndex === Number(block.dataset.translationIndex) && Boolean(speechState.mode),
    );
  });
}

function stopSpeech() {
  speechState.token += 1;
  speechState.requestController?.abort();
  speechState.requestController = null;
  releaseSpeechAudio();
  stopPronunciationAudio();
  speechState.mode = null;
  speechState.paragraphIndex = null;
  speechState.text = "";
  speechState.paused = false;
  speechState.queue = [];
  speechState.queueIndex = 0;
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  updateSpeechUi();
}

function speakParagraphAloud(index) {
  if (speechState.mode === "paragraph" && speechState.paragraphIndex === index) {
    toggleActiveSpeechAudio();
    return;
  }
  stopSpeech();
  const text = cleanSpeechText(state.paragraphs[index] || "");
  if (!text.trim()) return;
  const token = speechState.token;
  speechState.mode = "paragraph";
  speechState.paragraphIndex = index;
  speechState.text = text;
  speechState.paused = false;
  playUnifiedSpeech(
    text,
    token,
    () => {
      if (speechState.token !== token) return;
      speechState.mode = null;
      speechState.paragraphIndex = null;
      speechState.text = "";
      updateSpeechUi();
    },
    () => {
      if (speechState.token !== token) return;
      stopSpeech();
      showToast("这一段暂时无法朗读。", { icon: "i-volume" });
    },
  );
  updateSpeechUi();
}

function replayParagraphAloud(index) {
  stopSpeech();
  speakParagraphAloud(index);
  showToast("已从本段开头重新播放。", { icon: "i-restart", duration: 1800 });
}

function speakNextFull(token) {
  if (speechState.token !== token || speechState.mode !== "full") return;
  if (speechState.queueIndex >= speechState.queue.length) {
    speechState.mode = null;
    speechState.paragraphIndex = null;
    updateSpeechUi();
    showToast("全文朗读结束。", { icon: "i-check" });
    return;
  }
  const item = speechState.queue[speechState.queueIndex];
  speechState.paragraphIndex = item.index;
  const position = state.visibleParagraphs.indexOf(item.index);
  if (position >= 0) {
    const page = Math.floor(position / PAGE_SIZE);
    if (page !== state.page) goToPage(page);
  }
  const nextItem = speechState.queue[speechState.queueIndex + 1];
  if (nextItem?.text) {
    loadSpeechAudioUrl(nextItem.text, state.readingSpeed).catch(() => {});
  }
  playUnifiedSpeech(
    item.text,
    token,
    () => {
      if (speechState.token !== token) return;
      speechState.queueIndex += 1;
      speakNextFull(token);
    },
    () => {
      if (speechState.token !== token) return;
      stopSpeech();
      showToast("全文朗读中断了。", { icon: "i-volume" });
    },
  );
  updateSpeechUi();
}

function startFullSpeech() {
  stopSpeech();
  const startIndex = state.visibleParagraphs[0] ?? 0;
  const position = Math.max(0, state.visibleParagraphs.indexOf(startIndex));
  if (state.page !== 0) goToPage(0);
  const queue = state.visibleParagraphs
    .slice(Math.max(0, position))
    .filter((index) => !isChapterHeading(state.paragraphs[index] || ""))
    .map((index) => ({ index, text: state.paragraphs[index] || "" }))
    .filter((item) => item.text.trim());
  if (!queue.length) {
    showToast("这一页没有可朗读的正文。", { icon: "i-volume" });
    return false;
  }
  speechState.mode = "full";
  speechState.queue = queue;
  speechState.queueIndex = 0;
  speechState.paused = false;
  speakNextFull(speechState.token);
  return true;
}

function toggleFullSpeech() {
  if (speechState.mode === "full") {
    toggleActiveSpeechAudio();
    return;
  }
  startFullSpeech();
}

function setReadingSpeed(value) {
  const next = normalizeReadingSpeed(value);
  const changed = next !== state.readingSpeed;
  state.readingSpeed = next;
  safeWrite(STORAGE.readingSpeed, next);
  const select = document.querySelector("#reading-speed-select");
  if (select) select.value = String(next);
  if (!changed) return;
  scheduleReadingAudioPrefetch(80);

  if (speechState.mode === "paragraph" && Number.isInteger(speechState.paragraphIndex)) {
    const paragraphIndex = speechState.paragraphIndex;
    stopSpeech();
    speakParagraphAloud(paragraphIndex);
    showToast(`语速已调到 ${formatReadingSpeed(next)}，当前段落从头重读。`, {
      icon: "i-volume",
      duration: 2600,
    });
    return;
  }

  if (speechState.mode === "full" && speechState.queue.length) {
    const queue = speechState.queue.slice();
    const queueIndex = speechState.queueIndex;
    stopSpeech();
    speechState.mode = "full";
    speechState.queue = queue;
    speechState.queueIndex = queueIndex;
    speechState.paused = false;
    speakNextFull(speechState.token);
    showToast(`语速已调到 ${formatReadingSpeed(next)}，当前段落从头重读。`, {
      icon: "i-volume",
      duration: 2600,
    });
    return;
  }

  if (speechState.mode === "selection" && speechState.text) {
    const text = speechState.text;
    const paragraphIndex = speechState.paragraphIndex;
    stopSpeech();
    speakTextOnly(text, paragraphIndex, "selection");
    showToast(`语速已调到 ${formatReadingSpeed(next)}。`, { icon: "i-volume", duration: 2200 });
    return;
  }

  showToast(`朗读语速已设为 ${formatReadingSpeed(next)}。`, { icon: "i-volume", duration: 1800 });
}

function restartReadingFromStart() {
  if (startFullSpeech()) {
    showToast("已从头开始朗读全文。", { icon: "i-volume", duration: 2200 });
  }
}

async function playQuickPronunciation(url, spokenText) {
  stopSpeech();
  const epoch = ++pronunciationEpoch;
  const sources = [
    ...pronunciationSources(spokenText, url),
    `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=${encodeURIComponent(spokenText)}`,
  ].filter(Boolean);
  const entries = [...new Set(sources)]
    .map(preloadPronunciationSource)
    .filter(Boolean);
  const prepared = await waitForPronunciationSource(entries, 720);
  if (epoch !== pronunciationEpoch) return "canceled";
  if (prepared) {
    const audio = new Audio(prepared.audio.currentSrc || prepared.audio.src);
    audio.preload = "auto";
    try {
      await audio.play();
      if (epoch !== pronunciationEpoch) {
        audio.pause();
        return "canceled";
      }
      pronunciationAudio = audio;
      audio.onended = () => {
        if (pronunciationAudio === audio) pronunciationAudio = null;
      };
      return true;
    } catch {
      prepared.finishReady(false);
    }
  }
  const played = await speakWithBrowser(spokenText);
  return epoch === pronunciationEpoch ? played : "canceled";
}

async function playAudio(url, text = "") {
  const spokenText = (
    text ||
    audioTextFromUrl(url) ||
    state.dictionary?.data?.word ||
    state.wordSession?.questions?.[state.wordSession.index]?.word ||
    ""
  ).trim();
  if (!spokenText) {
    showToast("这个词暂时没有可用发音。", { icon: "i-volume" });
    return false;
  }
  const wordCount = (spokenText.match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;
  if (wordCount <= 3 && spokenText.length <= 80) {
    const quickResult = await playQuickPronunciation(url, spokenText);
    if (quickResult === "canceled") return false;
    if (quickResult) return true;
  }
  stopSpeech();
  const token = speechState.token;
  speechState.mode = "pronunciation";
  speechState.text = spokenText;
  speechState.paragraphIndex = null;
  speechState.paused = false;
  updateSpeechUi();
  if (
    await playUnifiedSpeech(
      spokenText,
      token,
      () => {
        if (speechState.token !== token) return;
        speechState.mode = null;
        speechState.text = "";
        updateSpeechUi();
      },
      () => {
        if (speechState.token !== token) return;
        speechState.mode = null;
        speechState.text = "";
        updateSpeechUi();
      },
    )
  ) {
    return true;
  }

  const sources = [
    url,
    dictionaryAudioUrl(spokenText, 1),
    dictionaryAudioUrl(spokenText, 2),
    `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=en&q=${encodeURIComponent(spokenText)}`,
  ].filter(Boolean);

  for (const source of [...new Set(sources)]) {
    const audio = await tryPlayAudioSource(source);
    if (audio) {
      speechState.audio = audio;
      audio.onended = () => {
        if (speechState.audio === audio) speechState.audio = null;
        if (speechState.token !== token) return;
        speechState.mode = null;
        speechState.text = "";
        updateSpeechUi();
      };
      return true;
    }
  }

  if (await speakWithBrowser(spokenText)) return true;
  speechState.mode = null;
  speechState.text = "";
  updateSpeechUi();
  showToast("发音暂时没有播放出来，请检查设备音量后再试。", { icon: "i-volume", duration: 6000 });
  return false;
}

/* Wordbook */

function getWordbook() {
  const words = safeRead(STORAGE.wordbook, []);
  return Array.isArray(words) ? words : [];
}

function saveWordEntry(data, meta = {}) {
  const word = (data.word || state.dictionary?.query || "").trim();
  if (!word) return;
  const entries = getWordbook();
  const key = word.toLowerCase();
  const existing = entries.find((item) => item.word.toLowerCase() === key);
  const entry = {
    id: existing?.id || `word-${slug(word)}-${Date.now().toString(36)}`,
    word,
    phonetic: data.phonetic?.us || data.phonetic?.uk || "",
    meaning:
      state.dictionary?.context?.meaning ||
      (data.meanings || [])
        .slice(0, 2)
        .map((item) => `${item.pos ? item.pos + " " : ""}${item.text}`)
        .join("；") ||
      data.preview ||
      "",
    sourceBookId: meta.bookId || existing?.sourceBookId || "",
    sourceTitle: meta.bookTitle || existing?.sourceTitle || "",
    page: Number.isFinite(meta.page) ? meta.page : state.page,
    paragraph: Number.isFinite(meta.paragraph) ? meta.paragraph : null,
    baseWord: data.morphology?.base || existing?.baseWord || "",
    surfaceForm:
      data.morphology?.base && data.morphology.base !== word
        ? word
        : existing?.surfaceForm || "",
    createdAt: existing?.createdAt || Date.now(),
    updatedAt: Date.now(),
    reviewCount: existing?.reviewCount || 0,
    correctCount: existing?.correctCount || 0,
    wrongCount: existing?.wrongCount || 0,
    intervalDays: existing?.intervalDays || 0,
    ease: existing?.ease || 2.5,
    nextReviewAt: existing?.nextReviewAt || 0,
    lastReviewedAt: existing?.lastReviewedAt || 0,
  };
  const next = existing ? entries.filter((item) => item.id !== existing.id) : entries;
  next.unshift(entry);
  safeWrite(STORAGE.wordbook, next.slice(0, 2000));
  return entry;
}

function isWordSaved(word) {
  return getWordbook().some((item) => item.word.toLowerCase() === String(word || "").toLowerCase());
}

function saveCurrentWord() {
  if (!state.dictionary?.data) return;
  if (isWordSaved(state.dictionary.data.word)) {
    const word = state.dictionary.data.word;
    const next = getWordbook().filter((item) => item.word.toLowerCase() !== word.toLowerCase());
    safeWrite(STORAGE.wordbook, next);
    renderDictionaryPanel();
    showToast(`已从生词本移出「${word}」`, { icon: "i-notebook" });
    return;
  }
  saveWordEntry(state.dictionary.data, state.dictionary.meta || {});
  renderDictionaryPanel();
  showToast(`已加入生词本「${state.dictionary.data.word}」`, { icon: "i-bookmark" });
}

function renderWordbook() {
  const allWords = getWordbook();
  const words = state.wordbookSourceBookId
    ? allWords.filter((item) => item.sourceBookId === state.wordbookSourceBookId)
    : allWords;
  if (state.wordSession) {
    els.main.innerHTML = wordSessionMarkup();
    scheduleWordSessionAudioPreload();
    els.searchInput.value = "";
    return;
  }
  const query = state.wordbookQuery.trim().toLowerCase();
  const visible = words.filter((item) => !query || item.word.toLowerCase().includes(query) || item.meaning.toLowerCase().includes(query));
  const highlightRecords = allHighlightRecords().filter(
    (item) => !state.wordbookSourceBookId || item.bookId === state.wordbookSourceBookId,
  );
  const now = Date.now();
  const freshCount = words.filter((item) => !item.reviewCount).length;
  const dueCount = words.filter((item) => item.reviewCount && (item.nextReviewAt || 0) <= now).length;
  els.main.innerHTML = `
    <section class="wordbook-view">
      <div class="wordbook-head">
        <div>
          <h1 class="wordbook-title">生词，<br />背了才算数。</h1>
          <p class="wordbook-sub">生词本、手动标注词和原文高亮词现在都能直接开始背诵，不必先加入生词本。</p>
        </div>
        <div class="wordbook-count"><strong>${words.length}</strong> words</div>
      </div>
      ${
        state.wordbookSourceBookId
          ? `<div class="wordbook-source-filter">
              <span>当前只看《${escapeHtml(state.wordbookSourceTitle || "本文")}》</span>
              <button type="button" data-action="clear-wordbook-source-filter">查看全部生词</button>
            </div>`
          : ""
      }
      ${wordbookTrainerMarkup(words, freshCount, dueCount)}
      ${highlightPracticeShelvesMarkup(highlightRecords)}
      <div class="wordbook-toolbar">
        <label class="wordbook-search">
          <svg><use href="#i-search"></use></svg>
          <input id="wordbook-search-input" type="search" value="${escapeHtml(state.wordbookQuery)}" placeholder="搜索生词或释义" aria-label="搜索生词" />
        </label>
        <div class="wordbook-toolbar-right">
          <span class="wordbook-sort">按加入时间排序</span>
          <button class="button-quiet" type="button" data-action="export-data">
            <svg><use href="#i-upload"></use></svg>
            导出备份
          </button>
        </div>
      </div>
      <div class="word-list">
        ${visible.length ? visible.map(wordRowMarkup).join("") : wordbookEmptyMarkup(words.length > 0)}
      </div>
      <section class="highlight-records">
        <div class="records-heading">
          <div>
            <h2>原文标记</h2>
            <p>颜色留在书页里，也在这里留一条可回到上下文的记录。</p>
          </div>
          <span>${highlightRecords.length} highlights</span>
        </div>
        ${
          highlightRecords.length
            ? `<div class="highlight-record-list">${highlightRecords.map(highlightRowMarkup).join("")}</div>`
            : `<div class="highlight-record-empty">还没有原文标记。打开一本书，选中一个词并点「标记」。</div>`
        }
      </section>
    </section>
  `;
}

function openArticleFlashcards() {
  if (!state.currentBook) return;
  state.wordbookSourceBookId = state.currentBook.id;
  state.wordbookSourceTitle = state.currentBook.title || "当前文章";
  state.wordbookQuery = "";
  navigate("#/wordbook");
}

function wordbookTrainerMarkup(words, freshCount, dueCount) {
  const { count, mode } = state.wordSessionConfig;
  const counts = [10, 20, 30, 50];
  const modes = [
    ["mixed", "混合", "先复习到期词，再学新词"],
    ["new", "新词", "只学还没背过的词"],
    ["review", "复习", "只背到期和易错的词"],
  ];
  const ready = words.length > 0;
  return `
    <section class="wordbook-trainer">
      <div class="trainer-copy">
        <span class="trainer-kicker">BAICIZHAN MODE · 选择题记忆</span>
        <h2>今天，背几个？</h2>
        <p>看英文、听发音、选中文释义。答错的词会自动进入下一轮复习，不用另外整理。</p>
        <div class="trainer-stats">
          <span><strong>${freshCount}</strong> 个新词</span>
          <span><strong>${dueCount}</strong> 个待复习</span>
          <span><strong>${words.length}</strong> 个总词数</span>
        </div>
      </div>
      <div class="trainer-config">
        <div class="trainer-row">
          <span class="trainer-label">每次数量</span>
          <div class="trainer-chips">
            ${counts
              .map(
                (value) =>
                  `<button class="trainer-chip ${count === value ? "is-active" : ""}" type="button" data-word-count="${value}">${value}</button>`,
              )
              .join("")}
          </div>
        </div>
        <div class="trainer-row">
          <span class="trainer-label">背诵模式</span>
          <div class="trainer-chips trainer-modes">
            ${modes
              .map(
                ([value, label, hint]) =>
                  `<button class="trainer-chip ${mode === value ? "is-active" : ""}" type="button" data-word-mode="${value}" title="${hint}">${label}</button>`,
              )
              .join("")}
          </div>
        </div>
        <button class="trainer-start" type="button" data-action="start-word-session" ${ready ? "" : "disabled"}>
          <svg><use href="#i-highlight"></use></svg>
          ${ready ? "开启，开始背单词" : "先加入几个生词"}
        </button>
        <p class="trainer-footnote">${ready ? "答对会拉长复习间隔；答错会在 10 分钟后重新出现。" : "在阅读页选中单词，点右侧「加入生词本」后再来。"}</p>
      </div>
    </section>
  `;
}

function highlightPracticeRecord(record) {
  const value = String(record?.text || "").trim();
  if (!/^[A-Za-z][A-Za-z'’-]*$/.test(value)) return null;
  const surface = normalizeWord(value).toLowerCase();
  return {
    base: surface,
    surface,
  };
}

function highlightPracticeShelvesMarkup(records) {
  const allWords = new Map();
  const articles = new Map();
  for (const record of records) {
    const form = highlightPracticeRecord(record);
    if (!form) continue;
    const book = findBook(record.bookId);
    const sourceTitle = book?.title || record.bookTitle || "已移除的文章";
    const entry = {
      word: form.base,
      surface: form.surface,
      label: form.label,
      sourceTitle,
      bookId: record.bookId,
      createdAt: Number(record.createdAt) || 0,
    };
    const current = allWords.get(form.base);
    if (current) {
      if (form.surface !== form.base) current.surfaces.add(form.surface);
    } else {
      allWords.set(form.base, {
        ...entry,
        surfaces: new Set(form.surface !== form.base ? [form.surface] : []),
      });
    }
    const key = record.bookId || "unknown";
    if (!articles.has(key)) {
      articles.set(key, {
        bookId: record.bookId || "",
        title: sourceTitle,
        words: new Map(),
      });
    }
    const group = articles.get(key);
    const existing = group.words.get(form.base);
    if (existing) {
      if (form.surface !== form.base) existing.surfaces.add(form.surface);
    } else {
      group.words.set(form.base, {
        ...entry,
        surfaces: new Set(form.surface !== form.base ? [form.surface] : []),
      });
    }
  }
  const words = [...allWords.values()].sort((a, b) => b.createdAt - a.createdAt);
  const groups = [...articles.values()]
    .map((group) => ({
      ...group,
      words: [...group.words.values()].map((item) => ({
        ...item,
        surfaces: [...item.surfaces],
      })),
    }))
    .filter((group) => group.words.length)
    .sort((a, b) => b.words.length - a.words.length);
  const articleMode = state.highlightSessionConfig.mode === "article";
  const expandedArticleId = state.highlightSessionConfig.expandedArticleId || "";
  return `
    <section class="highlight-practice-section" aria-label="高亮单词背诵">
      <div class="highlight-practice-head">
        <div>
          <h2>高亮单词，也可以直接背</h2>
          <p>这里读取原文标记，不要求先把单词加入生词本；背诵时也不会自动写入生词本。</p>
        </div>
        <span>${words.length} 个标注词 · ${groups.length} 篇原文</span>
      </div>
      <div class="highlight-practice-grid ${articleMode ? "" : "is-single"}">
        <article class="highlight-practice-card">
          <div class="highlight-practice-card-head">
            <div>
              <span>我的标注词</span>
              <strong>${words.length}</strong>
            </div>
            <button class="button-secondary" type="button" data-action="start-highlight-session" ${words.length ? "" : "disabled"}>
              背诵全部
              <svg><use href="#i-arrow"></use></svg>
            </button>
          </div>
          <div class="highlight-session-options">
            <span>每次数量</span>
            ${[10, 20, 30, 50]
              .map(
                (value) =>
                  `<button class="${state.highlightSessionConfig.count === value ? "is-active" : ""}" type="button" data-highlight-word-count="${value}">${value}</button>`,
              )
              .join("")}
            <span>模式</span>
            <button class="${articleMode ? "" : "is-active"}" type="button" data-highlight-word-mode="mixed">混合</button>
            <button class="${articleMode ? "is-active" : ""} highlight-mode-article" type="button" data-highlight-word-mode="article" aria-expanded="${articleMode}">
              按文章背诵单词
              <svg><use href="#i-chevron-${articleMode ? "left" : "right"}"></use></svg>
            </button>
          </div>
          ${
            words.length
              ? `<div class="highlight-word-cloud">${words
                  .slice(0, 12)
                  .map(
                    (item) => `
                      <span title="${escapeHtml(item.sourceTitle)}">
                        <strong>${escapeHtml(item.word)}</strong>
                        ${item.surfaces.length ? `<small>原文：${escapeHtml(item.surfaces.join(" / "))}</small>` : ""}
                      </span>
                    `,
                  )
                  .join("")}${words.length > 12 ? `<span>+${words.length - 12}</span>` : ""}</div>`
              : `<p class="highlight-practice-empty">还没有单独标注的英文单词。在原文里选中一个词并点「标记」，它就会出现在这里。</p>`
          }
        </article>
        ${
          articleMode
            ? `<article class="highlight-practice-card">
          <div class="highlight-practice-card-head">
            <div>
              <span>按文章背诵单词</span>
              <strong>${groups.length}</strong>
            </div>
          </div>
          ${
            groups.length
              ? `<div class="highlight-article-sessions">${groups
                  .slice(0, 12)
                  .map(
                    (group) => {
                      const expanded = expandedArticleId === group.bookId;
                      return `
                        <div class="highlight-article-session ${expanded ? "is-expanded" : ""}">
                          <button class="highlight-article-toggle" type="button" data-highlight-article-id="${escapeHtml(group.bookId)}" aria-expanded="${expanded}">
                            <strong>${escapeHtml(group.title)}</strong>
                            <svg><use href="#i-chevron-${expanded ? "down" : "right"}"></use></svg>
                          </button>
                          ${
                            expanded
                              ? `<div class="highlight-article-session-detail">
                                  <span>${group.words.length} 个高亮单词</span>
                                  <button class="button-secondary" type="button" data-action="start-article-highlight-session" data-book-id="${escapeHtml(group.bookId)}">
                                    开始背这篇
                                  </button>
                                </div>`
                              : ""
                          }
                        </div>
                      `;
                    },
                  )
                  .join("")}</div>`
              : `<p class="highlight-practice-empty">在原文里完成高亮后，可以按文章分组单独复习。</p>`
          }
        </article>`
            : ""
        }
      </div>
    </section>
  `;
}

function highlightFormsInSentence(sentence, forms) {
  const source = String(sentence || "");
  const terms = [...new Set(forms.map((form) => String(form || "").trim()).filter(Boolean))]
    .sort((a, b) => b.length - a.length)
    .map((form) => form.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!terms.length) return escapeHtml(source);
  const pattern = new RegExp(`\\b(${terms.join("|")})\\b`, "gi");
  let cursor = 0;
  let markup = "";
  for (const match of source.matchAll(pattern)) {
    const index = match.index || 0;
    markup += escapeHtml(source.slice(cursor, index));
    markup += `<mark>${escapeHtml(match[0])}</mark>`;
    cursor = index + match[0].length;
  }
  return markup + escapeHtml(source.slice(cursor));
}

function wordSessionMarkup() {
  const session = state.wordSession;
  if (!session) return "";
  if (session.finished) return wordSessionSummaryMarkup(session);
  const question = session.questions[session.index];
  if (!question) return wordSessionSummaryMarkup(session);
  const progress = Math.round(((session.index + (question.answered ? 1 : 0)) / session.questions.length) * 100);
  const chosen = question.chosen;
  return `
    <section class="word-session-view">
      <div class="word-session-top">
        <button class="word-session-exit" type="button" data-action="end-word-session">
          <svg><use href="#i-x"></use></svg>
          退出
        </button>
        <div class="word-session-progress"><span style="width:${progress}%"></span></div>
        <span class="word-session-index">${session.index + 1} / ${session.questions.length}</span>
      </div>
      <div class="word-session-stage">
        <span class="word-session-mode">${escapeHtml(session.modeLabel)}</span>
        <h1 class="word-session-word">${escapeHtml(question.word)}</h1>
        ${question.baseWord && question.baseWord !== question.word ? `<div class="word-session-base">原形 · ${escapeHtml(question.baseWord)}</div>` : ""}
        ${question.surfaceForm ? `<div class="word-session-surface">原文形式 · ${escapeHtml(question.surfaceForm)}</div>` : ""}
        <div class="word-session-phonetic">
          ${question.phonetic ? `<span>/${escapeHtml(question.phonetic)}/</span>` : ""}
          <button type="button" data-audio="${escapeHtml(dictionaryAudioUrl(question.word, 2))}" data-audio-text="${escapeHtml(question.word)}" aria-label="播放发音">
            <svg><use href="#i-volume"></use></svg>
          </button>
        </div>
        <p class="word-session-prompt">${question.binary ? "这个词你认识吗？" : "选出正确的中文释义"}</p>
        <div class="word-options">
          ${question.options
            .map((option, index) => {
              const stateClass = question.answered
                ? option.correct
                  ? "is-correct"
                  : index === chosen
                    ? "is-wrong"
                    : "is-muted"
                : "";
              return `<button class="word-option ${stateClass}" type="button" data-action="answer-word" data-option-index="${index}" ${question.answered ? "disabled" : ""}>
                <span>${String.fromCharCode(65 + index)}</span>
                ${escapeHtml(option.text)}
              </button>`;
            })
            .join("")}
        </div>
        ${
          question.answered
            ? `
              <div class="word-feedback ${question.correct ? "is-correct" : "is-wrong"}">
                <strong>${question.correct ? "记住了" : "再记一次"}</strong>
                <div class="word-feedback-answer">
                  <b>${session.mode === "highlight" ? "原文单词" : "单词"} · ${escapeHtml(question.word)}</b>
                  ${question.surfaceForm && session.mode !== "highlight" ? `<span>原文形式 · ${escapeHtml(question.surfaceForm)}</span>` : ""}
                </div>
                <p>${escapeHtml(question.meaning || "")}</p>
                ${
                  question.contextSentences?.length
                    ? `<div class="word-feedback-context">${question.contextSentences
                        .map(
                          (sentence) =>
                            `<blockquote>${highlightFormsInSentence(sentence, [question.word])}</blockquote>`,
                        )
                        .join("")}</div>`
                    : ""
                }
                ${question.sourceTitle ? `<span class="word-feedback-source">原文出处 · ${escapeHtml(question.sourceTitle)}</span>` : ""}
              </div>
              <button class="word-next" type="button" data-action="next-word">
                ${session.index + 1 >= session.questions.length ? "看本轮结果" : "下一个"}
                <svg><use href="#i-arrow"></use></svg>
              </button>
            `
            : `
              <button class="word-reveal" type="button" data-action="reveal-word">不认识，直接看答案</button>
            `
        }
      </div>
      <p class="word-session-tip">空格键也可以选择「不认识」 · 答题后会显示出处</p>
    </section>
  `;
}

function wordSessionSummaryMarkup(session) {
  const total = session.questions.length;
  const correct = session.questions.filter((item) => item.correct).length;
  const wrong = session.questions.filter((item) => item.correct === false);
  const rate = total ? Math.round((correct / total) * 100) : 0;
  return `
    <section class="word-session-view word-session-summary">
      <div class="session-summary-mark"><svg><use href="#i-check"></use></svg></div>
      <span class="word-session-mode">本轮结束</span>
      <h1>这一轮，<br />收下 <em>${correct}</em> 个词。</h1>
      <p class="session-summary-rate">正确率 ${rate}% · 共 ${total} 个词 · 错词 ${wrong.length} 个</p>
      ${
        wrong.length
          ? `<div class="session-wrong-list">${wrong
              .map(
                (item) => `<div><strong>${escapeHtml(item.word)}</strong><span>${escapeHtml(item.meaning || "")}</span></div>`,
              )
              .join("")}</div>`
          : `<p class="session-perfect">这一轮没有错词。可以加大数量，或者去读一段新的文章。</p>`
      }
      <div class="session-summary-actions">
        ${
          wrong.length
            ? `<button class="button-primary" type="button" data-action="review-wrong">复习 ${wrong.length} 个错词</button>`
            : ""
        }
        <button class="button-secondary" type="button" data-action="restart-word-session">再来一轮</button>
        <button class="button-quiet" type="button" data-action="end-word-session">回到生词本</button>
      </div>
    </section>
  `;
}

function shuffled(values) {
  const copy = [...values];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

const QUIZ_DISTRACTOR_MEANINGS = [
  "n. 证据；证明",
  "v. 减少；降低",
  "adj. 可靠的；可信的",
  "n. 趋势；倾向",
  "v. 维持；支撑",
  "adj. 明显的；显而易见的",
  "n. 影响；作用",
  "v. 扩大；扩展",
  "adj. 有限的；受限制的",
  "n. 方法；途径",
  "v. 促进；推动",
  "adj. 复杂的；难以理解的",
  "n. 结果；后果",
  "v. 恢复；重新获得",
  "adj. 稳定的；稳固的",
  "n. 环境；周围状况",
  "v. 承认；认可",
  "adj. 潜在的；可能的",
  "n. 压力；负担",
  "v. 适应；调整",
  "adj. 罕见的；稀少的",
  "n. 变化；差异",
  "v. 改进；改善",
  "adj. 有效的；有力的",
];

function quizMeaningText(value, word = "", ...aliases) {
  const original = String(value || "").replace(/\s+/g, " ").trim();
  if (!original) return "";
  let text = original
    .replace(
      /[（(][^（）()]*(?:过去式|过去分词|复数|第三人称|现在分词|原形|比较级|最高级|形式)[^（）()]*[）)]/gi,
      "",
    )
    .replace(/[（(][^（）()]*[A-Za-z][^（）()]*[）)]/g, (match) => {
      const inner = match.slice(1, -1);
      return /\b(?:过去式|过去分词|复数|第三人称|现在分词|原形|比较级|最高级|形式)\b/i.test(inner)
        ? ""
        : match;
    });
  const terms = [word, ...aliases]
    .map((item) => String(item || "").trim())
    .filter(Boolean)
    .sort((left, right) => right.length - left.length);
  for (const term of terms) {
    text = text.replace(new RegExp(`\\b${escapeRegExp(term)}\\b`, "gi"), " ");
  }
  text = text
    .replace(/\s+([，,；;。.!！?？:：])/g, "$1")
    .replace(/^[\s，,；;。.!！?？:：-]+|[\s，,；;。.!！?？:：-]+$/g, "")
    .replace(/\s+/g, " ");
  const clauses = text
    .split(/[；;]/)
    .map((item) => item.trim())
    .filter(Boolean);
  const concise = clauses.slice(0, 3).join("；");
  return (concise || original).slice(0, 160);
}

function quizMeaningKey(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[\s，,；;。.!！?？:：、·\-—_（）()]/g, "");
}

function buildWordQuestion(entry, allWords, distractorWords = allWords) {
  const correctMeaning = quizMeaningText(
    entry.meaning,
    entry.word,
    entry.baseWord,
    entry.surfaceForm,
  );
  const correctKey = quizMeaningKey(correctMeaning);
  const candidates = [];
  const seen = new Set([correctKey]);
  const addCandidate = (value, sourceEntry) => {
    const text = quizMeaningText(
      value,
      sourceEntry?.word,
      sourceEntry?.baseWord,
      sourceEntry?.surfaceForm,
    );
    const key = quizMeaningKey(text);
    if (
      !text ||
      !key ||
      seen.has(key) ||
      key === correctKey ||
      text.includes(correctMeaning) ||
      correctMeaning.includes(text)
    ) {
      return;
    }
    seen.add(key);
    candidates.push({ text, correct: false });
  };
  shuffled([...distractorWords, ...allWords])
    .filter((item) => item.id !== entry.id && item.meaning)
    .forEach((item) => addCandidate(item.meaning, item));
  shuffled(QUIZ_DISTRACTOR_MEANINGS).forEach((meaning) => addCandidate(meaning));
  const binary = candidates.length < 3;
  const options = binary
    ? [
        { text: "我认识这个词", correct: true },
        { text: "还不认识，需要复习", correct: false },
      ]
    : shuffled([{ text: correctMeaning || "暂无释义", correct: true }, ...candidates.slice(0, 3)]);
  return {
    wordId: entry.id,
    word: entry.word,
    baseWord: entry.baseWord || "",
    surfaceForm: entry.surfaceForm || "",
    phonetic: entry.phonetic || "",
    meaning: correctMeaning,
    sourceTitle: entry.sourceTitle || "",
    contextSentences: Array.isArray(entry.contextSentences) ? entry.contextSentences : [],
    options,
    binary,
    chosen: null,
    answered: false,
    correct: null,
  };
}

function chooseChineseVoice(synth) {
  const voices = synth.getVoices?.() || [];
  const patterns = [
    /Microsoft Xiaoxiao Online.*Natural/i,
    /Microsoft Yunxi Online.*Natural/i,
    /Microsoft Huihui/i,
    /Microsoft Yaoyao/i,
    /Ting-?Ting/i,
  ];
  return (
    patterns
      .map((pattern) => voices.find((voice) => /^zh([-_]CN)?/i.test(voice.lang) && pattern.test(voice.name)))
      .find(Boolean) ||
    voices.find((voice) => /^zh[-_]CN/i.test(voice.lang) && voice.default) ||
    voices.find((voice) => /^zh/i.test(voice.lang)) ||
    null
  );
}

function speakWordMeaning(question, delay = 180) {
  const meaning = quizMeaningText(
    question?.meaning,
    question?.word,
    question?.baseWord,
    question?.surfaceForm,
  );
  window.clearTimeout(wordMeaningSpeechTimer);
  wordMeaningSpeechToken += 1;
  const token = wordMeaningSpeechToken;
  if (!meaning || !("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
    return;
  }
  wordMeaningSpeechTimer = window.setTimeout(() => {
    if (token !== wordMeaningSpeechToken || state.view !== "wordbook" || !state.wordSession) {
      return;
    }
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(
      meaning
        .replace(/[（(][^（）()]*[）)]/g, "")
        .replace(/\b(?:n|v|adj|adv|prep|conj|pron|num|art)\.?/gi, "")
        .replace(/\s+/g, " ")
        .trim(),
    );
    utterance.lang = "zh-CN";
    utterance.rate = 0.9;
    utterance.pitch = 1;
    const voice = chooseChineseVoice(synth);
    if (voice) utterance.voice = voice;
    synth.speak(utterance);
  }, delay);
}

async function highlightDictionaryWord(entry, savedByWord) {
  const saved = savedByWord.get(entry.word);
  const surfaceForm = Array.isArray(entry.surfaces) ? entry.surfaces.join(" / ") : "";
  if (saved?.meaning) {
    return {
      ...saved,
      id: `highlight-word-${entry.word}`,
      word: entry.word,
      baseWord: "",
      surfaceForm,
      sourceTitle: entry.sourceTitle,
      contextSentences: entry.contextSentences || [],
    };
  }
  try {
    const response = await fetch(`/api/dictionary?word=${encodeURIComponent(entry.word)}`);
    const payload = await response.json().catch(() => ({}));
    const meanings = Array.isArray(payload.meanings) ? payload.meanings : [];
    const meaning = meanings
      .slice(0, 2)
      .map((item) => `${item.pos ? `${item.pos} ` : ""}${item.text || ""}`.trim())
      .filter(Boolean)
      .join("；");
    if (!meaning) return null;
    return {
      id: `highlight-word-${entry.word}`,
      word: entry.word,
      meaning,
      phonetic: payload.phonetic?.us || payload.phonetic?.uk || "",
      baseWord: "",
      surfaceForm,
      sourceTitle: entry.sourceTitle,
      contextSentences: entry.contextSentences || [],
      reviewCount: 0,
    };
  } catch {
    return null;
  }
}

const highlightParagraphCache = new Map();

async function highlightArticleParagraphs(bookId) {
  if (!bookId) return [];
  if (highlightParagraphCache.has(bookId)) return highlightParagraphCache.get(bookId);
  const book = findBook(bookId);
  if (!book) {
    highlightParagraphCache.set(bookId, []);
    return [];
  }
  if (Array.isArray(book.paragraphs) && book.paragraphs.length) {
    highlightParagraphCache.set(bookId, book.paragraphs);
    return book.paragraphs;
  }
  if (!book.articleFile) {
    highlightParagraphCache.set(bookId, []);
    return [];
  }
  try {
    const response = await fetch(book.articleFile);
    const payload = await response.json().catch(() => ({}));
    const paragraphs = response.ok && Array.isArray(payload.paragraphs) ? payload.paragraphs : [];
    book.paragraphs = paragraphs;
    highlightParagraphCache.set(bookId, paragraphs);
    return paragraphs;
  } catch {
    highlightParagraphCache.set(bookId, []);
    return [];
  }
}

async function startHighlightWordSession(bookId = "") {
  const records = allHighlightRecords().filter(
    (record) => !bookId || record.bookId === bookId,
  );
  const unique = new Map();
  for (const record of records) {
    const form = highlightPracticeRecord(record);
    if (!form) continue;
    const current = unique.get(form.base);
    if (current) {
      if (form.surface !== form.base) current.surfaces.add(form.surface);
      current.records.push({ ...record, surface: form.surface });
      continue;
    }
    const book = findBook(record.bookId);
    unique.set(form.base, {
      word: form.base,
      surfaces: new Set(form.surface !== form.base ? [form.surface] : []),
      sourceTitle: book?.title || "原文高亮",
      records: [{ ...record, surface: form.surface }],
    });
  }
  const entries = [...unique.values()]
    .map((entry) => ({ ...entry, surfaces: [...entry.surfaces] }))
    .slice(0, Math.max(1, Number(state.highlightSessionConfig.count) || 20));
  if (!entries.length) {
    showToast("这篇原文里还没有可背诵的单词高亮。", { icon: "i-highlight" });
    return;
  }
  const paragraphBooks = [
    ...new Set(entries.flatMap((entry) => entry.records.map((record) => record.bookId))),
  ];
  const paragraphsByBook = new Map(
    await Promise.all(
      paragraphBooks.map(async (id) => [id, await highlightArticleParagraphs(id)]),
    ),
  );
  for (const entry of entries) {
    entry.contextSentences = [
      ...new Set(
        entry.records
          .map((record) => {
            const paragraphs = paragraphsByBook.get(record.bookId) || [];
            const paragraph = String(paragraphs[Number(record.paragraph)] || "");
            if (!paragraph) return "";
            return sentenceSpanAt(paragraph, Number(record.start) || 0).text || paragraph;
          })
          .filter(Boolean),
      ),
    ].slice(0, 2);
  }
  const savedByWord = new Map(
    getWordbook().map((item) => [String(item.word || "").toLowerCase(), item]),
  );
  const prepared = [];
  for (let index = 0; index < entries.length; index += 4) {
    prepared.push(
      ...(await Promise.all(
        entries
          .slice(index, index + 4)
          .map((entry) => highlightDictionaryWord(entry, savedByWord)),
      )).filter(Boolean),
    );
  }
  if (!prepared.length) {
    showToast("暂时没有取到这些标注词的中文释义，请稍后再开始。", {
      icon: "i-search",
      duration: 4200,
    });
    return;
  }
  startWordSession(
    state.highlightSessionConfig.mode || "mixed",
    prepared.length,
    null,
    prepared,
  );
}

function startWordSession(
  mode = state.wordSessionConfig.mode,
  count = state.wordSessionConfig.count,
  ids = null,
  customWords = null,
) {
  const allWords = (
    Array.isArray(customWords) && customWords.length ? customWords : getWordbook()
  )
    .filter(
      (item) =>
        !state.wordbookSourceBookId || item.sourceBookId === state.wordbookSourceBookId,
    )
    .filter((item) => String(item.meaning || "").trim());
  if (!allWords.length) {
    showToast("还没有可背诵的单词，先在原文里标注一个词。", { icon: "i-highlight" });
    return;
  }
  const now = Date.now();
  let pool;
  if (Array.isArray(customWords) && customWords.length) {
    pool = allWords;
  } else if (Array.isArray(ids) && ids.length) {
    const selected = new Set(ids);
    pool = allWords.filter((item) => selected.has(item.id));
    mode = "wrong";
  } else if (mode === "review") {
    pool = allWords.filter((item) => item.reviewCount && (item.nextReviewAt || 0) <= now);
    if (!pool.length) {
      pool = allWords.filter((item) => (item.wrongCount || 0) > (item.correctCount || 0) || item.intervalDays === 0);
    }
    if (!pool.length) pool = allWords.filter((item) => item.reviewCount);
  } else if (mode === "new") {
    pool = allWords.filter((item) => !item.reviewCount);
  } else {
    const due = allWords.filter((item) => item.reviewCount && (item.nextReviewAt || 0) <= now);
    const fresh = allWords.filter((item) => !item.reviewCount);
    pool = [...due, ...fresh, ...allWords];
  }
  const unique = [...new Map(pool.map((item) => [item.id, item])).values()];
  if (!unique.length) {
    showToast(mode === "new" ? "没有新词了，可以切换到复习模式。" : "现在没有到期的复习词，先学几个新词吧。", {
      icon: "i-notebook",
    });
    return;
  }
  const distractorWords = [...getWordbook(), ...(customWords || [])];
  const questions = shuffled(unique)
    .slice(0, Math.max(1, Math.min(Number(count) || 20, unique.length)))
    .map((item) => buildWordQuestion(item, allWords, distractorWords));
  const labels = {
    new: "新词",
    review: "复习",
    mixed: "混合模式",
    wrong: "错词复习",
    highlight: "原文高亮",
  };
  state.wordSession = {
    questions,
    index: 0,
    correctCount: 0,
    wrongIds: [],
    finished: false,
    mode,
    modeLabel:
      Array.isArray(customWords) && customWords.length
        ? `原文高亮 · ${labels[state.highlightSessionConfig.mode] || "混合"}`
        : labels[mode] || "背单词",
    startedAt: Date.now(),
  };
  renderWordbook();
  speakWordMeaning(questions[0]);
  window.scrollTo({ top: 0, behavior: "instant" });
}

function updateWordReview(wordId, correct) {
  const words = getWordbook();
  const target = words.find((item) => item.id === wordId);
  if (!target) return;
  const now = Date.now();
  target.reviewCount = (target.reviewCount || 0) + 1;
  target.lastReviewedAt = now;
  if (correct) {
    target.correctCount = (target.correctCount || 0) + 1;
    target.intervalDays = target.intervalDays ? Math.min(60, target.intervalDays * 2) : 1;
    target.ease = Math.min(3.2, (target.ease || 2.5) + 0.04);
    target.nextReviewAt = now + target.intervalDays * 86400000;
  } else {
    target.wrongCount = (target.wrongCount || 0) + 1;
    target.intervalDays = 0;
    target.ease = Math.max(1.5, (target.ease || 2.5) - 0.12);
    target.nextReviewAt = now + 10 * 60000;
  }
  target.updatedAt = now;
  safeWrite(STORAGE.wordbook, words);
}

function answerWordQuestion(optionIndex) {
  const session = state.wordSession;
  if (!session || session.finished) return;
  const question = session.questions[session.index];
  if (!question || question.answered) return;
  const chosen = question.options[optionIndex];
  if (!chosen) return;
  question.chosen = optionIndex;
  question.answered = true;
  question.correct = Boolean(chosen.correct);
  updateWordReview(question.wordId, question.correct);
  if (question.correct) playQuizCorrectSound();
  renderWordbook();
}

function revealWordAnswer() {
  const session = state.wordSession;
  if (!session || session.finished) return;
  const question = session.questions[session.index];
  if (!question || question.answered) return;
  question.answered = true;
  question.correct = false;
  question.chosen = -1;
  updateWordReview(question.wordId, false);
  renderWordbook();
}

function nextWordQuestion() {
  const session = state.wordSession;
  if (!session) return;
  if (session.index + 1 >= session.questions.length) {
    session.finished = true;
  } else {
    session.index += 1;
  }
  renderWordbook();
  if (!session.finished) {
    speakWordMeaning(session.questions[session.index]);
  }
}

function endWordSession() {
  state.wordSession = null;
  renderWordbook();
}

function reviewWrongWords() {
  const session = state.wordSession;
  if (!session) return;
  const ids = session.questions.filter((item) => item.correct === false).map((item) => item.wordId);
  if (!ids.length) {
    showToast("这一轮没有错词。", { icon: "i-check" });
    return;
  }
  startWordSession("wrong", ids.length, ids);
}

function allHighlightRecords() {
  const all = safeRead(STORAGE.highlights, {});
  return Object.entries(all)
    .flatMap(([scopeId, items]) =>
      (Array.isArray(items) ? items : []).map((item) => {
        const normalized = normalizeHighlightRecord(item);
        return {
          ...normalized,
          bookId: normalized.bookId || canonicalBookIdFromScope(scopeId),
          scopeId,
          readingVariant: normalized.readingVariant || readingVariantFromScope(scopeId),
        };
      }),
    )
    .filter((item) => {
      const book = findBook(item.bookId);
      return Boolean(book && !book.deletedAt && !book.missingSource);
    })
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

function articleNotesStore() {
  return safeRead(STORAGE.articleNotes, {}) || {};
}

function currentArticleNote() {
  const bookId = state.currentBook?.id;
  if (!bookId) return { text: "", updatedAt: 0 };
  return articleNotesStore()[bookId] || { text: "", updatedAt: 0 };
}

function articleNotesPanelMarkup() {
  const book = state.currentBook;
  if (!book) return dictionaryHomeMarkup();
  const note = currentArticleNote();
  const highlights = getHighlights(currentReadingScope()).slice(0, 30);
  return `
    <div class="article-notes-shell">
      <header class="article-notes-head">
        <div>
          <h2>本文笔记</h2>
          <p>${escapeHtml(book.title || "当前文章")}</p>
        </div>
        <button type="button" data-action="close-article-notes" aria-label="关闭本文笔记">
          <svg><use href="#i-x"></use></svg>
        </button>
      </header>
      <label class="article-notes-field">
        <span>我的笔记</span>
        <textarea id="article-notes-input" placeholder="记录这一段的关键表达、同义替换或阅读想法…">${escapeHtml(note.text || "")}</textarea>
      </label>
      <div class="article-notes-actions">
        <span>${note.updatedAt ? `上次保存 ${new Date(note.updatedAt).toLocaleDateString("zh-CN")}` : "尚未保存"}</span>
        <button type="button" data-action="save-article-note">保存笔记</button>
      </div>
      <section class="article-note-highlights">
        <div class="article-note-highlights-head"><strong>原文标记</strong><span>${highlights.length}</span></div>
        ${
          highlights.length
            ? highlights
                .map(
                  (item) => `
                    <button type="button" data-action="jump-to-highlight" data-highlight-id="${escapeHtml(item.id)}" data-scope-id="${escapeHtml(item.scopeId || "")}" data-book-id="${escapeHtml(item.bookId || "")}">
                      <strong>${escapeHtml(item.text || item.word || "标记内容")}</strong>
                      <small>${item.personNote ? escapeHtml(item.personNote) : `第 ${highlightPageNumber(item)} 页 · 第 ${highlightParagraphNumber(item)} 段`}</small>
                    </button>
                  `,
                )
                .join("")
            : `<p>还没有原文标记。</p>`
        }
      </section>
    </div>
  `;
}

function openArticleNotesPanel() {
  if (!state.currentBook) return;
  state.panelMode = "notes";
  renderDictionaryPanel();
}

function closeArticleNotesPanel() {
  if (state.panelMode !== "notes") return;
  state.panelMode = null;
  renderDictionaryPanel();
}

function saveArticleNote() {
  const book = state.currentBook;
  const input = document.querySelector("#article-notes-input");
  if (!book || !input) return;
  const store = articleNotesStore();
  store[book.id] = {
    text: input.value.trim(),
    title: book.title || "",
    updatedAt: Date.now(),
  };
  safeWrite(STORAGE.articleNotes, store);
  renderDictionaryPanel();
  showToast("本文笔记已保存。", { icon: "i-check", duration: 1800 });
}

function clearHighlightsForBook(bookId) {
  const canonical = canonicalBookIdFromScope(bookId);
  const all = safeRead(STORAGE.highlights, {});
  const snapshot = {};
  for (const [scopeId, items] of Object.entries(all)) {
    if (canonicalBookIdFromScope(scopeId) !== canonical) continue;
    snapshot[scopeId] = Array.isArray(items) ? items : [];
    delete all[scopeId];
  }
  safeWrite(STORAGE.highlights, all);
  return snapshot;
}

function restoreHighlightSnapshot(snapshot) {
  if (!snapshot || !Object.keys(snapshot).length) return;
  const all = safeRead(STORAGE.highlights, {});
  for (const [scopeId, items] of Object.entries(snapshot)) {
    all[scopeId] = items;
  }
  safeWrite(STORAGE.highlights, all);
}

function highlightRowMarkup(item) {
  const book = findBook(item.bookId);
  const page = highlightPageNumber(item);
  const paragraph = highlightParagraphNumber(item);
  const bookLabel = book?.titleZh ? `${book.titleZh} / ${book.title}` : book?.title || "已移除的书";
  const variantLabel =
    item.readingVariant && item.readingVariant !== "original"
      ? ` · ${escapeHtml(item.readingVariant)} 改写版`
      : "";
  return `
    <article class="highlight-record">
      <span class="highlight-record-swatch hl-${escapeHtml(item.color || "yellow")}" aria-hidden="true"></span>
      <div class="highlight-record-quote">
        <strong>${escapeHtml(item.text)}</strong>
        <span>${escapeHtml(bookLabel)}${variantLabel} · 第 ${page} 页 · 第 ${paragraph} 段</span>
        ${item.personNote ? `<span>备注 · ${escapeHtml(item.personNote)}</span>` : ""}
      </div>
      <div class="highlight-record-date">${formatShortDate(item.createdAt)}</div>
      <div class="highlight-record-actions">
        ${
          book
            ? `<button type="button" data-action="open-highlight-source" data-highlight-id="${escapeHtml(item.id)}" aria-label="回到标记原文"><svg><use href="#i-reader"></use></svg></button>`
            : ""
        }
        <button type="button" data-action="remove-highlight" data-book-id="${escapeHtml(item.scopeId || item.bookId)}" data-highlight-id="${escapeHtml(item.id)}" aria-label="删除标记"><svg><use href="#i-trash"></use></svg></button>
      </div>
    </article>
  `;
}

function openHighlightSource(highlightId) {
  const item = allHighlightRecords().find((highlight) => highlight.id === highlightId);
  if (!item) return;
  const book = findBook(item.bookId);
  if (!book) {
    showToast("这本书的正文已经不在这台设备上。", { icon: "i-x" });
    return;
  }
  state.pendingPageByBook[item.bookId] = Number(item.paragraph || 0);
  state.pendingHighlightJump = {
    bookId: item.bookId,
    highlightId: item.id,
    paragraph: Number(item.paragraph || 0),
  };
  state.pendingAdaptationJump =
    item.readingVariant && item.readingVariant !== "original"
      ? {
          bookId: item.bookId,
          level: item.readingVariant,
          paragraph: Number(item.paragraph || 0),
          highlightId: item.id,
        }
      : null;
  state.startContentForBookId = item.bookId;
  navigate(`#/read/${encodeURIComponent(item.bookId)}`);
}

function scrollToPendingHighlight(bookId) {
  const pending = state.pendingHighlightJump;
  if (!pending || pending.bookId !== bookId) return;
  state.pendingHighlightJump = null;
  window.setTimeout(() => {
    const marks = [...document.querySelectorAll("mark[data-highlight-id]")];
    const targetMark = marks.find((mark) => mark.dataset.highlightId === pending.highlightId);
    const paragraph = document.querySelector(
      `.reader-paragraph[data-paragraph="${Number(pending.paragraph)}"]`,
    );
    const target = targetMark || paragraph;
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "center" });
    if (targetMark) {
      targetMark.classList.add("is-jump-target");
      window.setTimeout(() => targetMark.classList.remove("is-jump-target"), 1800);
    }
  }, 120);
}

function scrollToPendingReadingAnchor(bookId) {
  const anchor = state.pendingReadingAnchor;
  if (!Number.isInteger(anchor) || state.currentBook?.id !== bookId) return;
  state.pendingReadingAnchor = null;
  window.setTimeout(() => {
    const paragraph = document.querySelector(
      `.reader-paragraph[data-paragraph="${anchor}"]`,
    );
    if (!paragraph) return;
    paragraph.scrollIntoView({ behavior: "smooth", block: "center" });
    paragraph.classList.add("is-resume-target");
    window.setTimeout(() => paragraph.classList.remove("is-resume-target"), 2200);
  }, 140);
}

function wordRowMarkup(item) {
  const sourceBook = item.sourceBookId ? findBook(item.sourceBookId) : null;
  const sourceLabel = sourceBook?.titleZh
    ? `${sourceBook.titleZh} / ${sourceBook.title}`
    : item.sourceTitle || "手动查词";
  return `
    <article class="word-row">
      <div class="word-main">
        <strong>${escapeHtml(item.word)}</strong>
        <span>${escapeHtml(item.phonetic || "")}</span>
        ${item.baseWord && item.baseWord !== item.word ? `<small>原形 ${escapeHtml(item.baseWord)}</small>` : ""}
      </div>
      <div class="word-meaning">${escapeHtml(item.meaning || "暂无简明释义")}</div>
      <div class="word-source">
        ${escapeHtml(sourceLabel)}
        <span>${formatShortDate(item.updatedAt || item.createdAt)}</span>
      </div>
      <div class="word-actions">
        ${
          item.sourceBookId
            ? `<button type="button" data-action="open-word-source" data-word-id="${escapeHtml(item.id)}" aria-label="回到原文"><svg><use href="#i-reader"></use></svg></button>`
            : ""
        }
        <button type="button" data-action="remove-word" data-word-id="${escapeHtml(item.id)}" aria-label="移除生词"><svg><use href="#i-trash"></use></svg></button>
      </div>
    </article>
  `;
}

function wordbookEmptyMarkup(filtered = false) {
  return `
    <div class="empty-state">
      <div>
        <div class="empty-state-mark"><svg><use href="#i-notebook"></use></svg></div>
        <h3>${filtered ? "没有匹配的生词" : "生词本还空着"}</h3>
        <p>${filtered ? "换一个词再搜索，或清空搜索条件。" : "打开一本书，选中一个词，在右侧词典点「加入生词本」。释义与出处会留在这里，等你来背。"}</p>
        <button class="button-primary" type="button" data-action="go-library">去书库读一段</button>
      </div>
    </div>
  `;
}

function removeWord(wordId) {
  const words = getWordbook();
  const target = words.find((item) => item.id === wordId);
  safeWrite(
    STORAGE.wordbook,
    words.filter((item) => item.id !== wordId),
  );
  renderWordbook();
  if (target) showToast(`已移除「${target.word}」`, { icon: "i-trash" });
}

function deleteReadingRecord(bookId) {
  if (!bookId) return;
  const progress = safeRead(STORAGE.progress, {});
  const readMap = safeRead(STORAGE.readParagraphs, {});
  const record = progress[bookId];
  const readList = Array.isArray(readMap[bookId]) ? [...readMap[bookId]] : null;
  const highlightSnapshot = clearHighlightsForBook(bookId);
  if (!record && !readList && !Object.keys(highlightSnapshot).length) return;
  delete progress[bookId];
  delete readMap[bookId];
  safeWrite(STORAGE.progress, progress);
  safeWrite(STORAGE.readParagraphs, readMap);
  renderMyPage();
  showToast("已删除这条阅读记录。", {
    icon: "i-trash",
    actionLabel: "撤销",
    onAction: () => {
      const restoredProgress = safeRead(STORAGE.progress, {});
      if (record) restoredProgress[bookId] = record;
      safeWrite(STORAGE.progress, restoredProgress);
      if (readList) {
        const restoredRead = safeRead(STORAGE.readParagraphs, {});
        restoredRead[bookId] = readList;
        safeWrite(STORAGE.readParagraphs, restoredRead);
      }
      restoreHighlightSnapshot(highlightSnapshot);
      renderMyPage();
      showToast("阅读记录已恢复。", { icon: "i-check" });
    },
  });
}

function exportUserData() {
  const keys = new Set([...MIGRATED_LOCAL_KEYS, STORAGE.wallpaper]);
  const data = Object.fromEntries([...keys].map((key) => [key, safeRead(key, null)]));
  const payload = {
    app: "Eleven 精读书库",
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `eleven-backup-${new Date().toISOString().slice(0, 10)}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
  showToast("完整数据备份已导出。", { icon: "i-check" });
}

/* My page */

async function openReadingRecord(bookId) {
  if (!bookId) return;
  if (!findBook(bookId)) {
    try {
      const recovered = await recoverLegacyReadingArticle(bookId);
      if (recovered) {
        state.startContentForBookId = bookId;
        navigate(`#/read/${encodeURIComponent(bookId)}`);
        showToast("旧版原文已恢复，正在打开。", { icon: "i-check" });
        return;
      }
    } catch (error) {
      showToast(`旧版原文恢复失败：${error.message}`, { icon: "i-x", duration: 7000 });
    }
    const record = safeRead(STORAGE.progress, {})[bookId];
    const query = `${record?.title || "这条阅读记录"} IELTS reading`;
    const url = record?.sourceUrl?.startsWith("http")
      ? record.sourceUrl
      : `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    showToast("原正文已不在当前书库，已打开原文搜索。", { icon: "i-search" });
    return;
  }
  state.startContentForBookId = bookId;
  navigate(`#/read/${encodeURIComponent(bookId)}`);
}

async function recoverAllLegacyReading() {
  if (state.recoveryBatchRunning) return;
  const progress = safeRead(STORAGE.progress, {});
  const missingIds = Object.values(progress)
    .filter((record) => record?.bookId && !findBook(record.bookId) && record.title)
    .map((record) => record.bookId);
  if (!missingIds.length) {
    showToast("所有旧版阅读原文都已恢复。", { icon: "i-check" });
    return;
  }
  state.recoveryBatchRunning = true;
  renderMyPage();
  let recovered = 0;
  let unavailable = 0;
  for (let index = 0; index < missingIds.length; index += 1) {
    showToast(
      `正在恢复旧版原文 ${index + 1} / ${missingIds.length} · 已找到 ${recovered} 篇`,
      { icon: "i-search", duration: 5000 },
    );
    try {
      const book = await recoverLegacyReadingArticle(missingIds[index], { quiet: true });
      if (book) recovered += 1;
      else unavailable += 1;
    } catch {
      unavailable += 1;
    }
    renderMyPage();
  }
  state.recoveryBatchRunning = false;
  renderMyPage();
  showToast(
    unavailable
      ? `已恢复 ${recovered} 篇，另有 ${unavailable} 篇在公开资料库中没有匹配。`
      : `旧版原文已全部恢复，共 ${recovered} 篇。`,
    { icon: unavailable ? "i-search" : "i-check", duration: 9000 },
  );
}

function uiSoundEnabled() {
  return localStorage.getItem("margin_ui_sound_enabled_v1") !== "false";
}

function uiSoundVolume() {
  const value = Number(localStorage.getItem("margin_ui_sound_volume_v1"));
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0.8;
}

function settingSwitchMarkup(id, title, description, checked) {
  return `
    <label class="settings-row settings-switch-row">
      <span><strong>${title}</strong><small>${description}</small></span>
      <span class="settings-switch">
        <input id="${id}" type="checkbox" ${checked ? "checked" : ""} />
        <i aria-hidden="true"></i>
      </span>
    </label>
  `;
}

function renderSettings() {
  const fontSize = Number(safeRead(STORAGE.readerSize, 21)) || 21;
  const soundOn = uiSoundEnabled();
  const soundVolume = Math.round(uiSoundVolume() * 100);
  const studyMode = Object.entries(state.studyTools).find(([, enabled]) => enabled)?.[0] || "none";
  const userLabel = state.currentUser
    ? state.currentUser.displayName || state.currentUser.email || "已登录"
    : "游客模式";
  els.main.innerHTML = `
    <section class="settings-view">
      <header class="settings-hero">
        <div>
          <span class="hero-kicker">Preferences</span>
          <h1>设置</h1>
          <p>调整阅读体验、辅助工具、壁纸和账号数据。所有选项保存后立即生效。</p>
        </div>
        <div class="settings-status-card">
          <span>当前账号</span>
          <strong>${escapeHtml(userLabel)}</strong>
          <small>${state.currentUser ? "偏好可同步到账号" : "偏好保存在当前设备"}</small>
        </div>
      </header>

      <div class="settings-shell">
        <nav class="settings-nav" aria-label="设置分类">
          <button type="button" data-action="settings-scroll" data-settings-target="settings-appearance">外观与反馈</button>
          <button type="button" data-action="settings-scroll" data-settings-target="settings-reading">阅读排版</button>
          <button type="button" data-action="settings-scroll" data-settings-target="settings-listening">朗读与查词</button>
          <button type="button" data-action="settings-scroll" data-settings-target="settings-private">私人资料</button>
          <button type="button" data-action="settings-scroll" data-settings-target="settings-assist">阅读辅助</button>
          <button type="button" data-action="settings-scroll" data-settings-target="settings-vocabulary">生词复习</button>
          <button type="button" data-action="settings-scroll" data-settings-target="settings-wallpaper">壁纸</button>
          <button type="button" data-action="settings-scroll" data-settings-target="settings-account">账号</button>
          <button type="button" data-action="settings-scroll" data-settings-target="settings-data">数据与隐私</button>
          <button type="button" data-action="settings-scroll" data-settings-target="settings-about">关于</button>
        </nav>

        <div class="settings-sections">
          <section class="settings-panel" id="settings-appearance">
            <div class="settings-panel-head">
              <div><span>外观与反馈</span><h2>界面体验</h2><p>控制界面声音、音量与动画反馈。</p></div>
              <svg><use href="#i-sliders"></use></svg>
            </div>
            ${settingSwitchMarkup("settings-ui-sound", "界面点击音", "点击底部导航时播放轻触音效", soundOn)}
            <label class="settings-row settings-range-row">
              <span><strong>点击音音量</strong><small>只影响按钮反馈，不影响英文朗读</small></span>
              <span class="settings-range-control">
                <input id="settings-ui-volume" type="range" min="0" max="100" step="5" value="${soundVolume}" />
                <output id="settings-ui-volume-value">${soundVolume}%</output>
              </span>
            </label>
            ${settingSwitchMarkup("settings-reduce-motion", "减少动态效果", "暂停进入动画、弹性位移和大部分过渡", state.reduceMotion)}
          </section>

          <section class="settings-panel" id="settings-reading">
            <div class="settings-panel-head">
              <div><span>阅读排版</span><h2>正文阅读</h2><p>这些值会作为之后打开文章的默认排版。</p></div>
              <svg><use href="#i-reader"></use></svg>
            </div>
            <label class="settings-row settings-range-row">
              <span><strong>正文字号</strong><small>18–28 px</small></span>
              <span class="settings-range-control"><input id="settings-reader-size" type="range" min="18" max="28" step="1" value="${fontSize}" /><output id="settings-reader-size-value">${fontSize}px</output></span>
            </label>
            <label class="settings-row settings-range-row">
              <span><strong>行高</strong><small>更宽松的行距适合长时间阅读</small></span>
              <span class="settings-range-control"><input id="settings-reader-line-height" type="range" min="1.5" max="2.2" step="0.05" value="${state.readerLineHeight}" /><output id="settings-reader-line-height-value">${state.readerLineHeight.toFixed(2)}</output></span>
            </label>
            <label class="settings-row settings-range-row">
              <span><strong>正文宽度</strong><small>页面占阅读区的最大宽度</small></span>
              <span class="settings-range-control"><input id="settings-reader-width" type="range" min="58" max="100" step="2" value="${state.readerPageWidth}" /><output id="settings-reader-width-value">${state.readerPageWidth}%</output></span>
            </label>
            <label class="settings-row settings-select-row">
              <span><strong>正文字体</strong><small>衬线适合长文，无衬线更接近考试界面</small></span>
              <select id="settings-reader-font">
                <option value="serif" ${state.readerFont === "serif" ? "selected" : ""}>衬线体</option>
                <option value="sans" ${state.readerFont === "sans" ? "selected" : ""}>无衬线体</option>
              </select>
            </label>
            <div class="settings-row settings-color-row">
              <span><strong>默认标记颜色</strong><small>划词后没有单独换色时使用</small></span>
              <div class="settings-color-options">
                ${[
                  ["yellow", "黄色"],
                  ["green", "绿色"],
                  ["pink", "粉色"],
                  ["blue", "蓝色"],
                ].map(([value, label]) => `<button class="settings-color-dot is-${value} ${state.selectedColor === value ? "is-active" : ""}" type="button" data-action="settings-highlight-color" data-highlight-color="${value}" aria-label="${label}" title="${label}"></button>`).join("")}
              </div>
            </div>
          </section>

          <section class="settings-panel" id="settings-listening">
            <div class="settings-panel-head">
              <div><span>朗读与查词</span><h2>听读偏好</h2><p>设置默认朗读速度及智能辅助方式。</p></div>
              <svg><use href="#i-volume"></use></svg>
            </div>
            <label class="settings-row settings-select-row">
              <span><strong>朗读速度</strong><small>段落、选句和全文朗读共用</small></span>
              <select id="settings-reading-speed">
                ${READING_SPEEDS.map((rate) => `<option value="${rate}" ${rate === state.readingSpeed ? "selected" : ""}>${formatReadingSpeed(rate)}</option>`).join("")}
              </select>
            </label>
            <label class="settings-row settings-select-row">
              <span><strong>当前阅读辅助</strong><small>辅助分句、划词、高亮三者互斥</small></span>
              <select id="settings-study-mode">
                <option value="none" ${studyMode === "none" ? "selected" : ""}>关闭辅助</option>
                <option value="sentenceChunks" ${studyMode === "sentenceChunks" ? "selected" : ""}>辅助分句</option>
                <option value="wordHelp" ${studyMode === "wordHelp" ? "selected" : ""}>辅助划词</option>
                <option value="highlightAssist" ${studyMode === "highlightAssist" ? "selected" : ""}>辅助高亮</option>
              </select>
            </label>
            <label class="settings-row settings-range-row">
              <span><strong>无关文字过滤</strong><small>过滤后仍可通过阅读工具恢复全部段落</small></span>
              <span class="settings-range-control"><input id="settings-noise-filter" type="range" min="0" max="100" step="5" value="${Math.round(state.noiseFilter)}" /><output id="settings-noise-filter-value">${Math.round(state.noiseFilter)}%</output></span>
            </label>
          </section>

          <section class="settings-panel" id="settings-private">
            <div class="settings-panel-head">
              <div><span>私人资料</span><h2>词根词缀参考库</h2><p>资料只存在当前浏览器。查词时单独显示来源与原书页码，不改变原有 AI 词义和词源解释。</p></div>
              <svg><use href="#i-notebook"></use></svg>
            </div>
            <div id="private-knowledge-content">${privateKnowledgeContentMarkup()}</div>
          </section>

          <section class="settings-panel" id="settings-assist">
            <div class="settings-panel-head">
              <div><span>阅读辅助</span><h2>快捷键与工具</h2><p>这些快捷键在文章阅读页生效。</p></div>
              <svg><use href="#i-spark"></use></svg>
            </div>
            <div class="settings-subhead">
              <strong>阅读辅助</strong>
              <small>以下组合键保持默认。</small>
            </div>
            <div class="settings-key-grid">
              <span><kbd>Alt + 1</kbd>辅助分句</span>
              <span><kbd>Alt + 2</kbd>辅助划词</span>
              <span><kbd>Alt + 3</kbd>辅助高亮</span>
              <span><kbd>Alt + A</kbd>AI 分析</span>
            </div>
            <div class="settings-subhead">
              <strong>平板手写</strong>
              <small>点击右侧按键框，再按新的组合键。</small>
            </div>
            <div class="settings-shortcut-list">
              ${Object.entries(PEN_SHORTCUT_LABELS).map(([action, label]) => `
                <label class="settings-row settings-shortcut-row">
                  <span><strong>${label}</strong><small>${action === "undo" ? "撤销最近一笔；随时可用“重做”恢复" : "手写模式下生效"}</small></span>
                  <input class="settings-shortcut-key" data-pen-shortcut="${action}" readonly value="${escapeHtml(formatShortcutLabel(state.penShortcuts[action]))}" aria-label="${label}快捷键" />
                </label>
              `).join("")}
            </div>
            <button class="settings-inline-action" type="button" data-action="reset-pen-shortcuts">恢复默认快捷键</button>
            <button class="settings-link-row" type="button" data-action="go-reading"><span><strong>平板手写笔记</strong><small>打开文章，点击收藏旁的“平板手写”进入</small></span><svg><use href="#i-arrow"></use></svg></button>
          </section>

          <section class="settings-panel" id="settings-vocabulary">
            <div class="settings-panel-head">
              <div><span>生词复习</span><h2>百词斩模式</h2><p>设置每次背单词的数量和默认复习方式。</p></div>
              <svg><use href="#i-bookmark"></use></svg>
            </div>
            <label class="settings-row settings-select-row">
              <span><strong>每次单词数量</strong><small>进入生词本时默认使用</small></span>
              <select id="settings-word-count">
                ${[10, 20, 30, 50].map((count) => `<option value="${count}" ${state.wordSessionConfig.count === count ? "selected" : ""}>${count} 个</option>`).join("")}
              </select>
            </label>
            <label class="settings-row settings-select-row">
              <span><strong>默认学习模式</strong><small>混合、新词或到期复习</small></span>
              <select id="settings-word-mode">
                <option value="mixed" ${state.wordSessionConfig.mode === "mixed" ? "selected" : ""}>混合</option>
                <option value="new" ${state.wordSessionConfig.mode === "new" ? "selected" : ""}>新词</option>
                <option value="review" ${state.wordSessionConfig.mode === "review" ? "selected" : ""}>复习</option>
              </select>
            </label>
            <button class="settings-link-row" type="button" data-action="go-wordbook"><span><strong>打开生词本</strong><small>查看全部单词和学习记录</small></span><svg><use href="#i-arrow"></use></svg></button>
          </section>

          <section class="settings-panel" id="settings-wallpaper">
            ${wallpaperPanelMarkup()}
          </section>

          <section class="settings-panel" id="settings-account">
            <div class="settings-panel-head">
              <div><span>账号</span><h2>${escapeHtml(userLabel)}</h2><p>${state.currentUser ? escapeHtml(state.currentUser.email || "已登录账号") : "登录后可在设备之间同步阅读进度和偏好。"}</p></div>
              <svg><use href="#i-user"></use></svg>
            </div>
            <button class="settings-link-row" type="button" data-action="open-auth"><span><strong>${state.currentUser ? "账号与个人资料" : "登录或注册"}</strong><small>头像、昵称、账号信息与同步</small></span><svg><use href="#i-arrow"></use></svg></button>
            <button class="settings-link-row" type="button" data-action="open-auth"><span><strong>AI 服务设置</strong><small>选择内置模型或配置自己的 API</small></span><svg><use href="#i-arrow"></use></svg></button>
          </section>

          <section class="settings-panel" id="settings-data">
            <div class="settings-panel-head">
              <div><span>数据与隐私</span><h2>本地数据</h2><p>阅读记录默认保存在当前账号或设备，可导出备份。</p></div>
              <svg><use href="#i-books"></use></svg>
            </div>
            <div class="settings-storage-line"><span>当前本地占用</span><strong id="settings-storage-usage">计算中</strong></div>
            <div class="settings-action-grid">
              <button type="button" data-action="export-user-data"><svg><use href="#i-arrow"></use></svg><span><strong>导出数据</strong><small>下载 JSON 备份</small></span></button>
              <button type="button" data-action="pick-data-import"><svg><use href="#i-upload"></use></svg><span><strong>导入数据</strong><small>从备份恢复</small></span></button>
              <button type="button" data-action="clear-analysis-cache"><svg><use href="#i-trash"></use></svg><span><strong>清理 AI 缓存</strong><small>保留原文与记录</small></span></button>
              <button type="button" data-action="open-recycle-center"><svg><use href="#i-trash"></use></svg><span><strong>回收站</strong><small>恢复或彻底删除文章</small></span></button>
            </div>
            <button class="settings-danger-button" type="button" data-action="reset-reading-preferences">重置全部阅读偏好</button>
            <input id="settings-data-file" type="file" accept="application/json,.json" hidden />
          </section>

          <section class="settings-panel" id="settings-about">
            <div class="settings-panel-head">
              <div><span>关于</span><h2>Eleven 精读书库</h2><p>完整外刊、英文书、逐段翻译、查词与复习工具。</p></div>
              <svg><use href="#i-books"></use></svg>
            </div>
            <div class="settings-about-list">
              <div><span>界面版本</span><strong>2026.11</strong></div>
              <div><span>数据模式</span><strong>${state.currentUser ? (state.currentUser.localOnly ? "本机账号" : "账号同步") : "本地保存"}</strong></div>
              <div><span>外刊库存</span><strong>${state.magazines.length} 篇</strong></div>
              <div><span>书库库存</span><strong>${state.books.length} 本</strong></div>
            </div>
          </section>
        </div>
      </div>
    </section>
  `;
  updateSettingsStorageUsage();
  void loadPrivateKnowledgeSources().then(refreshPrivateKnowledgePanel);
}

async function updateSettingsStorageUsage() {
  const target = document.querySelector("#settings-storage-usage");
  if (!target) return;
  try {
    const estimate = await navigator.storage?.estimate?.();
    if (!estimate) throw new Error();
    const usage = Number(estimate.usage || 0);
    target.textContent = usage >= 1024 * 1024
      ? `${(usage / 1024 / 1024).toFixed(1)} MB`
      : `${Math.max(1, Math.round(usage / 1024))} KB`;
  } catch {
    target.textContent = "浏览器未提供";
  }
}

function resetReadingPreferences() {
  state.readerFont = "serif";
  state.readerLineHeight = 1.85;
  state.readerPageWidth = 80;
  state.readingSpeed = 1;
  state.selectedColor = "yellow";
  state.noiseFilter = 60;
  state.studyBarCollapsed = true;
  state.reduceMotion = false;
  state.studyTools = { sentenceChunks: false, wordHelp: false, highlightAssist: false };
  safeWrite(STORAGE.readerSize, 21);
  safeWrite(STORAGE.readerLineHeight, state.readerLineHeight);
  safeWrite(STORAGE.readerFont, state.readerFont);
  safeWrite(STORAGE.readerPageWidth, state.readerPageWidth);
  safeWrite(STORAGE.readingSpeed, state.readingSpeed);
  safeWrite(STORAGE.selectedColor, state.selectedColor);
  safeWrite(STORAGE.noiseFilter, state.noiseFilter);
  safeWrite(STORAGE.studyBarCollapsed, state.studyBarCollapsed);
  safeWrite(STORAGE.reduceMotion, false);
  safeWrite(STORAGE.studyTools, state.studyTools);
  applyInterfacePreferences();
  applySelectionPreviewColor(state.selectedColor);
  renderSettings();
  showToast("阅读偏好已恢复默认", { icon: "i-check", duration: 1800 });
}

async function importUserData(file) {
  try {
    const payload = JSON.parse(await file.text());
    if (!payload?.data || typeof payload.data !== "object") {
      throw new Error("这不是有效的 Eleven 数据备份。");
    }
    if (!window.confirm("导入会覆盖当前账号对应的阅读偏好和记录。确定继续吗？")) return;
    for (const key of MIGRATED_LOCAL_KEYS) {
      if (payload.data[key] !== undefined && payload.data[key] !== null) {
        localStorage.setItem(scopedStorageKey(key), JSON.stringify(payload.data[key]));
      }
    }
    if (payload.data[STORAGE.wallpaper] !== undefined) {
      localStorage.setItem(scopedStorageKey(STORAGE.wallpaper), JSON.stringify(payload.data[STORAGE.wallpaper]));
    }
    location.reload();
  } catch (error) {
    showToast(error?.message || "数据导入失败", { icon: "i-x", duration: 3600 });
  }
}

function wallpaperLibraryItemMarkup(item) {
  return `
    <article class="wallpaper-library-item ${item.mediaType === "video" ? "is-dynamic" : ""} ${state.wallpaper?.id === item.id ? "is-active" : ""}">
      <button type="button" data-action="select-wallpaper" data-wallpaper-id="${item.id}">
        <img src="${item.thumb}" alt="${escapeHtml(item.title)}" loading="lazy" />
        ${item.mediaType === "video" ? '<em class="wallpaper-media-badge">动态</em>' : ""}
        <span><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.subtitle)}</small></span>
      </button>
      <a href="${item.source}" target="_blank" rel="noreferrer">哲风原页</a>
    </article>
  `;
}

function wallpaperPanelMarkup() {
  const active = state.wallpaper;
  const label = active?.title || "默认淡紫纸面";
  const meta =
    active?.mediaType === "video"
      ? `${active.subtitle || "动态壁纸"}${active.fps ? ` · ${active.fps}fps` : ""} · 循环播放`
      : active?.type === "custom"
        ? "自定义图片 · 仅保存在当前设备"
        : active?.type === "library"
          ? `${active.subtitle || "哲风壁纸"} · 本地缓存`
          : "未设置图片背景";
  const previewUrl = active?.poster || active?.thumb || active?.url || "";
  return `
    <section class="me-panel wallpaper-panel">
      <div class="me-panel-head">
        <div><h2>页面壁纸</h2><p>可使用哲风静态与动态壁纸，或上传自己的图片、MP4、WebM 作为最底层背景。</p></div>
        <div class="wallpaper-panel-actions">
          <button class="button-secondary" type="button" data-action="open-wallpaper-library"><svg><use href="#i-image"></use></svg>壁纸库</button>
          <button class="button-quiet" type="button" data-action="pick-wallpaper"><svg><use href="#i-upload"></use></svg>上传</button>
          ${active ? `<button class="button-quiet" type="button" data-action="remove-wallpaper">恢复默认</button>` : ""}
        </div>
      </div>
      <div class="wallpaper-current ${active ? "has-image" : "is-default"}">
        <span class="wallpaper-current-preview ${active?.mediaType === "video" ? "is-dynamic" : ""}" ${previewUrl ? `style="background-image:url('${escapeHtml(previewUrl)}')"` : ""} aria-hidden="true">
          ${active?.mediaType === "video" ? "<i>动态</i>" : ""}
        </span>
        <span class="wallpaper-current-copy">
          <small>当前背景</small>
          <strong>${escapeHtml(label)}</strong>
          <span>${escapeHtml(meta)}</span>
        </span>
      </div>
      <input id="wallpaper-upload" type="file" accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm" hidden />
    </section>
    <div class="wallpaper-library-backdrop" id="wallpaper-library" hidden>
      <section class="wallpaper-library-dialog" role="dialog" aria-modal="true" aria-labelledby="wallpaper-library-title">
        <header class="wallpaper-library-head">
          <div>
            <span>HAOWALLPAPER · SELECTED</span>
            <h2 id="wallpaper-library-title">壁纸库</h2>
            <p>图片来自哲风壁纸，页面只引用源站图片并保留原文链接。</p>
          </div>
          <button type="button" data-action="close-wallpaper-library" aria-label="关闭壁纸库"><svg><use href="#i-x"></use></svg></button>
        </header>
        <div class="wallpaper-library-group">
          <h3>动态壁纸 <span>${WALLPAPER_LIBRARY.filter((item) => item.mediaType === "video").length}</span></h3>
          <div class="wallpaper-library-grid">
            ${WALLPAPER_LIBRARY.filter((item) => item.mediaType === "video").map(wallpaperLibraryItemMarkup).join("")}
          </div>
        </div>
        <div class="wallpaper-library-group">
          <h3>静态壁纸 <span>${WALLPAPER_LIBRARY.filter((item) => item.mediaType !== "video").length}</span></h3>
          <div class="wallpaper-library-grid">
            ${WALLPAPER_LIBRARY.filter((item) => item.mediaType !== "video").map(wallpaperLibraryItemMarkup).join("")}
          </div>
        </div>
        <footer class="wallpaper-library-foot">
          <span>壁纸版权归原作者及哲风壁纸所有</span>
          <a href="https://haowallpaper.com/?page=1&search=%E5%AE%87%E5%AE%99&sortType=3" target="_blank" rel="noreferrer">浏览更多宇宙壁纸</a>
        </footer>
      </section>
    </div>
  `;
}

function renderMyPage() {
  const progress = safeRead(STORAGE.progress, {});
  const readingRows = Object.values(progress)
    .filter((item) => item?.bookId)
    .map((item) => ({
      ...item,
      book:
        findBook(item.bookId) || {
          id: item.bookId,
          title: item.title || "已下架的文章",
          titleZh: item.titleZh || "",
          author: item.author || item.source || "旧版书库",
          available: false,
          missingSource: true,
        },
    }))
    .filter((item) => !item.book.deletedAt)
    .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const missingReadingCount = readingRows.filter((item) => item.book.missingSource).length;
  const active = activeImports();
  const deleted = state.imports
    .filter((item) => item.deletedAt)
    .sort((a, b) => (b.deletedAt || 0) - (a.deletedAt || 0));
  const highlightRecords = allHighlightRecords();
  const words = getWordbook();
  const people = getPeople();
  const pagesRead = readingRows.reduce(
    (sum, item) =>
      sum +
      Math.round(
        Math.max(0, Number(item.percent || 0)) / 100 * Math.max(1, Number(item.totalPages || 1)),
      ),
    0,
  );

  els.main.innerHTML = `
    <section class="me-view">
      <header class="me-head">
        <div>
          <div class="hero-kicker">My reading desk</div>
          <h1 class="me-title">我的，<br />阅读留下的痕迹。</h1>
          <p>你的阅读进度、截图文章、原文标记、生词和回收站都在这里。</p>
        </div>
        <div class="me-signature">
          <span>记录保存在这台设备</span>
          <strong>${active.length + readingRows.length + words.length}</strong>
          <small>条个人阅读记录</small>
        </div>
      </header>

      <div class="me-stats" aria-label="我的阅读数据">
        <div><span>在读书目</span><strong>${readingRows.length}</strong><small>本</small></div>
        <div><span>已读页数</span><strong>${pagesRead}</strong><small>页</small></div>
        <div><span>原文标记</span><strong>${highlightRecords.length}</strong><small>处</small></div>
        <div><span>生词记录</span><strong>${words.length}</strong><small>个</small></div>
        <div><span>我的文章</span><strong>${active.length}</strong><small>篇</small></div>
      </div>

      ${wallpaperPanelMarkup()}

      <div class="me-columns">
        <section class="me-panel">
          <div class="me-panel-head">
            <div><h2>我的文章</h2><p>截图识别或粘贴保存的文章，可继续追加、备注或删除。</p></div>
            <button class="button-secondary" type="button" data-action="open-import"><svg><use href="#i-plus"></use></svg>新建导入</button>
          </div>
          ${
            active.length
              ? `<div class="my-article-list">${active.map(myArticleRowMarkup).join("")}</div>`
              : myEmptyMarkup("还没有导入文章", "在截图精读中识别一页文字，保存后会出现在这里。", "去导入文章")
          }
        </section>

        <section class="me-panel">
          <div class="me-panel-head">
            <div><h2>阅读记录</h2><p>继续上次停下的书页，或回看原文标记。</p></div>
            ${
              missingReadingCount
                ? `<button class="button-secondary" type="button" data-action="recover-all-reading" ${state.recoveryBatchRunning ? "disabled" : ""}>${state.recoveryBatchRunning ? "正在恢复…" : `恢复旧版原文 · ${missingReadingCount}`}</button>`
                : ""
            }
          </div>
          ${
            readingRows.length
              ? `<div class="my-reading-list">${readingRows
                  .map((item) => {
                    const percent = Math.max(0, storedProgressPercent(item));
                    const missing = Boolean(item.book.missingSource);
                    return `
                      <div class="my-reading-row ${missing ? "is-missing-source" : ""}" role="button" tabindex="0" data-action="open-reading-record" data-book-id="${escapeHtml(item.bookId)}" data-missing-source="${missing ? "1" : "0"}">
                        <span class="my-reading-copy">
                          <strong>${escapeHtml(item.book.title)}</strong>
                          <small>${missing ? "原文已从当前书库移除 · 点击查找原文" : escapeHtml(item.book.titleZh || item.book.author || "")}</small>
                        </span>
                        <span class="my-reading-progress"><i style="width:${percent}%"></i></span>
                        <b>${percent}%</b>
                        <svg class="my-reading-arrow"><use href="#i-${missing ? "search" : "arrow"}"></use></svg>
                        <button class="my-reading-delete" type="button" data-action="delete-reading-record" data-book-id="${escapeHtml(item.bookId)}" aria-label="删除这条阅读记录" title="删除这条阅读记录">
                          <svg><use href="#i-trash"></use></svg>
                        </button>
                      </div>
                    `;
                  })
                  .join("")}</div>`
              : myEmptyMarkup("还没有阅读记录", "打开一本书读一页，进度会自动保存在这里。", "去书库看看")
          }
          <button class="me-wordbook-link" type="button" data-action="go-wordbook">
            <span><strong>生词本</strong><small>${words.length} 个带上下文的单词</small></span>
            <svg><use href="#i-arrow"></use></svg>
          </button>
        </section>
      </div>

      <section class="me-panel highlight-records">
        <div class="me-panel-head">
          <div><h2>原文标记与笔记</h2><p>划线原文、标记颜色和人名备注都会留在这里。</p></div>
          <span class="people-count">${highlightRecords.length} notes</span>
        </div>
        ${
          highlightRecords.length
            ? `<div class="highlight-record-list">${highlightRecords.map(highlightRowMarkup).join("")}</div>`
            : `<div class="highlight-record-empty">还没有原文标记。打开文章，选中文字后点「标记」即可保存。</div>`
        }
      </section>

      <section class="me-panel people-panel">
        <div class="me-panel-head">
          <div><h2>人物备注</h2><p>用绿色标注的人名，以及你记录的中文名、身份和关系。</p></div>
          <span class="people-count">${people.length} people</span>
        </div>
        ${
          people.length
            ? `<div class="people-list">${people
                .map(
                  (person) => `
                    <div class="person-row">
                      <div class="person-row-name">
                        <i aria-hidden="true"></i>
                        <strong>${escapeHtml(person.name)}</strong>
                      </div>
                      <div class="person-row-note">
                        ${person.note ? escapeHtml(person.note) : "还没有备注"}
                        <small>${escapeHtml(person.bookTitle || "已移除的书")} · ${formatShortDate(person.createdAt)}</small>
                      </div>
                      <button type="button" data-action="delete-person" data-person-id="${escapeHtml(person.id)}" aria-label="删除这个人名备注">
                        <svg><use href="#i-trash"></use></svg>
                      </button>
                    </div>
                  `,
                )
                .join("")}</div>`
            : `<div class="people-empty">在正文中选中英文人名，点工具栏里的绿色「人名」即可记录。</div>`
        }
      </section>

      <section class="trash-panel">
        <div class="me-panel-head">
          <div><h2>回收站</h2><p>删除的文章会先放在这里，可以恢复或彻底删除。</p></div>
          <span class="trash-count">${deleted.length} items</span>
        </div>
        ${
          deleted.length
            ? `<div class="trash-list">${deleted.map(trashArticleRowMarkup).join("")}</div>
               <div class="trash-actions"><button class="button-quiet" type="button" data-action="empty-trash"><svg><use href="#i-trash"></use></svg>清空回收站</button></div>`
            : `<div class="trash-empty">回收站是空的。删除的文章会先来到这里，不会立刻消失。</div>`
        }
      </section>
    </section>
  `;
}

function myArticleRowMarkup(item) {
  return `
    <article class="my-article-row">
      <button class="my-article-main" type="button" data-action="open-my-article" data-import-id="${escapeHtml(item.id)}">
        <span class="my-article-title">${escapeHtml(item.title)}</span>
        ${item.titleZh ? `<span class="my-article-zh">${escapeHtml(item.titleZh)}</span>` : ""}
        <span class="my-article-meta">${escapeHtml(item.source || "我的导入")} · ${item.wordCount || wordCount(item.text)} 词 · ${formatShortDate(item.createdAt)}</span>
        ${item.notes ? `<span class="my-article-notes">备注 · ${escapeHtml(item.notes)}</span>` : ""}
      </button>
      <div class="my-article-actions">
        <button type="button" data-action="edit-import-meta" data-import-id="${escapeHtml(item.id)}" aria-label="编辑文章正文和备注" title="编辑文章"><svg><use href="#i-sliders"></use></svg></button>
        <button type="button" data-action="append-article" data-import-id="${escapeHtml(item.id)}" aria-label="继续添加内容" title="继续添加内容"><svg><use href="#i-plus"></use></svg></button>
        <button type="button" data-action="trash-import" data-import-id="${escapeHtml(item.id)}" aria-label="移入回收站" title="移入回收站"><svg><use href="#i-trash"></use></svg></button>
      </div>
    </article>
  `;
}

function trashArticleRowMarkup(item) {
  return `
    <article class="trash-row">
      <div>
        <strong>${escapeHtml(item.title)}</strong>
        <span>${escapeHtml(item.titleZh || item.source || "我的导入")} · 删除于 ${formatShortDate(item.deletedAt)}</span>
      </div>
      <div class="trash-row-actions">
        <button class="button-secondary" type="button" data-action="restore-import" data-import-id="${escapeHtml(item.id)}">恢复</button>
        <button class="button-quiet" type="button" data-action="purge-import" data-import-id="${escapeHtml(item.id)}">彻底删除</button>
      </div>
    </article>
  `;
}

function myEmptyMarkup(title, description, actionLabel) {
  return `
    <div class="my-empty">
      <div class="my-empty-mark"><svg><use href="#i-books"></use></svg></div>
      <div><strong>${escapeHtml(title)}</strong><p>${escapeHtml(description)}</p></div>
      <button class="button-secondary" type="button" data-action="${actionLabel === "去书库看看" ? "go-library" : "open-import"}">${escapeHtml(actionLabel)}</button>
    </div>
  `;
}

async function moveImportToTrash(importId) {
  const response = await fetch(`/api/imports/${encodeURIComponent(importId)}`, { method: "DELETE" });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || "删除失败。");
  const item = state.imports.find((entry) => entry.id === importId);
  if (item) {
    item.deletedAt = Date.now();
    item.updatedAt = Date.now();
  }
  safeWrite(STORAGE.imports, state.imports);
  renderMyPage();
  showToast("文章已移入回收站，可在这里恢复。", { icon: "i-trash" });
}

async function restoreImport(importId) {
  const response = await fetch(`/api/imports/${encodeURIComponent(importId)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ restore: true }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || "恢复失败。");
  const index = state.imports.findIndex((entry) => entry.id === importId);
  if (index >= 0) state.imports[index] = { ...state.imports[index], ...payload, deletedAt: 0 };
  safeWrite(STORAGE.imports, state.imports);
  renderMyPage();
  showToast("文章已从回收站恢复。", { icon: "i-check" });
}

async function purgeImport(importId, confirmFirst = true) {
  if (confirmFirst && !window.confirm("彻底删除后无法恢复，确定继续吗？")) return;
  const response = await fetch(`/api/imports/${encodeURIComponent(importId)}?permanent=1`, { method: "DELETE" });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || "彻底删除失败。");
  clearHighlightsForBook(importId);
  state.imports = state.imports.filter((entry) => entry.id !== importId);
  safeWrite(STORAGE.imports, state.imports);
  renderMyPage();
  showToast("文章已彻底删除。", { icon: "i-trash" });
}

async function emptyTrash() {
  const deleted = state.imports.filter((item) => item.deletedAt);
  if (!deleted.length) return;
  if (!window.confirm("清空回收站后无法恢复，确定继续吗？")) return;
  for (const item of deleted) {
    const response = await fetch(`/api/imports/${encodeURIComponent(item.id)}?permanent=1`, { method: "DELETE" });
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload.error || "清空回收站失败。");
    }
    clearHighlightsForBook(item.id);
  }
  state.imports = state.imports.filter((item) => !item.deletedAt);
  safeWrite(STORAGE.imports, state.imports);
  renderMyPage();
  showToast("回收站已清空。", { icon: "i-trash" });
}

/* Import + OCR */

function renderImport() {
  const imports = activeImports();
  const ocr = state.ocr;
  const left =
    ocr.status === "idle"
      ? importDropMarkup()
      : importWorkspaceMarkup();
  els.main.innerHTML = `
    <section class="import-view">
      <div class="import-head">
        <div>
          <h1 class="import-title">${
            state.appendMode
              ? `继续往这篇文章里，<br />添加<em>内容</em>。`
              : `截图里的英文，<br />拖进来就能<em>读</em>。`
          }</h1>
          <p class="import-lede">
            ${
              state.appendMode
                ? `新识别或粘贴的文字会追加到《${escapeHtml(state.appendMode.title)}》末尾，原有正文、子标题、中文备注和来源都会保留。`
                : "从文章、PDF 或网页截一张图，放进这里。英文会自动识别成可编辑正文，再进入和小说完全相同的标记、查词与生词流程。"
            }
          </p>
        </div>
        <div class="import-steps" aria-label="导入步骤">
          <div class="import-step"><strong>拖入截图</strong><span>PNG / JPG / WebP，最多 6 张</span></div>
          <div class="import-step"><strong>核对文字</strong><span>识别结果可编辑、可合并</span></div>
          <div class="import-step"><strong>开始精读</strong><span>选中、标记、查词一如小说</span></div>
        </div>
      </div>
      <div class="import-grid">
        <div id="import-left">${state.appendMode ? appendTargetMarkup() : `${pendingMagazineMarkup()}${pendingSourceMarkup()}`}${left}</div>
        <aside class="import-side">
          <div class="import-side-block">
            <h3>最近的导入</h3>
            <p>标题、子标题、中文备注、来源和正文会保存在本机，并同步到站点后台，方便以后继续添加。</p>
            ${
              imports.length
                ? `<div class="recent-imports">${imports
                    .slice(0, 4)
                    .map(
                      (item) => `
                        <button class="recent-import" type="button" data-book-id="${escapeHtml(item.id)}">
                          <span>
                            <strong>${escapeHtml(item.title)}${item.titleZh ? ` <em>${escapeHtml(item.titleZh)}</em>` : ""}</strong>
                            <span>${formatShortDate(item.createdAt)} · 来源：${escapeHtml(item.source || "我的导入")} · ${item.wordCount || wordCount(item.text)} 词</span>
                          </span>
                          <svg><use href="#i-arrow"></use></svg>
                        </button>
                      `,
                    )
                    .join("")}</div>`
                : `<div class="empty-state" style="min-height:190px;padding:22px 0 8px"><div><div class="empty-state-mark"><svg><use href="#i-image"></use></svg></div><p style="margin-bottom:0">还没有导入内容。</p></div></div>`
            }
          </div>
          <div class="privacy-note">
            <svg><use href="#i-check"></use></svg>
            <span>图片只在浏览器内识别，不会上传；识别后的正文和备注会保存到本机，并同步到站点后台。词典查询只发送当前选中的英文单词。</span>
          </div>
        </aside>
      </div>
    </section>
  `;
  els.searchInput.value = "";
  if (state.ocr.status !== "idle") updateOcrActionLabels();
}

function importDropMarkup() {
  return `
    <div class="drop-zone" id="drop-zone" tabindex="0" role="button" aria-label="选择或拖入截图">
      <div class="drop-zone-icon"><svg><use href="#i-image"></use></svg></div>
      <h2>把这一页，<br />拖到这里。</h2>
      <p>也可以直接粘贴截图、选择图片，或拖入 TXT / Markdown 文本。英文识别模型首次加载需要几秒钟。</p>
      <div class="drop-zone-actions">
        <button class="button-primary" type="button" data-action="choose-import">
          <svg><use href="#i-image"></use></svg>
          选择截图
        </button>
        <button class="button-secondary" type="button" data-action="use-demo-ocr">试用示例</button>
        <button class="button-secondary" type="button" data-action="paste-text">粘贴文字</button>
      </div>
      <div class="paste-zone">支持 PNG、JPG、WebP、GIF · 最多 6 张图片</div>
    </div>
  `;
}

function pendingSourceMarkup() {
  if (!state.pendingBookSource) return "";
  return `
    <div class="pending-source">
      <div>
        <span>来源书架</span>
        <strong>${escapeHtml(state.pendingBookSource.titleZh || state.pendingBookSource.title)}</strong>
        <small>${escapeHtml(state.pendingBookSource.title)}${state.pendingBookSource.author ? ` · ${escapeHtml(state.pendingBookSource.author)}` : ""}</small>
      </div>
      <button class="button-quiet" type="button" data-action="clear-pending-source">不关联这本书</button>
    </div>
  `;
}

function pendingMagazineMarkup() {
  if (!state.pendingMagazine) return "";
  const link = state.pendingMagazine;
  return `
    <div class="pending-source magazine-pending">
      <div>
        <span>正在截图精读这篇外刊</span>
        <strong>${escapeHtml(link.title || "未命名外刊")}</strong>
        <small>${escapeHtml(link.source || "我的外刊")} · ${escapeHtml(link.level || "未标注难度")} · ${escapeHtml(magazineHost(link.url))}</small>
      </div>
      <button class="button-quiet" type="button" data-action="clear-pending-magazine">不关联这篇</button>
    </div>
  `;
}

function appendTargetMarkup() {
  if (!state.appendMode) return "";
  return `
    <div class="pending-source append-source">
      <div>
        <span>正在追加内容</span>
        <strong>${escapeHtml(state.appendMode.title)}</strong>
        <small>${escapeHtml(state.appendMode.titleZh || state.appendMode.source || "")}</small>
      </div>
      <button class="button-quiet" type="button" data-action="cancel-append">退出追加</button>
    </div>
  `;
}

function matchingImportsForOcr(ocr = state.ocr) {
  const source = String(ocr.source || "").trim().toLowerCase();
  const bookId = String(ocr.sourceBookId || "");
  if (!source && !bookId) return [];
  return activeImports().filter((item) => {
    if (bookId && item.sourceBookId === bookId) return true;
    return Boolean(source) && String(item.source || "").trim().toLowerCase() === source;
  });
}

function updateOcrTargetPicker() {
  const wrap = document.querySelector("#ocr-target-wrap");
  const select = document.querySelector("#ocr-target-select");
  if (!wrap || !select) return;
  const targets = matchingImportsForOcr();
  wrap.hidden = targets.length === 0;
  if (!targets.length) {
    state.ocr.targetArticleId = "";
    select.value = "";
  } else {
    select.innerHTML = `<option value="">保存为新文章</option>${targets
      .map(
        (item) =>
          `<option value="${escapeHtml(item.id)}">${escapeHtml(item.titleZh || item.title)}${item.titleZh ? ` / ${escapeHtml(item.title)}` : ""} · ${escapeHtml(item.source || "")}</option>`,
      )
      .join("")}`;
    select.value = targets.some((item) => item.id === state.ocr.targetArticleId)
      ? state.ocr.targetArticleId
      : "";
  }
  updateOcrActionLabels();
}

function updateOcrActionLabels() {
  const appendSelected = Boolean(state.appendMode || document.querySelector("#ocr-target-select")?.value);
  const onlyButton = document.querySelector("[data-action=save-ocr-only] .action-label");
  const readButton = document.querySelector("[data-action=open-ocr-reading] .action-label");
  if (onlyButton) onlyButton.textContent = appendSelected ? "只追加" : "只保存";
  if (readButton) readButton.textContent = appendSelected ? "追加并阅读" : "保存并阅读";
}

function importWorkspaceMarkup() {
  const ocr = state.ocr;
  const processing = ocr.status === "processing";
  const hasText = Boolean(ocr.text.trim());
  const targets = state.appendMode ? [] : matchingImportsForOcr(ocr);
  const targetOptions = targets
    .map(
      (item) =>
        `<option value="${escapeHtml(item.id)}" ${item.id === ocr.targetArticleId ? "selected" : ""}>${escapeHtml(item.titleZh || item.title)}${item.titleZh ? ` / ${escapeHtml(item.title)}` : ""} · ${escapeHtml(item.source || "")}</option>`,
    )
    .join("");
  const title =
    state.appendMode?.title ||
    ocr.title ||
    state.pendingBookTitle ||
    (ocr.text.trim() ? inferTitle(ocr.text) : "截图精读");
  return `
    <div class="ocr-workspace">
      <div class="ocr-progress-panel" id="ocr-progress-panel">
        <div class="ocr-progress-head">
          <div>
            <h3>${processing ? "正在认出这些字" : ocr.status === "error" ? "识别没有完成" : "文字已经就位"}</h3>
            <p id="ocr-status-text">${escapeHtml(ocr.message || (processing ? "准备英文识别模型…" : "可以在下方直接修改识别结果。"))}</p>
          </div>
          <span class="ocr-percent" id="ocr-percent">${Math.round(ocr.progress)}%</span>
        </div>
        <div class="ocr-progress-bar"><span id="ocr-progress-fill" style="width:${ocr.progress}%"></span></div>
        ${
          ocr.files.length
            ? `<div class="ocr-file-list" id="ocr-file-list">${ocr.files
                .map(
                  (item, index) => `
                    <div class="ocr-file" data-file-index="${index}" data-file-id="${escapeHtml(item.id || index)}" draggable="true">
                      <span class="ocr-drag-handle" aria-hidden="true">
                        <i></i><i></i><i></i>
                      </span>
                      <div class="ocr-file-thumb">${item.url ? `<img src="${escapeHtml(item.url)}" alt="" />` : ""}</div>
                      <div class="ocr-file-copy">
                        <div class="ocr-file-name">${escapeHtml(item.file?.name || item.name || "粘贴的截图")}</div>
                        <div class="ocr-file-state">${fileStateLabel(item.state)}</div>
                      </div>
                      <span class="ocr-file-words">${item.words ? `${item.words} words` : ""}</span>
                      <div class="ocr-file-actions">
                        <button type="button" data-action="move-ocr-file-up" data-file-id="${escapeHtml(item.id || index)}" aria-label="上移 ${escapeHtml(item.file?.name || item.name || "这张截图")}" ${index === 0 ? "disabled" : ""}>
                          <svg><use href="#i-chevron-left"></use></svg>
                        </button>
                        <button type="button" data-action="move-ocr-file-down" data-file-id="${escapeHtml(item.id || index)}" aria-label="下移 ${escapeHtml(item.file?.name || item.name || "这张截图")}" ${index === ocr.files.length - 1 ? "disabled" : ""}>
                          <svg><use href="#i-chevron-right"></use></svg>
                        </button>
                        <button class="ocr-file-delete" type="button" data-action="delete-ocr-file" data-file-id="${escapeHtml(item.id || index)}" aria-label="删除 ${escapeHtml(item.file?.name || item.name || "这张截图")}">
                          <svg><use href="#i-trash"></use></svg>
                        </button>
                      </div>
                    </div>
                  `,
                )
                .join("")}</div>`
            : ""
        }
        ${ocr.error ? `<div class="ocr-error" style="margin-top:16px">${escapeHtml(ocr.error)}</div>` : ""}
        ${
          ocr.status === "error"
            ? `<div class="reader-error-actions" style="margin-top:14px"><button class="button-secondary" type="button" data-action="retry-ocr">重新识别</button><button class="button-secondary" type="button" data-action="paste-text">改为粘贴文字</button></div>`
            : ""
        }
      </div>

      ${
        hasText
          ? `
            <div class="ocr-editor-panel">
              <div class="ocr-editor-head">
                <h3>核对文字</h3>
                <span>${wordCount(ocr.text)} words · ${ocr.text.length} characters</span>
              </div>
              ${
                state.appendMode
                  ? `<div class="append-editor-note"><strong>${escapeHtml(state.appendMode.title)}</strong><span>下面只显示本次新增的文字，保存后会追加到原文末尾。</span></div>`
                  : `
                    <label class="ocr-field-label">
                      <span>英文标题</span>
                      <input class="ocr-title-input" id="ocr-title-input" value="${escapeHtml(title)}" placeholder="给这篇文字起一个英文名字" aria-label="英文标题" />
                    </label>
                    <label class="ocr-field-label">
                      <span>子标题</span>
                      <input class="ocr-meta-input" id="ocr-subtitle-input" value="${escapeHtml(ocr.subtitle || "")}" placeholder="例如：Losing momentum" aria-label="子标题" />
                    </label>
                    <div class="ocr-meta-grid">
                      <label class="ocr-field-label">
                        <span>中文备注</span>
                        <input class="ocr-meta-input" id="ocr-title-zh-input" value="${escapeHtml(ocr.titleZh || "")}" placeholder="例如：关于阅读与好奇心的文章" aria-label="中文备注" />
                      </label>
                      <label class="ocr-field-label">
                        <span>文章来源</span>
                        <input class="ocr-meta-input" id="ocr-source-input" value="${escapeHtml(ocr.source || state.pendingBookSource?.title || "")}" placeholder="例如：The New York Times / 书名" aria-label="文章来源" />
                      </label>
                    </div>
                    <label class="ocr-field-label">
                      <span>文章备注</span>
                      <textarea class="ocr-notes-input" id="ocr-notes-input" placeholder="记录文章重点、主题或自己的备注">${escapeHtml(ocr.notes || "")}</textarea>
                    </label>
                    <div class="ocr-target-wrap" id="ocr-target-wrap" ${targets.length ? "" : "hidden"}>
                      <label class="ocr-field-label">
                        <span>保存位置</span>
                        <select class="ocr-target-select" id="ocr-target-select">
                          <option value="">保存为新文章</option>
                          ${targetOptions}
                        </select>
                      </label>
                      <small>只列出与当前文章来源相同的已保存文章；选择后会追加到那篇文章。</small>
                    </div>
                  `
              }
              <textarea class="ocr-textarea" id="ocr-textarea" spellcheck="false" aria-label="识别出的文章正文">${escapeHtml(ocr.text)}</textarea>
              <div class="ocr-editor-actions">
                <div class="ocr-editor-actions-left">
                  <button class="button-secondary" type="button" data-action="add-more">
                    <svg><use href="#i-plus"></use></svg>
                    再加图片
                  </button>
                  <button class="button-quiet" type="button" data-action="clear-import">清空</button>
                </div>
                <div class="ocr-editor-actions-right">
                  <button class="button-secondary" type="button" data-action="save-ocr-only" ${processing ? "disabled" : ""}>
                    <span class="action-label">${state.appendMode ? "只追加" : "只保存"}</span>
                  </button>
                  <button class="button-primary" type="button" data-action="open-ocr-reading" ${processing ? "disabled" : ""}>
                    <span class="action-label">${state.appendMode ? "追加并阅读" : "保存并阅读"}</span>
                    <svg><use href="#i-arrow"></use></svg>
                  </button>
                </div>
              </div>
            </div>
          `
          : `
            <div class="drop-zone" id="drop-zone" tabindex="0" role="button" aria-label="添加截图">
              <div class="drop-zone-icon"><svg><use href="#i-upload"></use></svg></div>
              <h2>${processing ? "识别还在进行" : "再放一张截图"}</h2>
              <p>${processing ? "完成后文字会自动出现在这里。" : "也可以把识别失败的文字直接粘贴进来。"}</p>
              <div class="drop-zone-actions">
                <button class="button-secondary" type="button" data-action="choose-import">选择图片</button>
                <button class="button-secondary" type="button" data-action="paste-text">粘贴文字</button>
              </div>
            </div>
          `
      }
    </div>
  `;
}

function fileStateLabel(stateName) {
  return (
    {
      queued: "等待识别",
      processing: "正在识别",
      done: "识别完成",
      error: "识别失败",
    }[stateName] || "等待识别"
  );
}

function ocrFileIndexById(fileId) {
  return state.ocr.files.findIndex(
    (item, index) => String(item.id || index) === String(fileId),
  );
}

function rebuildOcrTextFromFiles() {
  const recognized = state.ocr.files
    .map((item) => String(item.text || "").trim())
    .filter(Boolean);
  state.ocr.text = recognized.join("\n\n");
  state.ocr.status = state.ocr.files.some((item) =>
    ["queued", "processing"].includes(item.state),
  )
    ? "processing"
    : "recognized";
  state.ocr.message = state.ocr.text
    ? "识别文字已按当前文件顺序重新整理。"
    : "文件已删除，当前没有识别出的英文文字。";
}

function moveOcrFile(fileId, targetIndex) {
  const from = ocrFileIndexById(fileId);
  if (from < 0) return;
  const to = Math.max(0, Math.min(state.ocr.files.length - 1, targetIndex));
  if (from === to) return;
  const [item] = state.ocr.files.splice(from, 1);
  state.ocr.files.splice(to, 0, item);
  rebuildOcrTextFromFiles();
  renderImport();
}

function deleteOcrFile(fileId) {
  const index = ocrFileIndexById(fileId);
  if (index < 0) return;
  const [item] = state.ocr.files.splice(index, 1);
  item.removed = true;
  if (item.url && item.state !== "processing") URL.revokeObjectURL(item.url);
  rebuildOcrTextFromFiles();
  if (!state.ocr.files.length && !state.ocr.text.trim()) {
    state.ocr.status = "idle";
    state.ocr.progress = 0;
    state.ocr.message = "";
    state.ocr.error = "";
  }
  renderImport();
  showToast(`已删除「${item.file?.name || item.name || "截图"}」`, {
    icon: "i-trash",
    duration: 1600,
  });
}

function wordCount(text) {
  return (String(text || "").match(/[A-Za-z][A-Za-z'’-]*/g) || []).length;
}

function inferTitle(text) {
  const firstLine = String(text || "")
    .split(/\n/)
    .map((line) => line.trim())
    .find(Boolean);
  if (!firstLine) return "截图精读";
  return firstLine.length > 36 ? `${firstLine.slice(0, 34)}…` : firstLine;
}

async function handleIncomingFiles(files) {
  const list = Array.from(files || []).filter(Boolean);
  if (!list.length) return;
  const bookFiles = list.filter(isBookFile);
  if (bookFiles.length) await importBookFiles(bookFiles);

  const otherFiles = list.filter((file) => !isBookFile(file));
  if (!otherFiles.length) return;
  if (state.view !== "import") {
    navigate("#/import");
    await nextFrame();
  }

  const textFiles = otherFiles.filter((file) => /\.(txt|md|markdown)$/i.test(file.name) || /^text\//.test(file.type));
  const imageFiles = otherFiles
    .filter((file) => /^image\//.test(file.type) || /\.(png|jpe?g|webp|gif)$/i.test(file.name))
    .slice(0, 6);

  for (const file of textFiles) {
    try {
      const text = await file.text();
      appendOcrText(text);
    } catch {
      showToast(`无法读取 ${file.name}`, { icon: "i-x" });
    }
  }

  if (imageFiles.length) {
    if (!state.ocr.source) {
      state.ocr.source = state.pendingBookSource?.title || "截图导入";
      state.ocr.sourceBookId = state.pendingBookSource?.bookId || "";
    }
    if (state.ocr.files.filter((item) => item.state !== "done").length + imageFiles.length > 6) {
      showToast("一次最多处理 6 张图片。", { icon: "i-image" });
    }
    for (const file of imageFiles) {
      state.ocr.files.push({
        id: `ocr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
        file,
        name: file.name,
        url: URL.createObjectURL(file),
        state: "queued",
        words: 0,
        text: "",
      });
    }
    state.ocr.status = "processing";
    state.ocr.error = "";
    state.ocr.message = "准备英文识别模型…";
    state.ocr.progress = 0;
    renderImport();
    await runOcrQueue();
  } else if (textFiles.length) {
    state.ocr.status = "recognized";
    state.ocr.progress = 100;
    state.ocr.message = "文本已读入，可以直接开始精读。";
    renderImport();
  }
}

function appendOcrText(text) {
  const cleaned = cleanOcrText(text);
  if (!cleaned) return;
  state.ocr.text = [state.ocr.text.trim(), cleaned.trim()].filter(Boolean).join("\n\n");
  if (!state.ocr.title) state.ocr.title = inferTitle(state.ocr.text);
}

function cleanOcrText(text) {
  let value = String(text || "")
    .replace(/\r\n?/g, "\n")
    .replace(/-\s*\n\s*(?=[a-z])/g, "")
    .replace(/[ \t]+/g, " ")
    .trim();
  const lines = value.split("\n").map((line) => line.trim());
  const paragraphs = [];
  let current = [];
  const flush = () => {
    if (current.length) {
      paragraphs.push(current.join(" ").replace(/\s+([,.;:!?])/g, "$1"));
      current = [];
    }
  };
  for (const line of lines) {
    if (!line) {
      flush();
      continue;
    }
    if (/^(page\s*)?\d{1,3}$/i.test(line)) continue;
    current.push(line);
  }
  flush();
  return paragraphs.join("\n\n");
}

async function ensureTesseract() {
  await loadScriptOnce(
    "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js",
    () => Boolean(window.Tesseract),
  );
  if (!window.Tesseract) {
    throw new Error("英文识别组件未能载入。请检查网络，或把文字直接粘贴进来。");
  }
  return window.Tesseract;
}

async function runOcrQueue() {
  const queue = state.ocr.files.filter((item) => item.state === "queued" || item.state === "error");
  if (!queue.length) {
    state.ocr.status = "recognized";
    state.ocr.progress = 100;
    state.ocr.message = "识别完成，请核对文字。";
    renderImport();
    return;
  }

  try {
    const Tesseract = await ensureTesseract();
    if (ocrWorker) {
      try {
        await ocrWorker.terminate();
      } catch {}
      ocrWorker = null;
    }
    let activeIndex = 0;
    ocrWorker = await Tesseract.createWorker("eng", 1, {
      logger: (message) => {
        if (!message) return;
        const localProgress = Number(message.progress || 0);
        const overall = Math.min(99, ((activeIndex + localProgress) / queue.length) * 100);
        state.ocr.progress = overall;
        state.ocr.message =
          message.status === "loading language traineddata"
            ? "正在下载英文识别模型…"
            : message.status === "recognizing text"
              ? "正在识别英文文字…"
              : "正在准备识别…";
        updateOcrProgressDom();
      },
    });

    for (let index = 0; index < queue.length; index += 1) {
      activeIndex = index;
      const item = queue[index];
      item.state = "processing";
      state.ocr.message = `正在识别第 ${index + 1} / ${queue.length} 张…`;
      updateOcrProgressDom();
      try {
        const result = await ocrWorker.recognize(item.file);
        const text = result?.data?.text || "";
        item.state = "done";
        item.words = wordCount(text);
        item.text = cleanOcrText(text);
        if (state.ocr.files.includes(item) && !item.removed) {
          appendOcrText(text);
        } else {
          item.removed = true;
          if (item.url) URL.revokeObjectURL(item.url);
        }
        state.ocr.progress = ((index + 1) / queue.length) * 100;
        state.ocr.message = `第 ${index + 1} 张识别完成。`;
        updateOcrProgressDom();
      } catch (error) {
        item.state = "error";
        item.error = error.message || "识别失败";
      }
    }

    state.ocr.status = "recognized";
    state.ocr.progress = 100;
    state.ocr.message = state.ocr.text ? "识别完成，请核对文字。" : "没有识别到可用英文。可以换一张更清晰的截图。";
    if (!state.ocr.text) state.ocr.error = "当前图片里没有识别出英文文字。";
    if (state.view === "import") renderImport();
  } catch (error) {
    state.ocr.status = "error";
    state.ocr.error = error.message || "英文识别没有完成。";
    state.ocr.message = "可以重试，或直接把文字粘贴进来。";
    if (state.view === "import") renderImport();
  } finally {
    if (ocrWorker) {
      try {
        await ocrWorker.terminate();
      } catch {}
      ocrWorker = null;
    }
  }
}

function updateOcrProgressDom() {
  const percent = document.querySelector("#ocr-percent");
  const fill = document.querySelector("#ocr-progress-fill");
  const message = document.querySelector("#ocr-status-text");
  if (percent) percent.textContent = `${Math.round(state.ocr.progress)}%`;
  if (fill) fill.style.width = `${state.ocr.progress}%`;
  if (message) message.textContent = state.ocr.message;
  document.querySelectorAll("[data-file-index]").forEach((element, index) => {
    const item = state.ocr.files[index];
    const label = element.querySelector(".ocr-file-state");
    if (item && label) label.textContent = fileStateLabel(item.state);
  });
}

function emptyOcrState() {
  return {
    status: "idle",
    files: [],
    progress: 0,
    message: "",
    text: "",
    title: "",
    subtitle: "",
    titleZh: "",
    source: "",
    sourceBookId: "",
    notes: "",
    targetArticleId: "",
    error: "",
  };
}

function clearOcrState() {
  for (const item of state.ocr.files) {
    if (item.url) URL.revokeObjectURL(item.url);
  }
  state.ocr = emptyOcrState();
  state.pendingBookTitle = "";
  state.pendingBookSource = null;
  state.pendingMagazine = null;
  state.appendMode = null;
}

async function appendTextToArticle(target, text, readAfter = true) {
  if (!target || !text) return;
  const saveButton = document.querySelector("[data-action=open-ocr-reading]");
  if (saveButton) {
    saveButton.disabled = true;
    saveButton.textContent = "追加中…";
  }
  try {
    const response = await fetch(`/api/imports/${encodeURIComponent(target.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ appendText: text }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "追加失败。");
    const index = state.imports.findIndex((item) => item.id === target.id);
    const updated = {
      ...payload,
      available: true,
      primary: "我的导入",
      tags: ["我的导入"],
      author: payload.source || "截图识别",
      cover: "",
    };
    if (index >= 0) state.imports[index] = { ...state.imports[index], ...updated };
    else state.imports.unshift(updated);
    safeWrite(STORAGE.imports, state.imports);
    clearOcrState();
    showToast("新内容已追加到原文末尾。", { icon: "i-check" });
    if (readAfter) navigate(`#/read/${encodeURIComponent(target.id)}`);
    else renderImport();
  } catch (error) {
    if (saveButton) {
      saveButton.disabled = false;
      saveButton.textContent = "追加并阅读";
    }
    showToast(`追加失败：${error.message}`, { icon: "i-x", duration: 7000 });
  }
}

async function appendOcrToArticle(readAfter = true) {
  await appendTextToArticle(state.appendMode, state.ocr.text.trim(), readAfter);
}

async function openOcrReading(readAfter = true) {
  const text = state.ocr.text.trim();
  if (!text) {
    showToast("先放入一张有英文的截图。", { icon: "i-image" });
    return;
  }
  if (state.appendMode) {
    await appendOcrToArticle(readAfter);
    return;
  }
  const selectedTargetId =
    document.querySelector("#ocr-target-select")?.value || state.ocr.targetArticleId;
  if (selectedTargetId) {
    const target = activeImports().find((item) => item.id === selectedTargetId);
    if (target) {
      await appendTextToArticle(target, text, readAfter);
      return;
    }
  }
  const titleInput = document.querySelector("#ocr-title-input");
  if (titleInput) state.ocr.title = titleInput.value.trim();
  const subtitleInput = document.querySelector("#ocr-subtitle-input");
  if (subtitleInput) state.ocr.subtitle = subtitleInput.value.trim();
  const titleZhInput = document.querySelector("#ocr-title-zh-input");
  const sourceInput = document.querySelector("#ocr-source-input");
  const notesInput = document.querySelector("#ocr-notes-input");
  if (titleZhInput) state.ocr.titleZh = titleZhInput.value.trim();
  if (sourceInput) state.ocr.source = sourceInput.value.trim();
  if (notesInput) state.ocr.notes = notesInput.value.trim();
  const date = new Date();
  const title =
    state.ocr.title.trim() ||
    state.pendingBookTitle ||
    `截图精读 · ${new Intl.DateTimeFormat("zh-CN", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }).format(
      date,
    )}`;
  let bodyText = text;
  const firstBreak = bodyText.search(/\n/);
  const firstLine = (firstBreak >= 0 ? bodyText.slice(0, firstBreak) : bodyText).trim();
  if (firstLine && firstLine.toLowerCase() === title.toLowerCase() && firstBreak >= 0) {
    bodyText = bodyText.slice(firstBreak).trim();
  }
  const source = state.ocr.source.trim() || state.pendingBookSource?.title || "截图导入";
  const imported = {
    id: `import-${Date.now().toString(36)}`,
    title,
    subtitle: state.ocr.subtitle.trim(),
    titleZh: state.ocr.titleZh.trim(),
    source,
    sourceBookId: state.ocr.sourceBookId || state.pendingBookSource?.bookId || "",
    notes: state.ocr.notes.trim(),
    author: source,
    year: date.getFullYear(),
    cover: "",
    available: true,
    primary: "我的导入",
    tags: ["我的导入", "截图精读"],
    text: bodyText,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
  const saveButton = document.querySelector("[data-action=open-ocr-reading]");
  if (saveButton) {
    saveButton.disabled = true;
    saveButton.textContent = "保存中…";
  }
  let saved = imported;
  try {
    saved = await saveImportToServer(imported);
    showToast("文章已保存到后台，可在「最近导入」中继续编辑。", { icon: "i-check" });
  } catch (error) {
    showToast(`后台保存失败，已保留本机副本：${error.message}`, { icon: "i-x", duration: 7000 });
  }
  state.imports = [saved, ...state.imports.filter((item) => item.id !== saved.id)].slice(0, 50);
  safeWrite(STORAGE.imports, state.imports);
  state.pendingMagazine = null;
  clearOcrState();
  if (readAfter) navigate(`#/read/${encodeURIComponent(saved.id)}`);
  else renderImport();
}

function resetOcrWorkspace() {
  clearOcrState();
  renderImport();
}

function startTextPaste() {
  els.pasteTextarea.value = state.ocr.text || "";
  els.pasteDialog.showModal();
  window.setTimeout(() => els.pasteTextarea.focus(), 40);
}

async function useDemoOcr() {
  try {
    const response = await fetch("assets/demo-article.png");
    if (!response.ok) throw new Error("示例图片没有载入。");
    const blob = await response.blob();
    const file = new File([blob], "quiet-power-demo.png", { type: "image/png" });
    await handleIncomingFiles([file]);
  } catch (error) {
    showToast(error.message || "示例图片没有载入。", { icon: "i-image" });
  }
}

function commitTextPaste() {
  const text = els.pasteTextarea.value.trim();
  if (!text) {
    els.pasteTextarea.focus();
    showToast("先粘贴一段英文，再继续。", { icon: "i-image" });
    return;
  }
  state.ocr.files = [];
  state.ocr.error = "";
  state.ocr.text = cleanOcrText(text);
  state.ocr.title = inferTitle(state.ocr.text);
  state.ocr.source = state.ocr.source || state.pendingBookSource?.title || "粘贴文字";
  state.ocr.sourceBookId = state.ocr.sourceBookId || state.pendingBookSource?.bookId || "";
  state.ocr.status = "recognized";
  state.ocr.progress = 100;
  state.ocr.message = "文字已读入，可以直接开始精读。";
  els.pasteDialog.close();
  renderImport();
}

function openMetadataDialog(book = state.currentBook) {
  if (!book?.id.startsWith("import-")) return;
  state.metadataTarget = book;
  document.querySelector("#meta-title-input").value = book.title || "";
  document.querySelector("#meta-subtitle-input").value = book.subtitle || "";
  document.querySelector("#meta-title-zh-input").value = book.titleZh || "";
  document.querySelector("#meta-source-input").value = book.source || "";
  document.querySelector("#meta-notes-input").value = book.notes || "";
  document.querySelector("#meta-text-input").value = book.text || "";
  els.metadataDialog.showModal();
  window.setTimeout(() => document.querySelector("#meta-title-input")?.focus(), 40);
}

function startAppendArticle(book = state.currentBook) {
  if (!book?.id.startsWith("import-")) return;
  for (const item of state.ocr.files) {
    if (item.url) URL.revokeObjectURL(item.url);
  }
  state.appendMode = {
    id: book.id,
    title: book.title,
    titleZh: book.titleZh || "",
    source: book.source || "",
  };
  state.pendingBookTitle = "";
  state.pendingBookSource = null;
  state.pendingMagazine = null;
  state.ocr = emptyOcrState();
  navigate("#/import");
}

async function saveImportMetadata() {
  const book = state.metadataTarget || state.currentBook;
  if (!book?.id.startsWith("import-")) return;
  const title = document.querySelector("#meta-title-input").value.trim();
  const subtitle = document.querySelector("#meta-subtitle-input").value.trim();
  const titleZh = document.querySelector("#meta-title-zh-input").value.trim();
  const source = document.querySelector("#meta-source-input").value.trim() || "我的导入";
  const notes = document.querySelector("#meta-notes-input").value.trim();
  const text = document.querySelector("#meta-text-input").value.trim();
  if (!title) {
    showToast("英文标题不能为空。", { icon: "i-x" });
    return;
  }
  if (!text) {
    showToast("文章正文不能为空。", { icon: "i-x" });
    return;
  }
  const saveButton = document.querySelector("[data-action=save-import-meta]");
  if (saveButton) {
    saveButton.disabled = true;
    saveButton.textContent = "保存中…";
  }
  try {
    const response = await fetch(`/api/imports/${encodeURIComponent(book.id)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ title, subtitle, titleZh, source, notes, text }),
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || "保存失败。");
    Object.assign(book, payload, { author: source, available: true, primary: "我的导入", tags: ["我的导入"] });
  } catch (error) {
    Object.assign(book, { title, subtitle, titleZh, source, notes, text, author: source, updatedAt: Date.now() });
    showToast(`后台保存失败，已更新本机信息：${error.message}`, { icon: "i-x", duration: 6000 });
  }
  const index = state.imports.findIndex((item) => item.id === book.id);
  if (index >= 0) state.imports[index] = { ...state.imports[index], ...book };
  safeWrite(STORAGE.imports, state.imports);
  els.metadataDialog.close();
  if (state.view === "reading" && state.currentBook?.id === book.id) {
    state.currentText = book.text || state.currentText;
    state.adaptationOriginalText = state.currentText;
    state.paragraphs = parseParagraphs(state.currentText);
    state.totalPages = Math.max(1, Math.ceil(state.paragraphs.length / PAGE_SIZE));
    state.page = Math.min(state.page, state.totalPages - 1);
    remapHighlights(book.id, state.paragraphs);
    state.readParagraphs = loadReadParagraphs(book.id);
    renderReaderShell();
    saveProgress();
  } else if (state.view === "me") {
    renderMyPage();
  }
  state.metadataTarget = null;
  showToast("文章信息和正文已更新。", { icon: "i-check" });
}

/* Book dialog */

function showBookDialog(book) {
  const previewUrl = `https://books.google.com/books?q=${encodeURIComponent(`${book.title} ${book.author}`)}`;
  const alternatives = state.books
    .filter(
      (item) =>
        item.available &&
        item.id !== book.id &&
        (item.primary === book.primary || (item.tags || []).some((tag) => (book.tags || []).includes(tag))),
    )
    .slice(0, 3);
  els.bookDialogContent.innerHTML = `
    <div class="dialog-book-inner">
      <button class="reader-icon-button dialog-close" type="button" data-action="close-dialog" aria-label="关闭">
        <svg><use href="#i-x"></use></svg>
      </button>
      <div class="dialog-cover">
        ${coverFallbackHtml(book)}
        ${coverImageHtml(book)}
      </div>
      <h2 class="dialog-title">${escapeHtml(book.title)}</h2>
      ${book.titleZh && book.titleZh !== book.title ? `<div class="dialog-title-zh">${escapeHtml(book.titleZh)}</div>` : ""}
      <div class="dialog-author">${escapeHtml(book.author)}${book.year ? ` · ${book.year}` : ""}</div>
      <div class="dialog-meta">
        ${(book.tags || [book.primary]).map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}
        ${book.editions ? `<span>${book.editions} 个版本</span>` : ""}
      </div>
      <p class="dialog-copy">
        这是一条<strong>版权书目</strong>，站点没有内置受版权保护的全文。
        你可以使用自己合法拥有的电子文本或文章截图，在这本书的书名下继续阅读。
      </p>
      <ol class="dialog-read-steps">
        <li><strong>点下面的导入按钮</strong><span>进入“截图精读”，来源会自动写成《${escapeHtml(book.title)}》。</span></li>
        <li><strong>选择你的文本或截图</strong><span>支持 TXT、Markdown、PNG、JPG、WebP，也可以直接粘贴英文。</span></li>
        <li><strong>核对标题、子标题和中文备注</strong><span>保存后会进入阅读器，并使用同一套标记与有道查词功能。</span></li>
      </ol>
      <div class="dialog-actions">
        <button class="button-primary" type="button" data-action="import-for-book" data-book-id="${escapeHtml(book.id)}">
          <svg><use href="#i-upload"></use></svg>
          导入这本书的文本或截图
        </button>
        <a class="button-secondary" href="${previewUrl}" target="_blank" rel="noreferrer">
          打开 Google Books 预览
          <svg><use href="#i-external"></use></svg>
        </a>
      </div>
      ${
        alternatives.length
          ? `<div class="dialog-alternatives">
              <div class="dialog-alternatives-label">可直接阅读全文 · 推荐换读</div>
              ${alternatives
                .map(
                  (item) => `
                    <button class="dialog-alternative" type="button" data-book-id="${escapeHtml(item.id)}">
                      <span class="dialog-alternative-cover">
                        ${coverFallbackHtml(item)}
                        ${coverImageHtml(item)}
                      </span>
                      <span>
                        <strong>${escapeHtml(item.titleZh || item.title)}</strong>
                        <small>${escapeHtml(item.title)} · ${escapeHtml(item.author)}</small>
                      </span>
                      <svg><use href="#i-arrow"></use></svg>
                    </button>
                  `,
                )
                .join("")}
            </div>`
          : ""
      }
      <p class="dialog-note">
        导入后，文章来源会自动备注为这本英文书名；你可以在阅读页继续修改英文标题、子标题、中文备注和来源。
        第三方预览由 Google Books 提供，不再跳转 BetterWorldBooks。
      </p>
    </div>
  `;
  els.bookDialog.showModal();
}

function importForBook(bookId) {
  const book = findBook(bookId);
  state.pendingMagazine = null;
  state.pendingBookTitle = book?.title || "";
  state.pendingBookSource = book
    ? { bookId: book.id, title: book.title, titleZh: book.titleZh || "", author: book.author }
    : null;
  state.ocr.title = book?.title || "";
  state.ocr.source = book
    ? book.titleZh
      ? `${book.titleZh} / ${book.title}`
      : book.title
    : "";
  state.ocr.sourceBookId = book?.id || "";
  els.bookDialog.close();
  navigate("#/import");
}

/* Events */

function bindEvents() {
  window.addEventListener("hashchange", handleRoute);
  window.addEventListener("pagehide", () => pushAccountState(true));
  window.addEventListener("resize", () => {
    if (state.view === "reading") positionReaderResizers();
    if (state.selectionPinned && !els.toolbar.hidden) applySelectionToolbarPosition();
    const bulkPopover = document.querySelector("#study-bulk-popover");
    const bulkTrigger = document.querySelector('[data-action="toggle-bulk-highlight"]');
    if (bulkPopover && !bulkPopover.hidden) positionBulkHighlightPopover(bulkTrigger);
  });
  document.addEventListener("scroll", () => closeBulkHighlightPopover(), {
    capture: true,
    passive: true,
  });

  document.addEventListener(
    "pointerdown",
    (event) => {
      const panel = document.querySelector("#dictionary-panel");
      readerPanelBlankClickMode =
        state.view === "reading" &&
        state.panelMode &&
        panel?.classList.contains("is-open") &&
        !event.target.closest(
          "#dictionary-panel,button,a,input,select,textarea,summary,mark,dialog",
        )
          ? { mode: state.panelMode, bookId: state.currentBook?.id || "" }
          : null;
    },
    true,
  );

  document.addEventListener("click", () => {
    const keepOpen = readerPanelBlankClickMode;
    readerPanelBlankClickMode = null;
    if (!keepOpen) return;
    window.requestAnimationFrame(() => {
      if (state.view !== "reading" || state.currentBook?.id !== keepOpen.bookId) return;
      const panel = document.querySelector("#dictionary-panel");
      if (!panel) return;
      state.panelMode = keepOpen.mode;
      panel.getAnimations?.().forEach((animation) => animation.cancel());
      panel.classList.add("is-open");
      panel.classList.toggle("is-analysis-panel", keepOpen.mode === "analysis");
      panel.classList.remove("is-detail-retracting");
      applyReaderLayout();
      positionReaderResizers();
    });
  });

  document.addEventListener("pointerdown", (event) => {
    const mark = event.target.closest(".reader-paragraph mark[data-highlight-id]");
    if (mark) startHighlightCancelGesture(event, mark);
    if (event.target.closest("#reader-page-width")) beginReaderPageWidthDrag(event.target, event);
  });

  document.addEventListener("pointermove", (event) => {
    if (readerPageWidthDrag) updateReaderPageWidthDrag(event);
    else moveHighlightCancelGesture(event);
  });

  document.addEventListener("pointerup", (event) => {
    if (highlightCancelGesture?.pointerId === event.pointerId) clearHighlightCancelGesture();
    endReaderPageWidthDrag();
  });

  document.addEventListener("pointercancel", (event) => {
    if (highlightCancelGesture?.pointerId === event.pointerId) clearHighlightCancelGesture();
    endReaderPageWidthDrag();
  });

  document.addEventListener("contextmenu", (event) => {
    if (highlightCancelGesture?.armed && event.target.closest("mark[data-highlight-id]")) {
      event.preventDefault();
    }
  });

  document.addEventListener("pointerdown", (event) => {
    const handle = event.target.closest("[data-reader-resizer]");
    if (!handle) return;
    const side = handle.dataset.readerResizer;
    if (side === "left" && window.innerWidth <= 1080) return;
    const dictionaryWidth =
      document.querySelector("#dictionary-panel")?.getBoundingClientRect().width || 0;
    readerDrag = {
      side,
      startX: event.clientX,
      startWidth:
        side === "left"
          ? state.readerRailCollapsed
            ? 0
            : state.readerRailWidth
          : state.readerDictCollapsed
            ? 0
            : dictionaryWidth || state.readerDictWidth,
    };
    document.querySelector(".reader-layout")?.classList.add("is-resizing-sidebar");
    handle.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  });

  document.addEventListener("pointermove", (event) => {
    if (!readerDrag) return;
    const dx = event.clientX - readerDrag.startX;
    if (readerDrag.side === "left") {
      const next = readerDrag.startWidth + dx;
      if (next < 90) {
        state.readerRailCollapsed = true;
      } else {
        state.readerRailCollapsed = false;
        state.readerRailWidth = Math.max(120, Math.min(360, next));
      }
    } else {
      const next = readerDrag.startWidth - dx;
      if (next < 180) {
        state.readerDictCollapsed = true;
      } else {
        state.readerDictCollapsed = false;
        const maxWidth = maxReaderDictWidth();
        state.readerDictWidth = Math.max(220, Math.min(maxWidth, next));
      }
    }
    applyReaderLayout();
  });

  document.addEventListener("pointerup", () => {
    if (!readerDrag) return;
    readerDrag = null;
    document.querySelector(".reader-layout")?.classList.remove("is-resizing-sidebar");
    saveReaderLayout();
  });

  document.addEventListener("pointerdown", (event) => {
    const handle = event.target.closest("[data-selection-drag-handle]");
    if (!handle || !state.selectionPinned) return;
    const rect = els.toolbar.getBoundingClientRect();
    selectionToolbarDrag = {
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
    };
    els.toolbar.classList.add("is-dragging");
    handle.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  });

  document.addEventListener("pointermove", (event) => {
    if (!selectionToolbarDrag) return;
    const width = els.toolbar.offsetWidth || 320;
    const height = els.toolbar.offsetHeight || 88;
    state.selectionToolbarPosition = {
      x: Math.max(8, Math.min(window.innerWidth - width - 8, event.clientX - selectionToolbarDrag.offsetX)),
      y: Math.max(76, Math.min(window.innerHeight - height - 8, event.clientY - selectionToolbarDrag.offsetY)),
    };
    els.toolbar.style.left = `${Math.round(state.selectionToolbarPosition.x)}px`;
    els.toolbar.style.top = `${Math.round(state.selectionToolbarPosition.y)}px`;
  });

  document.addEventListener("pointerup", () => {
    if (!selectionToolbarDrag) return;
    selectionToolbarDrag = null;
    els.toolbar.classList.remove("is-dragging");
    safeWrite(STORAGE.selectionToolbarPosition, state.selectionToolbarPosition);
  });

  document.addEventListener("pointerdown", (event) => {
    const swatch = event.target.closest("[data-word-highlight-color]");
    if (swatch) beginBulkHighlightColorDrag(swatch, event);
  });

  document.addEventListener("pointermove", (event) => {
    if (bulkHighlightColorDrag) updateBulkHighlightColorDrag(event);
  });

  document.addEventListener("pointerup", (event) => {
    if (bulkHighlightColorDrag) finishBulkHighlightColorDrag(event);
  });

  document.addEventListener("pointercancel", (event) => {
    if (!bulkHighlightColorDrag || bulkHighlightColorDrag.pointerId !== event.pointerId) return;
    bulkHighlightColorDrag.ghost?.remove();
    bulkHighlightColorDrag = null;
    clearBulkHighlightDropTarget();
    document.body.classList.remove("bulk-highlight-color-dragging");
  });

  document.addEventListener("dblclick", (event) => {
    const handle = event.target.closest("[data-reader-resizer]");
    if (!handle) return;
    if (handle.dataset.readerResizer === "left") {
      state.readerRailCollapsed = !state.readerRailCollapsed;
    } else {
      state.readerDictCollapsed = !state.readerDictCollapsed;
    }
    applyReaderLayout();
    saveReaderLayout();
  });


  document.addEventListener("click", (event) => {
    if (Date.now() < suppressBulkHighlightColorClickUntil) {
      event.preventDefault();
      event.stopPropagation();
      suppressBulkHighlightColorClickUntil = 0;
      return;
    }
    const historyPanel = document.querySelector("#magazine-history-panel");
    if (
      historyPanel &&
      !historyPanel.hidden &&
      !event.target.closest("#magazine-history-panel") &&
      !event.target.closest('[data-action="toggle-magazine-history"]')
    ) {
      closeMagazineHistoryPanel();
    }
    const colorButton = event.target.closest("[data-highlight-color]");
    if (colorButton) {
      setHighlightColor(colorButton.dataset.highlightColor);
      return;
    }
    const bulkAllColorButton = event.target.closest("[data-bulk-highlight-all-color]");
    if (bulkAllColorButton) {
      applyHighlightColorToAll(bulkAllColorButton.dataset.bulkHighlightAllColor);
      closeBulkHighlightPopover();
      return;
    }
    const bulkColorButton = event.target.closest("[data-bulk-highlight-color]");
    if (bulkColorButton) {
      applyHighlightColorToCurrent(bulkColorButton.dataset.bulkHighlightColor);
      closeBulkHighlightPopover();
      return;
    }
    const bulkPopover = document.querySelector("#study-bulk-popover");
    if (
      bulkPopover &&
      !bulkPopover.hidden &&
      !event.target.closest(".study-bulk-highlight") &&
      !event.target.closest("#study-bulk-popover")
    ) {
      closeBulkHighlightPopover();
    }
    const genre = event.target.closest("[data-genre]");
    if (genre) {
      animateGlassFilterSelection(genre);
      state.category = genre.dataset.genre;
      state.visible = 30;
      refreshCatalog();
      return;
    }
    const oauthButton = event.target.closest("[data-oauth-provider]");
    if (oauthButton) {
      if (oauthButton.disabled) {
        showToast("这项第三方登录还需要站长配置开发者密钥。", {
          icon: "i-user",
          duration: 2600,
        });
        return;
      }
      const provider = oauthButton.dataset.oauthProvider;
      window.location.href = `/api/auth/oauth/${encodeURIComponent(provider)}/start`;
      return;
    }
    const emailSuffix = event.target.closest("[data-email-suffix]");
    if (emailSuffix) {
      const input = document.querySelector("#auth-email");
      if (input) {
        const localPart = String(input.value || "").split("@")[0];
        input.value = `${localPart}${emailSuffix.dataset.emailSuffix}`;
        input.focus();
        const cursor = localPart.length;
        input.setSelectionRange?.(cursor, cursor);
      }
      return;
    }
    if (event.target.closest("#forgot-password")) {
      sendPasswordResetForEmail();
      return;
    }
    const authModeButton = event.target.closest("[data-auth-mode]");
    if (authModeButton) {
      setAuthMode(authModeButton.dataset.authMode);
      return;
    }
    const chatPrompt = event.target.closest("[data-chat-prompt]");
    if (chatPrompt) {
      if (els.chatInput) els.chatInput.value = chatPrompt.dataset.chatPrompt || "";
      els.chatInput?.focus();
      return;
    }
    const eraFilter = event.target.closest("[data-era-filter]");
    if (eraFilter) {
      animateGlassFilterSelection(eraFilter);
      state.era = eraFilter.dataset.eraFilter || "all";
      state.visible = 30;
      refreshCatalog();
      return;
    }
    const readableFilter = event.target.closest("[data-readable-filter]");
    if (readableFilter) {
      animateGlassFilterSelection(readableFilter);
      state.readableOnly = readableFilter.dataset.readableFilter === "readable";
      state.visible = 30;
      refreshCatalog();
      return;
    }
    const wordCount = event.target.closest("[data-word-count]");
    if (wordCount) {
      state.wordSessionConfig.count = Number(wordCount.dataset.wordCount) || 20;
      renderWordbook();
      return;
    }
    const wordMode = event.target.closest("[data-word-mode]");
    if (wordMode) {
      state.wordSessionConfig.mode = wordMode.dataset.wordMode || "mixed";
      renderWordbook();
      return;
    }
    const highlightWordCount = event.target.closest("[data-highlight-word-count]");
    if (highlightWordCount) {
      state.highlightSessionConfig.count =
        Number(highlightWordCount.dataset.highlightWordCount) || 20;
      renderWordbook();
      return;
    }
    const highlightWordMode = event.target.closest("[data-highlight-word-mode]");
    if (highlightWordMode) {
      const nextMode = highlightWordMode.dataset.highlightWordMode || "mixed";
      state.highlightSessionConfig.mode =
        nextMode === "article" && state.highlightSessionConfig.mode === "article"
          ? "mixed"
          : nextMode;
      state.highlightSessionConfig.expandedArticleId = "";
      renderWordbook();
      return;
    }
    const highlightArticleToggle = event.target.closest("[data-highlight-article-id]");
    if (highlightArticleToggle) {
      const id = highlightArticleToggle.dataset.highlightArticleId || "";
      state.highlightSessionConfig.expandedArticleId =
        state.highlightSessionConfig.expandedArticleId === id ? "" : id;
      renderWordbook();
      return;
    }
    const magazineLevel = event.target.closest("[data-magazine-level]");
    if (magazineLevel) {
      setMagazineFilter("level", magazineLevel.dataset.magazineLevel);
      return;
    }
    const magazineSource = event.target.closest("[data-magazine-source]");
    if (magazineSource) {
      setMagazineFilter("source", magazineSource.dataset.magazineSource);
      return;
    }
    const magazineTopic = event.target.closest("[data-magazine-topic]");
    if (magazineTopic) {
      setMagazineFilter("topic", magazineTopic.dataset.magazineTopic);
      return;
    }
    const magazineLength = event.target.closest("[data-magazine-length]");
    if (magazineLength) {
      setMagazineFilter("length", magazineLength.dataset.magazineLength);
      return;
    }
    const modernLevel = event.target.closest("[data-modern-level]");
    if (modernLevel) {
      state.modernLevel = modernLevel.dataset.modernLevel || "all";
      renderModernBooks();
      return;
    }
    const epubSort = event.target.closest("[data-epub-sort]");
    if (epubSort) {
      state.epubShelfSort = epubSort.dataset.epubSort === "title" ? "title" : "recent";
      document.querySelectorAll("[data-epub-sort]").forEach((button) => {
        button.classList.toggle("is-active", button.dataset.epubSort === state.epubShelfSort);
      });
      refreshEpubShelf();
      return;
    }
    const dockLink = event.target.closest(".app-dock-link[data-nav]");
    if (dockLink) {
      navigate(`#/${dockLink.dataset.nav}`);
      return;
    }
    const bookTrigger = event.target.closest("[data-book-id]");
    if (bookTrigger && !event.target.closest("[data-action]")) {
      const book = findBook(bookTrigger.dataset.bookId);
      if (!book) return;
      navigate(`#/read/${encodeURIComponent(book.id)}`);
      return;
    }
    const recent = event.target.closest("[data-recent-word]");
    if (recent) {
      openDictionary(recent.dataset.recentWord, {
        bookId: state.currentBook?.id || "",
        bookTitle: state.currentBook?.title || "",
        origin: "manual",
      });
      return;
    }
    const dictTab = event.target.closest("[data-dict-tab]");
    if (dictTab) {
      switchDictionaryTab(dictTab.dataset.dictTab);
      return;
    }
    const dropZone = event.target.closest("#drop-zone");
    if (dropZone && !event.target.closest("button")) {
      els.fileInput.click();
      return;
    }
    const wallpaperBackdrop = event.target.closest("#wallpaper-library");
    if (wallpaperBackdrop && event.target === wallpaperBackdrop) {
      closeWallpaperLibrary();
      return;
    }
    const spectrumPanel = document.querySelector("#pen-spectrum-popover");
    if (
      spectrumPanel &&
      !spectrumPanel.hidden &&
      !event.target.closest(
        '#pen-spectrum-popover,[data-action="toggle-pen-spectrum"]',
      )
    ) {
      spectrumPanel.hidden = true;
      document
        .querySelector('[data-action="toggle-pen-spectrum"]')
        ?.setAttribute("aria-expanded", "false");
    }
    const penTool = event.target.closest("[data-pen-tool]");
    if (penTool) {
      penState.tool = penTool.dataset.penTool || "pen";
      updatePenToolbarState();
      return;
    }
    const penColor = event.target.closest("[data-pen-color]");
    if (penColor) {
      penState.color = penColor.dataset.penColor || "#4b2d63";
      updatePenToolbarState();
      return;
    }
    const actionButton = event.target.closest("[data-action]");
    if (!actionButton) return;
    const action = actionButton.dataset.action;
    if (
      [
        "lookup-or-translate-selection",
        "open-selection-analysis",
        "open-current-analysis",
        "lookup-word",
        "lookup-magazine-word",
      ].includes(action)
    ) {
      rememberDetailOrigin(actionButton);
    }
    switch (action) {
      case "reload":
        location.reload();
        break;
      case "new-reading-round":
        createReadingRound();
        break;
      case "open-settings":
        navigate("#/settings");
        break;
      case "toggle-pen-mode":
        setPenMode(!state.readingPenMode);
        break;
      case "toggle-pen-spectrum": {
        const panel = document.querySelector("#pen-spectrum-popover");
        if (!panel) break;
        const willOpen = panel.hidden;
        panel.hidden = !willOpen;
        actionButton.setAttribute("aria-expanded", String(willOpen));
        break;
      }
      case "reset-pen-shortcuts":
        state.penShortcuts = { ...DEFAULT_PEN_SHORTCUTS };
        safeWrite(STORAGE.penShortcuts, state.penShortcuts);
        renderSettings();
        showToast("手写快捷键已恢复默认。", { icon: "i-check", duration: 1800 });
        break;
      case "pen-save":
        savePenPage();
        showToast("手写笔记已保存", { icon: "i-check", duration: 1600 });
        break;
      case "pen-undo":
        undoPenStroke();
        break;
      case "pen-redo":
        redoPenStroke();
        break;
      case "pen-clear":
        if (window.confirm("清空这一页的全部手写与荧光笔内容？")) {
          penState.strokes = [];
          penState.redoStrokes = [];
          penState.aiNotes = [];
          penState.showAi = false;
          redrawPenCanvas();
          renderPenAiLayer();
          updatePenToolbarState();
          savePenPage();
        }
        break;
      case "pen-ai-recognize":
        void cleanPenNotes();
        break;
      case "pen-edit-ai":
        openPenTextReview();
        break;
      case "pen-adjust-ai":
        setPenNoteAdjustMode(!penState.adjustingNotes);
        if (penState.adjustingNotes) {
          showToast("拖动识别文字即可调整位置；再次点击结束。", {
            icon: "i-arrow",
            duration: 2600,
          });
        }
        break;
      case "pen-close-text-review":
        closePenTextReview();
        break;
      case "pen-save-text-review":
        savePenTextReview();
        break;
      case "pen-reject-ai":
        penState.showAi = false;
        redrawPenCanvas();
        renderPenAiLayer();
        updatePenToolbarState();
        savePenPage();
        showToast("已恢复为仅手写", { icon: "i-check", duration: 1800 });
        break;
      case "pen-exit":
        setPenMode(false);
        showToast("已退出手写模式，笔记已保存", { icon: "i-check", duration: 1800 });
        break;
      case "pick-private-knowledge":
        document.querySelector("#private-knowledge-file")?.click();
        break;
      case "rename-private-knowledge":
        beginPrivateKnowledgeRename(actionButton.dataset.privateSourceId || "");
        break;
      case "save-private-knowledge-name":
        void savePrivateKnowledgeName(actionButton.dataset.privateSourceId || "");
        break;
      case "cancel-private-knowledge-rename":
        cancelPrivateKnowledgeRename();
        break;
      case "pause-private-knowledge":
        privateKnowledgeStopId = actionButton.dataset.privateSourceId || "";
        break;
      case "resume-private-knowledge":
        void processPrivateKnowledgeSource(actionButton.dataset.privateSourceId || "");
        break;
      case "delete-private-knowledge":
        void deletePrivateKnowledgeSource(actionButton.dataset.privateSourceId || "");
        break;
      case "settings-scroll": {
        const target = document.querySelector(`#${actionButton.dataset.settingsTarget || ""}`);
        target?.scrollIntoView({ behavior: state.reduceMotion ? "auto" : "smooth", block: "start" });
        document.querySelectorAll(".settings-nav button").forEach((button) => {
          button.classList.toggle("is-active", button === actionButton);
        });
        break;
      }
      case "settings-highlight-color":
        setHighlightColor(actionButton.dataset.highlightColor || "yellow");
        renderSettings();
        break;
      case "reset-reading-preferences":
        resetReadingPreferences();
        break;
      case "export-user-data":
        exportUserData();
        break;
      case "pick-data-import":
        document.querySelector("#settings-data-file")?.click();
        break;
      case "clear-analysis-cache":
        safeWrite(STORAGE.analysisCache, {});
        state.analysis.result = null;
        state.analysis.status = "idle";
        showToast("AI 分析缓存已清理", { icon: "i-check", duration: 1800 });
        break;
      case "open-recycle-center":
        navigate("#/me");
        window.setTimeout(() => document.querySelector(".trash-panel")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
        break;
      case "open-import":
        state.appendMode = null;
        state.pendingBookSource = null;
        state.pendingMagazine = null;
        state.pendingBookTitle = "";
        navigate("#/import");
        break;
      case "choose-import":
      case "add-more":
        els.fileInput.click();
        break;
      case "open-epub-picker":
        openEpubPicker();
        break;
      case "remove-epub":
        removeEpubBook(actionButton.dataset.epubId);
        break;
      case "jump-epub-chapter":
        jumpToEpubChapter(Number(actionButton.dataset.paragraphIndex));
        break;
      case "open-epub-toc":
        openEpubTocDialog();
        break;
      case "close-epub-toc":
        els.epubTocDialog?.close();
        break;
      case "clear-book-search":
        state.query = "";
        els.searchInput.value = "";
        {
          const librarySearch = document.querySelector("#library-search");
          if (librarySearch) librarySearch.value = "";
        }
        refreshCatalog();
        refreshEpubShelf();
        break;
      case "continue-reading": {
        const book = continueTarget();
        if (book) {
          state.startContentForBookId = book.id;
          navigate(`#/read/${encodeURIComponent(book.id)}`);
        }
        break;
      }
      case "start-book-reading":
        if (state.currentBook) {
          openReader(state.currentBook.id, {
            startContent: true,
            ...(actionButton.dataset.resume === "true"
              ? {}
              : { page: Number(actionButton.dataset.page || 0) }),
          });
        }
        break;
      case "load-more":
        state.visible += 30;
        refreshCatalog();
        break;
      case "clear-filters":
        state.category = "全部";
        state.era = "all";
        state.readableOnly = false;
        state.query = "";
        state.visible = 30;
        els.searchInput.value = "";
        const librarySearch = document.querySelector("#library-search");
        if (librarySearch) librarySearch.value = "";
        const era = document.querySelector("#era-filter");
        const readable = document.querySelector("#readable-only");
        if (era) era.value = "all";
        if (readable) readable.checked = false;
        refreshCatalog();
        break;
      case "back-library":
        navigate("#/library");
        break;
      case "go-library":
        navigate("#/library");
        break;
      case "open-modern":
        navigate("#/modern");
        break;
      case "go-wordbook":
        state.wordbookSourceBookId = "";
        state.wordbookSourceTitle = "";
        navigate("#/wordbook");
        break;
      case "go-reading":
        navigate("#/reading");
        break;
      case "toggle-magazine-history":
        toggleMagazineHistoryPanel();
        break;
      case "close-magazine-history":
        closeMagazineHistoryPanel();
        break;
      case "open-history-magazine": {
        const id = actionButton.dataset.bookId;
        if (!id) break;
        closeMagazineHistoryPanel();
        navigate(`#/read/${encodeURIComponent(id)}`);
        break;
      }
      case "open-magazine": {
        const id = actionButton.dataset.magazineId;
        if (!id) break;
        state.startContentForBookId = id;
        navigate(`#/read/${encodeURIComponent(id)}`);
        break;
      }
      case "toggle-favorite":
        toggleFavoriteBook(actionButton.dataset.bookId || "");
        break;
      case "load-more-magazines":
        state.magazineVisible += 36;
        refreshMagazineResults();
        break;
      case "focus-magazine-search": {
        const input = document.querySelector("#magazine-search-input");
        input?.focus();
        input?.scrollIntoView({ behavior: "smooth", block: "center" });
        break;
      }
      case "clear-magazine-search":
        state.magazineQuery = "";
        state.magazineVisible = 36;
        {
          const input = document.querySelector("#magazine-search-input");
          if (input) {
            input.value = "";
            input.focus();
          }
        }
        refreshMagazineResults();
        break;
      case "toggle-magazine-filters":
        toggleMagazineFilterSheet();
        break;
      case "close-magazine-filters":
        toggleMagazineFilterSheet(false);
        break;
      case "apply-magazine-filters":
        toggleMagazineFilterSheet(false);
        document.querySelector("#magazine-results-region")?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          block: "start",
        });
        break;
      case "clear-magazine-filters":
        clearMagazineFilters({ includeQuery: true });
        break;
      case "open-magazine-link-dialog":
        {
          const query = actionButton.dataset.prefillQuery || "";
          const publication = findPublication(query);
          openMagazineLinkDialog({
            query,
            title: query,
            source: actionButton.dataset.prefillSource || publication?.name || "",
            level: actionButton.dataset.prefillLevel || publication?.level || "",
            access: publication?.access || "unknown",
            notes: query ? "从站内查找结果保存，具体免费/付费情况请在官网确认。" : "",
          });
        }
        break;
      case "close-magazine-link": {
        const dialog = document.querySelector("#magazine-link-dialog");
        if (dialog) dialog.close();
        break;
      }
      case "save-magazine-link":
        saveMagazineLink();
        break;
      case "delete-magazine-link":
        deleteMagazineLink(actionButton.dataset.linkId);
        break;
      case "start-magazine-screenshot":
        startMagazineScreenshot(actionButton.dataset.linkId);
        break;
      case "clear-pending-magazine":
        state.pendingMagazine = null;
        state.pendingBookTitle = "";
        state.ocr.title = "";
        state.ocr.titleZh = "";
        state.ocr.source = "截图导入";
        state.ocr.notes = "";
        renderImport();
        break;
      case "start-word-session":
        startWordSession();
        break;
      case "start-highlight-session":
        startHighlightWordSession();
        break;
      case "start-article-highlight-session":
        startHighlightWordSession(actionButton.dataset.bookId || "");
        break;
      case "answer-word":
        answerWordQuestion(Number(actionButton.dataset.optionIndex));
        break;
      case "reveal-word":
        revealWordAnswer();
        break;
      case "next-word":
        nextWordQuestion();
        break;
      case "end-word-session":
        endWordSession();
        break;
      case "review-wrong":
        reviewWrongWords();
        break;
      case "restart-word-session":
        startWordSession(state.wordSessionConfig.mode, state.wordSessionConfig.count);
        break;
      case "open-my-article": {
        const id = actionButton.dataset.importId || actionButton.dataset.bookId;
        if (id) {
          state.startContentForBookId = id;
          navigate(`#/read/${encodeURIComponent(id)}`);
        }
        break;
      }
      case "open-reading-record": {
        const id = actionButton.dataset.bookId;
        if (!id) break;
        openReadingRecord(id);
        break;
      }
      case "recover-all-reading":
        recoverAllLegacyReading();
        break;
      case "delete-reading-record":
        deleteReadingRecord(actionButton.dataset.bookId);
        break;
      case "trash-import":
        moveImportToTrash(actionButton.dataset.importId).catch((error) =>
          showToast(error.message, { icon: "i-x" }),
        );
        break;
      case "restore-import":
        restoreImport(actionButton.dataset.importId).catch((error) =>
          showToast(error.message, { icon: "i-x" }),
        );
        break;
      case "purge-import":
        purgeImport(actionButton.dataset.importId).catch((error) =>
          showToast(error.message, { icon: "i-x" }),
        );
        break;
      case "empty-trash":
        emptyTrash().catch((error) => showToast(error.message, { icon: "i-x" }));
        break;
      case "page-prev":
        goToPage(state.page - 1);
        break;
      case "page-next":
        goToPage(state.page + 1);
        break;
      case "font-down":
        changeReaderFont(-1);
        break;
      case "font-up":
        changeReaderFont(1);
        break;
      case "toggle-noise-filter": {
        const popover = document.querySelector("#reader-filter-popover");
        if (popover) {
          popover.hidden = !popover.hidden;
          actionButton.setAttribute("aria-expanded", String(!popover.hidden));
          if (!popover.hidden) updateNoiseFilterUi();
        }
        break;
      }
      case "reset-noise-filter":
        applyNoiseFilter(0);
        break;
      case "toggle-translation":
        toggleParagraphTranslation(Number(actionButton.dataset.paragraphIndex));
        break;
      case "toggle-paragraph-controls": {
        const controls = actionButton.closest(".translation-controls");
        if (!controls) break;
        const expanded = !controls.classList.contains("is-expanded");
        const paragraphIndex = Number(
          controls.querySelector("[data-paragraph-index]")?.dataset.paragraphIndex,
        );
        if (Number.isInteger(paragraphIndex)) {
          if (expanded) state.expandedParagraphControls.add(paragraphIndex);
          else state.expandedParagraphControls.delete(paragraphIndex);
        }
        controls.classList.toggle("is-expanded", expanded);
        actionButton.setAttribute("aria-expanded", String(expanded));
        actionButton.setAttribute(
          "aria-label",
          expanded ? "收起段落操作" : "展开段落操作",
        );
        actionButton.title = expanded ? "收起段落操作" : "展开段落操作";
        break;
      }
      case "toggle-read-paragraph":
        toggleReadParagraph(Number(actionButton.dataset.paragraphIndex));
        break;
      case "read-paragraph-aloud":
        speakParagraphAloud(Number(actionButton.dataset.paragraphIndex));
        break;
      case "replay-paragraph-audio":
        replayParagraphAloud(Number(actionButton.dataset.paragraphIndex));
        break;
      case "toggle-full-read-aloud":
        toggleFullSpeech();
        break;
      case "restart-full-read-aloud":
        restartReadingFromStart();
        break;
      case "stop-read-aloud":
        stopSpeech();
        break;
      case "retry-translation": {
        const index = Number(actionButton.dataset.paragraphIndex);
        state.translationFailed.delete(translationKey(index));
        state.expandedTranslations.add(translationKey(index));
        ensureTranslations([index]).then(() => renderReaderPage());
        break;
      }
      case "toggle-page-translation":
        togglePageTranslation();
        break;
      case "toggle-dict": {
        const panel = document.querySelector("#dictionary-panel");
        if (panel) {
          const willOpen = !panel.classList.contains("is-open");
          state.readerDictCollapsed = !willOpen;
          saveReaderLayout();
          if (willOpen) {
            rememberDetailOrigin(actionButton);
            state.panelMode = "dictionary";
            panel.classList.add("is-open");
            panel.classList.remove("is-analysis-panel");
            panel.innerHTML = sidePanelMarkup();
            expandDetail(panel);
            requestAnimationFrame(() => {
              applyReaderLayout();
              positionReaderResizers();
            });
            window.setTimeout(positionReaderResizers, 480);
          } else {
            if (state.panelMode === "analysis") {
              closeAnalysis();
              break;
            }
            retractDetail(panel, () => {
              state.panelMode = null;
              panel.classList.remove("is-open", "is-analysis-panel", "is-notes-panel");
              applyReaderLayout();
            });
            hideSelectionToolbar({ force: true });
          }
        }
        break;
      }
      case "toggle-reader-rail": {
        state.readerRailCollapsed = !state.readerRailCollapsed;
        applyReaderLayout();
        saveReaderLayout();
        break;
      }
      case "close-dict": {
        const panel = document.querySelector("#dictionary-panel");
        if (panel) {
          if (state.panelMode === "analysis") {
            closeAnalysis();
            break;
          }
          retractDetail(panel, () => {
            state.panelMode = null;
            panel.classList.remove("is-open", "is-analysis-panel", "is-notes-panel");
            applyReaderLayout();
          });
          hideSelectionToolbar({ force: true });
        }
        break;
      }
      case "open-morphology-preview":
        openMorphologyPreview();
        break;
      case "close-morphology-preview":
        document.querySelector("#morphology-preview-dialog")?.close();
        break;
      case "preview-private-reference":
        void openPrivateReferencePreview(
          actionButton.dataset.privateSourceId || "",
          Number(actionButton.dataset.privatePage) || 1,
          "text",
        );
        break;
      case "open-private-reference-page":
        void openPrivateReferencePreview(
          actionButton.dataset.privateSourceId || "",
          Number(actionButton.dataset.privatePage) || 1,
          "page",
        );
        break;
      case "show-private-reference-text":
        void showPrivateReferenceMode("text");
        break;
      case "show-private-reference-page":
        void showPrivateReferenceMode("page");
        break;
      case "private-pdf-previous":
        if (privateReferencePreview) {
          void renderPrivateReferencePdfPage(privateReferencePreview.page - 1);
        }
        break;
      case "private-pdf-next":
        if (privateReferencePreview) {
          void renderPrivateReferencePdfPage(privateReferencePreview.page + 1);
        }
        break;
      case "open-private-pdf-tab":
        if (actionButton.dataset.pdfUrl) {
          window.open(actionButton.dataset.pdfUrl, "_blank", "noopener");
        }
        break;
      case "close-private-reference":
        closePrivateReferencePreview();
        break;
      case "clear-dictionary-query":
        state.dictionary = null;
        state.panelMode = "dictionary";
        state.dictionaryTab = "simple";
        renderDictionaryPanel();
        requestAnimationFrame(() => {
          const input = document.querySelector("#dict-search-input");
          input?.focus();
          input?.select();
        });
        break;
      case "confirm-highlight":
        confirmHighlight();
        break;
      case "lookup-or-translate-selection":
        lookupOrTranslateSelection();
        break;
      case "open-selection-analysis":
        openSelectionAnalysis();
        break;
      case "open-current-analysis":
        openCurrentAnalysis();
        break;
      case "open-auth":
        openAuthDialog();
        break;
      case "close-auth":
        els.authDialog?.close();
        break;
      case "pick-avatar":
        els.profileAvatarFile?.click();
        break;
      case "open-wallpaper-library": {
        const dialog = document.querySelector("#wallpaper-library");
        if (dialog) dialog.hidden = false;
        break;
      }
      case "close-wallpaper-library":
        closeWallpaperLibrary();
        break;
      case "select-wallpaper":
        selectLibraryWallpaper(actionButton.dataset.wallpaperId);
        break;
      case "pick-wallpaper":
        document.querySelector("#wallpaper-upload")?.click();
        break;
      case "remove-wallpaper":
        releaseCustomWallpaperUrl();
        void deleteCustomWallpaperFile().catch(() => {});
        saveSiteWallpaper(null);
        renderWallpaperOwnerView();
        showToast("已恢复默认背景", { icon: "i-check", duration: 1600 });
        break;
      case "save-profile":
        saveUserProfile();
        break;
      case "save-ai-config":
        saveAiCredentialConfig();
        break;
      case "remove-ai-config":
        removeAiCredentialConfig();
        break;
      case "logout-account":
        logoutAccount();
        break;
      case "open-admin":
        openAdminDialog();
        break;
      case "toggle-user-ban":
        toggleAdminUserBan(actionButton);
        break;
      case "delete-user-data":
        deleteAdminUserData(actionButton);
        break;
      case "close-admin":
        els.adminDialog?.close();
        break;
      case "open-deepseek-chat":
        openDeepSeekChat();
        break;
      case "toggle-chat-history":
        toggleChatHistory();
        break;
      case "new-chat-session":
        if (state.chat.busy) {
          showToast("请等当前回答完成后再新建对话。", { icon: "i-clock", duration: 2600 });
          break;
        }
        createChatSession({
          context: readerChatContext(),
        });
        if (window.innerWidth <= 900) toggleChatHistory(false);
        els.chatInput?.focus();
        break;
      case "select-chat-session":
        if (state.chat.busy) {
          showToast("当前回答完成后再切换历史对话。", { icon: "i-clock", duration: 2600 });
          break;
        }
        selectChatSession(actionButton.dataset.chatId || "");
        break;
      case "close-chat":
        closeDeepSeekChat();
        break;
      case "clear-chat":
        if (state.chat.busy) {
          showToast("当前回答完成后再删除对话。", { icon: "i-clock", duration: 2600 });
          break;
        }
        clearDeepSeekChat();
        break;
      case "toggle-study-tool":
        toggleStudyTool(actionButton.dataset.studyTool);
        break;
      case "toggle-immersive-translation":
        toggleImmersiveTranslation();
        break;
      case "toggle-study-bar-pin":
        setStudyBarPinned(!state.studyBarPinned);
        break;
      case "toggle-bulk-highlight": {
        const popover = document.querySelector("#study-bulk-popover");
        if (!popover) break;
        const willOpen = popover.hidden;
        popover.hidden = !willOpen;
        actionButton.setAttribute("aria-expanded", String(willOpen));
        if (willOpen) positionBulkHighlightPopover(actionButton);
        break;
      }
      case "close-bulk-highlight":
        closeBulkHighlightPopover();
        break;
      case "open-article-flashcards":
        openArticleFlashcards();
        break;
      case "open-article-notes":
        openArticleNotesPanel();
        break;
      case "save-article-note":
        saveArticleNote();
        break;
      case "close-article-notes":
        closeArticleNotesPanel();
        break;
      case "clear-wordbook-source-filter":
        state.wordbookSourceBookId = "";
        state.wordbookSourceTitle = "";
        renderWordbook();
        break;
      case "adapt-level":
        adaptCurrentArticle(actionButton.dataset.level || "original");
        break;
      case "disable-study-tools":
        disableStudyTools();
        break;
      case "close-analysis":
        closeAnalysis();
        break;
      case "speak-analysis-sentence":
        speakAnalysisSentence();
        break;
      case "retry-analysis":
        openAnalysisForText(state.analysis.sentence, state.analysis.meta || {}, { force: true });
        break;
      case "copy-analysis":
        navigator.clipboard?.writeText(analysisAsPlainText()).then(
          () => showToast("句子讲解已复制。", { icon: "i-check" }),
          () => showToast("复制失败，请手动选择文本。", { icon: "i-x" }),
        );
        break;
      case "lookup-magazine-word":
        if (state.currentBook && actionButton.dataset.word) {
          openDictionary(actionButton.dataset.word, {
            bookId: state.currentBook.id,
            bookTitle: state.currentBook.title,
            origin: "lookup",
          });
        }
        break;
      case "lookup-word":
        if (actionButton.dataset.word) {
          const { start, end, text, highlightId, ...baseMeta } = state.dictionary?.meta || {};
          openDictionary(actionButton.dataset.word, {
            ...baseMeta,
            origin: "lookup",
          });
        }
        break;
      case "pronounce-selection":
        pronounceSelection();
        break;
      case "read-selection":
        readSelectionOnly();
        break;
      case "read-from-selection":
        readFromSelection();
        break;
      case "annotate-person":
        openPersonDialog();
        break;
      case "close-person-dialog": {
        const dialog = document.querySelector("#person-dialog");
        if (dialog) dialog.close();
        state.personDraft = null;
        break;
      }
      case "save-person-note":
        savePersonNote();
        break;
      case "delete-person":
        deletePerson(actionButton.dataset.personId);
        break;
      case "close-selection-translation": {
        const dialog = document.querySelector("#selection-translation-dialog");
        if (dialog) retractDetail(dialog, () => dialog.close());
        break;
      }
      case "copy-selection-translation": {
        const result = document.querySelector("#selection-translation-result");
        const text = result?.textContent?.trim() || "";
        if (text) {
          navigator.clipboard?.writeText(text).then(
            () => showToast("译文已复制。", { icon: "i-check" }),
            () => showToast("复制失败，请手动选择译文。", { icon: "i-x" }),
          );
        }
        break;
      }
      case "cancel-highlight": {
        const selection = window.getSelection();
        if (selection) selection.removeAllRanges();
        hideSelectionToolbar({ force: true });
        break;
      }
      case "toggle-selection-pin":
        toggleSelectionPin();
        break;
      case "retry-dict":
        if (state.dictionary?.query) openDictionary(state.dictionary.query, state.dictionary.meta);
        break;
      case "save-word":
        saveCurrentWord();
        break;
      case "remove-current-highlight": {
        const meta = state.dictionary?.meta;
        const scopeId = meta?.highlightScope || meta?.bookId || currentReadingScope();
        if (!meta?.highlightId || !scopeId) break;
        removeHighlightById(scopeId, meta.highlightId);
        state.dictionary.meta = { ...meta, highlightId: "" };
        renderDictionaryPanel();
        showToast("已取消这个原文标记。", { icon: "i-highlight" });
        break;
      }
      case "open-word-source": {
        const item = getWordbook().find((word) => word.id === actionButton.dataset.wordId);
        if (!item?.sourceBookId) break;
        if (!findBook(item.sourceBookId)) {
          showToast("原文已经不在这台设备上。", { icon: "i-x" });
          break;
        }
        state.startContentForBookId = item.sourceBookId;
        navigate(`#/read/${encodeURIComponent(item.sourceBookId)}`);
        window.setTimeout(() => {
          openDictionary(item.word, {
            bookId: item.sourceBookId,
            bookTitle: item.sourceTitle,
            paragraph: item.paragraph,
            origin: "lookup",
          });
        }, 700);
        break;
      }
      case "remove-word":
        removeWord(actionButton.dataset.wordId);
        break;
      case "open-highlight-source":
        openHighlightSource(actionButton.dataset.highlightId);
        break;
      case "change-highlight-color":
        changeHighlightColor(
          actionButton.dataset.bookId,
          actionButton.dataset.highlightId,
          actionButton.dataset.markColor,
        );
        break;
      case "remove-highlight":
        removeHighlightById(actionButton.dataset.bookId, actionButton.dataset.highlightId);
        if (state.view === "me") renderMyPage();
        else if (state.view === "wordbook") renderWordbook();
        break;
      case "export-data":
        exportUserData();
        break;
      case "clear-import":
        resetOcrWorkspace();
        break;
      case "clear-pending-source": {
        const previousTitle = state.pendingBookSource?.title || "";
        state.pendingBookSource = null;
        state.ocr.sourceBookId = "";
        if (state.ocr.source === previousTitle) state.ocr.source = "截图导入";
        if (state.ocr.title === previousTitle) state.ocr.title = "";
        state.pendingBookTitle = "";
        renderImport();
        break;
      }
      case "append-article":
        startAppendArticle(
          actionButton.dataset.importId
            ? activeImports().find((item) => item.id === actionButton.dataset.importId)
            : state.currentBook,
        );
        break;
      case "cancel-append":
        clearOcrState();
        renderImport();
        break;
      case "open-ocr-reading":
        openOcrReading();
        break;
      case "save-ocr-only":
        openOcrReading(false);
        break;
      case "paste-text":
        startTextPaste();
        break;
      case "use-demo-ocr":
        useDemoOcr();
        break;
      case "commit-paste":
        commitTextPaste();
        break;
      case "close-paste":
        els.pasteDialog.close();
        break;
      case "edit-import-meta":
        openMetadataDialog(
          actionButton.dataset.importId
            ? activeImports().find((item) => item.id === actionButton.dataset.importId)
            : state.currentBook,
        );
        break;
      case "close-metadata":
        els.metadataDialog.close();
        break;
      case "save-import-meta":
        saveImportMetadata();
        break;
      case "delete-ocr-file":
        deleteOcrFile(actionButton.dataset.fileId);
        break;
      case "move-ocr-file-up": {
        const index = ocrFileIndexById(actionButton.dataset.fileId);
        if (index > 0) moveOcrFile(actionButton.dataset.fileId, index - 1);
        break;
      }
      case "move-ocr-file-down": {
        const index = ocrFileIndexById(actionButton.dataset.fileId);
        if (index >= 0) moveOcrFile(actionButton.dataset.fileId, index + 1);
        break;
      }
      case "retry-ocr":
        state.ocr.files.forEach((item) => {
          if (item.state !== "done") item.state = "queued";
        });
        state.ocr.status = "processing";
        state.ocr.error = "";
        state.ocr.message = "正在重试英文识别…";
        state.ocr.progress = 0;
        renderImport();
        runOcrQueue();
        break;
      case "close-dialog":
        els.bookDialog.close();
        break;
      case "import-for-book":
        importForBook(actionButton.dataset.bookId);
        break;
      default:
        break;
    }
  });

  document.addEventListener("click", (event) => {
    if (
      !state.studyTools.highlightAssist ||
      state.view !== "reading" ||
      state.readerLoading ||
      Date.now() < suppressHighlightClickUntil ||
      event.target.closest("button,a,input,select,textarea,summary") ||
      window.getSelection()?.toString()?.trim()
    ) {
      return;
    }
    const paragraph = event.target.closest(".reader-paragraph");
    const clickedWord = event.target.closest(".word-token");
    if (!paragraph || !clickedWord) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    togglePointHighlight(clickedWord, Number(paragraph.dataset.paragraph));
  });

  document.addEventListener("click", (event) => {
    const heldMark = event.target.closest("mark[data-highlight-id]");
    if (heldMark && Date.now() < suppressHighlightClickUntil) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    const audioButton = event.target.closest("[data-audio]");
    if (audioButton) playAudio(audioButton.dataset.audio, audioButton.dataset.audioText);
    const mark = heldMark;
    if (mark) {
      rememberDetailOrigin(mark);
      const token = mark.querySelector(".word-token");
      const text = String(token?.dataset.word || mark.textContent || "").trim();
      const profile = classifySelectionText(text);
      if (profile.kind === "sentence") {
        const paragraph = mark.closest(".reader-paragraph");
        openAnalysisForText(text, {
          bookId: state.currentBook?.id || "",
          bookTitle: state.currentBook?.title || "",
          paragraph: Number(paragraph?.dataset.paragraph),
          selectionType: "sentence",
          context: text,
        });
        return;
      }
      openDictionary(text, {
        bookId: state.currentBook?.id || "",
        bookTitle: state.currentBook?.title || "",
        highlightScope: currentReadingScope(),
        highlightId: mark.dataset.highlightId,
        origin: "lookup",
      });
    }
  });

  document.addEventListener("click", (event) => {
    if (
      (!state.studyTools.wordHelp && !state.studyTools.highlightAssist) ||
      state.view !== "reading" ||
      state.readerLoading ||
      event.target.closest("button,a,input,select,textarea,summary,mark") ||
      window.getSelection()?.toString()?.trim()
    ) {
      return;
    }
    const paragraph = event.target.closest(".reader-paragraph");
    if (!paragraph) return;
    const clickedWord = event.target.closest(".word-token");
    if (!clickedWord) return;
    const word = normalizeWord(clickedWord.dataset.word || clickedWord.textContent || "");
    if (!word || !/^[A-Za-z][A-Za-z'’-]*$/.test(word)) return;
    const index = Number(paragraph.dataset.paragraph);
    const start = Number(clickedWord.dataset.wordStart);
    const end = Number(clickedWord.dataset.wordEnd);
    const selection = window.getSelection();
    if (selection) selection.removeAllRanges();
    if (!state.studyTools.wordHelp) return;
    const wasActive = clickedWord.classList.contains("is-active");
    document.querySelectorAll(".word-token.is-active").forEach((item) => item.classList.remove("is-active"));
    if (!wasActive) clickedWord.classList.add("is-active");
    rememberDetailOrigin(clickedWord);
    openDictionary(word, {
      bookId: state.currentBook?.id || "",
      bookTitle: state.currentBook?.title || "",
      highlightScope: currentReadingScope(),
      paragraph: index,
      start: Number.isFinite(start) ? start : undefined,
      end: Number.isFinite(end) ? end : undefined,
      text: clickedWord.dataset.word || word,
      origin: "word-help",
    });
    return;
  });

  document.addEventListener("click", (event) => {
    if (
      !state.studyTools.sentenceChunks ||
      state.view !== "reading" ||
      state.readerLoading ||
      event.target.closest("button,a,input,select,textarea,summary,mark") ||
      window.getSelection()?.toString()?.trim()
    ) {
      return;
    }
    const sentence = event.target.closest(".sentence-chunk");
    const paragraph = sentence?.closest(".reader-paragraph");
    if (!sentence || !paragraph) return;
    const text = sentence.textContent.replace(/\s+/g, " ").trim();
    if (!text) return;
    document.querySelectorAll(".sentence-chunk.is-active").forEach((item) => item.classList.remove("is-active"));
    sentence.classList.add("is-active");
    openAnalysisForText(text, {
      bookId: state.currentBook?.id || "",
      bookTitle: state.currentBook?.title || "",
      paragraph: Number(paragraph.dataset.paragraph),
    });
  });

  document.addEventListener("click", (event) => {
    if (
      event.target instanceof HTMLDialogElement &&
      event.target.id === "magazine-filter-drawer" &&
      state.magazineFilterOpen
    ) {
      toggleMagazineFilterSheet(false);
      return;
    }
    if (event.target.closest(".reader-filter-wrap")) return;
    const popover = document.querySelector("#reader-filter-popover");
    if (!popover || popover.hidden) return;
    popover.hidden = true;
    const button = document.querySelector("[data-action=toggle-noise-filter]");
    if (button) button.setAttribute("aria-expanded", "false");
  });

  document.addEventListener("change", (event) => {
    const settingId = event.target.id;
    if (event.target.matches?.("[data-magazine-select-filter]")) {
      setMagazineFilter(event.target.dataset.magazineSelectFilter, event.target.value);
      return;
    }
    if (settingId === "reader-page-width") {
      applyReaderPageWidth(event.target.value);
    }
    if (event.target.id === "reading-speed-select") {
      setReadingSpeed(event.target.value);
    }
    if (event.target.id === "reader-round-select") {
      switchReadingRound(event.target.value);
    }
    if (settingId === "settings-ui-sound") {
      localStorage.setItem("margin_ui_sound_enabled_v1", String(event.target.checked));
      showToast(event.target.checked ? "界面点击音已开启" : "界面点击音已关闭", {
        icon: event.target.checked ? "i-volume" : "i-x",
        duration: 1600,
      });
    }
    if (settingId === "settings-reduce-motion") {
      state.reduceMotion = event.target.checked;
      safeWrite(STORAGE.reduceMotion, state.reduceMotion);
      applyInterfacePreferences();
    }
    if (settingId === "settings-reader-font") {
      state.readerFont = event.target.value === "sans" ? "sans" : "serif";
      safeWrite(STORAGE.readerFont, state.readerFont);
      applyInterfacePreferences();
    }
    if (settingId === "settings-reading-speed") {
      setReadingSpeed(event.target.value);
    }
    if (settingId === "settings-study-collapsed") {
      state.studyBarCollapsed = event.target.checked;
      safeWrite(STORAGE.studyBarCollapsed, state.studyBarCollapsed);
    }
    if (settingId === "settings-study-mode") {
      const selected = event.target.value;
      state.studyTools = {
        sentenceChunks: selected === "sentenceChunks",
        wordHelp: selected === "wordHelp",
        highlightAssist: selected === "highlightAssist",
      };
      safeWrite(STORAGE.studyTools, state.studyTools);
    }
    if (settingId === "settings-word-count") {
      state.wordSessionConfig.count = Number(event.target.value) || 20;
      safeWrite(STORAGE.wordSessionCount, state.wordSessionConfig.count);
    }
    if (settingId === "settings-word-mode") {
      state.wordSessionConfig.mode = event.target.value || "mixed";
      safeWrite(STORAGE.wordSessionMode, state.wordSessionConfig.mode);
    }
    if (settingId === "settings-data-file") {
      const [file] = Array.from(event.target.files || []);
      event.target.value = "";
      if (file) void importUserData(file);
    }
    if (settingId === "private-knowledge-file") {
      const files = Array.from(event.target.files || []);
      event.target.value = "";
      if (files.length) void importPrivateKnowledgeFiles(files);
    }
    if (event.target.id === "wallpaper-upload") {
      const [file] = Array.from(event.target.files || []);
      event.target.value = "";
      if (file) void setCustomSiteWallpaper(file);
    }
    if (event.target.id === "ocr-target-select") {
      state.ocr.targetArticleId = event.target.value;
      updateOcrActionLabels();
    }
    if (event.target.id === "era-filter") {
      state.era = event.target.value;
      state.visible = 30;
      refreshCatalog();
    }
    if (event.target.id === "sort-select") {
      state.sort = event.target.value;
      refreshCatalog();
    }
    if (event.target.id === "readable-only") {
      state.readableOnly = event.target.checked;
      state.visible = 30;
      refreshCatalog();
    }
  });

  document.addEventListener("input", (event) => {
    const settingId = event.target.id;
    if (settingId === "magazine-search-input") {
      window.clearTimeout(magazineSearchTimer);
      const value = event.target.value.trim();
      magazineSearchTimer = window.setTimeout(() => {
        if (state.view !== "magazines") return;
        state.magazineQuery = value;
        state.magazineVisible = 36;
        refreshMagazineResults();
      }, 180);
    }
    if (settingId === "settings-ui-volume") {
      const volume = Math.max(0, Math.min(1, Number(event.target.value) / 100));
      localStorage.setItem("margin_ui_sound_volume_v1", String(volume));
      const output = document.querySelector("#settings-ui-volume-value");
      if (output) output.textContent = `${Math.round(volume * 100)}%`;
    }
    if (settingId === "settings-reader-size") {
      const size = Math.max(18, Math.min(28, Number(event.target.value) || 21));
      safeWrite(STORAGE.readerSize, size);
      document.querySelector(".reader-sheet")?.style.setProperty("--reader-size", `${size}px`);
      document.querySelector(".reader-sheet")?.style.setProperty("--reader-size-mobile", `${Math.max(18, size - 1)}px`);
      const output = document.querySelector("#settings-reader-size-value");
      if (output) output.textContent = `${size}px`;
    }
    if (settingId === "settings-reader-line-height") {
      const lineHeight = Math.max(1.5, Math.min(2.2, Number(event.target.value) || 1.85));
      state.readerLineHeight = lineHeight;
      safeWrite(STORAGE.readerLineHeight, lineHeight);
      document.querySelector(".reader-sheet")?.style.setProperty("--reader-line-height", String(lineHeight));
      const output = document.querySelector("#settings-reader-line-height-value");
      if (output) output.textContent = lineHeight.toFixed(2);
    }
    if (settingId === "settings-reader-width") {
      const width = Math.max(58, Math.min(100, Number(event.target.value) || 100));
      state.readerPageWidth = width;
      safeWrite(STORAGE.readerPageWidth, width);
      document.querySelector(".reader-sheet")?.style.setProperty("--reader-page-width", `${width}%`);
      const output = document.querySelector("#settings-reader-width-value");
      if (output) output.textContent = `${width}%`;
    }
    if (settingId === "settings-noise-filter") {
      const value = Math.max(0, Math.min(100, Number(event.target.value) || 0));
      state.noiseFilter = value;
      safeWrite(STORAGE.noiseFilter, value);
      const output = document.querySelector("#settings-noise-filter-value");
      if (output) output.textContent = `${value}%`;
    }
    if (settingId === "pen-size") {
      penState.size = Math.max(1, Math.min(12, Number(event.target.value) || 3));
      syncPenSizePreview();
    }
    if (settingId === "pen-custom-color") {
      penState.color = event.target.value || "#4b2d63";
      updatePenToolbarState();
    }
    if (event.target.id === "reader-page-width") {
      applyReaderPageWidth(event.target.value, { persist: false });
    }
    if (event.target.id === "noise-filter-range") {
      const value = Number(event.target.value);
      const popover = event.target.closest("#reader-filter-popover");
      const strength = popover?.querySelector(".reader-filter-head strong");
      if (strength) strength.textContent = `${value}%`;
      window.clearTimeout(noiseFilterTimer);
      noiseFilterTimer = window.setTimeout(() => applyNoiseFilter(value), 90);
    }
    if (event.target.id === "ocr-textarea") {
      state.ocr.text = event.target.value;
      const counter = event.target.closest(".ocr-editor-panel")?.querySelector(".ocr-editor-head span");
      if (counter) counter.textContent = `${wordCount(state.ocr.text)} words · ${state.ocr.text.length} characters`;
    }
    if (event.target.id === "ocr-title-input") {
      state.ocr.title = event.target.value;
    }
    if (event.target.id === "ocr-subtitle-input") {
      state.ocr.subtitle = event.target.value;
    }
    if (event.target.id === "ocr-title-zh-input") {
      state.ocr.titleZh = event.target.value;
    }
    if (event.target.id === "ocr-source-input") {
      state.ocr.source = event.target.value;
      updateOcrTargetPicker();
    }
    if (event.target.id === "ocr-notes-input") {
      state.ocr.notes = event.target.value;
    }
    if (event.target.id === "wordbook-search-input") {
      state.wordbookQuery = event.target.value;
      const list = document.querySelector(".word-list");
      const words = getWordbook();
      const query = state.wordbookQuery.trim().toLowerCase();
      const visible = words.filter((item) => !query || item.word.toLowerCase().includes(query) || item.meaning.toLowerCase().includes(query));
      if (list) list.innerHTML = visible.length ? visible.map(wordRowMarkup).join("") : wordbookEmptyMarkup(words.length > 0);
    }
    if (event.target.id === "magazine-search-input") {
      state.magazineQuery = event.target.value;
      state.magazineVisible = 36;
      renderMagazines();
      const input = document.querySelector("#magazine-search-input");
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    }
    if (event.target === els.searchInput && state.view === "library") {
      state.query = event.target.value;
      state.visible = 30;
      refreshCatalog();
      refreshEpubShelf();
    }
    if (event.target.id === "library-search" && state.view === "library") {
      state.query = event.target.value;
      state.visible = 30;
      els.searchInput.value = state.query;
      refreshCatalog();
      refreshEpubShelf();
    }
  });

  document.addEventListener("dblclick", (event) => {
    if (!event.target.closest(".reader-page-width-control")) return;
    applyReaderPageWidth(80);
    showToast("页面宽度已恢复为 80%", { icon: "i-check", duration: 1600 });
  });

  document.addEventListener("selectionchange", handleSelectionChange);
  document.addEventListener("mouseup", handleSelectionChange);
  document.addEventListener("keyup", (event) => {
    if (event.key === "Shift" || event.key.startsWith("Arrow")) handleSelectionChange();
  });

  els.toolbar.addEventListener("mousedown", (event) => {
    if (event.target.closest("button")) event.preventDefault();
  });

  els.searchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    state.query = els.searchInput.value;
    state.visible = 30;
    if (state.view !== "library") navigate("#/library");
    else {
      const librarySearch = document.querySelector("#library-search");
      if (librarySearch) librarySearch.value = state.query;
      refreshCatalog();
      refreshEpubShelf();
    }
  });

  els.fileInput.addEventListener("change", async () => {
    const files = Array.from(els.fileInput.files || []);
    els.fileInput.value = "";
    if (files.length) await handleIncomingFiles(files);
  });

  els.epubInput?.addEventListener("change", async () => {
    const files = Array.from(els.epubInput.files || []);
    els.epubInput.value = "";
    if (files.length) await importEpubFiles(files);
  });

  els.profileAvatarFile?.addEventListener("change", async () => {
    const [file] = Array.from(els.profileAvatarFile.files || []);
    els.profileAvatarFile.value = "";
    if (file) await changeProfileAvatar(file);
  });

  const updateAiDetection = () => {
    state.pendingAiKey = String(els.aiApiKey?.value || "").trim();
    state.pendingAiModel = selectedAiModelValue();
    state.pendingAiBaseUrl = String(els.aiBaseUrl?.value || "").trim();
    state.pendingAiProvider = String(els.aiProviderSelect?.value || "auto");
    renderAiCredentialStatus(state.currentUser?.ai || null);
  };
  els.aiApiKey?.addEventListener("input", updateAiDetection);
  els.aiProviderSelect?.addEventListener("change", () => {
    state.pendingAiProvider = String(els.aiProviderSelect?.value || "auto");
    updateAiModelOptions(state.pendingAiProvider, "", true, false);
    updateAiDetection();
  });
  els.aiModelName?.addEventListener("change", () => {
    syncAiCustomModelField();
    updateAiDetection();
  });
  els.aiCustomModel?.addEventListener("input", updateAiDetection);
  els.aiBaseUrl?.addEventListener("input", updateAiDetection);

  document.addEventListener("dragstart", (event) => {
    const row = event.target.closest?.(".ocr-file[data-file-id]");
    if (!row) return;
    ocrDragFileId = row.dataset.fileId;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", ocrDragFileId);
    requestAnimationFrame(() => row.classList.add("is-dragging"));
  });

  document.addEventListener("dragover", (event) => {
    const row = event.target.closest?.(".ocr-file[data-file-id]");
    if (!ocrDragFileId || !row || row.dataset.fileId === ocrDragFileId) return;
    event.preventDefault();
    document.querySelectorAll(".ocr-file.is-drag-over").forEach((item) => {
      if (item !== row) item.classList.remove("is-drag-over");
    });
    row.classList.add("is-drag-over");
  });

  document.addEventListener("drop", (event) => {
    const row = event.target.closest?.(".ocr-file[data-file-id]");
    if (!ocrDragFileId || !row) return;
    event.preventDefault();
    event.stopPropagation();
    const targetIndex = ocrFileIndexById(row.dataset.fileId);
    moveOcrFile(ocrDragFileId, targetIndex);
    ocrDragFileId = "";
  });

  document.addEventListener("dragend", () => {
    ocrDragFileId = "";
    document
      .querySelectorAll(".ocr-file.is-dragging, .ocr-file.is-drag-over")
      .forEach((item) => item.classList.remove("is-dragging", "is-drag-over"));
  });

  document.addEventListener("submit", (event) => {
    if (event.target.id === "auth-form") {
      event.preventDefault();
      submitAuthForm();
      return;
    }
    if (event.target.id === "deepseek-chat-form") {
      event.preventDefault();
      sendDeepSeekChat(els.chatInput?.value || "");
      return;
    }
    if (event.target.id === "magazine-search-form") {
      event.preventDefault();
      state.magazineQuery = event.target.querySelector("#magazine-search-input")?.value.trim() || "";
      state.magazineVisible = 36;
      refreshMagazineResults();
      return;
    }
    if (event.target.id !== "dict-search-form") return;
    event.preventDefault();
    const word = normalizeWord(new FormData(event.target).get("word") || "");
    if (!word) return;
    rememberDetailOrigin(event.target);
    openDictionary(word, {
      bookId: state.currentBook?.id || "",
      bookTitle: state.currentBook?.title || "",
      highlightScope: currentReadingScope(),
      origin: "manual",
    });
  });

  document.addEventListener("keydown", (event) => {
    if (state.view === "magazines" && state.magazineFilterOpen) {
      if (event.key === "Escape") {
        event.preventDefault();
        toggleMagazineFilterSheet(false);
        return;
      }
      if (event.key === "Tab") {
        const drawer = document.querySelector("#magazine-filter-drawer");
        const focusable = Array.from(
          drawer?.querySelectorAll("button:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex='-1'])") || [],
        ).filter((element) => element.offsetParent !== null);
        if (focusable.length) {
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
      }
    }
    const privateRenameInput = event.target.closest?.("[data-private-rename-input]");
    if (privateRenameInput) {
      if (event.key === "Enter" && !event.isComposing) {
        event.preventDefault();
        void savePrivateKnowledgeName(privateRenameInput.dataset.privateRenameInput || "");
      } else if (event.key === "Escape") {
        event.preventDefault();
        cancelPrivateKnowledgeRename();
      }
      return;
    }
    if (
      event.target === els.chatInput &&
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.isComposing
    ) {
      event.preventDefault();
      if (!state.chat.busy) sendDeepSeekChat(els.chatInput?.value || "");
      return;
    }
    const shortcutField = event.target.closest?.("[data-pen-shortcut]");
    if (shortcutField) {
      event.preventDefault();
      event.stopPropagation();
      if (event.key === "Escape") {
        shortcutField.blur();
        showToast("已取消快捷键修改。", { icon: "i-x", duration: 1500 });
        return;
      }
      const nextShortcut = shortcutFromKeyboardEvent(event);
      if (!nextShortcut) return;
      const action = shortcutField.dataset.penShortcut;
      const duplicate = Object.entries(state.penShortcuts).find(
        ([key, value]) => key !== action && value.toLowerCase() === nextShortcut.toLowerCase(),
      );
      if (duplicate) {
        showToast(`快捷键已用于“${PEN_SHORTCUT_LABELS[duplicate[0]] || duplicate[0]}”。`, {
          icon: "i-x",
          duration: 2600,
        });
        return;
      }
      state.penShortcuts[action] = nextShortcut;
      safeWrite(STORAGE.penShortcuts, state.penShortcuts);
      shortcutField.value = formatShortcutLabel(nextShortcut);
      shortcutField.blur();
      showToast("快捷键已更新。", { icon: "i-check", duration: 1600 });
      return;
    }
    const activeTag = document.activeElement?.tagName;
    const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(activeTag);
    const dictionaryResizer = event.target.closest?.(
      '[data-reader-resizer="right"]',
    );
    if (
      dictionaryResizer &&
      ["ArrowLeft", "ArrowRight", "Home"].includes(event.key)
    ) {
      event.preventDefault();
      if (event.key === "Home") {
        state.readerDictWidth = defaultReaderDictWidth();
      } else {
        const delta = event.key === "ArrowLeft" ? 24 : -24;
        const maxWidth = maxReaderDictWidth();
        state.readerDictWidth = Math.max(
          220,
          Math.min(maxWidth, state.readerDictWidth + delta),
        );
      }
      state.readerDictCollapsed = false;
      applyReaderLayout();
      saveReaderLayout();
      return;
    }
    if (
      state.view === "reading" &&
      !typing &&
      event.altKey &&
      !event.ctrlKey &&
      !event.metaKey
    ) {
      const shortcut = String(event.key || "").toLowerCase();
      if (["1", "2", "3", "a"].includes(shortcut)) {
        event.preventDefault();
        if (shortcut === "1") toggleStudyTool("sentenceChunks");
        if (shortcut === "2") toggleStudyTool("wordHelp");
        if (shortcut === "3") toggleStudyTool("highlightAssist");
        if (shortcut === "a") openCurrentAnalysis();
        return;
      }
    }
    if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
      event.preventDefault();
      els.searchInput.focus();
      els.searchInput.select();
    }
    if (event.key === "Escape") {
      const bulkPopover = document.querySelector("#study-bulk-popover");
      if (bulkPopover && !bulkPopover.hidden) {
        closeBulkHighlightPopover();
        return;
      }
      const historyPanel = document.querySelector("#magazine-history-panel");
      if (historyPanel && !historyPanel.hidden) {
        closeMagazineHistoryPanel();
        return;
      }
      if (!els.chatPanel?.hidden) {
        closeDeepSeekChat();
        return;
      }
      if (state.panelMode === "analysis") {
        closeAnalysis();
        return;
      }
      if (state.panelMode === "notes") {
        closeArticleNotesPanel();
        return;
      }
      hideSelectionToolbar({ force: true });
      const filterPopover = document.querySelector("#reader-filter-popover");
      if (filterPopover && !filterPopover.hidden) filterPopover.hidden = true;
      if (state.view === "reading") {
        const panel = document.querySelector("#dictionary-panel");
        if (panel?.classList.contains("is-open")) {
          rememberDetailOrigin(document.querySelector('[data-action="toggle-dict"]'));
          retractDetail(panel, () => {
            state.panelMode = null;
            panel.classList.remove("is-open");
          });
          return;
        }
      }
    }
    if (state.view === "reading" && state.readingPenMode && !typing) {
      const penShortcutAction = Object.entries(state.penShortcuts).find(([, shortcut]) =>
        penShortcutMatches(event, shortcut),
      )?.[0];
      if (penShortcutAction) {
        event.preventDefault();
        if (penShortcutAction === "undo") undoPenStroke();
        if (penShortcutAction === "redo") redoPenStroke();
        if (penShortcutAction === "clear" && window.confirm("清空这一页的全部手写与荧光笔内容？")) {
          penState.strokes = [];
          penState.redoStrokes = [];
          penState.aiNotes = [];
          penState.showAi = false;
          redrawPenCanvas();
          renderPenAiLayer();
          updatePenToolbarState();
          savePenPage();
        }
        if (penShortcutAction === "save") {
          savePenPage();
          showToast("手写笔记已保存", { icon: "i-check", duration: 1600 });
        }
        if (penShortcutAction === "ai") void cleanPenNotes();
        if (penShortcutAction === "exit") {
          setPenMode(false);
          showToast("已退出手写模式，笔记已保存", { icon: "i-check", duration: 1800 });
        }
        return;
      }
    }
    if (
      (event.key === "Enter" || event.key === " ") &&
      event.target.closest?.(".my-reading-row") &&
      !event.target.closest("button")
    ) {
      event.preventDefault();
      const bookId = event.target.closest(".my-reading-row")?.dataset.bookId;
      if (bookId) {
        openReadingRecord(bookId);
      }
    }
    if (state.view === "reading" && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToPage(state.page - 1);
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToPage(state.page + 1);
      }
    }
    if (
      state.view === "wordbook" &&
      state.wordSession &&
      !typing &&
      event.key === " " &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey
    ) {
      event.preventDefault();
      const session = state.wordSession;
      const question = session.questions[session.index];
      if (question?.answered) nextWordQuestion();
      else revealWordAnswer();
    }
    if (event.target.id === "drop-zone" && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      els.fileInput.click();
    }
  });

  els.bookDialog.addEventListener("click", (event) => {
    if (event.target === els.bookDialog) els.bookDialog.close();
  });

  els.pasteDialog.addEventListener("click", (event) => {
    if (event.target === els.pasteDialog) els.pasteDialog.close();
  });

  els.metadataDialog.addEventListener("click", (event) => {
    if (event.target === els.metadataDialog) els.metadataDialog.close();
  });

  els.adminDialog?.addEventListener("click", (event) => {
    if (event.target === els.adminDialog) els.adminDialog.close();
  });

  els.epubTocDialog?.addEventListener("click", (event) => {
    if (event.target === els.epubTocDialog) els.epubTocDialog.close();
  });

  els.analysisBackdrop?.addEventListener("click", closeAnalysis);

  const selectionTranslationDialog = document.querySelector("#selection-translation-dialog");
  selectionTranslationDialog?.addEventListener("cancel", (event) => {
    event.preventDefault();
    retractDetail(selectionTranslationDialog, () => selectionTranslationDialog.close());
  });
  const privateReferenceDialog = document.querySelector("#private-reference-dialog");
  privateReferenceDialog?.addEventListener("cancel", (event) => {
    event.preventDefault();
    closePrivateReferencePreview();
  });
  privateReferenceDialog?.addEventListener("close", cleanupPrivateReferencePreview);
  privateReferenceDialog?.addEventListener("click", (event) => {
    if (event.target === privateReferenceDialog) closePrivateReferencePreview();
  });

  els.authDialog?.addEventListener("pointerdown", (event) => {
    authDialogBackdropPress = event.target === els.authDialog;
  });

  els.authDialog?.addEventListener("click", (event) => {
    const startedOnBackdrop = authDialogBackdropPress;
    authDialogBackdropPress = false;
    if (
      event.target === els.authDialog &&
      startedOnBackdrop &&
      !window.getSelection()?.toString()?.trim()
    ) {
      els.authDialog.close();
    }
  });

  els.authDialog?.addEventListener("pointercancel", () => {
    authDialogBackdropPress = false;
  });

  window.addEventListener("dragenter", (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    dragDepth += 1;
    els.dropOverlay.hidden = false;
  });

  window.addEventListener("dragover", (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  });

  window.addEventListener("dragleave", (event) => {
    if (els.dropOverlay.hidden) return;
    event.preventDefault();
    dragDepth = Math.max(0, dragDepth - 1);
    if (!dragDepth) els.dropOverlay.hidden = true;
  });

  window.addEventListener("drop", async (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    dragDepth = 0;
    els.dropOverlay.hidden = true;
    const files = Array.from(event.dataTransfer.files || []);
    if (files.length) {
      await handleIncomingFiles(files);
    } else {
      const text = event.dataTransfer.getData("text/plain");
      if (text && text.trim().length > 80) {
        navigate("#/import");
        await nextFrame();
        state.ocr.text = cleanOcrText(text);
        state.ocr.title = inferTitle(state.ocr.text);
        state.ocr.status = "recognized";
        state.ocr.progress = 100;
        state.ocr.message = "拖入的文字已读入。";
        renderImport();
      }
    }
  });

  document.addEventListener("paste", async (event) => {
    const files = Array.from(event.clipboardData?.files || []).filter((file) => /^image\//.test(file.type));
    if (files.length) {
      event.preventDefault();
      await handleIncomingFiles(files);
      return;
    }
    if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
    const text = event.clipboardData?.getData("text/plain");
    if (text && text.trim().length > 120 && state.view !== "reading") {
      event.preventDefault();
      navigate("#/import");
      await nextFrame();
      state.ocr.text = cleanOcrText(text);
      state.ocr.title = inferTitle(state.ocr.text);
      state.ocr.status = "recognized";
      state.ocr.progress = 100;
      state.ocr.message = "粘贴的文字已读入。";
      renderImport();
    }
  });
}

function hasFiles(event) {
  return Array.from(event.dataTransfer?.types || []).includes("Files");
}

function truncate(value, length) {
  const text = String(value || "");
  return text.length > length ? `${text.slice(0, length - 1)}…` : text;
}

function nextFrame() {
  return new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

window.addEventListener("beforeunload", () => {
  for (const item of state.ocr.files) {
    if (item.url) URL.revokeObjectURL(item.url);
  }
});

function markAppReady() {
  document.documentElement.dataset.appReady = "true";
  window.dispatchEvent(new Event("eleven:ready"));
}

init()
  .then(markAppReady)
  .catch((error) => {
    console.error("init:failed", error?.stack || error);
    markAppReady();
  });




