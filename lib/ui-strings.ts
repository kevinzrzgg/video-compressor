// The words the site's own code writes, in every language the site serves.
// Page copy lives in content/*.json; a component renders `t.someKey` and never
// writes a sentence inline. This module imports nothing.

/** Every string the site's code uses, in the primary language. */
const primary = {
  skipToContent: "Skip to content",
  menuOpen: "Menu",
  accountLabel: "Account",
  comingSoon: "Coming soon",
  menuLabel: "Menu",
  trustBrowser: "Runs in your browser",
  trustNoUpload: "No upload",
  trustNoWatermark: "No watermark",
  faqTitle: "Questions people ask",
  startTitle: "Compress a video now",
  startBody: "Pick a video, choose a target size, and get a smaller file in your browser. Nothing is uploaded.",
  startAction: "Compress a video",
  footerTagline: "Set the size you need and get back an MP4 measured against it, without uploading anything.",

  // Tool: inputs
  chooseFile: "Choose file",
  chooseFiles: "Choose files",
  dropHint: "or drop a video here",
  dropOver: "Drop to add it",
  inputLabel: "Your video",
  queueHeading: "Your videos",
  replaceFile: "Replace",
  removeFile: "Remove",
  presetLabel: "Where is it going",
  presetCustom: "A size you choose",
  presetDiscord: "Discord upload (20 MB)",
  presetEmail: "Email attachment (25 MB)",
  presetGitHub: "GitHub release (10 MB)",
  targetLabel: "Target size in MB",
  dropAudio: "Remove audio",
  dropAudioHint: "Halves the size for clips with sound you do not need.",
  maxFile: "Up to 4 GB a file, 10 at a time — nothing leaves your device.",

  // Tool: primary
  addVideo: "Add a video",
  start: "Compress to {target}",
  cancel: "Cancel",
  compressAnother: "Compress another video",
  cancelled: "Cancelled. Nothing was kept.",

  // Tool: file facts
  durSeconds: "{n} s",
  durMinutes: "{m}:{s} min",
  unknownDuration: "Length read on start",
  readingFile: "Reading file",

  // Tool: progress
  stageReading: "Reading the file",
  stageEncoding: "Compressing",
  stageChecking: "Checking the result",
  stageFitting: "Still over the limit, compressing again",
  stageWriting: "Saving",
  percentDone: "{pct}% done",
  timeLeft: "about {time} left",
  timeSeconds: "{n} seconds",
  timeMinutes: "{n} minutes",
  timeMinute: "1 minute",
  fitFailed: "Still over the limit",
  fitPassed: "Under your target of {limit}",

  // Tool: result
  resultHeading: "The result",
  before: "Before",
  after: "After",
  smallerBy: "Smaller by",
  length: "Length",
  download: "Download {format}",
  previewPlay: "Play preview",
  previewPause: "Pause preview",
  retry: "Try again",
  fitFailedNote: "One free check could not get under {limit}. Pick a smaller target, lower the resolution or remove the audio, then run it again.",
  limitTitle: "This file is over the free 4 GB limit",
  limitFree: "Free",
  limitPaid: "Pro",
  limitFreeValue: "4 GB a file",
  limitPaidValue: "16 GB a file",
  limitFreePath: "Trim the file under 4 GB and compress it free, no account.",
  resultOfferTitle: "Still over your limit after the free pass",
  resultOfferFreePath: "Download this file as it is, or try a lower target, free.",
  exportOfferTitle: "A second export version is a Pro feature",
  exportOfferFreePath: "Keep this one free export. A second version needs Pro.",
  proCta: "Get Pro — $2 first month, then $5.99/month",
  proTerms: "Cancel any time: cancelling stops the next charge. A paid month is not refunded.",
  limitGain: "Pro takes files up to 16 GB, not 4 GB.",
  resultOfferGain: "Pro gets 5 fit passes a file, not the free 1.",
  exportOfferGain: "Pro gets 3 export versions a file, not the free 1.",

  // Tool: errors
  errTargetMin: "Enter a target of at least 1 MB.",
  fitNoEncode: "Already under {limit}, so it was not re-encoded.",
  minOutput: "Smallest size the encoder makes: 160 px wide.",
  errType: "This is not a video file this browser can open. Choose an MP4, MOV, WebM or MKV file.",
  errSize: "This file is over 4 GB, the free limit. Try a shorter clip or upgrade to Pro for files up to 16 GB.",
  errEncode: "This browser could not encode the video. Try Chrome or Edge for best results.",
  errGeneric: "Something went wrong while compressing. Run it again, or try another browser.",
  errNoOutput: "The run finished without a file. Run it again.",
  errUnsupportedBrowser: "This browser cannot run the compressor. Use a current Chrome, Edge, Firefox or Safari.",
  formatMp4: "MP4",
  formatWebM: "WebM",
  moreOptions: "More options",
  errEmpty: "Add a video first.",

  // Chrome
  headerCta: "Compress a video",
  footerContact: "Contact",
  footerContactPreface: "Questions? Write through the ",

  // Pricing
  billMonthly: "Monthly",
  billYearly: "Yearly",
  mostPopular: "Most popular",
  perMonth: "/month",
  perYear: "/year",
  free: "Free",
  save: "save {pct}%",
  thenPrice: "then {price} a month",
  billedYearly: "Billed {price} a year",
  freeCta: "Compress a video free",
  proYearlyCta: "Get Pro yearly — $4 a month, billed $48",
  studioCta: "Get Studio — $12.99/month, 8 versions per file",
  studioYearlyCta: "Get Studio yearly — $10 a month, billed $120",
  creditPackCta: "Get the Credit Pack — 50 fits for $9.99, one-time",
  creditPackOnce: "one-time",
  paidSoon: "Payments are not open yet. The button shows the price; checkout is not live.",
  cancelNote: "Cancel any time: cancelling stops the next charge. Refund requests are read case by case and answered by email.",
  refundLink: "Refund and cancellation terms",
  managePlan: "Manage or cancel your plan",
  plansNote: "Prices in USD. Cancel anytime.",

  // Contact form
  contactNameLabel: "Name (optional)",
  contactEmailLabel: "Email for the reply",
  contactMessageLabel: "Your message",
  contactSend: "Send message",
  contactSending: "Sending",
  contactSent: "Your message was stored. You will get an answer at the email you gave.",
  contactError: "The message did not send. Check the two fields and try again.",
  contactRate: "Too many messages from this connection in the last hour. Try again later or come back in an hour.",
  contactInvalidEmail: "Enter an email address the reply can go to.",
  contactInvalidMessage: "Write a message first.",

  // Page furniture
  onThisPage: "On this page",
  backToTool: "Compress a video now",
  backToToolLine: "Drop a clip in, pick its limit, and get a smaller file without uploading it.",
  tableCaption: "Comparison",

  // Legal pages
  lastUpdated: "Last updated {date}",
} satisfies Record<string, string>;

/** Paid gains in the contract's numbers. Kept off the string map so a list is not typed as one line. */
export const PAYWALL_BULLETS = {
  limit: ["Files up to 16 GB, not 4 GB", "10 files at a time on the free plan", "1 free fit pass a file"],
  result: ["5 fit passes a file, not 1", "3 export versions a file, not 1", "Files up to 16 GB, not 4 GB"],
  export: ["3 export versions a file, not 1", "5 fit passes a file, not 1", "Files up to 16 GB, not 4 GB"],
} as const;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */

export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.errSize, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
