import type { LucideIcon } from 'lucide-react';
import {
  Blocks,
  Users,
  Coins,
  Newspaper,
  Cpu,
  ScanFace,
  Eye,
  Send,
  Zap,
  Landmark,
} from 'lucide-react';

export type ProjectCategory = 'web' | 'ai' | 'systems';

export interface Project {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  /** Tailwind gradient classes for the card banner. */
  accent: string;
  tools: string[];
  category: ProjectCategory;
  featured?: boolean;
  liveUrl?: string;
  sourceUrl: string;
}

const GITHUB = 'https://github.com/DevSurafel';

export const projects: Project[] = [
  {
    id: 'defilance',
    title: 'DeFiLance: Decentralized Freelance Marketplace',
    description:
      'Full-stack freelance marketplace with smart-contract escrow payments, real-time chat, social media account trading, credential verification and Telegram bot integration. Job posting, bidding, milestone payments, dispute resolution and admin dashboards.',
    icon: Blocks,
    accent: 'from-violet-600 via-indigo-600 to-blue-600',
    tools: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Solidity', 'Hardhat', 'Ethers.js', 'Polygon'],
    category: 'web',
    featured: true,
    liveUrl: 'https://de-fi-lance-beta.vercel.app',
    sourceUrl: `${GITHUB}/defilance`,
  },
  {
    id: 'deepfake',
    title: 'Deepfake Detection (Research)',
    description:
      'CNN-based deepfake video detection using physiological eye-blink patterns: dlib facial landmarks, eye aspect ratio (EAR) features and depthwise separable convolutions, evaluated on FaceForensics++. Streamlit app with per-frame results and CSV export.',
    icon: ScanFace,
    accent: 'from-rose-600 via-pink-600 to-fuchsia-600',
    tools: ['Python', 'TensorFlow/Keras', 'OpenCV', 'dlib', 'Streamlit'],
    category: 'ai',
    featured: true,
    sourceUrl: `${GITHUB}/blink-deepfake-detector`,
  },
  {
    id: 'fake-news',
    title: 'Fake News Detection System',
    description:
      'Built on mihail911/fake-news. Ported the TF-IDF + Random Forest and RoBERTa pipeline to current libraries, fixed the prediction API and added batch and health endpoints, confidence scores, a Telegram bot client and a 29-test CI suite.',
    icon: Newspaper,
    accent: 'from-amber-500 via-orange-600 to-red-600',
    tools: ['Python', 'scikit-learn', 'PyTorch', 'RoBERTa', 'FastAPI', 'Docker'],
    category: 'ai',
    featured: true,
    sourceUrl: `${GITHUB}/fake-news-detector-plus`,
  },
  {
    id: 'code-together',
    title: 'CodeTogether: Collaborative Editor',
    description:
      'Built on CodeBoard by Vedant Jain. Rebuilt the real-time server with validated room state, a host role and a server-enforced editor lock, moved Judge0 code execution server-side and fixed sync and Docker issues.',
    icon: Users,
    accent: 'from-sky-500 via-cyan-600 to-teal-600',
    tools: ['React', 'Node.js', 'Express', 'Socket.IO', 'CodeMirror', 'Judge0 API'],
    category: 'web',
    sourceUrl: `${GITHUB}/codeboard-live`,
  },
  {
    id: 'digital-birr',
    title: 'Digital Birr: Telegram Tap Game',
    description:
      'Telegram Mini App tap game built on the open TapSwap clone template. Added server-validated taps and task claims, Firestore security rules, a real leaderboard and stats, and fixed a dozen game bugs. Points have no monetary value.',
    icon: Coins,
    accent: 'from-emerald-500 via-green-600 to-teal-700',
    tools: ['React', 'Firebase Firestore', 'Telegram Web App API', 'Netlify Functions', 'Telegraf.js'],
    category: 'web',
    sourceUrl: `${GITHUB}/birr-tap-game`,
  },
  {
    id: 'cpu-scheduler',
    title: 'CPU Scheduling Simulator',
    description:
      'Built on a Birzeit University course project (AhmadYahya97). Fixed the context-switch and exponential-averaging logic and added a comparison engine for FCFS, SJF, SRTF, Priority and Round Robin, a CSV CLI, Maven builds and 33 tests.',
    icon: Cpu,
    accent: 'from-slate-600 via-slate-700 to-zinc-800',
    tools: ['Java', 'JavaFX', 'JFoenix'],
    category: 'systems',
    sourceUrl: `${GITHUB}/cpu-scheduling-lab`,
  },
  {
    id: 'eye-blink',
    title: 'Blink + Gesture Control',
    description:
      'Hands-free webcam control: a double blink takes a screenshot and a three-finger gesture starts or stops screen recording, using real-time face mesh and hand landmark tracking.',
    icon: Eye,
    accent: 'from-blue-600 via-indigo-700 to-purple-700',
    tools: ['Python', 'MediaPipe', 'OpenCV', 'PyAutoGUI'],
    category: 'ai',
    sourceUrl: `${GITHUB}/blink-gesture-control`,
  },
  {
    id: 'invite-tracker',
    title: 'Telegram Invite Tracker Bot',
    description:
      'Telegram bot that gives each member a personal invite link and counts real joins and leaves through it, with a leaderboard, per-user stats, admin CSV export and Afaan Oromoo/English messages, backed by SQLite.',
    icon: Send,
    accent: 'from-cyan-500 via-sky-600 to-blue-700',
    tools: ['Python', 'python-telegram-bot', 'SQLite', 'Docker'],
    category: 'systems',
    sourceUrl: `${GITHUB}/telegram-invite-tracker`,
  },
  {
    id: 'hft-sniper',
    title: 'HFT Token Listing Bot',
    description:
      'Low-latency Rust bot that watches the Bitget exchange (v2 API) for a token listing and places a market sell as soon as trading opens, with dry-run by default and config validation.',
    icon: Zap,
    accent: 'from-yellow-500 via-amber-600 to-orange-700',
    tools: ['Rust', 'Tokio', 'WebSockets', 'reqwest'],
    category: 'systems',
    sourceUrl: `${GITHUB}/bitget-listing-bot`,
  },
  {
    id: 'bank-app',
    title: 'Simple Bank Application',
    description:
      'Console banking app in Java: multiple accounts, deposits, withdrawals, atomic transfers, timestamped history and file persistence, with BigDecimal money and 38 JUnit tests.',
    icon: Landmark,
    accent: 'from-stone-500 via-stone-600 to-neutral-700',
    tools: ['Java', 'Maven', 'JUnit 5'],
    category: 'systems',
    sourceUrl: `${GITHUB}/java-console-bank`,
  },
  {
    id: 'swing-bank',
    title: 'Swing Bank Management System',
    description:
      'Built on Kunal Tyagi\'s ATM-Simulator-System. Secured it with prepared statements, salted PIN hashes and card lockout, fixed a bug that shared balances between customers with the same PIN, and added a mini statement, Maven build and 104 tests.',
    icon: Landmark,
    accent: 'from-teal-600 via-emerald-700 to-green-800',
    tools: ['Java', 'Swing', 'MySQL', 'JUnit 5'],
    category: 'systems',
    sourceUrl: `${GITHUB}/swing-bank-management`,
  },
];

export const projectFilters: { id: 'all' | ProjectCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'web', label: 'Web' },
  { id: 'ai', label: 'AI / ML' },
  { id: 'systems', label: 'Systems & Bots' },
];
