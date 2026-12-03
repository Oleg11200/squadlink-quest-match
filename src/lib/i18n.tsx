import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type LanguageCode =
  | "ru"
  | "en"
  | "de"
  | "es"
  | "fr"
  | "pt"
  | "pl"
  | "tr"
  | "uk"
  | "it"
  | "ja"
  | "ko"
  | "zh";

export type LanguageOption = {
  code: LanguageCode;
  label: string;
  flag: string;
};

export const APP_LANGUAGES: LanguageOption[] = [
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "ru", label: "Русский", flag: "🇷🇺" },
  { code: "de", label: "Deutsch", flag: "🇩🇪" },
  { code: "es", label: "Español", flag: "🇪🇸" },
  { code: "fr", label: "Français", flag: "🇫🇷" },
  { code: "pt", label: "Português", flag: "🇧🇷" },
  { code: "pl", label: "Polski", flag: "🇵🇱" },
  { code: "tr", label: "Türkçe", flag: "🇹🇷" },
  { code: "uk", label: "Українська", flag: "🇺🇦" },
  { code: "it", label: "Italiano", flag: "🇮🇹" },
  { code: "ja", label: "日本語", flag: "🇯🇵" },
  { code: "ko", label: "한국어", flag: "🇰🇷" },
  { code: "zh", label: "中文", flag: "🇨🇳" },
];

type TranslationKeys = {
  nav_discover: string;
  nav_live: string;
  nav_news: string;
  nav_matches: string;
  nav_profile: string;
  profile_title: string;
  profile_sign_out: string;
  profile_save: string;
  profile_saved: string;
  profile_app_lang: string;
  live_title: string;
  live_subtitle: string;
  live_go_live: string;
  live_upload_clip: string;
  live_tab_streams: string;
  live_tab_clips: string;
  live_team_up: string;
  news_title: string;
  news_subtitle: string;
  news_all: string;
  news_release: string;
  news_dlc: string;
  news_patch: string;
};

const TRANSLATIONS: Record<LanguageCode, TranslationKeys> = {
  ru: {
    nav_discover: "Поиск",
    nav_live: "Эфиры",
    nav_news: "Новости",
    nav_matches: "Чаты",
    nav_profile: "Профиль",
    profile_title: "Твой профиль",
    profile_sign_out: "Выйти",
    profile_save: "Сохранить профиль",
    profile_saved: "Профиль сохранён",
    profile_app_lang: "Язык интерфейса",
    live_title: "ЭФИРЫ & КЛИПЫ",
    live_subtitle: "Стримы игроков и лучшие моменты",
    live_go_live: "В эфир",
    live_upload_clip: "Клип",
    live_tab_streams: "Прямые эфиры",
    live_tab_clips: "Игровые клипы",
    live_team_up: "Team Up",
    news_title: "ИНФО-ПУЛЬС",
    news_subtitle: "Свежие релизы, DLC и обновления для сквада",
    news_all: "Все",
    news_release: "Релиз",
    news_dlc: "DLC",
    news_patch: "Патч",
  },
  en: {
    nav_discover: "Discover",
    nav_live: "Live",
    nav_news: "News",
    nav_matches: "Matches",
    nav_profile: "Profile",
    profile_title: "Your profile",
    profile_sign_out: "Sign out",
    profile_save: "Save profile",
    profile_saved: "Profile saved",
    profile_app_lang: "App language",
    live_title: "LIVE & CLIPS",
    live_subtitle: "Player streams & best highlights",
    live_go_live: "Go Live",
    live_upload_clip: "Clip",
    live_tab_streams: "Live Streams",
    live_tab_clips: "Game Clips",
    live_team_up: "Team Up",
    news_title: "INFO PULSE",
    news_subtitle: "New releases, DLCs & squad updates",
    news_all: "All",
    news_release: "Release",
    news_dlc: "DLC",
    news_patch: "Patch",
  },
  de: {
    nav_discover: "Entdecken",
    nav_live: "Live",
    nav_news: "News",
    nav_matches: "Chats",
    nav_profile: "Profil",
    profile_title: "Dein Profil",
    profile_sign_out: "Abmelden",
    profile_save: "Profil speichern",
    profile_saved: "Profil gespeichert",
    profile_app_lang: "App-Sprache",
    live_title: "LIVE & CLIPS",
    live_subtitle: "Spieler-Streams & beste Highlights",
    live_go_live: "Live gehen",
    live_upload_clip: "Clip",
    live_tab_streams: "Livestreams",
    live_tab_clips: "Game-Clips",
    live_team_up: "Team Up",
    news_title: "INFO-PULS",
    news_subtitle: "Neue Releases, DLCs & Squad-Updates",
    news_all: "Alle",
    news_release: "Release",
    news_dlc: "DLC",
    news_patch: "Patch",
  },
  es: {
    nav_discover: "Explorar",
    nav_live: "En vivo",
    nav_news: "Noticias",
    nav_matches: "Chats",
    nav_profile: "Perfil",
    profile_title: "Tu perfil",
    profile_sign_out: "Salir",
    profile_save: "Guardar perfil",
    profile_saved: "Perfil guardado",
    profile_app_lang: "Idioma de la app",
    live_title: "EN VIVO Y CLIPS",
    live_subtitle: "Directos y mejores jugadas",
    live_go_live: "Transmitir",
    live_upload_clip: "Clip",
    live_tab_streams: "Directos",
    live_tab_clips: "Clips",
    live_team_up: "Team Up",
    news_title: "PULSO GAMER",
    news_subtitle: "Nuevos lanzamientos, DLC y parches",
    news_all: "Todo",
    news_release: "Lanzamiento",
    news_dlc: "DLC",
    news_patch: "Parche",
  },
  fr: {
    nav_discover: "Découvrir",
    nav_live: "Live",
    nav_news: "Actus",
    nav_matches: "Matchs",
    nav_profile: "Profil",
    profile_title: "Ton profil",
    profile_sign_out: "Déconnexion",
    profile_save: "Enregistrer",
    profile_saved: "Profil enregistré",
    profile_app_lang: "Langue de l'app",
    live_title: "LIVE & CLIPS",
    live_subtitle: "Streams et meilleurs moments",
    live_go_live: "Lancer un live",
    live_upload_clip: "Clip",
    live_tab_streams: "Streams en direct",
    live_tab_clips: "Clips",
    live_team_up: "Team Up",
    news_title: "ACTU GAMING",
    news_subtitle: "Nouvelles sorties, DLC et mises à jour",
    news_all: "Tout",
    news_release: "Sortie",
    news_dlc: "DLC",
    news_patch: "Patch",
  },
  pt: {
    nav_discover: "Descobrir",
    nav_live: "Ao vivo",
    nav_news: "Notícias",
    nav_matches: "Matches",
    nav_profile: "Perfil",
    profile_title: "Seu perfil",
    profile_sign_out: "Sair",
    profile_save: "Salvar perfil",
    profile_saved: "Perfil salvo",
    profile_app_lang: "Idioma do app",
    live_title: "AO VIVO & CLIPES",
    live_subtitle: "Lives e melhores jogadas",
    live_go_live: "Ao vivo",
    live_upload_clip: "Clipe",
    live_tab_streams: "Transmissões",
    live_tab_clips: "Clipes",
    live_team_up: "Team Up",
    news_title: "PULSO GAMER",
    news_subtitle: "Lançamentos, DLCs e atualizações",
    news_all: "Todos",
    news_release: "Lançamento",
    news_dlc: "DLC",
    news_patch: "Patch",
  },
  pl: {
    nav_discover: "Odkrywaj",
    nav_live: "Na żywo",
    nav_news: "Newsy",
    nav_matches: "Czaty",
    nav_profile: "Profil",
    profile_title: "Twój profil",
    profile_sign_out: "Wyloguj",
    profile_save: "Zapisz profil",
    profile_saved: "Profil zapisany",
    profile_app_lang: "Język aplikacji",
    live_title: "LIVE & KLIPY",
    live_subtitle: "Streamy graczy i najlepsze akcje",
    live_go_live: "Startuj live",
    live_upload_clip: "Klip",
    live_tab_streams: "Transmisje",
    live_tab_clips: "Klipy",
    live_team_up: "Team Up",
    news_title: "INFO PULS",
    news_subtitle: "Nowe premiery, DLC i aktualizacje",
    news_all: "Wszystkie",
    news_release: "Premiera",
    news_dlc: "DLC",
    news_patch: "Patch",
  },
  tr: {
    nav_discover: "Keşfet",
    nav_live: "Canlı",
    nav_news: "Haberler",
    nav_matches: "Sohbet",
    nav_profile: "Profil",
    profile_title: "Profilin",
    profile_sign_out: "Çıkış yap",
    profile_save: "Profili kaydet",
    profile_saved: "Profil kaydedildi",
    profile_app_lang: "Uygulama dili",
    live_title: "CANLI & KLİPLER",
    live_subtitle: "Yayınlar ve en iyi anlar",
    live_go_live: "Yayın aç",
    live_upload_clip: "Klip",
    live_tab_streams: "Canlı Yayınlar",
    live_tab_clips: "Oyun Klipleri",
    live_team_up: "Team Up",
    news_title: "OYUN NABZI",
    news_subtitle: "Yeni oyunlar, DLC ve güncellemeler",
    news_all: "Tümü",
    news_release: "Çıkış",
    news_dlc: "DLC",
    news_patch: "Yama",
  },
  uk: {
    nav_discover: "Пошук",
    nav_live: "Ефіри",
    nav_news: "Новини",
    nav_matches: "Чати",
    nav_profile: "Профіль",
    profile_title: "Твій профіль",
    profile_sign_out: "Вийти",
    profile_save: "Зберегти профіль",
    profile_saved: "Профіль збережено",
    profile_app_lang: "Мова інтерфейсу",
    live_title: "ЕФІРИ & КЛІПИ",
    live_subtitle: "Стріми гравців та найкращі моменти",
    live_go_live: "В ефір",
    live_upload_clip: "Кліп",
    live_tab_streams: "Прямі ефіри",
    live_tab_clips: "Ігрові кліпи",
    live_team_up: "Team Up",
    news_title: "ІНФО-ПУЛЬС",
    news_subtitle: "Свіжі релізи, DLC та оновлення",
    news_all: "Усі",
    news_release: "Реліз",
    news_dlc: "DLC",
    news_patch: "Патч",
  },
  it: {
    nav_discover: "Scopri",
    nav_live: "Live",
    nav_news: "Notizie",
    nav_matches: "Chat",
    nav_profile: "Profilo",
    profile_title: "Il tuo profilo",
    profile_sign_out: "Esci",
    profile_save: "Salva profilo",
    profile_saved: "Profilo salvato",
    profile_app_lang: "Lingua app",
    live_title: "LIVE & CLIP",
    live_subtitle: "Dirette e migliori momenti",
    live_go_live: "Vai in diretta",
    live_upload_clip: "Clip",
    live_tab_streams: "Dirette",
    live_tab_clips: "Clip",
    live_team_up: "Team Up",
    news_title: "INFO PULSE",
    news_subtitle: "Nuove uscite, DLC e aggiornamenti",
    news_all: "Tutte",
    news_release: "Uscita",
    news_dlc: "DLC",
    news_patch: "Patch",
  },
  ja: {
    nav_discover: "探す",
    nav_live: "ライブ",
    nav_news: "ニュース",
    nav_matches: "チャット",
    nav_profile: "プロフィール",
    profile_title: "プロフィール",
    profile_sign_out: "ログアウト",
    profile_save: "保存する",
    profile_saved: "保存しました",
    profile_app_lang: "表示言語",
    live_title: "ライブ & クリップ",
    live_subtitle: "配信とハイライト動画",
    live_go_live: "配信開始",
    live_upload_clip: "投稿",
    live_tab_streams: "ライブ配信",
    live_tab_clips: "クリップ",
    live_team_up: "Team Up",
    news_title: "ゲームニュース",
    news_subtitle: "新作リリース・DLC・アップデート情報",
    news_all: "すべて",
    news_release: "新作",
    news_dlc: "DLC",
    news_patch: "パッチ",
  },
  ko: {
    nav_discover: "탐색",
    nav_live: "라이브",
    nav_news: "뉴스",
    nav_matches: "채팅",
    nav_profile: "프로필",
    profile_title: "내 프로필",
    profile_sign_out: "로그아웃",
    profile_save: "프로필 저장",
    profile_saved: "저장되었습니다",
    profile_app_lang: "앱 언어",
    live_title: "라이브 & 클립",
    live_subtitle: "실시간 방송 및 하이라이트",
    live_go_live: "방송 시작",
    live_upload_clip: "클립",
    live_tab_streams: "라이브 방송",
    live_tab_clips: "게임 클립",
    live_team_up: "Team Up",
    news_title: "게임 펄스",
    news_subtitle: "신작 출시, DLC 및 패치 소식",
    news_all: "전체",
    news_release: "출시",
    news_dlc: "DLC",
    news_patch: "패치",
  },
  zh: {
    nav_discover: "发现",
    nav_live: "直播",
    nav_news: "资讯",
    nav_matches: "聊天",
    nav_profile: "我的",
    profile_title: "个人资料",
    profile_sign_out: "退出登录",
    profile_save: "保存资料",
    profile_saved: "资料已保存",
    profile_app_lang: "界面语言",
    live_title: "直播与短视频",
    live_subtitle: "玩家直播与高光时刻",
    live_go_live: "开播",
    live_upload_clip: "发视频",
    live_tab_streams: "正在直播",
    live_tab_clips: "游戏短视频",
    live_team_up: "Team Up",
    news_title: "游戏快讯",
    news_subtitle: "新游发布、DLC与版本更新",
    news_all: "全部",
    news_release: "新游",
    news_dlc: "DLC",
    news_patch: "更新",
  },
};

const STORAGE_KEY = "squadlink_app_lang";

type I18nContextType = {
  lang: LanguageCode;
  setLang: (lang: LanguageCode) => void;
  t: (key: keyof TranslationKeys) => string;
};

const I18nContext = createContext<I18nContextType | null>(null);

function detectInitialLang(): LanguageCode {
  if (typeof window === "undefined") return "en";
  const saved = window.localStorage.getItem(STORAGE_KEY) as LanguageCode | null;
  if (saved && saved in TRANSLATIONS) return saved;
  const browserLang = window.navigator.language.slice(0, 2).toLowerCase() as LanguageCode;
  return browserLang in TRANSLATIONS ? browserLang : "en";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState(detectInitialLang);

  const setLang = (newLang: LanguageCode) => {
    setLangState(newLang);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, newLang);
    }
  };

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const t = (key: keyof TranslationKeys): string => {
    return TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.en[key] ?? key;
  };

  return <I18nContext.Provider value={{ lang, setLang, t }}>{children}</I18nContext.Provider>;
}

export function useTranslation() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    return {
      lang: "en" as LanguageCode,
      setLang: () => {},
      t: (key: keyof TranslationKeys) => TRANSLATIONS.en[key] ?? key,
    };
  }
  return ctx;
}
