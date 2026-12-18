// All site content lives here. Edit this file to update the portfolio.
import shuoshuo from '../assets/shuoshuo.webp'
import skillforge from '../assets/skillforge.webp'
import pneuscan from '../assets/pneuscan.webp'
import welearn from '../assets/welearn.webp'
import hydrogoal from '../assets/hydrogoal.webp'
import safesip from '../assets/safesip.webp'
import portrait from '../assets/portrait.webp'
import aslabCert from '../assets/certificates/aslab-cert.webp'
import aslabCourses from '../assets/certificates/aslab-courses.webp'
import mentoringCert from '../assets/certificates/mentoring-cert.webp'
import icoditPresenter from '../assets/certificates/icodit-presenter.webp'
import icoditAuthor from '../assets/certificates/icodit-author.webp'
import ritechPresenter from '../assets/certificates/ritech-presenter.webp'
import ritechParticipant from '../assets/certificates/ritech-participant.webp'

export type Link = { label: string; href: string }

export type CertificatePage = {
  label: string
  image: string
  alt: string
}

export type CertificateSet = {
  title: string
  issuer: string
  issued: string
  pages: CertificatePage[]
}

export const profile = {
  name: 'Lawryan Andrew Darisang',
  particleName: ['LAWRYAN', 'ANDREW'],
  role: 'Backend developer intern at Egeero',
  school: 'Computer Science, BINUS University',
  headline: 'I build backend services and AI-integrated web apps.',
  about: [
    "I'm a fourth-year Computer Science student at BINUS University, specializing in Intelligent Systems. What I enjoy most is developing AI-integrated web applications end to end — from building the backend and connecting the model all the way through deployment.",
  ],
  facts: [
    { label: 'Currently', value: 'Backend Developer Intern, Egeero' },
    { label: 'Studying', value: 'Computer Science, Intelligent Systems' },
    { label: 'GPA', value: '3.89 out of 4.00' },
    { label: 'Speaks', value: 'Indonesian, English, Mandarin' },
  ],
  portrait,
  email: 'lawryan0511@gmail.com',
  /** Formspree form ID (the part after https://formspree.io/f/). Leave empty to fall back to mailto. */
  formspreeId: '',
  cv: '/Lawryan-Andrew-Darisang-CV.pdf',
  github: 'https://github.com/Ryan0050',
  linkedin: 'https://www.linkedin.com/in/lawryan-andrew-17086b2b8/',
  timeZone: 'Asia/Jakarta',
  timeZoneLabel: 'WIB',
}

export type Project = {
  slug: string
  name: string
  category: string
  summary: string
  highlights: string[]
  /** Built but not live yet; listed under the highlights with a "Coming soon" tag. */
  upcoming?: string[]
  stack: string[]
  links: Link[]
  image: string
  imageAlt: string
  /** Phone screenshots are shown inside a device-shaped frame. */
  phone?: boolean
}

export const projects: Project[] = [
  {
    slug: 'shuoshuo',
    name: 'Shuōshuo',
    category: 'AI Mandarin tutor',
    summary:
      'A Mandarin learning app built around real conversations. You reply by typing or speaking, and an AI tutor running on your own machine grades each reply and shows how a native speaker would say it.',
    highlights: [
      'HSK 1 to 5 course: 122 conversation units, 2,470 words and 244 grammar points, each unit done in four steps from listening to replying from memory',
      'A local language model (Qwen 2.5 through Ollama) returns structured feedback on free replies, answers grammar questions and role-plays new scenes',
      'Every word is tappable for pinyin and meaning, lines are read aloud and checked with speech recognition, and mistakes come back on a spaced-repetition schedule',
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'LLMs', 'Ollama', 'Web Speech API'],
    links: [],
    image: shuoshuo,
    imageAlt:
      'Shuōshuo guided conversation at a restaurant: Chinese lines with pinyin above each word, an English translation, and feedback marking the reply as natural',
  },
  {
    slug: 'skillforge',
    name: 'SkillForge',
    category: 'Calisthenics training app',
    summary:
      'An installable app for learning calisthenics skills such as the planche and front lever. Pick a skill, start at the step you can already do, and log sets until you level up.',
    highlights: [
      '12 skills broken into 68 progression steps, each with an animated SVG figure that demonstrates the movement',
      'Hold and rest timers, automatic level-ups when you hit a target, progress charts, personal bests and 18 badges',
      'Works offline as a PWA; all training history stays on the device in IndexedDB',
    ],
    upcoming: [
      "A camera coach that runs pose detection on the phone: it times a hold only while your body matches the step's figure, counts reps, and calls out one correction at a time",
    ],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'IndexedDB', 'Recharts', 'PWA'],
    links: [{ label: 'Live app', href: 'https://skillforge-mauve-one.vercel.app' }],
    image: skillforge,
    imageAlt: 'SkillForge training screen for the tuck planche, with an animated figure, a 3 × 15 second target and a set timer',
    phone: true,
  },
  {
    slug: 'pneuscan',
    name: 'PneuScan',
    category: 'Medical imaging',
    summary:
      'A full-stack web app that screens chest X-ray images for signs of pneumonia, using a TensorFlow model behind a Python backend.',
    highlights: [
      'Image classification model trained to spot signs of pneumonia in chest X-rays',
      'Flask service that runs the model and returns a result to the web app',
      'React and TypeScript front end, deployed on Vercel',
    ],
    stack: ['React', 'TypeScript', 'Node.js', 'Python', 'Flask', 'TensorFlow'],
    links: [
      { label: 'Live site', href: 'https://pneuscan.vercel.app' },
      { label: 'Source code', href: 'https://github.com/Ryan0050/PneuScan' },
    ],
    image: pneuscan,
    imageAlt: 'PneuScan home page with the headline "Diagnose your lung right now" and a "Try it now" button',
  },
  {
    slug: 'welearn',
    name: 'WeLearn',
    category: 'Peer tutoring platform',
    summary: 'A student-led, peer-to-peer tutoring platform that connects tutees with tutors for personalized learning sessions.',
    highlights: [
      'Sign-in and accounts handled with Clerk',
      'Session payments through the Xendit payment gateway',
      'Next.js and PostgreSQL, built as a team project',
    ],
    stack: ['Next.js', 'TypeScript', 'PostgreSQL', 'Clerk', 'Xendit', 'Tailwind CSS'],
    links: [
      {
        label: 'Project files',
        href: 'https://drive.google.com/drive/folders/1Eah1AFFQUxJ2bhjr7qzi3CtvjO-gD0AR?usp=sharing',
      },
      { label: 'Source code', href: 'https://github.com/reynardaj/WeLearn' },
    ],
    image: welearn,
    imageAlt: 'WeLearn landing page reading "Learn from Peers, Teach Your Passion" with sign-in and sign-up buttons',
  },
  {
    slug: 'hydrogoal',
    name: 'HydroGoal',
    category: 'Mobile app with AI',
    summary: 'A smart hydration companion that calculates a personal daily goal and uses AI to verify each drink you log.',
    highlights: [
      'Personalized daily water goal',
      'Drinks verified from a photo using the Gemini API',
      'Flutter app with Firebase and a clean, animated interface',
    ],
    stack: ['Flutter', 'Dart', 'Firebase', 'Gemini API'],
    links: [
      { label: 'Demo video', href: 'https://www.youtube.com/watch?v=t7QdXe5TOIE' },
      { label: 'Source code', href: 'https://github.com/Ryan0050/HydroGoal' },
    ],
    image: hydrogoal,
    imageAlt: 'HydroGoal "Today" screen showing a progress ring of 0 of 3500 ml and an "Add Hydration Proof" button',
    phone: true,
  },
  {
    slug: 'safesip',
    name: 'SafeSip',
    category: 'Machine learning app',
    summary: 'Enter water quality measurements and a machine learning model predicts whether the water is safe to drink.',
    highlights: [
      'Model trained on water quality measurements to predict potability',
      'Analysis and training done in Jupyter notebooks',
      'Interactive Streamlit app for entering measurements and getting a prediction',
    ],
    stack: ['Python', 'Streamlit', 'Jupyter', 'Machine learning'],
    links: [
      { label: 'Live app', href: 'https://safesip.streamlit.app' },
      { label: 'Source code', href: 'https://github.com/Ryan0050/SafeSip' },
    ],
    image: safesip,
    imageAlt: 'SafeSip home page asking "Is your water safe to drink?" next to a photo of a water droplet',
  },
]

export type Publication = {
  venue: string
  /** When I presented it. */
  presented: string
  title: string
  /** Short name used where the full title won't fit. */
  short: string
  authors: string[]
  /** One sentence: the result worth remembering. */
  finding: string
  /** Tools used, matched against the toolbox. */
  stack: string[]
  links: Link[]
  certificates?: CertificateSet
}

export const publications: Publication[] = [
  {
    venue: 'ICoDiT 2026',
    presented: 'Presented Nov 2026, Tangerang',
    title: 'The Impact of Image Preprocessing on Transfer-Learning Models for Face-Shape Classification',
    short: 'Face-shape classification study',
    authors: ['Lawryan Andrew Darisang', 'Hernicksen Satria', 'Jeremy Wijaya', 'Brilly Andro Makalew'],
    finding:
      'Across 56 training runs of four pretrained models, face cropping and augmentation raised accuracy by 10 to 17 points for every model, and preprocessing explained over three times as much accuracy variance as the choice of architecture.',
    stack: ['Python', 'PyTorch', 'CNNs'],
    links: [],
    certificates: {
      title: 'ICoDiT 2026 Conference Certificates',
      issuer: 'School of Computer Science, BINUS University',
      issued: '19 Nov 2026 · Tangerang',
      pages: [
        {
          label: 'Presenter',
          image: icoditPresenter,
          alt: 'ICoDiT 2026 Certificate of Appreciation presented to Lawryan Andrew Darisang as Presenter for the face-shape classification paper',
        },
        {
          label: 'Author',
          image: icoditAuthor,
          alt: 'ICoDiT 2026 Certificate of Appreciation recognizing Lawryan Darisang and co-authors as Author',
        },
      ],
    },
  },
  {
    venue: 'RITECH 2025',
    presented: 'Presented Sep 2025, Makassar',
    title: 'Real-Time Waste Detection Using YOLO, SSD, and Faster R-CNN Integrated with CNN-Based Classification',
    short: 'Real-time waste detection',
    authors: ['Lawryan Andrew Darisang', 'Samuel Krishna Dwisetio', 'Ivan Sebastian Edbert', 'Alvina Aulia'],
    finding:
      'Compared three object detectors for finding waste in a camera feed and paired the best, YOLOv11 at 71 frames per second, with a MobileNetV2 classifier that sorts it at 85% accuracy.',
    stack: ['Python', 'YOLO', 'CNNs'],
    links: [{ label: 'Published paper', href: 'https://doi.org/10.5220/0014276000004928' }],
    certificates: {
      title: 'RITECH 2025 Conference Certificates',
      issuer: 'Department of Informatics, Hasanuddin University',
      issued: '6 Sep 2025 · Makassar',
      pages: [
        {
          label: 'Presenter',
          image: ritechPresenter,
          alt: 'RITECH 2025 Certificate of Appreciation awarded to Lawryan Andrew Darisang as Presenter for the real-time waste detection paper',
        },
        {
          label: 'Participant',
          image: ritechParticipant,
          alt: 'RITECH 2025 Certificate of Participation awarded to Lawryan Andrew Darisang',
        },
      ],
    },
  },
]

export type Milestone = {
  kind: 'Work' | 'Education'
  title: string
  org: string
  period: string
  summary: string
  current?: boolean
  certificates?: CertificateSet
}

export const journey: Milestone[] = [
  {
    kind: 'Work',
    title: 'Backend Developer Intern',
    org: 'Egeero',
    period: 'Feb 2026 – Present',
    summary: "Helping develop the backend of the company's web application.",
    current: true,
  },
  {
    kind: 'Work',
    title: 'Part-time Software Laboratory Assistant',
    org: 'Laboratory Center (LCAS), BINUS University',
    period: 'Sep 2025 – Jan 2026',
    summary:
      'Taught and guided students through practical lab sessions in Algorithm and Programming, Data Warehouse, and Computational Physics.',
    certificates: {
      title: 'Laboratory Center Part-Time Assistant (LC156)',
      issuer: 'Laboratory Center Alam Sutera, BINUS University',
      issued: 'Odd 2025/2026',
      pages: [
        {
          label: 'Certificate',
          image: aslabCert,
          alt: 'BINUS University Laboratory Center certificate certifying Lawryan Andrew Darisang (LC156) served as a Part-Time Assistant',
        },
        {
          label: 'Courses taught',
          image: aslabCourses,
          alt: 'BINUS Laboratory Center course record for LC156 listing Algorithm and Programming, Data Warehouse, and Computational Physics',
        },
      ],
    },
  },
  {
    kind: 'Work',
    title: 'Scholarship Mentor',
    org: 'BINUS University',
    period: 'Feb 2025 – Jul 2025',
    summary: 'Guided and supported fellow scholarship students toward academic success in the SASC Mentoring Program.',
    certificates: {
      title: 'Certificate of Achievement — SASC Mentoring Program',
      issuer: 'Student Advisory and Support Center (SASC), BINUS University',
      issued: 'Even 2024/2025',
      pages: [
        {
          label: 'Certificate',
          image: mentoringCert,
          alt: 'BINUS University Certificate of Achievement awarded to Lawryan Andrew Darisang for Excellent Achievement in the SASC Mentoring Program',
        },
      ],
    },
  },
  {
    kind: 'Education',
    title: 'Bachelor of Computer Science, Intelligent Systems',
    org: 'BINUS University, Alam Sutera',
    period: 'Jul 2023 – Present',
    summary:
      'GPA 3.89 out of 4.00. Member of UREEKA, where I take part in AI training and project development, plus BSLC and LCAS.',
    current: true,
  },
]

export type SkillGroup = 'Languages' | 'Frameworks' | 'Data' | 'AI and ML'

export const skills: { group: SkillGroup; items: string[] }[] = [
  { group: 'Languages', items: ['TypeScript', 'Python', 'JavaScript', 'Dart', 'Go', 'Java', 'C', 'PHP'] },
  { group: 'Frameworks', items: ['React', 'Next.js', 'Node.js', 'Tailwind CSS', 'Flask', 'Flutter', 'Laravel', 'ASP.NET'] },
  { group: 'Data', items: ['PostgreSQL', 'Firebase', 'IndexedDB', 'MySQL', 'SQLite', 'Supabase'] },
  { group: 'AI and ML', items: ['PyTorch', 'TensorFlow', 'LLMs', 'Gemini API', 'YOLO', 'CNNs', 'Streamlit'] },
]

export const sections = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'toolbox', label: 'Toolbox' },
  { id: 'contact', label: 'Contact' },
] as const
