/**
 * Curated external links for the Materials page, chosen by the maintainer.
 * Descriptions are factual one-liners about each site; the recommendation
 * (`STUDY_ADVICE`) is the maintainer's own.
 */
export interface StudyLink {
  readonly title: string;
  readonly url: string;
  /** Who made it, if known. */
  readonly by?: string;
  readonly description: string;
  /** Short tags shown as chips, e.g. "ETH login", "video". */
  readonly tags?: readonly string[];
  /** Marked as a personal recommendation. */
  readonly recommended?: boolean;
  /** A decorative emoji for the card. */
  readonly icon?: string;
}

export interface LinkGroup {
  readonly id: string;
  readonly title: string;
  readonly intro?: string;
  readonly links: readonly StudyLink[];
}

/** The maintainer's advice, in the maintainer's own words. Paragraphs. */
export const STUDY_ADVICE: readonly string[] = [
  'The official script is a great starting place. Solving lots of past exams is key — always with a focus on understanding what you do and why you do it.',
  "Diego's website has some cool exercises. The YouTube videos and the Algebra I script below are things I used myself, but they are overkill for just Discrete Mathematics.",
];

export const LINK_GROUPS: readonly LinkGroup[] = [
  {
    id: 'official',
    title: 'Official',
    links: [
      {
        title: 'Moodle course page',
        icon: '🏛️',
        url: 'https://moodle-app2.let.ethz.ch/course/view.php?id=28577',
        description:
          'The official course page: announcements, the script, exercise sheets and everything organisational.',
        tags: ['ETH login'],
      },
      {
        title: 'VIS exam collection',
        icon: '📝',
        url: 'https://exams.vis.ethz.ch/category/DiskreteMathematik',
        by: 'VIS',
        description:
          'All past exams with community solutions. The exam analytics here tell you which tasks to do first.',
        tags: ['ETH login', 'past exams'],
        recommended: true,
      },
    ],
  },
  {
    id: 'study',
    title: 'Study resources',
    links: [
      {
        title: 'Discrete Math HS 2026',
        icon: '🧩',
        url: 'https://diegostrebel.com/teaching/',
        by: 'Diego Strebel (TA)',
        description:
          'Weekly slides, exercises with solutions and suggested exercise orders from another HS26 exercise group.',
        tags: ['exercises', 'slides'],
        recommended: true,
      },
      {
        title: 'DiscMath',
        icon: '🎯',
        url: 'https://discmath.ch/',
        by: 'student TAs (since HS24)',
        description:
          'Topic pages on logic, sets and relations, number theory and algebra, plus challenge exercises.',
        tags: ['summaries', 'exercises'],
      },
      {
        title: 'The script online',
        icon: '📖',
        url: 'https://manuelmeister.github.io/dm/',
        by: 'students, after U. Maurer',
        description:
          'A web version of the 2024 script, chapter by chapter. Unofficial: the PDF on Moodle is authoritative.',
        tags: ['script'],
      },
      {
        title: 'Discrete Maths notes',
        icon: '🗒️',
        url: 'https://cs.shivi.io/01-Semesters-(BSc)/Semester-1/Discrete-Maths/',
        by: 'Shivram Sambhus',
        description: "A student's lecture-by-lecture notes on the course (Maurer's lectures).",
        tags: ['notes'],
      },
      {
        title: 'Group theory, abstraction, and the 196,883-dimensional monster',
        icon: '🎬',
        url: 'https://youtu.be/mH0oCDa74tE',
        by: '3Blue1Brown',
        description: 'A visual introduction to what groups are and why abstraction pays off.',
        tags: ['video'],
        recommended: true,
      },
    ],
  },
  {
    id: 'beyond',
    title: 'Going further',
    intro: 'Beyond the scope of the exam — for the curious.',
    links: [
      {
        title: 'Abstract Algebra',
        icon: '🎥',
        url: 'https://www.youtube.com/playlist?list=PL22w63XsKjqxaZ-v5N4AprggFkQXgkNoP',
        by: 'Michael Penn',
        description: 'A full lecture course on abstract algebra: groups, rings, fields.',
        tags: ['video series'],
      },
      {
        title: 'Number Theory',
        icon: '🔢',
        url: 'https://www.youtube.com/playlist?list=PL22w63XsKjqwn2V9CiP7cuSGv9plj71vv',
        by: 'Michael Penn',
        description: 'A full lecture course on elementary number theory.',
        tags: ['video series'],
      },
      {
        title: 'Algebra I — transcribed lecture notes',
        icon: '📘',
        url: 'https://github.com/mpmtx/algebra-1-ai-transcription-fall-2026',
        by: 'mpmtx',
        description:
          'An AI-assisted transcription of an Algebra I lecture, as LaTeX source and PDF.',
        tags: ['script', 'GitHub'],
        recommended: true,
      },
    ],
  },
];

/** Host name shown next to a link, e.g. `discmath.ch`. */
export function linkHost(url: string): string {
  return new URL(url).hostname.replace(/^www\./, '');
}

/**
 * The WhatsApp group of the maintainer's exercise session (also on every
 * slide deck), with a QR code. Regenerate the code after changing the link:
 *   qrencode -t SVG --inline --svg-path -l M -m 2 -o public/whatsapp-group-qr.svg '<url>'
 */
export const WHATSAPP_GROUP = {
  url: 'https://chat.whatsapp.com/BM8L1DMbS797Q0ws2N16ng',
  qr: 'whatsapp-group-qr.svg',
} as const;
