# Gurbani Sahib

A responsive, static Gurbani reading website with a Punjabi-default interface, built with HTML, CSS, and vanilla JavaScript. No build step or paid API key is required.

The reader displays the complete loaded Bani as one continuous, scrollable page. The current verse, reading progress, and verse bookmark controls follow the reader's scroll position.

The homepage shows the current date and a live clock in the visitor's local time zone.

## Run locally

Serve this folder over HTTP (rather than opening `index.html` directly) so the browser can make the GurbaniDB requests:

```powershell
py -m http.server 8000
```

Open `http://localhost:8000`. The app uses the public GurbaniDB v2 API at `https://api.banidb.com/v2` for its catalog, Bani text, Angs, Gurbani search, and Hukamnama. Search covers Sri Guru Granth Sahib Ji and Dasam Granth through GurbaniDB, plus the bundled Bhai Gurdas Ji Vaar text by Gurmukhi or transliteration. This is a community service, so network availability and the response's available languages are not guaranteed. The site shows an error when the service is unreachable; it does not fabricate verses or audio.

## Install on mobile

Deploy the site over HTTPS, open it in a supported mobile browser, and choose **Install app** or **Add to Home Screen** from the browser menu. Launch Gurbani Sahib from the new home-screen icon for a standalone, app-like window. The app shell is cached for faster repeat launches; GurbaniDB content and live Kirtan still require an internet connection.

Review the API and data terms before redistribution:

- API project: <https://github.com/KhalisFoundation/banidb-api>
- Gurbani data terms: <https://www.banidb.com/nposl/>

The homepage photo `assets/golden-temple.jpg` is “Golden Temple - Amritsar - Punjab - 003.jpg” by Rupeshsarkar, used under CC BY-SA 4.0: <https://commons.wikimedia.org/wiki/File:Golden_Temple_-_Amritsar_-_Punjab_-_003.jpg>. Attribution is also linked in the page footer.

Daily Hukamnama comes from the same API's `/hukamnamas` endpoint (or `/hukamnamas/YYYY/M/D` for an archive date). No API key is configured or needed by this static app. For deployment, use a source whose terms permit your intended use; provide an authorized source adapter in `script.js` if switching providers, and preserve the app's visible loading/error states.

## Import verified text

Choose **Import verified text** from the home page, Bani and Paath, or SGGS Ang reader. Imports are parsed as JSON and displayed with `textContent` (not HTML). Provide a source name/reference in the top-level `source` field. The app validates the expected text fields but cannot independently verify an import's authenticity or rights.

Supported shape:

```json
{
  "source": {
    "name": "Name of verified edition",
    "url": "https://source.example/text",
    "license": "Applicable text-use terms"
  },
  "banis": [
    {
      "id": "edition-specific-id",
      "title": "Bani title",
      "verses": [
        {
          "unicode": "PASTE VERIFIED GURMUKHI TEXT HERE",
          "transliteration": "Optional",
          "translations": {
            "pa": "Optional verified Punjabi explanation",
            "hi": "Optional verified Hindi translation",
            "en": "Optional verified English translation"
          }
        }
      ]
    }
  ],
  "angs": {
    "1": [
      { "unicode": "PASTE VERIFIED GURMUKHI TEXT HERE" }
    ]
  }
}
```

`banis` and `angs` are optional individually, but at least one must contain text. Ang keys must be integers from 1 to 1430. An entry can also be a string instead of a verse object when only Gurmukhi text is available. Imports remain in memory for the current browser session; re-import them after a refresh. This avoids placing large scripture files in `localStorage`.

Dasam Granth compositions are listed in the **Dasam Granth Sahib** section from matching BaniDB catalog records such as Jaap Sahib, Tav-Prasad Savaiye, Benti Chaupai Sahib, and other identifiable Dasam Granth compositions. The app opens those records through the existing verified Bani reader. Additional editions can still be loaded through verified JSON import.

Bhai Gurdas Ji's 41 Vaars are listed in a separate **Bhai Gurdas Ji Vaar** section. The app ships a local Gurmukhi and transliteration dataset for all 41 Vaars, sourced from GurbaniHub's Shabad OS / VGRG data. The data is cached for offline use.

## Audio

Gurbani Kirtan links to the [SGPC Amritsar YouTube channel](https://www.youtube.com/c/SGPCAmritsar-official), which is linked from the [official SGPC website](https://sgpc.net), along with its current live page and live-stream listings. Choose SGPC's audio-only or video broadcast there; YouTube provides the playback and volume controls. Availability depends on SGPC's broadcast schedule.

The same page also accepts audio files selected from the user's device. The native browser player supplies real playback, seek, time, and volume controls; nothing plays until an actual file is selected. Local file URLs and playlist contents are session-only. The app does not bundle recordings or assert a Ragi attribution that was not provided.

The Gurbani Search page has an on-screen keyboard with the 35 traditional Gurmukhi Akhar. Search with the opening letters of Shabad words to find matching Shabads in Sri Guru Granth Sahib Ji (Ang 1–1430). Matching text is highlighted in results and remains highlighted on the corresponding verse when opened; results are paginated through the complete match set.

## Local preferences

Theme, interface-language preference, reader size, line spacing, translation selection, audio autoplay preference, favorites, and verse bookmarks are stored in `localStorage`. Imported text and selected audio are not. Punjabi is the default interface language, and Punjabi/English selections apply across the interface. Hindi currently translates the main navigation only.

## Deployment and SEO

Upload the static files to any HTTPS static host. Update the example host in `sitemap.xml` and `robots.txt` to the actual deployment domain before publishing. The GurbaniDB API needs browser access from the deployed origin; if the provider changes its CORS policy, route requests through an authorized same-origin service rather than disabling browser security.
