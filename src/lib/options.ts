/** Every language players can pick, in alphabetical order. */
export const LANGUAGES: string[] = [
  "Abkhazian", "Afar", "Afrikaans", "Akan", "Albanian", "Amharic", "Arabic", "Aragonese",
  "Armenian", "Assamese", "Avaric", "Aymara", "Azerbaijani", "Bambara", "Bangla", "Bashkir",
  "Basque", "Belarusian", "Bislama", "Bosnian", "Breton", "Bulgarian", "Burmese", "Cantonese",
  "Catalan", "Cebuano", "Chamorro", "Chechen", "Chinese", "Chuvash", "Cornish", "Corsican",
  "Cree", "Croatian", "Czech", "Danish", "Divehi", "Dutch", "Dzongkha", "English", "Esperanto",
  "Estonian", "Ewe", "Faroese", "Fijian", "Filipino", "Finnish", "French", "Fula", "Galician",
  "Ganda", "Georgian", "German", "Greek", "Guarani", "Gujarati", "Haitian Creole", "Hausa",
  "Hawaiian", "Hebrew", "Herero", "Hindi", "Hiri Motu", "Hmong", "Hungarian", "Icelandic",
  "Ido", "Igbo", "Indonesian", "Interlingua", "Inuktitut", "Inupiaq", "Irish", "Italian",
  "Japanese", "Javanese", "Kalaallisut", "Kannada", "Kanuri", "Kashmiri", "Kazakh", "Khmer",
  "Kikuyu", "Kinyarwanda", "Komi", "Kongo", "Korean", "Kuanyama", "Kurdish", "Kyrgyz", "Lao",
  "Latin", "Latvian", "Limburgish", "Lingala", "Lithuanian", "Luba-Katanga", "Luxembourgish",
  "Macedonian", "Malagasy", "Malay", "Malayalam", "Maltese", "Manx", "Māori", "Marathi",
  "Marshallese", "Mongolian", "Nauru", "Navajo", "Ndonga", "Nepali", "North Ndebele",
  "Northern Sami", "Norwegian", "Norwegian Bokmål", "Norwegian Nynorsk", "Nyanja", "Occitan",
  "Odia", "Ojibwa", "Oromo", "Ossetic", "Pali", "Pashto", "Persian", "Polish", "Portuguese",
  "Punjabi", "Quechua", "Romanian", "Romansh", "Rundi", "Russian", "Samoan", "Sango",
  "Sanskrit", "Sardinian", "Scottish Gaelic", "Serbian", "Shona", "Sichuan Yi", "Sindhi",
  "Sinhala", "Slovak", "Slovenian", "Somali", "South Ndebele", "Southern Sotho", "Spanish",
  "Sundanese", "Swahili", "Swati", "Swedish", "Tahitian", "Tajik", "Tamil", "Tatar", "Telugu",
  "Thai", "Tibetan", "Tigrinya", "Tongan", "Tsonga", "Tswana", "Turkish", "Turkmen",
  "Ukrainian", "Urdu", "Uyghur", "Uzbek", "Venda", "Vietnamese", "Volapük", "Walloon", "Welsh",
  "Western Frisian", "Wolof", "Xhosa", "Yiddish", "Yoruba", "Zhuang", "Zulu",
];

/** Shown first in the picker, before the player searches. */
export const COMMON_LANGUAGES = [
  "English", "Spanish", "Portuguese", "French", "German", "Russian", "Ukrainian", "Polish",
  "Turkish", "Arabic", "Hindi", "Chinese", "Japanese", "Korean", "Indonesian", "Italian",
];

export const REGIONS = [
  "North America", "South America", "Europe", "Middle East", "Africa", "Asia", "Oceania",
] as const;

export type Option = { value: string; label: string };

export const PLATFORMS: Option[] = [
  { value: "pc", label: "PC" },
  { value: "mobile", label: "Mobile" },
  { value: "console", label: "Console" },
  { value: "crossplay", label: "Crossplay" },
];

export const MIC_OPTIONS: Option[] = [
  { value: "mic_on", label: "Mic On" },
  { value: "no_mic", label: "Chill No Mic" },
];

export const PLAY_STYLES: Option[] = [
  { value: "competitive", label: "Competitive" },
  { value: "casual", label: "Casual" },
  { value: "fun", label: "Fun" },
];

export const POPULAR_GAMES = [
  "Valorant", "Counter-Strike 2", "League of Legends", "Fortnite", "Apex Legends",
  "Call of Duty: Warzone", "Minecraft", "Dota 2", "Overwatch 2", "Rocket League",
  "PUBG Mobile", "Mobile Legends", "Genshin Impact", "EA Sports FC", "Rainbow Six Siege",
  "Roblox", "Among Us", "Brawl Stars", "Destiny 2", "Escape from Tarkov",
];

export const MAX_GAMES = 20;
export const MAX_GAME_TAG_LENGTH = 40;

export function labelFor(options: Option[], value: string): string {
  return options.find((o) => o.value === value)?.label ?? value;
}

/** Cleans a typed game name: trims, collapses spaces, caps the length. */
export function normalizeGameTag(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().slice(0, MAX_GAME_TAG_LENGTH).trim();
}

/**
 * Adds a game tag to a list. Any name is allowed; a name matching a popular game takes that
 * game's spelling, duplicates (ignoring case) are dropped, and the list stops at MAX_GAMES.
 */
export function addGameTag(list: string[], raw: string): string[] {
  const cleaned = normalizeGameTag(raw);
  if (!cleaned) return list;
  const lower = cleaned.toLowerCase();
  if (list.some((g) => g.toLowerCase() === lower)) return list;
  if (list.length >= MAX_GAMES) return list;
  const canonical = POPULAR_GAMES.find((g) => g.toLowerCase() === lower) ?? cleaned;
  return [...list, canonical];
}

export function removeGameTag(list: string[], tag: string): string[] {
  const lower = tag.toLowerCase();
  return list.filter((g) => g.toLowerCase() !== lower);
}
