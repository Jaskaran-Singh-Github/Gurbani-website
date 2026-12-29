"use strict";

const API_ROOT = "https://api.banidb.com/v2";
const SGGS_MAX_ANG = 1430;
const NITNEM = [
  { id: 2, name: "Japji Sahib", period: "Morning" },
  { id: 4, name: "Jaap Sahib", period: "Morning" },
  { id: 6, name: "Tav-Prasad Savaiye", period: "Morning" },
  { id: 9, name: "Benti Chaupai Sahib", period: "Morning" },
  { id: 10, name: "Anand Sahib", period: "Morning" },
  { id: 21, name: "Rehras Sahib", period: "Evening" },
  { id: 23, name: "Sohila Sahib", period: "Night" }
];
const GURDAS_VAAR = Array.from({ length: 41 }, (_, index) => {
  const number = index + 1;
  return {
    id: `gurdas-vaar-${number}`,
    name: `Vaar ${number}`,
    punjabi: `ਵਾਰ ${punjabiDigits(number)}`
  };
});
const SGPC_CHANNEL_URL = "https://www.youtube.com/c/SGPCAmritsar-official";
const SGPC_LIVE_URL = "https://www.youtube.com/channel/UCYn6UEtQ771a_OWSiNBoG8w/live";
const SGPC_STREAMS_URL = "https://www.youtube.com/channel/UCYn6UEtQ771a_OWSiNBoG8w/streams";
const GURMUKHI_KEY_ROWS = [
  ["ੳ", "ਅ", "ੲ", "ਸ", "ਹ", "ਕ", "ਖ", "ਗ", "ਘ", "ਙ"],
  ["ਚ", "ਛ", "ਜ", "ਝ", "ਞ", "ਟ", "ਠ", "ਡ", "ਢ", "ਣ"],
  ["ਤ", "ਥ", "ਦ", "ਧ", "ਨ", "ਪ", "ਫ", "ਬ", "ਭ", "ਮ"],
  ["ਯ", "ਰ", "ਲ", "ਵ", "ੜ"]
];
const GURMUKHI_MARK_ROWS = [
  ["ਾ", "ਿ", "ੀ", "ੁ", "ੂ", "ੇ", "ੈ", "ੋ", "ੌ", "੍"],
  ["ਂ", "ੰ", "ੱ", "੃", "੄", "ੵ", "।", "॥", "ੴ"]
];
const GURMUKHI_AKHAR = new Set(GURMUKHI_KEY_ROWS.flat());

const app = document.querySelector("#app");
const navButtons = [...document.querySelectorAll(".nav-link")];
const state = {
  view: "home",
  catalog: [],
  gurdasData: null,
  current: null,
  readerIndex: 0,
  readerObserver: null,
  readerControlUpdate: null,
  readerFavoriteUpdate: null,
  searchQuery: "",
  searchScope: "G",
  readerSize: Number(localStorage.getItem("gurbani-reader-size")) || 25,
  bookmarks: readBookmarks(),
  favorites: readStoredArray("gurbani-favorites"),
  importedBanis: [],
  importedAngs: {},
  availableRecord: null,
  translation: localStorage.getItem("gurbani-translation") || "pa",
  lineSpacing: Number(localStorage.getItem("gurbani-line-spacing")) || 1.95,
  uiLanguage: localStorage.getItem("gurbani-ui-language") || "pa",
  audioAutoplay: localStorage.getItem("gurbani-audio-autoplay") === "true",
  catalogError: "",
  searchRequest: 0,
  loading: false
};
const audioState = { tracks: [], currentIndex: -1 };

const PA_TRANSLATIONS = {
  "Skip to content": "ਸਮੱਗਰੀ 'ਤੇ ਜਾਓ",
  "Gurbani home": "ਗੁਰਬਾਣੀ ਮੁੱਖ ਪੰਨਾ",
  "Search Gurbani, Bani, Paath": "ਗੁਰਬਾਣੀ, ਬਾਣੀ ਅਤੇ ਪਾਠ ਖੋਜੋ",
  "Search": "ਖੋਜੋ",
  "Main navigation": "ਮੁੱਖ ਨੇਵੀਗੇਸ਼ਨ",
  "Peace · Reflection · Daily Paath": "ਸ਼ਾਂਤੀ · ਵਿਚਾਰ · ਰੋਜ਼ਾਨਾ ਪਾਠ",
  "Reading controls": "ਪਾਠ ਕੰਟਰੋਲ",
  "Gurmukhi text size": "ਗੁਰਮੁਖੀ ਲਿਖਤ ਦਾ ਆਕਾਰ",
  "Decrease text size": "ਲਿਖਤ ਛੋਟੀ ਕਰੋ",
  "Reset text size": "ਲਿਖਤ ਦਾ ਆਕਾਰ ਮੁੜ ਸੈੱਟ ਕਰੋ",
  "Increase text size": "ਲਿਖਤ ਵੱਡੀ ਕਰੋ",
  "Switch to light mode": "ਹਲਕੇ ਰੰਗਾਂ ਵਾਲਾ ਮੋਡ ਚਾਲੂ ਕਰੋ",
  "Switch to dark mode": "ਗੂੜ੍ਹੇ ਰੰਗਾਂ ਵਾਲਾ ਮੋਡ ਚਾਲੂ ਕਰੋ",
  "Light mode": "ਹਲਕਾ ਮੋਡ",
  "Dark mode": "ਗੂੜ੍ਹਾ ਮੋਡ",
  "Light": "ਹਲਕਾ",
  "Dark": "ਗੂੜ੍ਹਾ",
  "Home": "ਮੁੱਖ ਪੰਨਾ",
  "Gurbani Sahib | A peaceful place to read": "ਗੁਰਬਾਣੀ ਸਾਹਿਬ | ਸ਼ਾਂਤੀ ਨਾਲ ਪਾਠ ਕਰਨ ਦੀ ਥਾਂ",
  "You appear to be offline; no cached text is available.": "ਤੁਸੀਂ ਆਫ਼ਲਾਈਨ ਲੱਗਦੇ ਹੋ; ਸੰਭਾਲਿਆ ਹੋਇਆ ਪਾਠ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।",
  "Check your connection and try again.": "ਆਪਣਾ ਇੰਟਰਨੈੱਟ ਕਨੈਕਸ਼ਨ ਜਾਂਚੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
  "Ang number (1–1430)": "ਅੰਗ ਨੰਬਰ (੧–੧੪੩੦)",
  "Next Ang →": "ਅਗਲਾ ਅੰਗ →",
  "← Previous Ang": "← ਪਿਛਲਾ ਅੰਗ",
  "Darbar Sahib Live Kirtan": "ਦਰਬਾਰ ਸਾਹਿਬ ਦਾ ਸਿੱਧਾ ਕੀਰਤਨ",
  "Local track; reselect its file after refresh": "ਸਥਾਨਕ ਟਰੈਕ; ਪੰਨਾ ਮੁੜ ਖੋਲ੍ਹਣ ਤੋਂ ਬਾਅਦ ਫ਼ਾਈਲ ਦੁਬਾਰਾ ਚੁਣੋ",
  "Daily Hukamnama": "ਰੋਜ਼ਾਨਾ ਹੁਕਮਨਾਮਾ",
  "Enter an Ang number from 1 to 1430.": "੧ ਤੋਂ ੧੪੩੦ ਤੱਕ ਕੋਈ ਅੰਗ ਨੰਬਰ ਦਾਖ਼ਲ ਕਰੋ।",
  "The JSON must include a source name in its top-level `source` field.": "JSON ਵਿੱਚ ਸਿਖਰਲੇ `source` ਖੇਤਰ ਵਿੱਚ ਸਰੋਤ ਦਾ ਨਾਮ ਹੋਣਾ ਲਾਜ਼ਮੀ ਹੈ।",
  "No Banis or Angs were found. See the import format in the README.": "ਕੋਈ ਬਾਣੀ ਜਾਂ ਅੰਗ ਨਹੀਂ ਮਿਲਿਆ। README ਵਿੱਚ ਆਯਾਤ ਕਰਨ ਦਾ ਫਾਰਮੈਟ ਵੇਖੋ।",
  "This Bani did not include readable verses.": "ਇਸ ਬਾਣੀ ਵਿੱਚ ਪੜ੍ਹਨਯੋਗ ਤੁਕਾਂ ਨਹੀਂ ਹਨ।",
  "The complete Shabad was not returned.": "ਪੂਰਾ ਸ਼ਬਦ ਪ੍ਰਾਪਤ ਨਹੀਂ ਹੋਇਆ।",
  "Sharing is unavailable. You can copy the verse instead.": "ਸਾਂਝਾ ਕਰਨ ਦੀ ਸਹੂਲਤ ਉਪਲਬਧ ਨਹੀਂ। ਤੁਸੀਂ ਇਸ ਦੀ ਬਜਾਏ ਤੁਕ ਕਾਪੀ ਕਰ ਸਕਦੇ ਹੋ।",
  "This imported text is not loaded. Re-import its verified JSON file to open it.": "ਇਹ ਆਯਾਤ ਕੀਤਾ ਪਾਠ ਲੋਡ ਨਹੀਂ ਹੈ। ਇਸ ਨੂੰ ਖੋਲ੍ਹਣ ਲਈ ਇਸ ਦੀ ਪ੍ਰਮਾਣਿਤ JSON ਫ਼ਾਈਲ ਦੁਬਾਰਾ ਆਯਾਤ ਕਰੋ।",
  "No Hukamnama was returned for that date.": "ਉਸ ਤਾਰੀਖ਼ ਲਈ ਕੋਈ ਹੁਕਮਨਾਮਾ ਪ੍ਰਾਪਤ ਨਹੀਂ ਹੋਇਆ।",
  "This Ang did not include readable verses.": "ਇਸ ਅੰਗ ਵਿੱਚ ਪੜ੍ਹਨਯੋਗ ਤੁਕਾਂ ਨਹੀਂ ਹਨ।",
  "੩੫ ਅੱਖਰ · 35 Gurmukhi Akhar": "੩੫ ਗੁਰਮੁਖੀ ਅੱਖਰ",
  "ਮਾਤਰਾਂ ਅਤੇ ਨਿਸ਼ਾਨ · Matras and signs": "ਮਾਤਰਾਂ ਅਤੇ ਨਿਸ਼ਾਨ",
  "The Gurmukhi letters": "ਗੁਰਮੁਖੀ ਦੇ ਅੱਖਰ",
  "Vowel signs": "ਲਗਾਂ-ਮਾਤਰਾਂ",
  "Insert": "ਪਾਓ",
  "Hide Gurmukhi keyboard": "ਗੁਰਮੁਖੀ ਕੀਬੋਰਡ ਲੁਕਾਓ",
  "Next Ang": "ਅਗਲਾ ਅੰਗ",
  "Imported text ·": "ਆਯਾਤ ਕੀਤਾ ਪਾਠ ·",
  "Connecting to the Gurbani library": "ਗੁਰਬਾਣੀ ਲਾਇਬ੍ਰੇਰੀ ਨਾਲ ਜੁੜ ਰਹੇ ਹਾਂ",
  "Sources & credits": "ਸਰੋਤ ਅਤੇ ਸਿਹਰੇ",
  "Gurbani data terms ↗": "ਗੁਰਬਾਣੀ ਡਾਟਾ ਦੀਆਂ ਸ਼ਰਤਾਂ ↗",
  "Hero photo: Rupeshsarkar, CC BY-SA 4.0 ↗": "ਮੁੱਖ ਤਸਵੀਰ: Rupeshsarkar, CC BY-SA 4.0 ↗",
  "Verified text from GurbaniDB or imported from your own source.": "ਪ੍ਰਮਾਣਿਤ ਪਾਠ GurbaniDB ਤੋਂ ਜਾਂ ਤੁਹਾਡੇ ਆਪਣੇ ਸਰੋਤ ਤੋਂ ਆਯਾਤ ਕੀਤਾ ਗਿਆ ਹੈ।",
  "Your local time": "ਤੁਹਾਡਾ ਸਥਾਨਕ ਸਮਾਂ",
  "Current local time": "ਮੌਜੂਦਾ ਸਥਾਨਕ ਸਮਾਂ",
  "Nitnem Sahib": "ਨਿਤਨੇਮ ਸਾਹਿਬ",
  "Japji Sahib": "ਜਪੁਜੀ ਸਾਹਿਬ",
  "Jaap Sahib": "ਜਾਪੁ ਸਾਹਿਬ",
  "Tav-Prasad Savaiye": "ਤ੍ਵ ਪ੍ਰਸਾਦਿ ਸਵੱਯੇ",
  "Benti Chaupai Sahib": "ਬੇਨਤੀ ਚੌਪਈ ਸਾਹਿਬ",
  "Anand Sahib": "ਅਨੰਦ ਸਾਹਿਬ",
  "Rehras Sahib": "ਰਹਰਾਸਿ ਸਾਹਿਬ",
  "Sohila Sahib": "ਸੋਹਿਲਾ ਸਾਹਿਬ",
  "Read Japji Sahib": "ਜਪੁਜੀ ਸਾਹਿਬ ਪੜ੍ਹੋ",
  "Read Jaap Sahib": "ਜਾਪੁ ਸਾਹਿਬ ਪੜ੍ਹੋ",
  "Read Tav-Prasad Savaiye": "ਤ੍ਵ ਪ੍ਰਸਾਦਿ ਸਵੱਯੇ ਪੜ੍ਹੋ",
  "Read Benti Chaupai Sahib": "ਬੇਨਤੀ ਚੌਪਈ ਸਾਹਿਬ ਪੜ੍ਹੋ",
  "Read Anand Sahib": "ਅਨੰਦ ਸਾਹਿਬ ਪੜ੍ਹੋ",
  "Read Rehras Sahib": "ਰਹਰਾਸਿ ਸਾਹਿਬ ਪੜ੍ਹੋ",
  "Read Sohila Sahib": "ਸੋਹਿਲਾ ਸਾਹਿਬ ਪੜ੍ਹੋ",
  "Gurbani library": "ਗੁਰਬਾਣੀ ਲਾਇਬ੍ਰੇਰੀ",
  "The daily prayers": "ਰੋਜ਼ਾਨਾ ਦੇ ਪਾਠ",
  "Explore other Banis from the verified library, or import text from a source you trust.": "ਪ੍ਰਮਾਣਿਤ ਲਾਇਬ੍ਰੇਰੀ ਵਿੱਚੋਂ ਹੋਰ ਬਾਣੀਆਂ ਵੇਖੋ ਜਾਂ ਆਪਣੇ ਭਰੋਸੇਯੋਗ ਸਰੋਤ ਤੋਂ ਪਾਠ ਆਯਾਤ ਕਰੋ।",
  "Bani and Paath": "ਬਾਣੀ ਅਤੇ ਪਾਠ",
  "Dasam Granth Sahib": "ਦਸਮ ਗ੍ਰੰਥ ਸਾਹਿਬ",
  "Dasam Granth Bani": "ਦਸਮ ਗ੍ਰੰਥ ਬਾਣੀ",
  "Bhai Gurdas Ji Vaar": "ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਵਾਰਾਂ",
  "Vaar 1 - Vaar 41": "ਵਾਰ ੧ - ਵਾਰ ੪੧",
  "Verified Bhai Gurdas Ji Vaar text can be loaded from a trusted JSON source.": "ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਦੀਆਂ ਵਾਰਾਂ ਦਾ ਪ੍ਰਮਾਣਿਤ ਪਾਠ ਭਰੋਸੇਯੋਗ JSON ਸਰੋਤ ਤੋਂ ਲੋਡ ਕੀਤਾ ਜਾ ਸਕਦਾ ਹੈ।",
  "Bhai Gurdas Ji Vaar text is not generated or bundled by this website. Import a verified JSON file, using the Vaar title and an edition-specific id.": "ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਵਾਰਾਂ ਦਾ ਪਾਠ ਇਸ ਵੈੱਬਸਾਈਟ ਵੱਲੋਂ ਨਹੀਂ ਬਣਾਇਆ ਜਾਂ ਸ਼ਾਮਲ ਨਹੀਂ ਕੀਤਾ ਗਿਆ। ਵਾਰ ਦਾ ਸਿਰਲੇਖ ਅਤੇ ਸੰਪਾਦਨ-ਵਿਸ਼ੇਸ਼ ID ਵਰਤਦੇ ਹੋਏ ਪ੍ਰਮਾਣਿਤ JSON ਫ਼ਾਈਲ ਆਯਾਤ ਕਰੋ।",
  "41 Vaars": "੪੧ ਵਾਰਾਂ",
  "Import verified text to load an authorized edition.": "ਅਧਿਕਾਰਤ ਸੰਪਾਦਨ ਲੋਡ ਕਰਨ ਲਈ ਪ੍ਰਮਾਣਿਤ ਪਾਠ ਆਯਾਤ ਕਰੋ।",
  "Read Dasam Granth compositions from the verified GurbaniDB library.": "ਪ੍ਰਮਾਣਿਤ GurbaniDB ਲਾਇਬ੍ਰੇਰੀ ਵਿੱਚੋਂ ਦਸਮ ਗ੍ਰੰਥ ਦੀਆਂ ਬਾਣੀਆਂ ਪੜ੍ਹੋ।",
  "Available Dasam Granth Bani": "ਉਪਲਬਧ ਦਸਮ ਗ੍ਰੰਥ ਬਾਣੀਆਂ",
  "Text is provided by GurbaniDB. Verify the source details and edition when importing additional text.": "ਪਾਠ GurbaniDB ਵੱਲੋਂ ਪ੍ਰਦਾਨ ਕੀਤਾ ਗਿਆ ਹੈ। ਹੋਰ ਪਾਠ ਆਯਾਤ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਸਰੋਤ ਅਤੇ ਸੰਪਾਦਨ ਦੀ ਜਾਂਚ ਕਰੋ।",
  "Gurbani Search": "ਗੁਰਬਾਣੀ ਖੋਜ",
  "Gurbani Kirtan": "ਗੁਰਬਾਣੀ ਕੀਰਤਨ",
  "Sri Guru Granth Sahib Ji": "ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ",
  "Ang reader": "ਅੰਗ ਪਾਠ",
  "Commonly recited Banis": "ਆਮ ਪੜ੍ਹੀਆਂ ਜਾਣ ਵਾਲੀਆਂ ਬਾਣੀਆਂ",
  "Available from the connected library": "ਜੁੜੀ ਹੋਈ ਲਾਇਬ੍ਰੇਰੀ ਵਿੱਚ ਉਪਲਬਧ",
  "More Banis": "ਹੋਰ ਬਾਣੀਆਂ",
  "Banis": "ਬਾਣੀਆਂ",
  "Import verified text": "ਪ੍ਰਮਾਣਿਤ ਪਾਠ ਆਯਾਤ ਕਰੋ",
  "Import verified Gurbani JSON file": "ਪ੍ਰਮਾਣਿਤ ਗੁਰਬਾਣੀ JSON ਫ਼ਾਈਲ ਆਯਾਤ ਕਰੋ",
  "No Banis are available in the catalog yet. Import verified text to add a reader.": "ਸੂਚੀ ਵਿੱਚ ਹਾਲੇ ਕੋਈ ਬਾਣੀ ਉਪਲਬਧ ਨਹੀਂ। ਪਾਠਕ ਜੋੜਨ ਲਈ ਪ੍ਰਮਾਣਿਤ ਪਾਠ ਆਯਾਤ ਕਰੋ।",
  "Text is provided by GurbaniDB or imported from a source you trust. Imported verses are shown as supplied and are not independently verified by this site.": "ਪਾਠ GurbaniDB ਵੱਲੋਂ ਦਿੱਤਾ ਗਿਆ ਹੈ ਜਾਂ ਤੁਹਾਡੇ ਭਰੋਸੇਯੋਗ ਸਰੋਤ ਤੋਂ ਆਯਾਤ ਕੀਤਾ ਗਿਆ ਹੈ। ਆਯਾਤ ਕੀਤੀਆਂ ਤੁਕਾਂ ਉਸੇ ਰੂਪ ਵਿੱਚ ਦਿਖਾਈਆਂ ਜਾਂਦੀਆਂ ਹਨ; ਇਸ ਵੈੱਬਸਾਈਟ ਵੱਲੋਂ ਉਨ੍ਹਾਂ ਦੀ ਵੱਖਰੇ ਤੌਰ 'ਤੇ ਜਾਂਚ ਨਹੀਂ ਕੀਤੀ ਜਾਂਦੀ।",
  "Read available GurbaniDB text by Ang. The complete scripture is not stored in this website.": "GurbaniDB 'ਤੇ ਉਪਲਬਧ ਪਾਠ ਅੰਗ ਅਨੁਸਾਰ ਪੜ੍ਹੋ। ਪੂਰਾ ਗ੍ਰੰਥ ਇਸ ਵੈੱਬਸਾਈਟ 'ਤੇ ਸੰਭਾਲਿਆ ਨਹੀਂ ਗਿਆ।",
  "Available Banis": "ਉਪਲਬਧ ਬਾਣੀਆਂ",
  "Browse the GurbaniDB catalog": "GurbaniDB ਦੀ ਸੂਚੀ ਵੇਖੋ",
  "To read offline or use another verified edition, import a JSON file with Ang numbers and source information.": "ਆਫ਼ਲਾਈਨ ਪੜ੍ਹਨ ਜਾਂ ਹੋਰ ਪ੍ਰਮਾਣਿਤ ਸਰੋਤ ਵਰਤਣ ਲਈ ਅੰਗ ਨੰਬਰਾਂ ਅਤੇ ਸਰੋਤ ਦੀ ਜਾਣਕਾਰੀ ਵਾਲੀ JSON ਫ਼ਾਈਲ ਆਯਾਤ ਕਰੋ।",
  "Open Ang": "ਅੰਗ ਖੋਲ੍ਹੋ",
  "Text size controls": "ਲਿਖਤ ਦੇ ਆਕਾਰ ਦੇ ਕੰਟਰੋਲ",
  "Reading progress": "ਪੜ੍ਹਨ ਦੀ ਤਰੱਕੀ",
  "Find text in this Bani": "ਇਸ ਬਾਣੀ ਵਿੱਚ ਲਿਖਤ ਲੱਭੋ",
  "Search within this Bani": "ਇਸ ਬਾਣੀ ਵਿੱਚ ਖੋਜੋ",
  "Find": "ਲੱਭੋ",
  "No match in the text currently available for this Bani.": "ਇਸ ਬਾਣੀ ਦੇ ਮੌਜੂਦਾ ਪਾਠ ਵਿੱਚ ਕੋਈ ਮੇਲ ਨਹੀਂ ਮਿਲਿਆ।",
  "Enter a word to search.": "ਖੋਜਣ ਲਈ ਕੋਈ ਸ਼ਬਦ ਲਿਖੋ।",
  "No readable text is available for this selection.": "ਇਸ ਚੋਣ ਲਈ ਪੜ੍ਹਨਯੋਗ ਪਾਠ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।",
  "Saved verse": "ਸੰਭਾਲੀ ਤੁਕ",
  "★ Saved verse": "★ ਤੁਕ ਸੰਭਾਲੀ ਗਈ",
  "☆ Bookmark verse": "☆ ਤੁਕ ਸੰਭਾਲੋ",
  "★ Ang saved": "★ ਅੰਗ ਸੰਭਾਲਿਆ",
  "☆ Save Ang": "☆ ਅੰਗ ਸੰਭਾਲੋ",
  "★ Favorite": "★ ਮਨਪਸੰਦ",
  "☆ Favorite": "☆ ਮਨਪਸੰਦ",
  "☆ Favorite Bani": "☆ ਬਾਣੀ ਮਨਪਸੰਦ ਕਰੋ",
  "★ Favorite Bani": "★ ਮਨਪਸੰਦ ਬਾਣੀ",
  "★ Saved track": "★ ਟਰੈਕ ਸੰਭਾਲਿਆ",
  "☆ Save track": "☆ ਟਰੈਕ ਸੰਭਾਲੋ",
  "Bookmark verse": "ਤੁਕ ਸੰਭਾਲੋ",
  "Remove bookmark from": "ਤੁਕ ਵਿੱਚੋਂ ਨਿਸ਼ਾਨ ਹਟਾਓ",
  "Ang saved": "ਅੰਗ ਸੰਭਾਲਿਆ",
  "Save Ang": "ਅੰਗ ਸੰਭਾਲੋ",
  "Favorite": "ਮਨਪਸੰਦ",
  "Favorite Bani": "ਬਾਣੀ ਮਨਪਸੰਦ ਕਰੋ",
  "Copy verse": "ਤੁਕ ਕਾਪੀ ਕਰੋ",
  "Share": "ਸਾਂਝਾ ਕਰੋ",
  "Hukamnama home": "ਹੁਕਮਨਾਮਾ ਮੁੱਖ ਪੰਨਾ",
  "Back to list": "ਸੂਚੀ 'ਤੇ ਵਾਪਸ ਜਾਓ",
  "Verse copied.": "ਤੁਕ ਕਾਪੀ ਹੋ ਗਈ।",
  "Clipboard access is unavailable in this browser.": "ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਕਲਿੱਪਬੋਰਡ ਦੀ ਸਹੂਲਤ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।",
  "Gurbani reader": "ਗੁਰਬਾਣੀ ਪਾਠ",
  "Today's Hukamnama": "ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ",
  "Hukamnama archive": "ਹੁਕਮਨਾਮਾ ਪੁਰਾਲੇਖ",
  "Imported text": "ਆਯਾਤ ਕੀਤਾ ਪਾਠ",
  "Listen to and watch the official SGPC Amritsar live stream from Sri Harmandir Sahib, or play authorized recordings from your device.": "ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ ਤੋਂ SGPC ਅੰਮ੍ਰਿਤਸਰ ਦਾ ਅਧਿਕਾਰਤ ਸਿੱਧਾ ਕੀਰਤਨ ਸੁਣੋ ਅਤੇ ਵੇਖੋ, ਜਾਂ ਆਪਣੇ ਡਿਵਾਈਸ ਤੋਂ ਮਨਜ਼ੂਰਸ਼ੁਦਾ ਰਿਕਾਰਡਿੰਗ ਚਲਾਓ।",
  "Official SGPC Amritsar broadcast": "SGPC ਅੰਮ੍ਰਿਤਸਰ ਦਾ ਅਧਿਕਾਰਤ ਪ੍ਰਸਾਰਣ",
  "Live Kirtan audio and video from Sachkhand Sri Harmandir Sahib": "ਸੱਚਖੰਡ ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ ਤੋਂ ਸਿੱਧਾ ਕੀਰਤਨ ਅਤੇ ਵੀਡੀਓ",
  "Open SGPC's Live page to choose its audio-only or video broadcast. YouTube provides the playback and volume controls. Availability follows the broadcast schedule.": "ਆਡੀਓ ਜਾਂ ਵੀਡੀਓ ਪ੍ਰਸਾਰਣ ਚੁਣਨ ਲਈ SGPC ਦਾ ਲਾਈਵ ਪੰਨਾ ਖੋਲ੍ਹੋ। ਚਲਾਉਣ ਅਤੇ ਆਵਾਜ਼ ਦੇ ਕੰਟਰੋਲ YouTube 'ਤੇ ਹਨ। ਪ੍ਰਸਾਰਣ ਸਮਾਂ-ਸੂਚੀ ਅਨੁਸਾਰ ਉਪਲਬਧ ਹੁੰਦਾ ਹੈ।",
  "Live Kirtan audio & video ↗": "ਸਿੱਧਾ ਕੀਰਤਨ ਸੁਣੋ ਅਤੇ ਵੇਖੋ ↗",
  "Browse SGPC live streams ↗": "SGPC ਦੇ ਸਿੱਧੇ ਪ੍ਰਸਾਰਣ ਵੇਖੋ ↗",
  "SGPC Amritsar channel ↗": "SGPC ਅੰਮ੍ਰਿਤਸਰ ਚੈਨਲ ↗",
  "Play your own audio": "ਆਪਣਾ ਆਡੀਓ ਚਲਾਓ",
  "Authorized local recordings": "ਮਨਜ਼ੂਰਸ਼ੁਦਾ ਸਥਾਨਕ ਰਿਕਾਰਡਿੰਗਾਂ",
  "Choose audio files you own or are authorized to use. Track title and Ragi details are taken from the file name unless you add them yourself.": "ਉਹ ਆਡੀਓ ਫ਼ਾਈਲਾਂ ਚੁਣੋ ਜਿਨ੍ਹਾਂ ਦੇ ਤੁਸੀਂ ਮਾਲਕ ਹੋ ਜਾਂ ਜਿਨ੍ਹਾਂ ਨੂੰ ਵਰਤਣ ਦੀ ਇਜਾਜ਼ਤ ਹੈ। ਟਰੈਕ ਦਾ ਨਾਮ ਅਤੇ ਰਾਗੀ ਦੀ ਜਾਣਕਾਰੀ ਫ਼ਾਈਲ ਦੇ ਨਾਮ ਤੋਂ ਲਈ ਜਾਂਦੀ ਹੈ; ਤੁਸੀਂ ਇਹ ਜਾਣਕਾਰੀ ਆਪ ਵੀ ਜੋੜ ਸਕਦੇ ਹੋ।",
  "Add audio files": "ਆਡੀਓ ਫ਼ਾਈਲਾਂ ਜੋੜੋ",
  "Add authorized audio files": "ਮਨਜ਼ੂਰਸ਼ੁਦਾ ਆਡੀਓ ਫ਼ਾਈਲਾਂ ਜੋੜੋ",
  "No audio loaded. Select one or more local audio files to begin.": "ਕੋਈ ਆਡੀਓ ਲੋਡ ਨਹੀਂ ਹੈ। ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਇੱਕ ਜਾਂ ਵੱਧ ਸਥਾਨਕ ਆਡੀਓ ਫ਼ਾਈਲਾਂ ਚੁਣੋ।",
  "Track title": "ਟਰੈਕ ਦਾ ਨਾਮ",
  "Ragi (optional)": "ਰਾਗੀ (ਵਿਕਲਪਿਕ)",
  "Ragi information not provided": "ਰਾਗੀ ਦੀ ਜਾਣਕਾਰੀ ਨਹੀਂ ਦਿੱਤੀ ਗਈ",
  "Previous track": "ਪਿਛਲਾ ਟਰੈਕ",
  "Next track": "ਅਗਲਾ ਟਰੈਕ",
  "Save track": "ਟਰੈਕ ਸੰਭਾਲੋ",
  "Playlist": "ਚਲਾਉਣ ਦੀ ਸੂਚੀ",
  "Playback did not start automatically. Press play to begin.": "ਆਡੀਓ ਆਪਣੇ ਆਪ ਸ਼ੁਰੂ ਨਹੀਂ ਹੋਇਆ। ਚਲਾਉਣ ਲਈ ਪਲੇ ਦਬਾਓ।",
  "Ardaas": "ਅਰਦਾਸ",
  "Ardaas Sahib": "ਅਰਦਾਸ ਸਾਹਿਬ",
  "Read only text supplied by GurbaniDB or imported from a source you trust. No Ardaas verses are generated by this website.": "ਸਿਰਫ਼ GurbaniDB ਵੱਲੋਂ ਦਿੱਤਾ ਜਾਂ ਤੁਹਾਡੇ ਭਰੋਸੇਯੋਗ ਸਰੋਤ ਤੋਂ ਆਯਾਤ ਕੀਤਾ ਪਾਠ ਪੜ੍ਹੋ। ਇਸ ਵੈੱਬਸਾਈਟ ਵੱਲੋਂ ਅਰਦਾਸ ਦੀਆਂ ਤੁਕਾਂ ਨਹੀਂ ਬਣਾਈਆਂ ਜਾਂਦੀਆਂ।",
  "Available verified-text records": "ਉਪਲਬਧ ਪ੍ਰਮਾਣਿਤ ਪਾਠ",
  "Verified Ardaas text is not currently available in the connected catalog. Import a verified text file with its source details to read it here.": "ਜੁੜੀ ਹੋਈ ਸੂਚੀ ਵਿੱਚ ਇਸ ਵੇਲੇ ਪ੍ਰਮਾਣਿਤ ਅਰਦਾਸ ਪਾਠ ਉਪਲਬਧ ਨਹੀਂ ਹੈ। ਇੱਥੇ ਪੜ੍ਹਨ ਲਈ ਸਰੋਤ ਦੀ ਜਾਣਕਾਰੀ ਸਮੇਤ ਪ੍ਰਮਾਣਿਤ ਪਾਠ ਦੀ ਫ਼ਾਈਲ ਆਯਾਤ ਕਰੋ।",
  "Your library": "ਤੁਹਾਡੀ ਲਾਇਬ੍ਰੇਰੀ",
  "Favorites": "ਮਨਪਸੰਦ",
  "Saved Banis, Angs, tracks, and verse bookmarks stay on this device.": "ਸੰਭਾਲੀਆਂ ਬਾਣੀਆਂ, ਅੰਗ, ਟਰੈਕ ਅਤੇ ਤੁਕਾਂ ਦੇ ਨਿਸ਼ਾਨ ਇਸ ਡਿਵਾਈਸ 'ਤੇ ਹੀ ਰਹਿੰਦੇ ਹਨ।",
  "No favorites or bookmarks yet. Save a Bani, verse, Ang, or Kirtan track while reading.": "ਹਾਲੇ ਕੋਈ ਮਨਪਸੰਦ ਜਾਂ ਨਿਸ਼ਾਨ ਸੰਭਾਲਿਆ ਨਹੀਂ। ਪੜ੍ਹਦੇ ਸਮੇਂ ਬਾਣੀ, ਤੁਕ, ਅੰਗ ਜਾਂ ਕੀਰਤਨ ਟਰੈਕ ਸੰਭਾਲੋ।",
  "Saved items": "ਸੰਭਾਲੀਆਂ ਚੀਜ਼ਾਂ",
  "Remove": "ਹਟਾਓ",
  "Saved verses": "ਸੰਭਾਲੀਆਂ ਤੁਕਾਂ",
  "Personalize": "ਨਿੱਜੀ ਪਸੰਦਾਂ",
  "Settings": "ਸੈਟਿੰਗਾਂ",
  "Your display and reading preferences are stored locally in this browser.": "ਤੁਹਾਡੀਆਂ ਦਿੱਖ ਅਤੇ ਪੜ੍ਹਨ ਦੀਆਂ ਪਸੰਦਾਂ ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਹੀ ਸੰਭਾਲੀਆਂ ਜਾਂਦੀਆਂ ਹਨ।",
  "Reading theme": "ਪੜ੍ਹਨ ਦਾ ਰੰਗ-ਰੂਪ",
  "Interface language": "ਇੰਟਰਫੇਸ ਦੀ ਭਾਸ਼ਾ",
  "Punjabi": "ਪੰਜਾਬੀ",
  "Hindi": "ਹਿੰਦੀ",
  "English": "ਅੰਗਰੇਜ਼ੀ",
  "Reading line spacing": "ਲਾਈਨਾਂ ਵਿਚਕਾਰ ਫ਼ਾਸਲਾ",
  "Audio autoplay": "ਆਡੀਓ ਆਪਣੇ ਆਪ ਚਲਾਓ",
  "Only applies after selecting a local track.": "ਸਥਾਨਕ ਟਰੈਕ ਚੁਣਨ ਤੋਂ ਬਾਅਦ ਹੀ ਲਾਗੂ ਹੁੰਦਾ ਹੈ।",
  "Enable audio autoplay": "ਆਡੀਓ ਆਪਣੇ ਆਪ ਚਲਾਉਣ ਦੀ ਸਹੂਲਤ ਚਾਲੂ ਕਰੋ",
  "Reset preferences": "ਪਸੰਦਾਂ ਮੁੜ ਸੈੱਟ ਕਰੋ",
  "Insert a space": "ਖਾਲੀ ਥਾਂ ਪਾਓ",
  "Space": "ਖਾਲੀ ਥਾਂ",
  "Backspace": "ਪਿਛਲਾ ਅੱਖਰ ਮਿਟਾਓ",
  "Clear": "ਸਾਫ਼ ਕਰੋ",
  "Clear search text": "ਖੋਜ ਵਾਲੀ ਲਿਖਤ ਸਾਫ਼ ਕਰੋ",
  "Find Gurbani": "ਗੁਰਬਾਣੀ ਲੱਭੋ",
  "Search verified GurbaniDB text in Gurmukhi, or search imported and currently loaded text by transliteration and available translations.": "Gurmukhi ਵਿੱਚ GurbaniDB ਦੇ ਪ੍ਰਮਾਣਿਤ ਪਾਠ ਦੀ ਖੋਜ ਕਰੋ, ਜਾਂ ਆਯਾਤ ਕੀਤੇ ਅਤੇ ਲੋਡ ਕੀਤੇ ਪਾਠ ਨੂੰ ਲਿਪੀਅੰਤਰਨ ਅਤੇ ਉਪਲਬਧ ਅਨੁਵਾਦਾਂ ਰਾਹੀਂ ਲੱਭੋ।",
  "Gurmukhi, transliteration, or translation": "ਗੁਰਮੁਖੀ, ਲਿਪੀਅੰਤਰਨ ਜਾਂ ਅਨੁਵਾਦ",
  "Search Gurbani text": "ਗੁਰਬਾਣੀ ਪਾਠ ਖੋਜੋ",
  "Search Sri Guru Granth Sahib Ji and Dasam Granth in GurbaniDB, and Bhai Gurdas Ji Vaars in the locally loaded text. Enter opening letters of words; library results are paginated.": "GurbaniDB ਵਿੱਚ ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਅਤੇ ਦਸਮ ਗ੍ਰੰਥ, ਅਤੇ ਲੋਡ ਕੀਤੇ ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਵਾਰਾਂ ਦੇ ਪਾਠ ਵਿੱਚ ਖੋਜੋ। ਸ਼ਬਦਾਂ ਦੇ ਮੁੱਢਲੇ ਅੱਖਰ ਲਿਖੋ; ਲਾਇਬ੍ਰੇਰੀ ਦੇ ਨਤੀਜੇ ਪੰਨਿਆਂ ਵਿੱਚ ਵੇਖੋ।",
  "Search source": "ਖੋਜ ਦਾ ਸਰੋਤ",
  "Sri Guru Granth Sahib Ji": "ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ",
  "All Gurbani": "ਸਾਰੀ ਗੁਰਬਾਣੀ",
  "Show Gurmukhi keyboard": "ਗੁਰਮੁਖੀ ਕੀਬੋਰਡ ਵਿਖਾਓ",
  "Use one of the 35 Akhar to find Shabad Tuk starting with that letter, or enter more text for a regular Gurbani search.": "ਉਸ ਅੱਖਰ ਨਾਲ ਸ਼ੁਰੂ ਹੋਣ ਵਾਲੀ ਸ਼ਬਦ-ਤੁਕ ਲੱਭਣ ਲਈ ੩੫ ਅੱਖਰਾਂ ਵਿੱਚੋਂ ਕੋਈ ਇੱਕ ਚੁਣੋ, ਜਾਂ ਆਮ ਗੁਰਬਾਣੀ ਖੋਜ ਲਈ ਹੋਰ ਲਿਖਤ ਦਾਖ਼ਲ ਕਰੋ।",
  "Enter a Gurmukhi search term.": "ਗੁਰਮੁਖੀ ਵਿੱਚ ਖੋਜ ਸ਼ਬਦ ਲਿਖੋ।",
  "Matches in available text": "ਉਪਲਬਧ ਪਾਠ ਵਿੱਚ ਮੇਲ",
  "Available Gurbani": "ਉਪਲਬਧ ਗੁਰਬਾਣੀ",
  "These results only match text imported or loaded in this browser.": "ਇਹ ਨਤੀਜੇ ਸਿਰਫ਼ ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਆਯਾਤ ਕੀਤੇ ਜਾਂ ਲੋਡ ਕੀਤੇ ਪਾਠ ਨਾਲ ਮੇਲ ਖਾਂਦੇ ਹਨ।",
  "No match in currently loaded or imported text. Use a Gurmukhi query to search GurbaniDB.": "ਮੌਜੂਦਾ ਲੋਡ ਜਾਂ ਆਯਾਤ ਕੀਤੇ ਪਾਠ ਵਿੱਚ ਕੋਈ ਮੇਲ ਨਹੀਂ ਮਿਲਿਆ। GurbaniDB ਵਿੱਚ ਖੋਜ ਲਈ ਗੁਰਮੁਖੀ ਲਿਖੋ।",
  "Searching GurbaniDB…": "GurbaniDB ਵਿੱਚ ਖੋਜ ਜਾਰੀ ਹੈ…",
  "Open complete Shabad": "ਪੂਰਾ ਸ਼ਬਦ ਖੋਲ੍ਹੋ",
  "GurbaniDB matches": "GurbaniDB ਵਿੱਚ ਮੇਲ",
  "No GurbaniDB matches were returned. Try another Gurmukhi word.": "GurbaniDB ਵਿੱਚ ਕੋਈ ਮੇਲ ਨਹੀਂ ਮਿਲਿਆ। ਕੋਈ ਹੋਰ ਗੁਰਮੁਖੀ ਸ਼ਬਦ ਅਜ਼ਮਾਓ।",
  "Previous": "ਪਿਛਲਾ",
  "Read a Hukamnama by date": "ਤਾਰੀਖ਼ ਅਨੁਸਾਰ ਹੁਕਮਨਾਮਾ ਪੜ੍ਹੋ",
  "Read date": "ਤਾਰੀਖ਼ ਦਾ ਹੁਕਮਨਾਮਾ ਪੜ੍ਹੋ",
  "Hukamnama": "ਹੁਕਮਨਾਮਾ",
  "Read today's Hukamnama or choose a date from the archive.": "ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ ਪੜ੍ਹੋ ਜਾਂ ਪੁਰਾਲੇਖ ਵਿੱਚੋਂ ਤਾਰੀਖ਼ ਚੁਣੋ।",
  "Enter an Ang number from 1 to 1430, or try again when the library is available.": "੧ ਤੋਂ ੧੪੩੦ ਤੱਕ ਕੋਈ ਅੰਗ ਨੰਬਰ ਦਾਖ਼ਲ ਕਰੋ, ਜਾਂ ਲਾਇਬ੍ਰੇਰੀ ਉਪਲਬਧ ਹੋਣ 'ਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
  "No saved verses yet.": "ਹਾਲੇ ਕੋਈ ਤੁਕ ਸੰਭਾਲੀ ਨਹੀਂ।",
};

function translate(text) {
  if (typeof text !== "string" || state.uiLanguage !== "pa") return text;
  if (PA_TRANSLATIONS[text]) return PA_TRANSLATIONS[text];
  const dynamicTranslations = [
    [/^(\d+) available$/, "$1 ਉਪਲਬਧ"],
    [/^(\d+) favorite\(s\)$/, "$1 ਮਨਪਸੰਦ"],
    [/^(\d+) bookmark\(s\)$/, "$1 ਨਿਸ਼ਾਨ"],
    [/^(\d+) result\(s\)$/, "$1 ਨਤੀਜੇ"],
    [/^(\d+) source record\(s\)$/, "$1 ਸਰੋਤ ਰਿਕਾਰਡ"],
    [/^(\d+) local track\(s\) in this session\.$/, "ਇਸ ਸੈਸ਼ਨ ਵਿੱਚ $1 ਸਥਾਨਕ ਟਰੈਕ ਹਨ।"],
    [/^(\d+) local tracks$/, "$1 ਸਥਾਨਕ ਟਰੈਕ"],
    [/^Verse (\d+) of (\d+)$/, "$2 ਵਿੱਚੋਂ ਤੁਕ $1"],
    [/^Verse (\d+)$/, "ਤੁਕ $1"],
    [/^Ang (\d+) of (\d+)$/, "$2 ਵਿੱਚੋਂ ਅੰਗ $1"],
    [/^Ang (\d+) · Verse (\d+) of (\d+)$/, "ਅੰਗ $1 · $3 ਵਿੱਚੋਂ ਤੁਕ $2"],
    [/^Ang (\d+) · Ang (\d+) · Verse (\d+) of (\d+)$/, "ਅੰਗ $1 · ਅੰਗ $2 · $4 ਵਿੱਚੋਂ ਤੁਕ $3"],
    [/^(.+) · Ang (\d+) · Verse (\d+) of (\d+)$/, "$1 · ਅੰਗ $2 · $4 ਵਿੱਚੋਂ ਤੁਕ $3"],
    [/^(.+) · Verse (\d+) of (\d+)$/, "$1 · $3 ਵਿੱਚੋਂ ਤੁਕ $2"],
    [/^Sri Guru Granth Sahib Ji · Ang reader · Imported from (.+)$/, "ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ · ਅੰਗ ਪਾਠ · ਸਰੋਤ: $1"],
    [/^Sri Guru Granth Sahib Ji · Ang reader$/, "ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ · ਅੰਗ ਪਾਠ"],
    [/^Page (\d+) of (\d+)$/, "$2 ਵਿੱਚੋਂ ਸਫ਼ਾ $1"],
    [/^Ragi: (.+)$/, "ਰਾਗੀ: $1"],
    [/^Audio player for (.+)$/, "$1 ਲਈ ਆਡੀਓ ਪਲੇਅਰ"],
    [/^Imported text · (.+)$/, "ਆਯਾਤ ਕੀਤਾ ਪਾਠ · $1"],
    [/^Sri Guru Granth Sahib Ji · Ang (\d+)$/, "ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ · ਅੰਗ $1"],
    [/^Available Shabad Tuk starting with (.+)$/, "$1 ਅੱਖਰ ਨਾਲ ਸ਼ੁਰੂ ਹੋਣ ਵਾਲੀਆਂ ਸ਼ਬਦ-ਤੁਕਾਂ"],
    [/^Tuk beginning with (.+)$/, "$1 ਨਾਲ ਸ਼ੁਰੂ ਹੋਣ ਵਾਲੀ ਤੁਕ"],
    [/^(\d+) Shabad Tuk\(s\) starting with (.+) on page (\d+) of (\d+)$/, "$2 ਨਾਲ ਸ਼ੁਰੂ ਹੋਣ ਵਾਲੀਆਂ $1 ਸ਼ਬਦ-ਤੁਕਾਂ · ਸਫ਼ਾ $3 ਵਿੱਚੋਂ $4"],
    [/^No Shabad Tuk starting with (.+) on this page\. Use Next to check more results\.$/, "ਇਸ ਸਫ਼ੇ 'ਤੇ $1 ਨਾਲ ਸ਼ੁਰੂ ਹੋਣ ਵਾਲੀ ਕੋਈ ਸ਼ਬਦ-ਤੁਕ ਨਹੀਂ। ਹੋਰ ਨਤੀਜਿਆਂ ਲਈ ਅਗਲਾ ਸਫ਼ਾ ਵੇਖੋ।"],
    [/^No Shabad Tuk starting with (.+) was found\.$/, "$1 ਨਾਲ ਸ਼ੁਰੂ ਹੋਣ ਵਾਲੀ ਕੋਈ ਸ਼ਬਦ-ਤੁਕ ਨਹੀਂ ਮਿਲੀ।"],
    [/^The catalog could not be loaded: (.+)\. Check your connection and try again\.$/, "ਪਾਠ-ਸੂਚੀ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀ: $1। ਆਪਣਾ ਇੰਟਰਨੈੱਟ ਕਨੈਕਸ਼ਨ ਜਾਂਚੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ।"],
    [/^Bookmark verse (\d+)$/, "ਤੁਕ $1 ਸੰਭਾਲੋ"],
    [/^Remove bookmark from verse (\d+)$/, "ਤੁਕ $1 ਵਿੱਚੋਂ ਨਿਸ਼ਾਨ ਹਟਾਓ"],
    [/^The library returned (\d+)\.$/, "ਲਾਇਬ੍ਰੇਰੀ ਵੱਲੋਂ ਜਵਾਬ $1 ਮਿਲਿਆ।"],
    [/^(.+) must contain a non-empty verses array\.$/, "$1 ਵਿੱਚ ਘੱਟੋ-ਘੱਟ ਇੱਕ ਤੁਕ ਹੋਣੀ ਲਾਜ਼ਮੀ ਹੈ।"],
    [/^(.+), verse (\d+) is missing Gurmukhi text\.$/, "$1 ਦੀ ਤੁਕ $2 ਵਿੱਚ ਗੁਰਮੁਖੀ ਪਾਠ ਨਹੀਂ ਹੈ।"],
    [/^Bani (\d+) needs a title and an id\.$/, "ਬਾਣੀ $1 ਲਈ ਸਿਰਲੇਖ ਅਤੇ ID ਲੋੜੀਂਦੇ ਹਨ।"],
    [/^Invalid Ang number: (\d+)\.$/, "ਅੰਗ ਨੰਬਰ ਗਲਤ ਹੈ: $1।"],
    [/^(\d+) non-audio file\(s\) were skipped\.$/, "$1 ਗੈਰ-ਆਡੀਓ ਫ਼ਾਈਲਾਂ ਛੱਡ ਦਿੱਤੀਆਂ ਗਈਆਂ।"],
    [/^Insert (.+)$/, "$1 ਪਾਓ"],
    [/^Read (.+)$/, "$1 ਪੜ੍ਹੋ"],
    [/^(.+) row (\d+)$/, "$1 ਕਤਾਰ $2"]
  ];
  for (const [pattern, replacement] of dynamicTranslations) {
    if (pattern.test(text)) return text.replace(pattern, replacement);
  }
  return text;
}

function readBookmarks() {
  try {
    const saved = JSON.parse(localStorage.getItem("gurbani-bookmarks") || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function readStoredArray(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function persistFavorites() {
  localStorage.setItem("gurbani-favorites", JSON.stringify(state.favorites));
}

function persistBookmarks() {
  localStorage.setItem("gurbani-bookmarks", JSON.stringify(state.bookmarks));
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = translate(text);
  return node;
}

function appendHighlightedText(container, text, query) {
  const normalizedText = text.normalize("NFC");
  const normalizedQuery = query.trim().normalize("NFC").toLocaleLowerCase();
  const lowerText = normalizedText.toLocaleLowerCase();
  let start = 0;
  let matchIndex = lowerText.indexOf(normalizedQuery);

  if (!normalizedQuery || matchIndex < 0) {
    container.textContent = text;
    return;
  }

  while (matchIndex >= 0) {
    container.append(document.createTextNode(normalizedText.slice(start, matchIndex)));
    const mark = document.createElement("mark");
    mark.textContent = normalizedText.slice(matchIndex, matchIndex + normalizedQuery.length);
    container.append(mark);
    start = matchIndex + normalizedQuery.length;
    matchIndex = lowerText.indexOf(normalizedQuery, start);
  }
  container.append(document.createTextNode(normalizedText.slice(start)));
}

function containsSearchText(text, query) {
  const normalizedQuery = query.trim().normalize("NFC").toLocaleLowerCase();
  return Boolean(normalizedQuery) && text.normalize("NFC").toLocaleLowerCase().includes(normalizedQuery);
}

function matchingSearchText(item, query) {
  return [transliterationText(item), translationText(item, "pa"), translationText(item, "hi"), translationText(item, "en")]
    .find((text) => containsSearchText(text, query)) || "";
}

function button(text, className, onClick, attrs = {}) {
  const node = el("button", className, text);
  node.type = "button";
  Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, translate(value)));
  node.addEventListener("click", onClick);
  return node;
}

async function fetchJSON(path) {
  const response = await fetch(`${API_ROOT}${path}`, { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`The library returned ${response.status}.`);
  return response.json();
}

function setBusy(busy) {
  app.setAttribute("aria-busy", String(busy));
  state.loading = busy;
}

function showError(error, container = app) {
  const recovery = navigator.onLine === false ? translate("You appear to be offline; no cached text is available.") : translate("Check your connection and try again.");
  container.append(el("p", "status-message error", `${translate(error.message)} ${recovery}`));
}

function pageShell(eyebrow, title, intro = "") {
  const shell = el("section", "page-shell");
  shell.append(el("p", "eyebrow", eyebrow), el("h1", "page-heading", title));
  if (intro) shell.append(el("p", "page-intro", intro));
  return shell;
}

function sectionHeading(title, detail = "") {
  const heading = el("div", "section-heading");
  heading.append(el("h2", "", title));
  if (detail) heading.append(el("p", "", detail));
  return heading;
}

function changeView(view) {
  state.readerObserver?.disconnect();
  state.readerObserver = null;
  state.readerControlUpdate = null;
  state.readerFavoriteUpdate = null;
  state.view = view;
  state.current = null;
  navButtons.forEach((nav) => {
    const active = nav.dataset.view === view;
    nav.classList.toggle("is-active", active);
    if (active) nav.setAttribute("aria-current", "page");
    else nav.removeAttribute("aria-current");
  });
  renderView();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderView() {
  if (state.current) return renderReader();
  if (state.view === "home") return renderHome();
  if (state.view === "nitnem") return renderBaniList("Nitnem Sahib", "The daily prayers", NITNEM.map((item) => ({ ...item, token: item.name })));
  if (state.view === "all") return renderAngLanding();
  if (state.view === "dasam") return renderDasamGranth();
  if (state.view === "gurdas") return renderGurdasVaar();
  if (state.view === "other") {
    const nitnemIds = new Set(NITNEM.map((item) => item.id));
    const catalog = state.catalog.filter((item) => !nitnemIds.has(Number(item.ID)));
    return renderBaniList("Bani and Paath", "Explore other Banis from the verified library, or import text from a source you trust.", [...state.importedBanis, ...catalog]);
  }
  if (state.view === "search") return renderSearch();
  if (state.view === "hukam") return renderHukamnama();
  if (state.view === "kirtan") return renderKirtan();
  if (state.view === "ardaas") return renderArdaas();
  if (state.view === "favorites") return renderFavorites();
  if (state.view === "settings") return renderSettings();
}

function catalogName(item) {
  const knownTitles = { sukhmani: "Sukhmani Sahib", asadivar: "Asa Di Vaar" };
  return item.title || knownTitles[item.token] || item.gurmukhiUni || item.gurmukhi || item.token || "Bani";
}

function catalogId(item) {
  return item.ID ?? item.baniID ?? item.id;
}

function renderGurdasVaar() {
  const shell = pageShell("Bhai Gurdas Ji Vaar", "Vaar 1 - Vaar 41", "Pauris of Bhai Gurdas Ji's complete 41 Vaars are available for reading.");
  shell.append(el("p", "notice", "Text is sourced from GurbaniHub, using Shabad OS / VGRG Vaar data. Gurmukhi text and transliteration are available locally in this app."));

  const grid = el("div", "bani-grid");
  GURDAS_VAAR.forEach((item) => {
    const vaarNumber = Number(item.id.replace("gurdas-vaar-", ""));
    const pauris = state.gurdasData?.vaars?.[String(vaarNumber)] || [];
    const card = button("", "bani-item", () => {
      if (!pauris.length) {
        shell.append(el("p", "status-message error", `Vaar ${vaarNumber} text could not be loaded.`));
        return;
      }
      const verses = gurdasVaarVerses(vaarNumber);
      setCurrentReader("bani", item.id, `ਭਾਈ ਗੁਰਦਾਸ ਜੀ — ਵਾਰ ${punjabiDigits(vaarNumber)}`, verses, {
        view: "gurdas",
        source: state.gurdasData.source?.name || "GurbaniHub"
      });
    }, { "aria-label": `Read Bhai Gurdas Ji ${item.name}` });
    const text = el("span");
    text.append(
      el("strong", "", item.punjabi),
      el("small", "", pauris.length ? `${pauris.length} Pauris · ${item.name}` : `${item.name} · Loading`)
    );
    card.append(text, el("span", "item-arrow", pauris.length ? "→" : "…"));
    grid.append(card);
  });

  shell.append(sectionHeading("Bhai Gurdas Ji Vaar", "41 Vaars"), grid);
  app.replaceChildren(shell);
}

function gurdasVaarVerses(vaarNumber) {
  const pauris = state.gurdasData?.vaars?.[String(vaarNumber)] || [];
  const verses = [];
  pauris.forEach((pauri) => {
    verses.push({
      unicode: `ਪਉੜੀ ${punjabiDigits(pauri.pauri)}`,
      header: 1,
      verseId: `pauri-${pauri.pauri}`
    });
    pauri.lines.forEach((line, index) => {
      verses.push({
        unicode: line.unicode,
        transliteration: line.transliteration,
        verseId: `pauri-${pauri.pauri}-line-${index + 1}`
      });
    });
  });
  return verses;
}

function renderDasamGranth() {
  const shell = pageShell("Dasam Granth Sahib", "Dasam Granth Bani", "Read Dasam Granth compositions from the verified GurbaniDB library.");
  const catalog = state.catalog.filter((item) => {
    const fields = [
      item.token,
      item.gurmukhiUni,
      item.gurmukhi,
      item.transliteration
    ].join(" ").normalize("NFC").toLocaleLowerCase();
    return /(jaap|savaiye|swaya|chaupai|akal ust|chandi|bachitar|zafar)/i.test(fields);
  });
  if (catalog.length) {
    shell.append(sectionHeading("Available Dasam Granth Bani", `${catalog.length} records`));
    const grid = el("div", "bani-grid");
    catalog.forEach((item) => grid.append(makeBaniItem(item)));
    shell.append(grid);
  } else {
    shell.append(el("p", "empty-note", state.catalogError
      ? `The catalog could not be loaded: ${state.catalogError}. Check your connection and try again.`
      : "No Dasam Granth compositions were returned by GurbaniDB."));
  }
  shell.append(el("p", "form-help", "Text is provided by GurbaniDB. Verify the source details and edition when importing additional text."));
  shell.append(importControl());
  app.replaceChildren(shell);
}

function makeBaniItem(item, name = catalogName(item), detail = item.transliteration || item.token || "") {
  const itemButton = button("", "bani-item", () => openBani(item, name), { "aria-label": `Read ${name}` });
  const text = el("span");
  text.append(el("strong", "", name));
  if (detail) text.append(el("small", "", detail));
  itemButton.append(text, el("span", "item-arrow", "→"));
  return itemButton;
}

function openBani(item, name = catalogName(item)) {
  const id = catalogId(item);
  const imported = state.importedBanis.find((bani) => String(bani.id) === String(id));
  if (imported) {
    const verses = imported.verses.map((verse, index) => ({ ...verse, verseId: verse.verseId ?? index + 1 }));
    setCurrentReader("bani", String(imported.id), imported.title, verses, { view: state.view, imported: true, source: imported.source });
    return;
  }
  loadBani(id, name);
}

function importControl() {
  const wrapper = el("label", "action-button import-label", "Import verified text");
  const input = el("input", "import-input");
  input.type = "file";
  input.accept = ".json,application/json";
  input.setAttribute("aria-label", translate("Import verified Gurbani JSON file"));
  input.addEventListener("change", importVerifiedText);
  wrapper.append(input);
  return wrapper;
}

function renderHome() {
  const shell = el("section", "page-shell home-shell");
  const hero = el("div", "home-hero");
  const copy = el("div", "hero-copy");
  copy.append(el("span", "hero-ik-onkar", "ੴ"));
  copy.append(el("h1", "hero-greeting", "ਸਤਿਨਾਮ ਵਾਹਿਗੁਰੂ"));
  copy.append(el("span", "hero-divider", "◇ ── ◇"));
  copy.append(el("p", "hero-message", "ਗੁਰਬਾਣੀ ਪੜ੍ਹੋ, ਸੁਣੋ ਅਤੇ ਨਿਤਨੇਮ ਨਾਲ ਜੁੜੋ"));
  const dateTime = el("aside", "hero-aside");
  dateTime.append(el("p", "hero-aside-label", "Your local time"));
  const clock = el("time", "hero-clock", "");
  clock.id = "home-clock";
  clock.setAttribute("aria-label", translate("Current local time"));
  const date = el("time", "hero-date", "");
  date.id = "home-date";
  dateTime.append(clock, date);
  hero.append(copy, dateTime);

  const nitnem = el("section", "nitnem-panel");
  const nitnemHead = el("div", "home-section-head");
  const headCopy = el("div", "home-section-title");
  headCopy.append(el("span", "section-icon", "▤"), el("span", "", ""));
  const headingCopy = headCopy.lastElementChild;
  headingCopy.append(el("h2", "", "Nitnem Sahib"), el("p", "", "ਰੋਜ਼ਾਨਾ ਕਰਨ ਵਾਲੇ ਪਵਿੱਤਰ ਪਾਠ"));
  nitnemHead.append(headCopy, button("ਸਾਰੇ ਪਾਠ ਵੇਖੋ →", "section-link", () => changeView("nitnem")));
  const list = el("div", "home-prayer-grid");
  NITNEM.forEach((item) => {
    const record = state.catalog.find((entry) => Number(entry.ID) === item.id);
    const punjabiName = record?.gurmukhiUni || item.name;
    const card = button("", "home-prayer-card", () => loadBani(item.id, item.name), { "aria-label": `Read ${item.name}` });
    card.append(el("span", "prayer-icon", "▤"), el("strong", "", punjabiName), el("small", "", item.name));
    list.append(card);
  });
  nitnem.append(nitnemHead, list);

  const features = el("div", "home-feature-grid");
  const featureItems = [
    { title: "ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ", subtitle: "Sri Guru Granth Sahib Ji", detail: "ਅੰਗ ਅਨੁਸਾਰ ਪਾਠ ਕਰੋ", action: "ਪਾਠ ਕਰੋ →", icon: "▤", view: "all", className: "scripture-card" },
    { title: "ਦਸਮ ਗ੍ਰੰਥ ਸਾਹਿਬ", subtitle: "Dasam Granth Sahib", detail: "ਦਸਮ ਗ੍ਰੰਥ ਦੀਆਂ ਬਾਣੀਆਂ", action: "ਪੜ੍ਹੋ →", icon: "◈", view: "dasam", className: "dasam-card" },
    { title: "ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਵਾਰਾਂ", subtitle: "Bhai Gurdas Ji Vaar", detail: "ਵਾਰ ੧ ਤੋਂ ਵਾਰ ੪੧", action: "ਪੜ੍ਹੋ →", icon: "ੴ", view: "gurdas", className: "gurdas-card" },
    { title: "ਗੁਰਬਾਣੀ ਕੀਰਤਨ", subtitle: "Gurbani Kirtan", detail: "ਦਰਬਾਰ ਸਾਹਿਬ ਦਾ ਲਾਈਵ ਕੀਰਤਨ", action: "ਹੁਣ ਸੁਣੋ →", icon: "♫", view: "kirtan", className: "kirtan-card" },
    { title: "ਹੁਕਮਨਾਮਾ ਸਾਹਿਬ", subtitle: "Daily Hukamnama", detail: "ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ", action: "ਪੜ੍ਹੋ →", icon: "▦", view: "hukam", className: "hukam-card" },
    { title: "ਮਨਪਸੰਦ", subtitle: "Favorites", detail: "ਸੰਭਾਲੇ ਪਾਠ ਅਤੇ ਬਾਣੀਆਂ", action: "ਵੇਖੋ →", icon: "♡", view: "favorites", className: "favorites-card" }
  ];
  featureItems.forEach((item) => {
    const card = button("", `home-feature-card ${item.className}`, () => changeView(item.view), { "aria-label": `${translate(item.subtitle)}: ${translate(item.action)}` });
    const icon = el("span", "feature-icon", item.icon);
    const body = el("span", "feature-copy");
    body.append(el("strong", "", item.title), el("small", "", item.subtitle), el("span", "feature-detail", item.detail), el("span", "feature-action", item.action));
    card.append(icon, body);
    features.append(card);
  });
  shell.append(hero, nitnem, features);
  app.replaceChildren(shell);
  updateHomeDateTime();
}

function updateHomeDateTime(now = new Date()) {
  const clock = app.querySelector("#home-clock");
  const date = app.querySelector("#home-date");
  if (!clock || !date) return;

  if (state.uiLanguage === "pa") {
    clock.textContent = formatPunjabiTime(now);
    clock.dateTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
    date.textContent = formatPunjabiDate(now);
    date.dateTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    return;
  }

  const locale = { en: "en-IN", pa: "pa-IN", hi: "hi-IN" }[state.uiLanguage] || "en-IN";
  const timeParts = new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  }).formatToParts(now);
  clock.textContent = timeParts.map((part) => part.value).join("");
  clock.dateTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
  date.textContent = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(now);
  date.dateTime = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function punjabiDigits(value) {
  return String(value).replace(/\d/g, (digit) => "੦੧੨੩੪੫੬੭੮੯"[Number(digit)]);
}

function formatPunjabiTime(date) {
  const hour = date.getHours() % 12 || 12;
  const period = date.getHours() < 12 ? "ਸਵੇਰੇ" : "ਸ਼ਾਮ";
  return `${punjabiDigits(hour)}:${punjabiDigits(String(date.getMinutes()).padStart(2, "0"))}:${punjabiDigits(String(date.getSeconds()).padStart(2, "0"))} ${period}`;
}

function formatPunjabiDate(date) {
  const weekdays = ["ਐਤਵਾਰ", "ਸੋਮਵਾਰ", "ਮੰਗਲਵਾਰ", "ਬੁੱਧਵਾਰ", "ਵੀਰਵਾਰ", "ਸ਼ੁੱਕਰਵਾਰ", "ਸ਼ਨੀਵਾਰ"];
  const months = ["ਜਨਵਰੀ", "ਫ਼ਰਵਰੀ", "ਮਾਰਚ", "ਅਪ੍ਰੈਲ", "ਮਈ", "ਜੂਨ", "ਜੁਲਾਈ", "ਅਗਸਤ", "ਸਤੰਬਰ", "ਅਕਤੂਬਰ", "ਨਵੰਬਰ", "ਦਸੰਬਰ"];
  return `${weekdays[date.getDay()]}, ${punjabiDigits(date.getDate())} ${months[date.getMonth()]} ${punjabiDigits(date.getFullYear())}`;
}

function renderBaniList(title, intro, items) {
  const shell = pageShell("Gurbani library", title, intro);
  const featured = title === "Bani and Paath"
      ? items.filter((item) => /sukhmani|asadivar/i.test(`${item.token || ""} ${catalogName(item)}`))
      : [];
  const featuredIds = new Set(featured.map(catalogId));
  const remaining = items.filter((item) => !featuredIds.has(catalogId(item)));
  if (featured.length) {
      shell.append(sectionHeading("Commonly recited Banis", "Available from the connected library"));
      const featuredGrid = el("div", "bani-grid");
      featured.forEach((item) => featuredGrid.append(makeBaniItem(item)));
      shell.append(featuredGrid);
  }
  shell.append(sectionHeading(featured.length ? "More Banis" : "Banis", `${items.length} available`));
  if (!remaining.length && !featured.length) {
      shell.append(el("p", "empty-note", state.catalogError ? `The catalog could not be loaded: ${state.catalogError}. Check your connection and try again.` : "No Banis are available in the catalog yet. Import verified text to add a reader."));
  } else if (remaining.length) {
    const grid = el("div", "bani-grid");
      remaining.forEach((item) => grid.append(makeBaniItem(item)));
      shell.append(grid);
  }
    shell.append(el("p", "form-help", "Text is provided by GurbaniDB or imported from a source you trust. Imported verses are shown as supplied and are not independently verified by this site."));
    shell.append(importControl());
  app.replaceChildren(shell);
}

function renderAngLanding() {
    const shell = pageShell("Sri Guru Granth Sahib Ji", "Ang reader", "Read available GurbaniDB text by Ang. The complete scripture is not stored in this website.");
    shell.append(renderAngForm(1));
    const catalog = state.catalog.filter((item) => !NITNEM.some((bani) => bani.id === Number(item.ID)));
    if (catalog.length) {
      shell.append(sectionHeading("Available Banis", "Browse the GurbaniDB catalog"));
      const grid = el("div", "bani-grid");
      catalog.forEach((item) => grid.append(makeBaniItem(item)));
      shell.append(grid);
    }
    shell.append(el("p", "form-help", "To read offline or use another verified edition, import a JSON file with Ang numbers and source information."), importControl());
    app.replaceChildren(shell);
}

function renderAngForm(value = 1) {
    const form = el("form", "ang-form");
    const field = el("div", "ang-field");
    const label = el("label", "", "Ang number (1–1430)");
    label.htmlFor = "ang-number";
    const input = el("input", "ang-input");
    input.id = "ang-number";
    input.type = "number";
    input.min = "1";
    input.max = "1430";
    input.required = true;
    input.value = String(value);
    field.append(label, input);
    const submit = el("button", "action-button primary", "Open Ang");
    submit.type = "submit";
    form.append(field, submit);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const ang = Number(input.value);
      if (Number.isInteger(ang) && ang >= 1 && ang <= 1430) loadAng(ang);
      else showError(new Error("Enter an Ang number from 1 to 1430."), shellOrApp(form));
    });
    return form;
}

function shellOrApp(form) {
    return form.closest(".page-shell") || app;
}

async function importVerifiedText(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    const container = event.currentTarget.closest(".page-shell") || app;
    container.querySelectorAll(".import-status").forEach((node) => node.remove());
    try {
      const data = JSON.parse(await file.text());
      const source = typeof data.source === "string" ? data.source.trim() : data.source?.name?.trim();
      if (!source) throw new Error("The JSON must include a source name in its top-level `source` field.");
      const normalizeVerses = (verses, label) => {
        if (!Array.isArray(verses) || !verses.length) throw new Error(`${label} must contain a non-empty verses array.`);
        return verses.map((verse, index) => {
          const unicode = typeof verse === "string" ? verse : verse?.unicode;
          if (typeof unicode !== "string" || !unicode.trim()) throw new Error(`${label}, verse ${index + 1} is missing Gurmukhi text.`);
          return typeof verse === "string" ? { unicode } : { ...verse, unicode };
        });
      };
      const imported = [];
      const baniInput = Array.isArray(data.banis) ? data.banis : (data.title && data.verses ? [data] : []);
      baniInput.forEach((bani, index) => {
        if (!bani.title || !bani.id) throw new Error(`Bani ${index + 1} needs a title and an id.`);
        imported.push({ ...bani, id: `import:${String(bani.id)}`, source, verses: normalizeVerses(bani.verses, bani.title) });
      });
      const importedAngs = {};
      if (data.angs && typeof data.angs === "object" && !Array.isArray(data.angs)) {
        Object.entries(data.angs).forEach(([number, verses]) => {
          const ang = Number(number);
          if (!Number.isInteger(ang) || ang < 1 || ang > 1430) throw new Error(`Invalid Ang number: ${number}.`);
          importedAngs[ang] = normalizeVerses(verses, `Ang ${ang}`);
          importedAngs[ang].source = source;
        });
      }
      if (!imported.length && !Object.keys(importedAngs).length) throw new Error("No Banis or Angs were found. See the import format in the README.");
      state.importedBanis = [...state.importedBanis.filter((existing) => !imported.some((bani) => bani.id === existing.id)), ...imported];
      state.importedAngs = { ...state.importedAngs, ...importedAngs };
      const status = el("p", "status-message success import-status", `Imported ${imported.length} Bani and ${Object.keys(importedAngs).length} Ang from ${source}.`);
      container.append(status);
      if (["other", "all", "ardaas", "dasam", "gurdas"].includes(state.view)) renderView();
    } catch (error) {
      const status = el("p", "status-message error import-status", `Could not import this file: ${error.message}`);
      container.append(status);
    } finally {
      input.value = "";
    }
}

function setCurrentReader(type, id, title, verses, extra = {}) {
  state.current = { type, id, title, verses, ...extra };
  state.availableRecord = { type, id, title, verses, view: extra.view || state.view, imported: extra.imported, source: extra.source, ang: extra.ang };
  state.readerIndex = 0;
  state.view = extra.view || state.view;
  window.scrollTo({ top: 0, behavior: "smooth" });
  renderReader();
}

async function loadBani(id, title) {
  if (state.loading) return;
  setBusy(true);
  app.replaceChildren(el("div", "loading-state", ""));
  try {
    const data = await fetchJSON(`/banis/${encodeURIComponent(id)}`);
    if (!Array.isArray(data.verses)) throw new Error("This Bani did not include readable verses.");
    const actualTitle = data.baniInfo?.unicode || title || "Bani";
    setCurrentReader("bani", Number(id), actualTitle, data.verses, { view: state.view });
  } catch (error) {
    app.replaceChildren();
    showError(error);
  } finally {
    setBusy(false);
  }
}

async function loadShabad(id, title = "Shabad", view = "search", targetVerseId = null, searchQuery = "") {
  if (!Number.isFinite(Number(id))) return;
  setBusy(true);
  app.replaceChildren(el("div", "loading-state", ""));
  try {
    const data = await fetchJSON(`/shabads/${encodeURIComponent(id)}`);
    const verses = data.verses || data.shabad || [];
    if (!verses.length) throw new Error("The complete Shabad was not returned.");
    const targetIndex = targetVerseId === null
      ? -1
      : verses.findIndex((verse) => String(verse.verseId ?? verse.verse?.verseId) === String(targetVerseId));
    setCurrentReader("shabad", Number(id), data.shabadInfo?.unicode || title, verses, {
      view,
      navigation: data.navigation,
      searchQuery,
      highlightedVerseIndex: searchQuery && targetIndex >= 0 ? targetIndex : null
    });
    if (targetIndex >= 0) scrollToVerse(targetIndex);
  } catch (error) {
    app.replaceChildren();
    showError(error);
  } finally {
    setBusy(false);
  }
}

function makeBookmarkKey(type, id, index) {
  return `${type}:${id}:${index}`;
}

function currentBookmark() {
  if (!state.current) return null;
  const verse = state.current.verses[state.readerIndex];
  if (!verse) return null;
  const verseId = verse.verseId ?? verse.verse?.verseId;
  const key = makeBookmarkKey(state.current.type, state.current.id, verseId ?? state.readerIndex);
  return {
    key,
    type: state.current.type,
    id: state.current.id,
    index: state.readerIndex,
    verseId,
    title: state.current.title,
    view: state.current.view,
    dateText: state.current.dateText,
    dateISO: state.current.dateISO,
    isLatest: state.current.isLatest,
    ang: state.current.ang
  };
}

function toggleBookmark() {
  const entry = currentBookmark();
  if (!entry) return;
  if (state.bookmarks.some((bookmark) => bookmark.key === entry.key)) {
    state.bookmarks = state.bookmarks.filter((bookmark) => bookmark.key !== entry.key);
  } else {
    state.bookmarks = [entry, ...state.bookmarks];
  }
  persistBookmarks();
  state.readerControlUpdate?.();
}

function verseText(item) {
  return item?.unicode || item?.verse?.unicode || item?.verse?.verse?.unicode || "";
}

function translationText(item, language) {
  const keys = language === "pa" ? ["pa", "pu", "punjabi"] : language === "hi" ? ["hi", "hindi"] : ["en", "english"];
  const roots = [item?.translations, item?.translation, item?.verse?.translations, item?.verse?.translation];
  const firstText = (value) => {
    if (typeof value === "string") return value;
    if (!value || typeof value !== "object") return "";
    if (typeof value.unicode === "string") return value.unicode;
    for (const nested of Object.values(value)) {
      if (nested && typeof nested === "object") {
        const found = firstText(nested);
        if (found) return found;
      }
    }
    for (const nested of Object.values(value)) {
      if (typeof nested === "string" && nested.trim()) return nested;
    }
    return "";
  };
  for (const root of roots) {
    if (!root || typeof root !== "object") continue;
    for (const key of keys) {
      const text = firstText(root[key]);
      if (text.trim()) return text;
    }
  }
  return "";
}

function transliterationText(item) {
  const value = item?.transliteration || item?.verse?.transliteration || item?.verse?.verse?.transliteration;
  if (typeof value === "string") return value;
  return value?.english || value?.en || value?.hindi || value?.hi || "";
}

function currentFavoriteKey(current = state.current) {
  return current ? `${current.type}:${current.id}` : "";
}

function toggleCurrentFavorite() {
  if (!state.current) return;
  const key = currentFavoriteKey();
  const exists = state.favorites.some((favorite) => favorite.key === key);
  state.favorites = exists
    ? state.favorites.filter((favorite) => favorite.key !== key)
    : [{ key, type: state.current.type, id: state.current.id, title: state.current.title, view: state.current.view, ang: state.current.ang }, ...state.favorites];
  persistFavorites();
  state.readerFavoriteUpdate?.();
}

function renderReader() {
  state.readerObserver?.disconnect();
  state.readerObserver = null;
  const current = state.current;
  if (!current) return renderView();
  const isAng = current.type === "ang";
  const bookmark = currentBookmark();
  const isBookmarked = bookmark && state.bookmarks.some((saved) => saved.key === bookmark.key);
  const isFavorite = state.favorites.some((favorite) => favorite.key === currentFavoriteKey(current));
  const progress = current.verses.length ? Math.max(1, Math.round(((state.readerIndex + 1) / current.verses.length) * 100)) : 0;
  const shell = el("section", "page-shell");
  const top = el("div", "reader-top");
  const title = el("div", "reader-title");
  const readerLabel = isAng
    ? `Sri Guru Granth Sahib Ji · Ang reader${current.imported ? ` · Imported from ${current.source || "user-provided source"}` : ""}`
    : current.view === "hukam" ? (current.isLatest ? "Today's Hukamnama" : "Hukamnama archive") : current.imported ? `Imported text · ${current.source || "user-provided"}` : "Gurbani reader";
  title.append(el("p", "eyebrow", readerLabel));
  title.append(el("h1", "page-heading", current.title));
  const info = isAng
    ? `Ang ${current.ang} · Verse ${state.readerIndex + 1} of ${current.verses.length}`
    : current.view === "hukam"
      ? `${current.dateText}${current.ang ? ` · Ang ${current.ang}` : ""} · Verse ${state.readerIndex + 1} of ${current.verses.length}`
      : `Verse ${state.readerIndex + 1} of ${current.verses.length}`;
  const readerMeta = el("p", "reader-meta", info);
  title.append(readerMeta);
  const tools = el("div", "reader-tools");
  const fontControls = el("div", "tool-group");
  fontControls.setAttribute("aria-label", translate("Text size controls"));
  fontControls.append(button("A−", "tool-button", () => adjustFont(-2), { "aria-label": "Decrease text size" }));
  fontControls.append(button("A+", "tool-button", () => adjustFont(2), { "aria-label": "Increase text size" }));
  tools.append(fontControls);
  const verseBookmarkButton = button(isBookmarked ? "★ Saved verse" : "☆ Bookmark verse", `bookmark-button${isBookmarked ? " is-saved" : ""}`, toggleBookmark, { "aria-pressed": String(Boolean(isBookmarked)) });
  verseBookmarkButton.dataset.action = "bookmark-current";
  tools.append(verseBookmarkButton);
  const favoriteButton = button(isAng ? (isFavorite ? "★ Ang saved" : "☆ Save Ang") : (isFavorite ? "★ Favorite" : "☆ Favorite Bani"), `bookmark-button${isFavorite ? " is-saved" : ""}`, toggleCurrentFavorite, { "aria-pressed": String(isFavorite) });
  tools.append(favoriteButton);
  top.append(title, tools);
  shell.append(top);

  if (current.view === "hukam") shell.append(renderHukamArchiveForm(current.dateISO));
  if (isAng) {
    shell.append(renderAngForm(current.ang));
    const angNavigation = el("div", "reader-pagination ang-navigation");
    const previousAng = button("← Previous Ang", "action-button", () => loadAng(current.ang - 1));
    const nextAng = button("Next Ang →", "action-button primary", () => loadAng(current.ang + 1));
    previousAng.disabled = current.ang <= 1;
    nextAng.disabled = current.ang >= 1430;
    angNavigation.append(previousAng, el("p", "", `Ang ${current.ang} of 1430`), nextAng);
    shell.append(angNavigation);
  }

  const progressBar = el("div", "reader-progress");
  progressBar.setAttribute("role", "progressbar");
  progressBar.setAttribute("aria-label", translate("Reading progress"));
  progressBar.setAttribute("aria-valuemin", "0");
  progressBar.setAttribute("aria-valuemax", "100");
  progressBar.setAttribute("aria-valuenow", String(progress));
  const progressFill = el("span");
  progressFill.style.width = `${progress}%`;
  progressBar.append(progressFill);
  shell.append(progressBar);

  const verseSearch = el("form", "verse-search");
  const searchInput = el("input", "search-input");
  searchInput.type = "search";
  searchInput.placeholder = translate("Find text in this Bani");
  searchInput.setAttribute("aria-label", translate("Search within this Bani"));
  const searchButton = el("button", "action-button", "Find");
  searchButton.type = "submit";
  verseSearch.append(searchInput, searchButton);
  verseSearch.addEventListener("submit", (event) => {
    event.preventDefault();
    const query = searchInput.value.trim().toLocaleLowerCase();
    const found = current.verses.findIndex((item) => [verseText(item), transliterationText(item), translationText(item, "pa"), translationText(item, "hi"), translationText(item, "en")].join(" ").toLocaleLowerCase().includes(query));
    if (query && found >= 0) {
      scrollToVerse(found);
    } else {
      shell.querySelector(".search-feedback")?.remove();
      shell.append(el("p", "form-help search-feedback", query ? "No match in the text currently available for this Bani." : "Enter a word to search."));
    }
  });
  shell.append(verseSearch);

  const translationTabs = el("div", "translation-tabs");
  [["pa", "Punjabi"], ["hi", "Hindi"], ["en", "English"]].forEach(([language, label]) => {
    translationTabs.append(button(label, "translation-button", () => {
      const scrollY = window.scrollY;
      state.translation = language;
      localStorage.setItem("gurbani-translation", language);
      renderReader();
      window.scrollTo({ top: scrollY, behavior: "auto" });
    }, { "aria-pressed": String(state.translation === language) }));
  });
  shell.append(translationTabs);

  const verseList = el("div", "verse-list");
  verseList.setAttribute("aria-live", "off");
  verseList.style.setProperty("--reader-size", `${state.readerSize}px`);
  verseList.style.setProperty("--reader-line-spacing", String(state.lineSpacing));
  const verseEntries = [];
  const verseMarkButtons = [];
  current.verses.forEach((item, index) => {
    const searchQuery = current.highlightedVerseIndex === index ? current.searchQuery || "" : "";
    const entry = el("article", `verse-entry${searchQuery ? " is-search-match" : ""}`);
    entry.dataset.verseIndex = String(index);
    entry.id = `verse-${index + 1}`;
    entry.setAttribute("aria-label", translate(`Verse ${index + 1}`));
    const verseId = item.verseId ?? item.verse?.verseId;
    const key = makeBookmarkKey(current.type, current.id, verseId ?? index);
    const savedVerse = state.bookmarks.some((saved) => saved.key === key);
    const markButton = button(savedVerse ? "★" : "☆", "verse-mark-button", () => {
      state.readerIndex = index;
      toggleBookmark();
    }, { "aria-label": translate(`${savedVerse ? "Remove bookmark from" : "Bookmark"} verse ${index + 1}`), "aria-pressed": String(savedVerse) });
    const text = verseText(item);
    const verse = el("p", `verse-line${item.header > 0 ? " has-header" : ""}${state.bookmarks.some((saved) => saved.key === key) ? " is-bookmarked" : ""}`);
    appendHighlightedText(verse, text, searchQuery);
    entry.append(markButton, verse);
    const transliteration = transliterationText(item);
    let highlightedSecondary = false;
    if (transliteration) {
      const line = el("p", "translation-line transliteration");
      highlightedSecondary = Boolean(searchQuery && !containsSearchText(text, searchQuery) && containsSearchText(transliteration, searchQuery));
      appendHighlightedText(line, transliteration, highlightedSecondary ? searchQuery : "");
      entry.append(line);
    }
    const translation = translationText(item, state.translation);
    if (translation) {
      const line = el("p", "translation-line");
      const highlightTranslation = Boolean(searchQuery && !containsSearchText(text, searchQuery) && !highlightedSecondary && containsSearchText(translation, searchQuery));
      appendHighlightedText(line, translation, highlightTranslation ? searchQuery : "");
      highlightedSecondary = highlightedSecondary || highlightTranslation;
      entry.append(line);
    }
    if (searchQuery && !containsSearchText(text, searchQuery) && !highlightedSecondary) {
      const matchingText = matchingSearchText(item, searchQuery);
      if (matchingText) {
        const line = el("p", "translation-line search-match-line");
        appendHighlightedText(line, matchingText, searchQuery);
        entry.append(line);
      }
    }
    verseList.append(entry);
    verseEntries.push(entry);
    verseMarkButtons.push(markButton);
  });
  if (!verseEntries.length) {
    verseList.append(el("p", "empty-note", "No readable text is available for this selection."));
  }
  shell.append(verseList);

  const actions = el("div", "utility-row");
  actions.append(button("Copy verse", "action-button", () => copyVerse(verseText(current.verses[state.readerIndex]))));
  actions.append(button("Share", "action-button", () => shareVerse(current.title, verseText(current.verses[state.readerIndex]))));
  actions.append(button(current.view === "hukam" ? "Hukamnama home" : "Back to list", "action-button", () => changeView(isAng ? "all" : current.view || "nitnem")));
  shell.append(actions);
  app.replaceChildren(shell);

  let activeVerseEntry = null;
  const refreshControls = (index = state.readerIndex) => {
    if (index < 0 || index >= current.verses.length) return;
    state.readerIndex = index;
    const percent = Math.max(1, Math.round(((index + 1) / current.verses.length) * 100));
    progressBar.setAttribute("aria-valuenow", String(percent));
    progressFill.style.width = `${percent}%`;
    readerMeta.textContent = translate(isAng
      ? `Ang ${current.ang} · Verse ${index + 1} of ${current.verses.length}`
      : current.view === "hukam"
        ? `${current.dateText}${current.ang ? ` · Ang ${current.ang}` : ""} · Verse ${index + 1} of ${current.verses.length}`
        : `Verse ${index + 1} of ${current.verses.length}`);
    const activeBookmark = currentBookmark();
    const saved = activeBookmark && state.bookmarks.some((entry) => entry.key === activeBookmark.key);
    verseBookmarkButton.textContent = translate(saved ? "★ Saved verse" : "☆ Bookmark verse");
    verseBookmarkButton.classList.toggle("is-saved", Boolean(saved));
    verseBookmarkButton.setAttribute("aria-pressed", String(Boolean(saved)));
    const activeVerseKey = makeBookmarkKey(current.type, current.id, current.verses[index]?.verseId ?? current.verses[index]?.verse?.verseId ?? index);
    const activeEntry = verseEntries[index];
    if (activeVerseEntry && activeVerseEntry !== activeEntry) activeVerseEntry.classList.remove("is-current");
    activeVerseEntry = activeEntry;
    activeVerseEntry?.classList.add("is-current");
    activeVerseEntry?.classList.toggle("is-bookmarked", state.bookmarks.some((entry) => entry.key === activeVerseKey));
    const markButton = verseMarkButtons[index];
    if (markButton) {
      const savedCurrent = state.bookmarks.some((entry) => entry.key === activeVerseKey);
      markButton.textContent = savedCurrent ? "★" : "☆";
      markButton.classList.toggle("is-saved", savedCurrent);
      markButton.setAttribute("aria-label", translate(`${savedCurrent ? "Remove bookmark from" : "Bookmark"} verse ${index + 1}`));
      markButton.setAttribute("aria-pressed", String(savedCurrent));
    }
  };
  state.readerControlUpdate = refreshControls;
  state.readerFavoriteUpdate = () => {
    const saved = state.favorites.some((favorite) => favorite.key === currentFavoriteKey(current));
    favoriteButton.textContent = translate(isAng ? (saved ? "★ Ang saved" : "☆ Save Ang") : (saved ? "★ Favorite" : "☆ Favorite Bani"));
    favoriteButton.classList.toggle("is-saved", saved);
    favoriteButton.setAttribute("aria-pressed", String(saved));
  };
  refreshControls();
  if ("IntersectionObserver" in window) {
    state.readerObserver = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) refreshControls(Number(visible.target.dataset.verseIndex));
    }, { rootMargin: "-35% 0px -50% 0px", threshold: 0 });
    verseEntries.forEach((entry) => state.readerObserver.observe(entry));
  }
}

function scrollToVerse(index) {
  const verse = app.querySelector(`[data-verse-index="${index}"]`);
  if (!verse) return;
  state.readerIndex = index;
  state.readerControlUpdate?.(index);
  verse.scrollIntoView({ behavior: "smooth", block: "center" });
}

function adjustFont(change) {
  const scrollY = window.scrollY;
  state.readerSize = Math.min(38, Math.max(18, state.readerSize + change));
  localStorage.setItem("gurbani-reader-size", String(state.readerSize));
  if (state.current) {
    renderReader();
    window.scrollTo({ top: scrollY, behavior: "auto" });
  } else if (state.view === "settings") {
    renderSettings();
  }
}

async function copyVerse(text) {
  if (!text) return;
  try {
    await navigator.clipboard.writeText(text);
    const status = app.querySelector(".share-status");
    if (status) status.textContent = translate("Verse copied.");
  } catch {
    const status = el("p", "status-message error share-status", "Clipboard access is unavailable in this browser.");
    app.querySelector(".page-shell")?.append(status);
  }
}

async function shareVerse(title, text) {
  if (!text) return;
  try {
    if (navigator.share) await navigator.share({ title, text });
    else await navigator.clipboard.writeText(`${title}\n${text}`);
  } catch (error) {
    if (error.name !== "AbortError") showError(new Error("Sharing is unavailable. You can copy the verse instead."));
  }
}

function renderKirtan() {
  const shell = pageShell("Gurbani Kirtan", "Darbar Sahib Live Kirtan", "Listen to and watch the official SGPC Amritsar live stream from Sri Harmandir Sahib, or play authorized recordings from your device.");
  const liveSection = el("section", "live-kirtan");
  liveSection.append(sectionHeading("Official SGPC Amritsar broadcast", "Live Kirtan audio and video from Sachkhand Sri Harmandir Sahib"));
  const liveNote = el("p", "form-help", "Open SGPC's Live page to choose its audio-only or video broadcast. YouTube provides the playback and volume controls. Availability follows the broadcast schedule.");
  const liveLinks = el("div", "live-kirtan-links");
  const liveLink = el("a", "action-button primary", "Live Kirtan audio & video ↗");
  liveLink.href = SGPC_LIVE_URL;
  liveLink.target = "_blank";
  liveLink.rel = "noopener noreferrer";
  const streamsLink = el("a", "action-button", "Browse SGPC live streams ↗");
  streamsLink.href = SGPC_STREAMS_URL;
  streamsLink.target = "_blank";
  streamsLink.rel = "noopener noreferrer";
  const channelLink = el("a", "action-button", "SGPC Amritsar channel ↗");
  channelLink.href = SGPC_CHANNEL_URL;
  channelLink.target = "_blank";
  channelLink.rel = "noopener noreferrer";
  liveLinks.append(liveLink, streamsLink, channelLink);
  liveSection.append(liveNote, liveLinks);
  shell.append(liveSection, sectionHeading("Play your own audio", "Authorized local recordings"));
  shell.append(el("p", "notice", "Choose audio files you own or are authorized to use. Track title and Ragi details are taken from the file name unless you add them yourself."));
  const picker = el("label", "action-button import-label", "Add audio files");
  const input = el("input", "import-input");
  input.type = "file";
  input.accept = "audio/*";
  input.multiple = true;
  input.setAttribute("aria-label", translate("Add authorized audio files"));
  input.addEventListener("change", (event) => {
    const files = [...event.currentTarget.files];
    const rejected = files.filter((file) => !file.type.startsWith("audio/"));
    audioState.tracks.forEach((track) => URL.revokeObjectURL(track.url));
    audioState.tracks = files.filter((file) => file.type.startsWith("audio/")).map((file) => ({
      title: file.name.replace(/\.[^.]+$/, ""),
      ragi: "",
      file,
      url: URL.createObjectURL(file)
    }));
    audioState.currentIndex = audioState.tracks.length ? 0 : -1;
    renderKirtan();
    if (rejected.length) app.querySelector(".audio-message").textContent = translate(`${rejected.length} non-audio file(s) were skipped.`);
  });
  picker.append(input);
  shell.append(picker);
  const message = el("p", "form-help audio-message", audioState.tracks.length ? `${audioState.tracks.length} local track(s) in this session.` : "No audio loaded. Select one or more local audio files to begin.");
  shell.append(message);
  if (audioState.tracks.length) {
    const track = audioState.tracks[audioState.currentIndex];
    const player = el("section", "audio-player");
    const trackHeading = el("p", "audio-track", track.title);
    const titleField = el("div", "ang-field");
    const titleLabel = el("label", "", "Track title");
    titleLabel.htmlFor = "track-title";
    const titleInput = el("input", "ang-input");
    titleInput.id = "track-title";
    titleInput.value = track.title;
    titleInput.addEventListener("change", () => {
      track.title = titleInput.value.trim() || track.file.name;
      trackHeading.textContent = track.title;
      const playlistTrack = app.querySelector(`[data-track-index="${audioState.currentIndex}"]`);
      if (playlistTrack) playlistTrack.textContent = `${audioState.currentIndex + 1}. ${track.title}`;
    });
    titleField.append(titleLabel, titleInput);
    const ragiField = el("div", "ang-field");
    const ragiLabel = el("label", "", "Ragi (optional)");
    ragiLabel.htmlFor = "track-ragi";
    const ragiInput = el("input", "ang-input");
    ragiInput.id = "track-ragi";
    ragiInput.value = track.ragi;
    ragiInput.addEventListener("change", () => {
      track.ragi = ragiInput.value.trim();
      ragiInfo.textContent = translate(track.ragi ? `Ragi: ${track.ragi}` : "Ragi information not provided");
    });
    ragiField.append(ragiLabel, ragiInput);
    const ragiInfo = el("p", "reader-meta", track.ragi ? `Ragi: ${track.ragi}` : "Ragi information not provided");
    player.append(trackHeading, titleField, ragiField, ragiInfo);
    const controls = el("div", "utility-row");
    const previous = button("Previous track", "action-button", () => selectAudioTrack(audioState.currentIndex - 1));
    const next = button("Next track", "action-button", () => selectAudioTrack(audioState.currentIndex + 1));
    previous.disabled = audioState.currentIndex <= 0;
    next.disabled = audioState.currentIndex >= audioState.tracks.length - 1;
    controls.append(previous, next);
    const favoriteKey = `track:${track.file.name}`;
    const favorite = state.favorites.some((saved) => saved.key === favoriteKey);
    controls.append(button(favorite ? "★ Saved track" : "☆ Save track", "bookmark-button", () => {
      state.favorites = favorite ? state.favorites.filter((saved) => saved.key !== favoriteKey) : [{ key: favoriteKey, type: "track", title: track.title, fileName: track.file.name }, ...state.favorites];
      persistFavorites();
      renderKirtan();
    }));
    player.append(controls);
    const audio = document.createElement("audio");
    audio.controls = true;
    audio.preload = "metadata";
    audio.src = track.url;
    audio.setAttribute("aria-label", translate(`Audio player for ${track.title}`));
    player.append(audio);
    shell.append(player);
    const playlist = el("ol", "bookmarks-list");
    audioState.tracks.forEach((item, index) => {
      const row = el("li", "bookmark-row");
      row.append(button(`${index + 1}. ${item.title}`, "bookmark-open playlist-track", () => selectAudioTrack(index), { "data-track-index": String(index) }));
      playlist.append(row);
    });
    shell.append(sectionHeading("Playlist", `${audioState.tracks.length} local tracks`), playlist);
    if (state.audioAutoplay) audio.play().catch(() => {
      const notice = el("p", "status-message", "Playback did not start automatically. Press play to begin.");
      player.append(notice);
    });
  }
  app.replaceChildren(shell);
}

function selectAudioTrack(index) {
  if (index < 0 || index >= audioState.tracks.length) return;
  audioState.currentIndex = index;
  renderKirtan();
}

function renderArdaas() {
  const shell = pageShell("Ardaas", "Ardaas Sahib", "Read only text supplied by GurbaniDB or imported from a source you trust. No Ardaas verses are generated by this website.");
  const matches = [
    ...state.importedBanis.filter((item) => /ard(a|aa)s/i.test(item.title)),
    ...state.catalog.filter((item) => /ard(a|aa)s/i.test(catalogName(item)))
  ];
  if (matches.length) {
    const grid = el("div", "bani-grid");
    matches.forEach((item) => grid.append(makeBaniItem(item)));
    shell.append(sectionHeading("Available verified-text records", `${matches.length} source record(s)`), grid);
  } else {
    shell.append(el("p", "notice", "Verified Ardaas text is not currently available in the connected catalog. Import a verified text file with its source details to read it here."));
  }
  shell.append(importControl());
  app.replaceChildren(shell);
}

function openFavorite(favorite) {
  if (favorite.type === "ang") return loadAng(Number(favorite.ang || favorite.id));
  if (favorite.type === "bani") {
    const imported = state.importedBanis.find((item) => String(item.id) === String(favorite.id));
    if (imported) return openBani(imported, imported.title);
    if (String(favorite.id).startsWith("import:")) {
      showError(new Error("This imported text is not loaded. Re-import its verified JSON file to open it."));
      return;
    }
    return loadBani(favorite.id, favorite.title);
  }
  if (favorite.type === "shabad") return loadShabad(favorite.id, favorite.title, favorite.view);
  if (favorite.type === "track") {
    changeView("kirtan");
    const index = audioState.tracks.findIndex((track) => track.file.name === favorite.fileName || track.title === favorite.title);
    if (index >= 0) selectAudioTrack(index);
    return;
  }
}

function renderFavorites() {
  const shell = pageShell("Your library", "Favorites", "Saved Banis, Angs, tracks, and verse bookmarks stay on this device.");
  if (!state.favorites.length && !state.bookmarks.length) {
    shell.append(el("p", "empty-note", "No favorites or bookmarks yet. Save a Bani, verse, Ang, or Kirtan track while reading."));
  }
  if (state.favorites.length) {
    shell.append(sectionHeading("Saved items", `${state.favorites.length} favorite(s)`));
    const list = el("ul", "bookmarks-list");
    state.favorites.forEach((favorite) => {
      const row = el("li", "bookmark-row");
      const open = button("", "bookmark-open", () => openFavorite(favorite));
      open.append(el("strong", "", favorite.title || favorite.type));
      open.append(el("small", "", favorite.type === "ang" ? `Sri Guru Granth Sahib Ji · Ang ${favorite.ang || favorite.id}` : favorite.type === "track" ? "Local track; reselect its file after refresh" : favorite.type));
      const remove = button("Remove", "remove-bookmark", () => {
        state.favorites = state.favorites.filter((item) => item.key !== favorite.key);
        persistFavorites();
        renderFavorites();
      });
      row.append(open, remove);
      list.append(row);
    });
    shell.append(list);
  }
  shell.append(sectionHeading("Saved verses", `${state.bookmarks.length} bookmark(s)`), renderBookmarks());
  app.replaceChildren(shell);
}

function renderSettings() {
  const shell = pageShell("Personalize", "Settings", "Your display and reading preferences are stored locally in this browser.");
  const grid = el("div", "settings-grid");
  const themeCard = el("div", "setting-card");
  themeCard.append(el("p", "", "Reading theme"));
  themeCard.append(button(document.documentElement.dataset.theme === "light" ? "Light" : "Dark", "setting-control", () => {
    themeToggle.click();
    renderSettings();
  }));
  grid.append(themeCard);

  const languageCard = el("div", "setting-card");
  languageCard.append(el("p", "", "Interface language"));
  const language = document.createElement("select");
  language.className = "setting-control";
  language.setAttribute("aria-label", translate("Interface language"));
  [["en", "English"], ["pa", "ਪੰਜਾਬੀ"], ["hi", "हिन्दी"]].forEach(([value, label]) => {
    const option = el("option", "", label);
    option.value = value;
    language.append(option);
  });
  language.value = state.uiLanguage;
  language.addEventListener("change", () => {
    state.uiLanguage = language.value;
    localStorage.setItem("gurbani-ui-language", state.uiLanguage);
    document.documentElement.lang = state.uiLanguage === "pa" ? "pa" : state.uiLanguage;
    document.title = translate("Gurbani Sahib | A peaceful place to read");
    localizeStaticContent();
    localizeNavigation();
    syncThemeButton(document.documentElement.dataset.theme !== "light");
    renderView();
  });
  languageCard.append(language);
  grid.append(languageCard);

  const sizeCard = el("div", "setting-card");
  sizeCard.append(el("p", "", "Gurmukhi text size"), button("A−", "setting-control", () => adjustFont(-2)), button("A+", "setting-control", () => adjustFont(2)), el("small", "", `${state.readerSize}px`));
  grid.append(sizeCard);

  const spacingCard = el("div", "setting-card");
  spacingCard.append(el("p", "", "Reading line spacing"));
  const spacing = document.createElement("input");
  spacing.type = "range";
  spacing.min = "1.4";
  spacing.max = "2.6";
  spacing.step = "0.1";
  spacing.value = String(state.lineSpacing);
  spacing.setAttribute("aria-label", translate("Reading line spacing"));
  spacing.addEventListener("input", () => {
    state.lineSpacing = Number(spacing.value);
    localStorage.setItem("gurbani-line-spacing", String(state.lineSpacing));
  });
  spacingCard.append(spacing);
  grid.append(spacingCard);

  const autoplayCard = el("div", "setting-card");
  autoplayCard.append(el("p", "", "Audio autoplay"), el("small", "", "Only applies after selecting a local track."));
  const autoplay = document.createElement("input");
  autoplay.type = "checkbox";
  autoplay.checked = state.audioAutoplay;
  autoplay.setAttribute("aria-label", translate("Enable audio autoplay"));
  autoplay.addEventListener("change", () => {
    state.audioAutoplay = autoplay.checked;
    localStorage.setItem("gurbani-audio-autoplay", String(state.audioAutoplay));
  });
  autoplayCard.append(autoplay);
  grid.append(autoplayCard);
  shell.append(grid);
  shell.append(button("Reset preferences", "action-button", resetPreferences));
  app.replaceChildren(shell);
}

function resetPreferences() {
  ["gurbani-theme", "gurbani-reader-size", "gurbani-translation", "gurbani-line-spacing", "gurbani-audio-autoplay", "gurbani-ui-language"].forEach((key) => localStorage.removeItem(key));
  state.readerSize = 25;
  state.translation = "pa";
  state.lineSpacing = 1.95;
  state.audioAutoplay = false;
  state.uiLanguage = "pa";
  delete document.documentElement.dataset.theme;
  document.documentElement.lang = "pa";
  document.title = translate("Gurbani Sahib | A peaceful place to read");
  localizeStaticContent();
  syncThemeButton(true);
  localizeNavigation();
  renderSettings();
}

function localizeNavigation() {
  const labels = {
    en: ["Home", "Nitnem Sahib", "Sri Guru Granth Sahib Ji", "Dasam Granth Sahib", "Bhai Gurdas Ji Vaar", "Bani and Paath", "Gurbani Search", "Gurbani Kirtan", "Hukamnama", "Favorites", "Settings"],
    pa: ["ਮੁੱਖ ਪੰਨਾ", "ਨਿਤਨੇਮ ਸਾਹਿਬ", "ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ", "ਦਸਮ ਗ੍ਰੰਥ ਸਾਹਿਬ", "ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਵਾਰਾਂ", "ਬਾਣੀ ਅਤੇ ਪਾਠ", "ਗੁਰਬਾਣੀ ਖੋਜ", "ਗੁਰਬਾਣੀ ਕੀਰਤਨ", "ਹੁਕਮਨਾਮਾ", "ਮਨਪਸੰਦ", "ਸੈਟਿੰਗਾਂ"],
    hi: ["मुखपृष्ठ", "नितनेम साहिब", "श्री गुरु ग्रंथ साहिब जी", "दसम ग्रंथ साहिब", "भाई गुरदास जी वार", "बाणी और पाठ", "गुरबाणी खोज", "गुरबाणी कीर्तन", "हुकमनामा", "पसंदीदा", "सेटिंग्स"]
  };
  navButtons.forEach((nav, index) => {
    const label = labels[state.uiLanguage]?.[index] || labels.en[index];
    const labelElement = nav.querySelector(".nav-label");
    if (labelElement) labelElement.textContent = label;
    nav.setAttribute("aria-label", label);
  });
}

function localizeStaticContent() {
  document.querySelectorAll("[data-i18n]").forEach((node) => {
    node.textContent = translate(node.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
    node.setAttribute("placeholder", translate(node.dataset.i18nPlaceholder));
  });
  document.querySelectorAll("[data-i18n-aria-label]").forEach((node) => {
    node.setAttribute("aria-label", translate(node.dataset.i18nAriaLabel));
  });
}

function makeGurmukhiKeyboard(input) {
  const keyboard = el("div", "gurmukhi-keyboard");
  keyboard.id = "gurmukhi-keyboard";
  keyboard.hidden = true;
  const insertText = (text) => {
    const start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? start;
    input.setRangeText(text, start, end, "end");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus({ preventScroll: true });
  };
  const appendRows = (rows, groupName) => {
    keyboard.append(el("p", "keyboard-group-label", groupName));
    rows.forEach((letters, index) => {
      const row = el("div", "keyboard-row");
      row.setAttribute("role", "group");
      row.setAttribute("aria-label", translate(`${groupName} row ${index + 1}`));
      letters.forEach((letter) => {
        const key = button(letter, "gurmukhi-key", () => insertText(letter), { "aria-label": `Insert ${letter}` });
        key.addEventListener("pointerdown", (event) => event.preventDefault());
        row.append(key);
      });
      keyboard.append(row);
    });
  };
  appendRows(GURMUKHI_KEY_ROWS, "੩੫ ਗੁਰਮੁਖੀ ਅੱਖਰ");
  appendRows(GURMUKHI_MARK_ROWS, "ਮਾਤਰਾਂ ਅਤੇ ਨਿਸ਼ਾਨ");
  const controls = el("div", "keyboard-row keyboard-actions");
  const space = button("Space", "gurmukhi-key keyboard-wide-key", () => insertText(" "), { "aria-label": "Insert a space" });
  const backspace = button("⌫", "gurmukhi-key keyboard-action-key", () => {
    let start = input.selectionStart ?? input.value.length;
    const end = input.selectionEnd ?? start;
    if (start === end && start > 0) {
      start = Array.from(input.value.slice(0, start)).slice(0, -1).join("").length;
    }
    input.setRangeText("", start, end, "end");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus({ preventScroll: true });
  }, { "aria-label": "Backspace" });
  const clear = button("Clear", "gurmukhi-key keyboard-action-key", () => {
    input.setRangeText("", 0, input.value.length, "end");
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.focus({ preventScroll: true });
  }, { "aria-label": "Clear search text" });
  [space, backspace, clear].forEach((key) => {
    key.addEventListener("pointerdown", (event) => event.preventDefault());
    controls.append(key);
  });
  keyboard.append(controls);
  return keyboard;
}

function renderSearch() {
  const shell = pageShell("Find Gurbani", "Gurbani Search", "Search verified GurbaniDB text in Gurmukhi, or search imported and currently loaded text by transliteration and available translations.");
  const form = el("form", "search-form");
  const input = el("input", "search-input");
  input.type = "search";
  input.name = "query";
  input.autocomplete = "off";
  input.placeholder = translate("Gurmukhi, transliteration, or translation");
  input.setAttribute("aria-label", translate("Search Gurbani text"));
  input.value = state.searchQuery;
  const submit = el("button", "action-button primary", "Search");
  submit.type = "submit";
  form.append(input, submit);
  const keyboardToggle = button("Show Gurmukhi keyboard", "action-button keyboard-toggle", () => {
    const show = keyboard.hidden;
    keyboard.hidden = !show;
    keyboardToggle.textContent = translate(show ? "Hide Gurmukhi keyboard" : "Show Gurmukhi keyboard");
    keyboardToggle.setAttribute("aria-expanded", String(show));
  }, { "aria-expanded": "false", "aria-controls": "gurmukhi-keyboard" });
  const keyboard = makeGurmukhiKeyboard(input);
  const help = el("p", "form-help", "Search Sri Guru Granth Sahib Ji and Dasam Granth in GurbaniDB, and Bhai Gurdas Ji Vaars in the locally loaded text. Enter opening letters of words; library results are paginated.");
  const results = el("div", "search-results");
  let liveSearchTimer = null;
  input.addEventListener("input", () => {
    window.clearTimeout(liveSearchTimer);
    state.searchRequest += 1;
    state.searchQuery = input.value;
    const normalized = input.value.trim().normalize("NFC");
    const hasGurmukhiPrefix = /[\u0a00-\u0a7f]/u.test(normalized);
    if (hasGurmukhiPrefix) {
      liveSearchTimer = window.setTimeout(() => {
        searchGurbani(normalized, results, submit, 1);
      }, 180);
    } else {
      results.replaceChildren();
    }
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    state.searchQuery = input.value;
    searchGurbani(state.searchQuery, results, submit, 1);
  });
  shell.append(form, keyboardToggle, keyboard, help, results);
  app.replaceChildren(shell);
  if (state.searchQuery) searchGurbani(state.searchQuery, results, submit, 1);
  else input.focus({ preventScroll: true });
}

async function searchGurbani(query, results, submit, pageNumber = 1) {
  const normalized = query.trim().normalize("NFC");
  results.replaceChildren();
  if (!normalized) {
    results.append(el("p", "status-message", "Enter a Gurmukhi search term."));
    return;
  }
  const requestId = ++state.searchRequest;
  submit.disabled = true;
  const localMatches = [];
  const lower = normalized.toLocaleLowerCase();
  const isGurmukhi = /[\u0a00-\u0a7f]/u.test(normalized);
  if (!isGurmukhi && state.availableRecord?.type === "ang") {
    const currentAng = Number(state.availableRecord.ang);
    if (currentAng >= 1 && currentAng <= SGGS_MAX_ANG) {
      state.availableRecord.verses.forEach((verse, index) => {
        const haystack = [verseText(verse), transliterationText(verse), translationText(verse, "pa"), translationText(verse, "hi"), translationText(verse, "en")].join(" ").toLocaleLowerCase();
        if (haystack.includes(lower)) localMatches.push({ verse, index, record: state.availableRecord });
      });
    }
  }
  if (state.gurdasData?.vaars) {
    Object.keys(state.gurdasData.vaars).forEach((vaarNumber) => {
      const verses = gurdasVaarVerses(Number(vaarNumber));
      const title = `Bhai Gurdas Ji Vaar ${vaarNumber}`;
      const record = {
        type: "gurdas",
        id: `gurdas-vaar-${vaarNumber}`,
        title,
        verses,
        source: state.gurdasData.source?.name || "GurbaniHub"
      };
      verses.forEach((verse, index) => {
        const haystack = [
          verseText(verse),
          transliterationText(verse),
          translationText(verse, "pa"),
          translationText(verse, "hi"),
          translationText(verse, "en")
        ].join(" ").toLocaleLowerCase();
        if (haystack.includes(lower)) localMatches.push({ verse, index, record });
      });
    });
  }
  if (localMatches.length) {
    results.append(sectionHeading("Matches in available text", `${localMatches.length} result(s)`));
    const list = el("ul", "result-list");
    localMatches.slice(0, 100).forEach(({ verse, index, bani, record }) => {
      const li = el("li");
      const title = bani?.title || record?.title || "Available Gurbani";
      const result = button("", "result-button", () => {
        if (bani) {
          setCurrentReader("bani", String(bani.id), title, bani.verses, { view: "search", imported: true, source: bani.source, searchQuery: normalized, highlightedVerseIndex: index });
          state.readerIndex = index;
        } else if (record?.type === "ang") loadAng(record.ang, { searchQuery: normalized, highlightedVerseIndex: index }).then(() => scrollToVerse(index));
        else if (record?.type === "shabad") {
          setCurrentReader("shabad", record.id, title, record.verses, { view: "search", searchQuery: normalized, highlightedVerseIndex: index });
          state.readerIndex = index;
        } else if (record?.type === "gurdas") {
          setCurrentReader("bani", record.id, title, record.verses, {
            view: "gurdas",
            source: record.source,
            searchQuery: normalized,
            highlightedVerseIndex: index
          });
          state.readerIndex = index;
        } else if (record?.type === "bani") {
          setCurrentReader("bani", record.id, title, record.verses, { view: "search", imported: record.imported, source: record.source, searchQuery: normalized, highlightedVerseIndex: index });
          state.readerIndex = index;
        }
        if (bani || record?.type !== "ang") {
          renderReader();
          scrollToVerse(index);
        }
      });
      const line = verseText(verse);
      const resultText = el("span", "result-text");
      appendHighlightedText(resultText, line, normalized);
      result.append(resultText);
      if (!containsSearchText(line, normalized)) {
        const matchingText = matchingSearchText(verse, normalized);
        if (matchingText) {
          const match = el("span", "result-match");
          appendHighlightedText(match, matchingText, normalized);
          result.append(match);
        }
      }
      result.append(el("span", "result-detail", `${title} · Verse ${index + 1}`));
      li.append(result);
      list.append(li);
    });
    results.append(list);
  }

  if (!isGurmukhi) {
    results.append(el("p", "form-help", localMatches.length ? "These results only match text imported or loaded in this browser." : "No match in currently loaded or imported text. Use a Gurmukhi query to search GurbaniDB."));
    submit.disabled = false;
    return;
  }
  results.append(el("p", "status-message", "Searching GurbaniDB…"));
  try {
    const searchTerm = normalized;
    const searchSources = [
      { id: "G", title: "Sri Guru Granth Sahib Ji" },
      { id: "D", title: "Dasam Granth" }
    ];
    const responses = await Promise.allSettled(searchSources.map(({ id }) =>
      fetchJSON(`/search/${encodeURIComponent(searchTerm)}?searchtype=0&page=${pageNumber}&results=100&source=${id}`)
    ));
    if (requestId !== state.searchRequest) return;
    results.querySelector(".status-message")?.remove();
    let totalPages = 1;
    let activePage = pageNumber;
    const failedSources = [];
    let remoteResultCount = 0;
    responses.forEach((response, sourceIndex) => {
      const source = searchSources[sourceIndex];
      if (response.status === "rejected") {
        failedSources.push(`${source.title}: ${response.reason.message}`);
        return;
      }
      const data = response.value;
      const apiVerses = Array.isArray(data.verses) ? data.verses : [];
      const sourceVerses = apiVerses.filter((item) => {
        if (item.source?.sourceId !== source.id) return false;
        if (source.id !== "G") return true;
        const ang = Number(item.pageNo);
        return ang >= 1 && ang <= SGGS_MAX_ANG;
      });
      const resultsByRecord = new Map();
      sourceVerses.forEach((item) => {
        const recordId = item.shabadId ?? item.shabad?.shabadId ?? item.baniId ?? item.bani?.baniId;
        if (recordId !== undefined && recordId !== null && !resultsByRecord.has(String(recordId))) {
          resultsByRecord.set(String(recordId), item);
        }
      });
      const sourceResults = [...resultsByRecord.values()];
      remoteResultCount += sourceResults.length;
      const sourceTotalPages = Number(data.resultsInfo?.pages?.totalPages) || 1;
      totalPages = Math.max(totalPages, sourceTotalPages);
      activePage = Number(data.resultsInfo?.pages?.page) || activePage;
      if (!sourceResults.length) return;
      const sourceName = source.id === "G" ? "Shabads" : source.title;
      const detail = `${sourceResults.length} result(s) on page ${activePage} of ${sourceTotalPages} · ${data.resultsInfo?.totalResults ?? sourceVerses.length} matching Tuk(s)`;
      results.append(sectionHeading(sourceName, detail));
      const list = el("ul", "result-list");
      sourceResults.forEach((item) => {
        const li = el("li");
        const shabadId = item.shabadId ?? item.shabad?.shabadId;
        const baniId = item.baniId ?? item.bani?.baniId;
        const line = verseText(item);
        const targetVerseId = item.verseId ?? item.verse?.verseId;
        const result = button("", "result-button", () => {
          if (shabadId !== undefined && shabadId !== null) loadShabad(shabadId, line, "search", targetVerseId, normalized);
          else loadBani(baniId, line);
        });
        const resultText = el("span", "result-text");
        appendHighlightedText(resultText, line, normalized);
        result.append(resultText);
        const resultDetail = [item.writer?.english, item.pageNo ? `${source.id === "G" ? "Ang" : "Page"} ${item.pageNo}` : "", targetVerseId ? `Verse ${targetVerseId}` : ""].filter(Boolean).join(" · ");
        result.append(el("span", "result-detail", resultDetail || `Open complete ${source.title}`));
        li.append(result);
        list.append(li);
      });
      results.append(list);
    });
    if (!remoteResultCount && !localMatches.length && !failedSources.length) {
      results.append(el("p", "status-message", "No GurbaniDB matches were returned. Try another opening Gurmukhi letter."));
    }
    if (failedSources.length) {
      results.append(el("p", "status-message error", `Some GurbaniDB searches were unavailable: ${failedSources.join("; ")}`));
    }
    if (totalPages > 1) {
      const pagination = el("div", "reader-pagination");
      const previous = button("← Previous", "action-button", () => searchGurbani(normalized, results, submit, activePage - 1));
      const next = button("Next →", "action-button primary", () => searchGurbani(normalized, results, submit, activePage + 1));
      previous.disabled = activePage <= 1;
      next.disabled = activePage >= totalPages;
      pagination.append(previous, el("p", "", `Page ${activePage} of ${totalPages}`), next);
      results.append(pagination);
    }
  } catch (error) {
    if (requestId === state.searchRequest) {
      results.querySelector(".status-message")?.remove();
      if (!localMatches.length) showError(error, results);
      else results.append(el("p", "status-message error", `GurbaniDB search unavailable (${error.message}); showing only available-text matches.`));
    }
  } finally {
    if (requestId === state.searchRequest) submit.disabled = false;
  }
}

function renderHukamnama() {
  loadHukamnama();
}

function renderHukamArchiveForm(dateValue) {
  const form = el("form", "archive-form");
  const field = el("div", "ang-field");
  const label = el("label", "", "Read a Hukamnama by date");
  label.htmlFor = "hukam-date";
  const input = el("input", "ang-input");
  input.id = "hukam-date";
  input.type = "date";
  input.value = dateValue || localDateValue();
  input.required = true;
  field.append(label, input);
  const submit = el("button", "action-button", "Read date");
  submit.type = "submit";
  form.append(field, submit);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (input.value) loadHukamnama(input.value);
  });
  return form;
}

function localDateValue() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

async function loadHukamnama(dateValue = "") {
  if (state.loading) return;
  setBusy(true);
  app.replaceChildren(el("div", "loading-state", ""));
  try {
    const path = dateValue ? `/hukamnamas/${dateValue.split("-").map(Number).join("/")}` : "/hukamnamas";
    const data = await fetchJSON(path);
    const shabad = data.shabads?.[0];
    if (!shabad?.verses?.length) throw new Error("No Hukamnama was returned for that date.");
    const gregorian = data.date?.gregorian;
    const date = gregorian ? new Date(gregorian.year, gregorian.month - 1, gregorian.date) : new Date();
    const dateText = state.uiLanguage === "pa"
      ? formatPunjabiDate(date)
      : new Intl.DateTimeFormat(state.uiLanguage === "hi" ? "hi-IN" : "en-IN", { year: "numeric", month: "long", day: "numeric" }).format(date);
    const dateISO = gregorian ? `${gregorian.year}-${String(gregorian.month).padStart(2, "0")}-${String(gregorian.date).padStart(2, "0")}` : localDateValue();
    setCurrentReader("shabad", Number(shabad.shabadInfo?.shabadId), "Hukamnama", shabad.verses, {
      view: "hukam",
      dateText,
      dateISO,
      isLatest: Boolean(data.isLatest),
      ang: shabad.shabadInfo?.pageNo
    });
  } catch (error) {
    app.replaceChildren(pageShell("Sri Guru Granth Sahib Ji", "Hukamnama", "Read today's Hukamnama or choose a date from the archive."));
    app.querySelector(".page-shell").append(renderHukamArchiveForm(dateValue || localDateValue()));
    showError(error);
  } finally {
    setBusy(false);
  }
}

async function loadAng(ang, searchHighlight = null) {
  if (state.loading) return;
  if (!Number.isInteger(Number(ang)) || Number(ang) < 1 || Number(ang) > 1430) {
    showError(new Error("Enter an Ang number from 1 to 1430."));
    return;
  }
  const searchDetails = searchHighlight ? {
    searchQuery: searchHighlight.searchQuery,
    highlightedVerseIndex: searchHighlight.highlightedVerseIndex
  } : {};
  if (state.importedAngs[ang]) {
    const source = state.importedAngs[ang].source;
    setCurrentReader("ang", Number(ang), "Sri Guru Granth Sahib Ji", state.importedAngs[ang], { view: "all", ang: Number(ang), imported: true, source, ...searchDetails });
    return;
  }
  setBusy(true);
  app.replaceChildren(el("div", "loading-state", ""));
  try {
    const data = await fetchJSON(`/angs/${encodeURIComponent(ang)}`);
    if (!Array.isArray(data.page)) throw new Error("This Ang did not include readable verses.");
    const title = data.source?.unicode || "Sri Guru Granth Sahib Ji";
    setCurrentReader("ang", ang, title, data.page, { view: "all", ang, count: data.count, ...searchDetails });
  } catch (error) {
    const shell = pageShell("Sri Guru Granth Sahib Ji", "Ang reader", "Enter an Ang number from 1 to 1430, or try again when the library is available.");
    shell.append(renderAngForm(ang));
    app.replaceChildren(shell);
    showError(error);
  } finally {
    setBusy(false);
  }
}

function renderBookmarks() {
  if (!state.bookmarks.length) return el("p", "empty-note", "No saved verses yet.");
  const list = el("ul", "bookmarks-list");
  state.bookmarks.forEach((bookmark) => {
    const row = el("li", "bookmark-row");
    const open = button("", "bookmark-open", () => openBookmark(bookmark));
    open.append(el("strong", "", bookmark.title || "Saved verse"));
    open.append(el("small", "", `Verse ${bookmark.verseId ?? bookmark.index + 1}`));
    const remove = button("Remove", "remove-bookmark", () => {
      state.bookmarks = state.bookmarks.filter((saved) => saved.key !== bookmark.key);
      persistBookmarks();
      renderView();
    });
    row.append(open, remove);
    list.append(row);
  });
  return list;
}

async function openBookmark(bookmark) {
  if (bookmark.type === "shabad") await loadShabad(bookmark.id, bookmark.title, bookmark.view);
  else if (bookmark.type === "ang") await loadAng(bookmark.id);
  else {
    const imported = state.importedBanis.find((bani) => String(bani.id) === String(bookmark.id));
    if (imported) openBani(imported, imported.title);
    else if (String(bookmark.id).startsWith("import:")) {
      showError(new Error("This imported text is not loaded. Re-import its verified JSON file to open it."));
      return;
    }
    else await loadBani(bookmark.id, bookmark.title);
  }
  if (state.current) {
    const matchingVerse = bookmark.verseId
      ? state.current.verses.findIndex((verse) => (verse.verseId ?? verse.verse?.verseId) === bookmark.verseId)
      : -1;
    state.readerIndex = matchingVerse >= 0 ? matchingVerse : bookmark.index;
    state.current.view = bookmark.view || state.current.view;
    ["dateText", "dateISO", "isLatest", "ang"].forEach((key) => {
      if (bookmark[key] !== undefined) state.current[key] = bookmark[key];
    });
    renderReader();
    scrollToVerse(state.readerIndex);
  }
}

navButtons.forEach((nav) => nav.addEventListener("click", () => changeView(nav.dataset.view)));

const globalSearchForm = document.querySelector("#global-search-form");
const globalSearchInput = document.querySelector("#global-search");
globalSearchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.searchQuery = globalSearchInput.value.trim();
  changeView("search");
});

document.querySelector("#font-decrease").addEventListener("click", () => adjustFont(-2));
document.querySelector("#font-increase").addEventListener("click", () => adjustFont(2));
document.querySelector("#font-reset").addEventListener("click", () => {
  const scrollY = window.scrollY;
  state.readerSize = 25;
  localStorage.setItem("gurbani-reader-size", "25");
  if (state.current) {
    renderReader();
    window.scrollTo({ top: scrollY, behavior: "auto" });
  } else if (state.view === "settings") {
    renderSettings();
  }
});

const themeToggle = document.querySelector("#theme-toggle");
const savedTheme = localStorage.getItem("gurbani-theme");
if (savedTheme === "light") document.documentElement.dataset.theme = "light";
syncThemeButton(savedTheme !== "light");
themeToggle.addEventListener("click", () => {
  const light = document.documentElement.dataset.theme !== "light";
  if (light) document.documentElement.dataset.theme = "light";
  else delete document.documentElement.dataset.theme;
  localStorage.setItem("gurbani-theme", light ? "light" : "dark");
  syncThemeButton(!light);
});

function syncThemeButton(dark) {
  themeToggle.setAttribute("aria-pressed", String(dark));
  themeToggle.title = translate(dark ? "Switch to light mode" : "Switch to dark mode");
  themeToggle.querySelector(".theme-label").textContent = translate(dark ? "Light mode" : "Dark mode");
}

async function initialize() {
  if (!["en", "pa", "hi"].includes(state.uiLanguage)) state.uiLanguage = "pa";
  document.documentElement.lang = state.uiLanguage === "pa" ? "pa" : state.uiLanguage;
  document.title = translate("Gurbani Sahib | A peaceful place to read");
  localizeStaticContent();
  localizeNavigation();
  try {
    const catalog = await fetchJSON("/banis");
    state.catalog = Array.isArray(catalog) ? catalog : [];
  } catch (error) {
    state.catalog = [];
    state.catalogError = error.message;
  }
  try {
    const response = await fetch("./assets/gurdas-vaars.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(`Gurdas Vaar text returned ${response.status}.`);
    state.gurdasData = await response.json();
  } catch (error) {
    state.gurdasData = null;
    console.warn("Gurdas Vaar text could not be loaded.", error);
  }
  setBusy(false);
  renderHome();
  window.setInterval(updateHomeDateTime, 1000);
}

initialize();

if ("serviceWorker" in navigator && window.isSecureContext && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch((error) => {
      console.error("Service worker registration failed:", error);
    });
  });
}