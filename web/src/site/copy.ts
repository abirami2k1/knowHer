/**
 * Every word on the public site, in one place.
 *
 * Marketing copy is the most volatile text in the product and the most
 * dangerous. The health-safety rules in context/ai-interaction.md apply here
 * exactly as they do in the app, and this is where they are easiest to break,
 * because marketing wants certainty and this product refuses to sell it:
 *
 *   - Never promise prediction. Ovulation is confirmed AFTER it happens.
 *   - Never imply contraception. No "safe days", no "fertile window" sold as
 *     protection, no certainty of any kind about pregnancy.
 *   - Never diagnose. PCOD is context she lives with, not something this finds.
 *   - Never make an irregular cycle sound like a fault.
 *
 * If a line here would not survive being read by someone with PCOD on a bad
 * day, it does not ship.
 */

export const BRAND = {
  name: 'knowHer',
  tagline: 'Body feeling light, and menstruating stress-free.',
  description: 'A warm, fearless period and cycle health companion.',
} as const;

export const NAV = [
  { to: '/method', label: 'The method' },
  { to: '/learn', label: 'Learn' },
  { to: '/about', label: 'About' },
  { to: '/privacy', label: 'Privacy' },
] as const;

export const HERO = {
  eyebrow: 'Period & cycle health',
  title: 'Body feeling light, and menstruating stress-free.',
  body: 'Most cycle apps tell you when your next period is due. knowHer helps you understand why you feel the way you feel — and plan your life in sync with your body instead of against it.',
  primary: { to: '/signup', label: 'Start tracking' },
  secondary: { to: '/method', label: 'See how the charting works' },
  footnote: 'Free to start. Your data is yours — export it or delete it whenever you like.',
} as const;

export const PROBLEM = {
  eyebrow: 'Why this exists',
  title: 'The tools we were given never quite fit.',
  body: 'Period tools today are clinical, or basic, or narrow. They tell you a date. They do not tell you anything about the body having the experience.',
  points: [
    {
      title: 'A 28-day model nobody asked for',
      body: 'If your cycles are irregular — with PCOD or without — most apps quietly force you into an average that was never yours, then act surprised.',
    },
    {
      title: 'Information that contradicts itself',
      body: 'Search anything about your cycle and you will find ten confident answers, half of them wrong, none of them calm.',
    },
    {
      title: 'Nothing connects how you feel to where you are',
      body: 'Energy, mood, focus and capability move with your hormones. When nothing joins those dots, you end up questioning yourself instead.',
    },
    {
      title: 'Research done on bodies unlike yours',
      body: 'Most lifestyle and medical guidance was studied on male bodies and applied to everyone. Then women get called hormonal for not fitting it.',
    },
  ],
} as const;

export const PILLARS = {
  eyebrow: 'What knowHer does',
  title: 'Track, understand, and plan in sync.',
  items: [
    {
      phase: 'menstrual' as const,
      title: 'Track a day in a moment',
      body: 'Mood, energy and symptoms on every day of your cycle — not only the bleeding ones. Flow when it matters. Backfill a day you missed, any time.',
    },
    {
      phase: 'follicular' as const,
      title: 'Chart it properly',
      body: 'Temperature and cervical mucus, charted the way a practitioner teaches it. knowHer draws your coverline and reads the shift for you — and shows its working.',
    },
    {
      phase: 'ovulatory' as const,
      title: 'Plan around your own rhythm',
      body: 'What this part of your cycle usually means for your energy and focus, drawn from your own logged history rather than an average of strangers.',
    },
    {
      phase: 'luteal' as const,
      title: 'See your patterns over time',
      body: 'Cycle length, luteal phase, the symptoms that keep turning up and when. Described, never graded.',
    },
  ],
} as const;

export const METHOD_TEASER = {
  eyebrow: "Sivi's method",
  title: 'The chart reads itself, and tells you how.',
  body: 'Your waking temperature rises a little after you ovulate and stays up. knowHer finds the coverline, watches for a sustained shift above it, and cross-checks it against your mucus pattern. It is rule-based and explainable — never an opaque model making a guess on your behalf.',
  link: { to: '/method', label: 'How the charting works' },
  caption: 'An illustration of a charted cycle, not real data. Temperatures in °F.',
} as const;

export const PROMISES = {
  eyebrow: 'The honest part',
  title: 'What knowHer will never do.',
  body: 'A health app earns trust by what it refuses to claim. These are not features we have not got to yet. They are commitments.',
  items: [
    {
      title: 'Never promise ovulation in advance',
      body: 'Ovulation can only be confirmed after it has happened — around three days later, once the temperature shift holds. Anything shown before that is clearly labelled an estimate, and it says so in the app, not in the small print.',
    },
    {
      title: 'Never tell you a day is safe',
      body: 'knowHer is not contraception and will never show you a day as safe from pregnancy. No cycle app can know that about you, and the ones that imply it are doing something unkind.',
    },
    {
      title: 'Never diagnose you',
      body: 'knowHer informs and supports. It does not tell you what is wrong with you. Where something is worth a conversation with a doctor, it says so plainly.',
    },
    {
      title: 'Never fake certainty',
      body: 'When there is not enough data, or the signals disagree, or a cycle passes with no ovulation detected, knowHer says exactly that — calmly, as information rather than alarm.',
    },
  ],
} as const;

export const IRREGULAR = {
  eyebrow: 'For every cycle',
  title: 'Built by someone whose cycles never fit the chart either.',
  body: 'knowHer is designed and built by one person, with lived experience of PCOD. Irregular cycles are not an edge case here, handled with an apology and a wrong date. A long cycle is a long cycle. A cycle with no ovulation detected is reported as exactly that, and nothing is invented to fill the gap.',
} as const;

export const SIVI = {
  eyebrow: 'The practitioner',
  title: 'Sivaranjani Ganapathy',
  role: 'Holistic women’s health practitioner · Wellness with Sivi',
  body: 'Sivi is a collaborating partner on knowHer. Her cycle-charting methodology is the basis of the cycle tracker, and she writes the knowledge content in the Learn section. The method is used here as an agreed collaboration — her own workbook stays hers.',
} as const;

export const PRIVACY_TEASER = {
  eyebrow: 'Your data',
  title: 'Yours, and easy to take back.',
  points: [
    'Download everything knowHer holds about you, as one file, whenever you want.',
    'Delete your account and every row of your data, permanently, from inside the app.',
    'No health data in a web address or a log file — it is collected only where a feature needs it.',
    'Encrypted at rest, and never sold. There is no advertising business here to feed.',
  ],
  link: { to: '/privacy', label: 'Read how your data is handled' },
} as const;

export const LEARN_TEASER = {
  eyebrow: 'Learn',
  title: 'Judgment-free answers, from someone who knows.',
  body: 'Cycle basics, the parts nobody explained, and Sivi’s own writing. Free to read — no account needed.',
  link: { to: '/learn', label: 'Browse the library' },
  empty: 'The library is being written. Come back shortly.',
} as const;

export const CLOSING = {
  title: 'Start where you are.',
  body: 'You do not need to know your dates. You do not need a perfect cycle, or a thermometer, or a plan. You need one day logged, and somewhere honest to put it.',
  primary: { to: '/signup', label: 'Create your account' },
  secondary: { to: '/login', label: 'I already have one' },
} as const;

export const FOOTER = {
  blurb:
    'A warm, fearless period and cycle health companion. Built solo, with Sivaranjani Ganapathy.',
  disclaimer:
    'knowHer supports understanding; it does not provide medical advice, diagnosis or contraception. For anything that worries you, please speak to a doctor.',
  columns: [
    {
      heading: 'knowHer',
      links: [
        { to: '/method', label: 'The method' },
        { to: '/learn', label: 'Learn' },
        { to: '/about', label: 'About' },
      ],
    },
    {
      heading: 'Your data',
      links: [
        { to: '/privacy', label: 'Privacy' },
        { to: '/signup', label: 'Create an account' },
        { to: '/login', label: 'Sign in' },
      ],
    },
  ],
} as const;

// ── Inner pages ──────────────────────────────────────────────────────────

export const METHOD_PAGE = {
  eyebrow: 'The method',
  title: 'How the charting actually works.',
  intro:
    'knowHer charts the way a practitioner teaches it, not the way an algorithm guesses it. Everything below is rule-based: the same readings always give the same answer, and the app can always show you why.',
  steps: [
    {
      number: '01',
      title: 'You log your waking temperature',
      body: 'Taken before you get up, at roughly the same time, in °F. If a morning was unusual — illness, a late night, a different wake time — you mark it, and knowHer leaves that reading out of the calculation rather than letting it move your result. It still appears on your chart, drawn hollow: visible, and visibly not counted.',
    },
    {
      number: '02',
      title: 'knowHer draws the coverline',
      body: 'A horizontal line set just above your recent low temperatures. It is the threshold the rest of the reading hangs on, and it is drawn for you from your own readings — not from an average, and not from a number somebody chose for everyone.',
    },
    {
      number: '03',
      title: 'It watches for a shift that holds',
      body: 'Three consecutive readings clearly above the coverline. If temperatures cross and then fall back, that is a false shift: knowHer discards it and keeps looking, rather than telling you something happened that did not.',
    },
    {
      number: '04',
      title: 'Your mucus pattern corroborates it',
      body: 'The last day of egg-white mucus — the peak day — is confirmed a few days later, once the days after it look different. Two independent signals, and when they disagree, knowHer shows you both rather than picking a winner.',
    },
    {
      number: '05',
      title: 'Ovulation is confirmed, never promised',
      body: 'Only once the shift holds does knowHer name the day ovulation happened — which is roughly three days after the fact. Before that, nothing is asserted. This is the part most apps get wrong, and it is the part that matters most.',
    },
  ],
  tunable: {
    title: 'The thresholds can change, and that is the point.',
    body: 'The number of readings in the coverline window, how many rises confirm a shift, how disturbed days are handled — all of it lives in one configurable place, reviewed with Sivi. As her method is refined, the app follows, without the rest of it being disturbed.',
  },
  limits: {
    title: 'What a chart cannot tell you',
    points: [
      'It cannot tell you in advance when you will ovulate. Nothing can.',
      'It cannot tell you that a day is safe from pregnancy. knowHer is not contraception.',
      'It cannot diagnose a condition. It can show you a pattern worth taking to a doctor.',
      'Some cycles pass without ovulation. That is reported plainly, as information — it is common, and on its own it is not a verdict on anything.',
    ],
  },
} as const;

export const ABOUT_PAGE = {
  eyebrow: 'About',
  title: 'Built by one person, for the body she has.',
  founder: {
    heading: 'The founder',
    body: [
      'knowHer is designed and built solely by me. It comes from my own pain of trying to connect with my body through my cycle and drowning in information that was confusing, contradictory, and at times bizarre.',
      'Tracking my period — and learning to plan my life in sync with it — made a real difference. I want to give that to other women.',
      'I come from app development with a focus on user experience. I value both the people I work with and the people a product is for. I live with PCOD, which is why irregular cycles are not an afterthought here.',
    ],
  },
  practitioner: {
    heading: 'The practitioner',
    body: [
      'Sivaranjani Ganapathy — Wellness with Sivi — is a holistic women’s health practitioner and a collaborating partner on knowHer. Her cycle-charting methodology is the basis of the cycle tracker, and she authors the knowledge content.',
      'Her charting workbook is her own and is not republished here. The method is used as an agreed collaboration.',
    ],
  },
  values: {
    heading: 'What knowHer is for',
    points: [
      'A companion, not a calculator. It walks with you; it does not just hand you a date.',
      'Honesty over false certainty — especially when your cycles are irregular.',
      'Understanding over data. The point is feeling connected to your body, not filling a database.',
      'Accessible. Core tracking and understanding are not locked behind a heavy paywall.',
    ],
  },
} as const;

export const PRIVACY_PAGE = {
  eyebrow: 'Privacy',
  title: 'Your cycle data is yours.',
  intro:
    'This is a plain-words summary of how knowHer handles what you log. It is written to be read, not to be agreed to.',
  sections: [
    {
      heading: 'What is stored',
      body: 'Your profile, your cycles, and the days you log — mood, energy, symptoms, flow, and, if you chart them, temperature, cervical mucus and cervix position. Only what a feature actually needs is collected.',
    },
    {
      heading: 'Where it lives',
      body: 'In an encrypted database. Your password and sign-in details are held by our sign-in provider and are never visible to us.',
    },
    {
      heading: 'What is never done with it',
      body: 'It is not sold, and it is not used to target advertising — there is no advertising business here to feed. Health data never appears in a web address or in a log file.',
    },
    {
      heading: 'Taking a copy',
      body: 'From your profile, download everything knowHer holds about you as a single file, whenever you like. It includes every raw day, not a summary.',
    },
    {
      heading: 'Deleting everything',
      body: 'Also from your profile. Deletion removes your account and every row of your data permanently. It cannot be undone, and the app says so clearly before you confirm.',
    },
    {
      heading: 'Notifications',
      body: 'The daily reminder is opt-in, per device, and it deliberately says nothing about your cycle — a notification lands on a lock screen where anyone nearby can read it.',
    },
  ],
  note: 'knowHer supports understanding; it does not provide medical advice, diagnosis or contraception. For anything that worries you, please speak to a doctor.',
} as const;

export const LEARN_PAGE = {
  eyebrow: 'Learn',
  title: 'Cycle basics, and the parts nobody explained.',
  intro: 'Free to read, no account needed. Written by Sivaranjani Ganapathy and the knowHer team.',
  sections: {
    basics: 'The basics',
    sivi: 'From Sivi',
    supporters: 'For partners and family',
  },
  empty: 'Nothing published in this section yet.',
} as const;
