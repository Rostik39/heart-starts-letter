// ─────────────────────────────────────────────────────────────
//  Everything you need to edit for the letter lives in this file.
// ─────────────────────────────────────────────────────────────
window.LETTER = {
  // Your recording. Put the file in the /audio folder (mp3 or m4a work everywhere).
  audio: "audio/voice.mp3",

  // The letter text, exactly as you say it in the recording.
  // Use \n for a new line and \n\n for a new paragraph.
  text:
    "Моя прицесса\n\n" +
    "[Каждое слово появляется на странице в момент, когда ты его произносишь, и она читает, пока слушает.]\n\n" +
    "[Пиши сколько захочешь. Письмо растёт вместе с твоими словами.]\n\n" +
    "[Здесь последние строки, прямо перед подписью.]",

  // Word-by-word timings (seconds), made with the sync tool: open index.html?sync
  // Leave as null and the typing simply follows the recording evenly from start to end.
  timings: null,

  // Used only if the audio file is missing: characters typed per second.
  fallbackSpeed: 16
};
