// Settings of the web app. The owner fills these in before hosting (README_web_app.md, "Set up").
window.ALERT_TEST_CONFIG = {
  // The Google Apps Script web app URL (ends in /exec), see backend/Code.gs. Empty: nothing is sent; the page still
  // runs (for trying it out) and the finished page says the results are kept in this browser (Send results by email).
  endpoint: "https://script.google.com/macros/s/AKfycbx4CveZi_JhisCk0LU-r9CwKPlxP4iysaGz2SP5iLTv9yhwjFXsUJnMaBh-72asSv7FVg/exec",
  // The study's email (spec results_email): the To: of Send by email on Your tests, shown there as "Results go to".
  studyEmail: "tind@clemson.edu",
  // Written into study_info as app_or_page_version.
  pageVersion: "web 1.12 (2026-12-03)",
  // The appearance preselected at the Language step; the participant chooses Light or Dark there.
  // The lab app's own default is dark (PhoneStudy.theme, AlertEngine.hudTheme).
  theme: "light",
  // When the Answer tap is timed: "click" (on release, as the app's SwiftUI Button) or "pointerdown" (on touch).
  answerEvent: "click",
  // Where the voice files and the pictogram artwork are, relative to index.html.
  voiceBase: "stimuli/voice/",
  assetBase: "assets/",
  // Written into study_info: which voice files are in stimuli/voice. Change when the recordings of the app's voice
  // replace the placeholders made with macOS say.
  voiceSource: "app_voice_ios_compact",
};
