// ─────────────────────────────────────────────────────────────
//  Everything you need to edit for the letter lives in this file.
// ─────────────────────────────────────────────────────────────
window.LETTER = {
  // Your recording. Put the file in the /audio folder (mp3 or m4a work everywhere).
  audio: "audio/voice.mp3",

  // The letter text, exactly as you say it in the recording.
  // Use \n for a new line and \n\n for a new paragraph.
  text:
    "[Your letter starts here: the very first thing you say in your voice recording.]\n\n" +
    "[Each word appears on the page the moment you say it, so she reads along while she listens.]\n\n" +
    "[Write as much as you like. The letter grows with your words.]\n\n" +
    "[Your closing lines go here, just before the signature.]",

  // Word-by-word timings (seconds), made with the sync tool: open index.html?sync
  // Leave as null and the typing simply follows the recording evenly from start to end.
  timings: null,

  // Used only if the audio file is missing: characters typed per second.
  fallbackSpeed: 16
};
