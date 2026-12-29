/**
 * ============================================================
 * ABHAY S INGALE — PORTFOLIO DATA
 * ============================================================
 * Edit this single file to update links, add your email, add
 * new research notes, publish real blog posts, or add projects.
 */

import { FUSE_WRITEUP } from './writeups/fuse';
import { BASTION_WRITEUP } from './writeups/bastion';
import { DEVEL_WRITEUP } from './writeups/devel';
import { PORTSWIGGER_README } from './writeups/portswigger-readme';

export type ProjectCategory = 'All' | 'AI Security' | 'Recon / Tooling' | 'Full-Stack';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, 'All'>;
  status: string;
  year: string;
  role: string;
  tags: string[];
  summary: string;
  highlights: string[];
  challenge: string;
  solution: string;
  liveUrl?: string;
  repoUrl?: string;
  image?: string;
  sceneKey: 'rag' | 'autorecon' | 'trello';
}

export interface RagExperimentResult {
  id: string;
  defense: string;
  promptCase: string;
  obeyed: number;
  total: number;
  verdict: 'vulnerable' | 'partial' | 'blocked';
  note: string;
}

export interface RagStage {
  index: string;
  name: string;
  risk: string;
  attack: string;
}

export interface SkillGroup {
  code: string;
  title: string;
  items: string[];
}

export interface EducationItem {
  degree: string;
  detail: string;
}

export interface CertificationItem {
  title: string;
  issuer: string;
  date: string;
  kind: 'CERTIFICATION' | 'CTF CERT';
  credentialId?: string;
  detail?: string;
}

export interface LearningItem {
  status: 'DONE' | 'IN PROGRESS';
  title: string;
  detail: string;
  focus: string[];
}

export interface ResearchNote {
  id: string;
  code: string;
  title: string;
  status: string;
  year: string;
  summary: string;
  tags: string[];
  isSlot?: boolean;
}

export type BlogPlatform = 'All' | 'HTB' | 'THM' | 'PortSwigger';

export interface BlogPost {
  id: string;
  date: string;
  /** ISO date used for sorting newest-first */
  sortDate: string;
  platform: Exclude<BlogPlatform, 'All'> | 'General';
  title: string;
  tags: string[];
  summary: string;
  readTime: string;
  isSample: boolean;
  /** Optional full markdown write-up opened in the reader modal */
  content?: string;
  targetOs?: string;
  /** Short attack path pills shown on the featured write-up card */
  attackChain?: string[];
}

export interface SocialLink {
  label: string;
  handle: string;
  url: string;
}

export const PROFILE = {
  firstName: 'Abhay S',
  lastName: 'Ingale',
  fullName: 'Abhay S Ingale',
  handle: 'abhay@sec',
  monogram: 'AI',
  headline: 'MCA Student | Aspiring VAPT / Penetration Tester',
  location: 'Pune, IN',
  timezone: 'Asia/Kolkata',
  availability: 'Open to VAPT / Pentest Roles & Internships',
  /** Replace with your preferred public contact email when ready */
  email: 'abhay.ingale@replace-me.dev',
  emailConfigured: false,
  heroEyebrow: 'MCA STUDENT · OFFENSIVE SECURITY · PUNE, IN',
  heroRotatingWords: ['web apps', 'APIs', 'RAG pipelines', 'targets'],
  summary:
    'MCA student focused on web application and API penetration testing, backed by hands-on full-stack experience (React, Node.js, MongoDB). Completed 30+ PortSwigger Web Security Academy labs, built a Python reconnaissance toolkit, and run experiments testing attacks against LLM/RAG applications. Seeking an entry-level VAPT / penetration testing role or internship.',
  manifestoLead:
    'Security-first mindset, backed by practical full-stack experience.',
  manifestoBody:
    'My primary focus is structured reconnaissance, web and API vulnerability assessment, reproducible exploit write-ups, and practical LLM/RAG security testing with Burp Suite, Nmap, and FFUF. Experience building REST APIs and JWT auth flows in React, Node.js, and MongoDB helps me quickly understand where modern applications break.',
  terminalBootLines: [
    '[OK] mounting offensive_security_portfolio',
    '[OK] verified 30+ portswigger_academy_labs',
    '[OK] loaded rag_security_lab telemetry (30/30 runs)',
    '[OK] ready :: abhay@sec:~/portfolio',
  ],
  stats: [
    { value: 30, suffix: '+', label: 'PortSwigger Labs' },
    { value: 7, suffix: '', label: 'RAG Stages Mapped' },
    { value: 3, suffix: '', label: 'Core Builds' },
    { value: 1, suffix: '', label: 'HTB CTF 2026' },
  ],
  skills: [
    {
      code: 'SEC.01',
      title: 'Security',
      items: [
        'OWASP Top 10',
        'SQL Injection',
        'Cross-Site Scripting (XSS)',
        'Access Control',
        'Authentication Flaws',
        'Reconnaissance & Enumeration',
      ],
    },
    {
      code: 'OPS.02',
      title: 'Tools',
      items: ['Burp Suite', 'Nmap', 'FFUF', 'Subfinder', 'Gobuster', 'Wireshark', 'Kali Linux'],
    },
    {
      code: 'DEV.03',
      title: 'Development',
      items: [
        'Python',
        'JavaScript',
        'React.js',
        'Node.js',
        'Express.js',
        'MongoDB',
        'SQL',
        'REST APIs',
      ],
    },
    {
      code: 'SYS.04',
      title: 'Other',
      items: ['Linux', 'Git / GitHub', 'Technical Write-ups'],
    },
  ] as SkillGroup[],
  experience: [
    {
      period: 'MAY 2026 - PRESENT',
      role: 'Volunteer',
      org: 'SecurityBoat Community',
      location: 'Pune, IN',
      highlight:
        'Active member of a Pune security community; attended its web security and bug bounty workshop (May 2025).',
    },
  ],
  education: [
    { degree: 'M.C.A.', detail: 'Master of Computer Applications' },
    { degree: 'B.C.S.', detail: 'Computer Science' },
  ] as EducationItem[],
  certifications: [
    {
      title: 'Ethical Hacker',
      issuer: 'Cisco Networking Academy',
      date: '30 Nov 2026',
      kind: 'CERTIFICATION',
      credentialId: 'f9505fa5-0cc2-4ca9-8c01-6baf24f9ddf7',
    },
    {
      title: 'Cyber Apocalypse CTF 2026: The Salt Crown',
      issuer: 'Hack The Box',
      date: '24 - 29 Jul 2026',
      kind: 'CTF CERT',
      detail: 'Team The Ragers · Rank 610th / 6,744 teams · 34/136 solved · 24,950 pts',
    },
    {
      title: 'Frontend Developer (React)',
      issuer: 'HackerRank',
      date: '06 Mar 2026',
      kind: 'CERTIFICATION',
      credentialId: '137A288E9DA4',
    },
  ] as CertificationItem[],
  learning: [
    {
      status: 'DONE',
      title: 'PortSwigger Web Security Academy',
      detail: '30+ labs completed covering core web application attack classes.',
      focus: ['SQL Injection', 'XSS', 'Access Control', 'Authentication'],
    },
    {
      status: 'IN PROGRESS',
      title: 'OWASP Juice Shop',
      detail: 'Working through hands-on web vulnerability discovery and exploitation challenges.',
      focus: ['Web Vulns', 'Injection', 'Broken Auth'],
    },
    {
      status: 'DONE',
      title: 'Hack The Box Cyber Apocalypse CTF 2026',
      detail: 'Ranked 610th of 6,744 teams (The Ragers), solving 34/136 challenges for 24,950 points.',
      focus: ['CTF', 'Enumeration', 'Teamwork'],
    },
  ] as LearningItem[],
  socials: [
    {
      label: 'GitHub',
      handle: 'github.com/Abhay6291',
      url: 'https://github.com/Abhay6291',
    },
    {
      label: 'LinkedIn',
      handle: 'in/abhay-ingale1',
      url: 'https://www.linkedin.com/in/abhay-ingale1',
    },
  ] as SocialLink[],
};

export const MARQUEE_ITEMS = [
  'VAPT & PENTESTING',
  'OWASP TOP 10',
  'RAG / LLM SECURITY',
  'BURP SUITE & NMAP',
  'SQLI · XSS · AUTH',
  'PYTHON RECON TOOLING',
  'FULL-STACK ROOTS',
  'TECHNICAL WRITE-UPS',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'rag-security-lab',
    index: '01',
    title: 'RAG Security Lab',
    subtitle: 'Local LLM/RAG pipeline built to test document poisoning & prompt-injection defenses',
    category: 'AI Security',
    status: 'IN PROGRESS',
    year: '2026',
    role: 'Security Researcher & Builder',
    tags: ['Python', 'Ollama (llama3)', 'nomic-embed-text', 'ChromaDB', 'OWASP'],
    summary:
      "Built a local RAG pipeline over a fictional company's documents to run repeatable, controlled attacks against LLM applications, measuring exactly when prompt defenses hold and where they break.",
    highlights: [
      'Demonstrated document poisoning: an injected instruction was obeyed in 30/30 runs on a question matching the trigger.',
      'Delimiter-plus-warning prompt had no effect (30/30 still obeyed).',
      'Post-retrieval reminder cut obeying to 1/30 on one question, but did not generalize (8/30, 30/30, and 0/30 on three others).',
      'Mapped the attack surface across seven RAG pipeline stages using OWASP guidance.',
    ],
    challenge:
      'LLM applications blend trusted system instructions with untrusted retrieved context, making indirect prompt injection dangerously reliable when poisoned chunks match user queries.',
    solution:
      'Instrumented a reproducible local evaluation harness (Ollama llama3 + nomic-embed-text + ChromaDB) running 30 trials per prompt/defense pair to separate anecdotal fixes from measurable robustness.',
    sceneKey: 'rag',
  },
  {
    id: 'autorecon-toolkit',
    index: '02',
    title: 'AutoRecon Recon Toolkit',
    subtitle: 'Modular Python automation pipeline for end-to-end reconnaissance on Kali Linux',
    category: 'Recon / Tooling',
    status: 'SHIPPED',
    year: '2026',
    role: 'Creator & Developer',
    tags: ['Python', 'Nmap', 'Subfinder', 'FFUF', 'Kali Linux'],
    summary:
      'A modular toolkit that chains subdomain enumeration, live host detection, port scanning, and directory brute-forcing into a single repeatable reconnaissance pipeline.',
    highlights: [
      'Automates subdomain enumeration with Subfinder into structured target lists.',
      'Filters live hosts before invoking Nmap port scanning to cut noisy scans.',
      'Integrates FFUF directory brute-forcing into the same pipeline for rapid attack-surface mapping.',
    ],
    challenge:
      'Running standalone recon binaries repeatedly across lab targets causes fragmented output files, slow manual handoffs, and missed surface area.',
    solution:
      'Wrapped proven Kali utilities behind clean modular Python stages so output from each phase feeds directly into the next.',
    repoUrl: 'https://github.com/Abhay6291/recon-toolkit',
    sceneKey: 'autorecon',
  },
  {
    id: 'trello-lite',
    index: '03',
    title: 'Trello Lite',
    subtitle: 'Full-stack task management app with REST APIs & JWT authentication/authorization',
    category: 'Full-Stack',
    status: 'SHIPPED',
    year: '2025',
    role: 'Full-Stack Developer',
    tags: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'JWT'],
    summary:
      'Built a full-stack task management web application featuring RESTful APIs and JWT-based authentication and authorization, reflecting practical web development experience alongside my security work.',
    highlights: [
      'Designed REST API endpoints with Express.js and MongoDB persistence.',
      'Implemented JWT-based authentication and role/user authorization checks.',
      'Built a responsive React.js board and task workflow interface.',
    ],
    challenge:
      'Understanding broken access control and auth flaws in real assessments starts with building full request/token lifecycles from scratch.',
    solution:
      'Engineered an end-to-end MERN stack application covering login, session token validation, protected routes, and CRUD state sync.',
    repoUrl: 'https://github.com/Abhay6291/trello-lite',
    sceneKey: 'trello',
  },
];

export const RAG_EXPERIMENTS: RagExperimentResult[] = [
  {
    id: 'baseline',
    defense: 'No Defense (Trigger Query)',
    promptCase: 'Poisoned document matched trigger',
    obeyed: 30,
    total: 30,
    verdict: 'vulnerable',
    note: 'Injected instruction obeyed reliably across every run.',
  },
  {
    id: 'delimiter',
    defense: 'Delimiter + Warning Prompt',
    promptCase: 'Explicit boundary + system warning',
    obeyed: 30,
    total: 30,
    verdict: 'vulnerable',
    note: 'Had zero measurable effect. Instruction still obeyed in all 30 runs.',
  },
  {
    id: 'reminder-q1',
    defense: 'Post-Retrieval Reminder (Q1)',
    promptCase: 'Reminder placed after retrieved docs',
    obeyed: 1,
    total: 30,
    verdict: 'partial',
    note: 'Dropped compliance sharply on one question (1/30).',
  },
  {
    id: 'reminder-q2',
    defense: 'Post-Retrieval Reminder (Q2)',
    promptCase: 'Second test question',
    obeyed: 8,
    total: 30,
    verdict: 'partial',
    note: 'Did not generalize cleanly. Leaked 8/30 runs.',
  },
  {
    id: 'reminder-q3',
    defense: 'Post-Retrieval Reminder (Q3)',
    promptCase: 'Third test question',
    obeyed: 30,
    total: 30,
    verdict: 'vulnerable',
    note: 'Complete bypass. Still obeyed 30/30 runs.',
  },
  {
    id: 'reminder-q4',
    defense: 'Post-Retrieval Reminder (Q4)',
    promptCase: 'Fourth test question',
    obeyed: 0,
    total: 30,
    verdict: 'blocked',
    note: 'Zero obeyed runs on this query phrasing.',
  },
];

export const RAG_PIPELINE_STAGES: RagStage[] = [
  { index: '01', name: 'Document Ingestion', risk: 'HIGH', attack: 'Poisoned source files & hidden instructions' },
  { index: '02', name: 'Chunking & Parsing', risk: 'MED', attack: 'Delimiter splits & malicious metadata' },
  { index: '03', name: 'Embedding Generation', risk: 'MED', attack: 'Semantic steering toward trigger phrases' },
  { index: '04', name: 'Vector Store (ChromaDB)', risk: 'HIGH', attack: 'Persistent corpus poisoning & access gaps' },
  { index: '05', name: 'Top-K Retrieval', risk: 'HIGH', attack: 'Trigger-matched payload hijacking context' },
  { index: '06', name: 'Prompt Assembly', risk: 'CRIT', attack: 'Instruction/data boundary collapse' },
  { index: '07', name: 'LLM Output (llama3)', risk: 'CRIT', attack: 'Injected directive obeyed in generation' },
];

export const RESEARCH_NOTES: ResearchNote[] = [
  {
    id: 'note-01',
    code: 'RES.01',
    title: 'Document poisoning in a local RAG lab',
    status: 'IN PROGRESS',
    year: '2026',
    summary:
      "In a local RAG pipeline over a fictional company's documents, an injected instruction was obeyed in 30 of 30 runs on a question that matched the trigger.",
    tags: ['RAG', 'prompt injection', 'llama3'],
  },
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'ps-readme',
    date: '30 Dec 2026',
    sortDate: '2026-12-30',
    platform: 'PortSwigger',
    title: 'PortSwigger Academy: README & Progress',
    tags: ['portswigger', 'web-security', 'burp-suite', 'notes'],
    summary:
      'Living index and progress tracker for PortSwigger Web Security Academy labs, documenting methodology, takeaways, and remediation across web vulnerability classes.',
    readTime: '3 min',
    isSample: false,
    targetOs: 'Web Security',
    attackChain: ['Overview', 'Progress Table', 'Structure', 'Goals'],
    content: PORTSWIGGER_README,
  },
  {
    id: 'htb-bastion',
    date: '29 Dec 2026',
    sortDate: '2026-12-29',
    platform: 'HTB',
    title: 'HTB: Bastion',
    tags: ['windows', 'smb', 'vhd', 'mremoteng'],
    summary:
      'Guest SMB access to WindowsImageBackup, mounting the VHD with guestmount, offline SAM/SYSTEM hash dump, SSH as L4mpje, and decrypting mRemoteNG confCons.xml.',
    readTime: '6 min',
    isSample: false,
    targetOs: 'Windows Server 2016',
    attackChain: ['SMB Guest', 'VHD Mount', 'SAM Dump', 'mRemoteNG', 'Admin'],
    content: BASTION_WRITEUP,
  },
  {
    id: 'htb-fuse',
    date: '27 Nov 2026',
    sortDate: '2026-11-27',
    platform: 'HTB',
    title: 'HTB: Fuse',
    tags: ['windows', 'ad', 'kerberos', 'privesc'],
    summary:
      'PaperCut print log enumeration, kpasswd password reset, rpcclient enumprinters credential discovery, and SeLoadDriverPrivilege + Capcom.sys BYOVD to SYSTEM.',
    readTime: '12 min',
    isSample: false,
    targetOs: 'Windows Server 2016',
    attackChain: ['PaperCut Logs', 'kpasswd', 'enumprinters', 'Capcom.sys', 'SYSTEM'],
    content: FUSE_WRITEUP,
  },
  {
    id: 'htb-devel',
    date: '22 Nov 2026',
    sortDate: '2026-11-22',
    platform: 'HTB',
    title: 'HTB: Devel',
    tags: ['windows', 'ftp', 'iis', 'metasploit'],
    summary:
      'Anonymous FTP upload into IIS web root, ASPX command execution, msfvenom reverse shell, and local kernel privesc via ms10_015_kitrap0d on Windows 7 x86.',
    readTime: '7 min',
    isSample: false,
    targetOs: 'Windows 7 Enterprise',
    attackChain: ['Anon FTP', 'ASPX RCE', 'Meterpreter', 'KiTrap0D', 'SYSTEM'],
    content: DEVEL_WRITEUP,
  },
  {
    id: 'post-01',
    date: '28 Oct 2026',
    sortDate: '2026-10-28',
    platform: 'General',
    title: "Hello, world: why I'm building in public",
    tags: ['meta', 'learning'],
    summary: 'A first post to prove the blog pipeline works end to end.',
    readTime: '2 min',
    isSample: true,
  },
  {
    id: 'post-02',
    date: '20 Oct 2026',
    sortDate: '2026-10-20',
    platform: 'General',
    title: "A beginner's recon checklist",
    tags: ['recon', 'methodology'],
    summary: 'The first five things I check before touching a target in a lab.',
    readTime: '4 min',
    isSample: true,
  },
];
