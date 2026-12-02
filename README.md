# For my princess: handoff

A small static website: a vintage scroll story (cover, Chapter I, Chapter II) that ends in a letter. The letter types itself out while your recorded voice plays.

No build step and no frameworks. It's plain HTML, CSS and JavaScript.

## What's in the folder

| File | What it is |
|---|---|
| `index.html` | The page itself: cover, chapters, letter and ending |
| `letter.js` | **The only file you need to edit**: letter text, audio file, timings |
| `style.css` | Colours, fonts and layout (palette variables at the top) |
| `script.js` | Audio playback, synced typing, scroll reveals and the sync tool |
| `images/` | The 9 stickers, background removed and compressed (WebP) |
| `audio/` | Put your recording here as `voice.mp3` |

## 1. Write the letter

Open `letter.js` and replace the `[bracketed]` lines with your letter. Write it **exactly as you'll say it**. Use `\n\n` between paragraphs.

The other text on the page (title, chapter lines, "Forever yours, Your knight") is in `index.html`. Search for it and retype it.

## 2. Record your voice

Record yourself reading the letter: a phone voice memo is fine. Leave about a second of silence at the start. Export it as **mp3** (or m4a, and change the file name in `letter.js`) and save it as `audio/voice.mp3`.

At this point it already works: the letter types along evenly from the start to the end of your recording.

## 3. (Optional) Sync word by word

This makes every word appear exactly when you say it.

1. Run the site locally (see below) and open `http://localhost:8000/?sync`.
2. A sync panel appears on the letter. Press **Start syncing**. Your recording plays.
3. Tap the big button (or press **Space**) the moment each word starts. The panel shows which word is next.
4. When you're done, copy the `timings: [...]` line from the box into `letter.js`, replacing `timings: null,`.
5. Reload without `?sync`.

If a tap goes wrong, press Start again. If you change the letter text later, sync again, because the timings count words.

## Run it locally

Browsers won't play audio reliably from a double-clicked file, so use a tiny local server:

```
cd for-my-princess
python3 -m http.server 8000
```

Then open http://localhost:8000.

(Python's simple server can't jump around inside audio, so clicking the progress bar only works once the site is hosted. Play and pause work fine locally.)

## Put it online (free)

Pick one:

- **Netlify Drop**: go to app.netlify.com/drop and drag the whole `for-my-princess` folder in. You get a link right away.
- **GitHub Pages**: push the folder to a repo, then Settings → Pages → deploy from the main branch.
- **Vercel / Cloudflare Pages**: import the folder as a static site with no build command.

Then send her the link.

## Behaviour notes

- The typing follows the audio's own clock, so pausing, resuming and tapping the progress bar to jump all stay in sync.
- If the audio file is missing, the letter still types on a timer (`fallbackSpeed` in `letter.js`), so the page never breaks.
- "Forever yours, Your knight" fades in when the letter finishes.
- On phones, the corner stickers hide so they never cover text.
- Respects "reduce motion": the floating and reveal animations switch off.
- Fonts (Pinyon Script, Cormorant Garamond, Special Elite) load from Google Fonts.
