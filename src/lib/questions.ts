export type QuestionType = "short" | "long" | "single" | "multi";

export type FieldKey =
  | "nickname"
  | "occupation"
  | "discovery_source"
  | "claude_experience"
  | "ai_tools_used"
  | "ai_usage_frequency"
  | "learning_purposes"
  | "learning_goal"
  | "current_challenge"
  | "class_expectations"
  | "additional_questions";

export interface Question {
  id: FieldKey;
  number: number;
  label: string;
  helper?: string;
  type: QuestionType;
  required: boolean;
  options?: readonly string[];
  placeholder?: string;
  /** Option that reveals a free-text field, stored in `otherKey`. */
  otherOption?: string;
  otherKey?: "occupation_other" | "discovery_source_other" | "learning_purposes_other";
  /** Option that deselects every other option (multi only). */
  exclusiveOption?: string;
  maxLength?: number;
}

export interface Section {
  id: string;
  step: number;
  title: string;
  description: string;
  questions: Question[];
}

export const OTHER = "Lain-lain";
export const OTHER_PURPOSE = "Lain-lain.";

export const OCCUPATIONS = [
  "Pelajar",
  "Guru / Pendidik",
  "Penjawat awam",
  "Pekerja sektor swasta",
  "Usahawan / Pemilik perniagaan",
  "Pekerja bebas (freelancer)",
  "Suri rumah",
  "Pencari kerja",
  OTHER,
] as const;

export const DISCOVERY_SOURCES = [
  "TikTok",
  "Facebook",
  "Instagram",
  "Threads",
  "YouTube",
  "Telegram / WhatsApp",
  "Rakan / Kenalan",
  "Program / Kelas / Seminar",
  OTHER,
] as const;

export const EXPERIENCE_LEVELS = [
  "Ini kali pertama saya mendengar tentangnya.",
  "Saya pernah dengar tetapi belum pernah menggunakannya.",
  "Saya pernah mencubanya beberapa kali.",
  "Saya menggunakan Claude secara kerap.",
  "Saya mempunyai pengalaman menggunakan Claude Code.",
] as const;

export const NEVER_USED_AI = "Saya tidak pernah menggunakan alat AI.";
export const AI_TOOLS = [
  "Claude AI",
  "Claude Code",
  "ChatGPT",
  "Gemini",
  "Perplexity",
  "Microsoft Copilot",
  "Alat AI lain",
  NEVER_USED_AI,
] as const;

export const USAGE_FREQUENCIES = [
  "Setiap hari",
  "Beberapa kali seminggu",
  "Sekali-sekala",
  "Jarang",
  "Tidak pernah",
] as const;

export const LEARNING_PURPOSES = [
  "Meningkatkan produktiviti kerja.",
  "Membantu tugasan akademik.",
  "Membina laman web atau sistem.",
  "Belajar pengekodan dan pengaturcaraan.",
  "Mengembangkan perniagaan / Menjana pendapatan.",
  "Menghasilkan kandungan dan bahan pemasaran.",
  "Mengautomasikan tugasan dan aliran kerja.",
  "Membina aplikasi berkuasa AI.",
  "Memahami teknologi AI dengan lebih baik.",
  OTHER_PURPOSE,
] as const;

export const CHALLENGES = [
  "Saya tidak tahu cara menggunakan Claude dengan betul.",
  "Saya sukar menulis prompt yang berkesan.",
  "Saya tidak memahami model dan ciri AI yang berbeza.",
  "Jawapan AI selalunya tidak seperti yang saya jangkakan.",
  "Saya tidak tahu cara mengaplikasikan AI dalam tugasan sebenar.",
  "Saya menghadapi masalah teknikal atau penggunaan.",
  "Saya tiada masalah besar tetapi ingin meningkatkan kemahiran.",
  "Saya tidak pernah menggunakan AI sebelum ini.",
] as const;

export const EXPECTATIONS = [
  "Memahami asas Claude AI.",
  "Mempelajari teknik prompt yang berkesan.",
  "Memahami model dan ciri Claude.",
  "Belajar cara menggunakan Claude Code.",
  "Membina projek praktikal dunia sebenar.",
  "Belajar automasi AI.",
  "Menemui aliran kerja Claude yang lebih berkesan.",
  "Mendapatkan bimbingan dan bertanya soalan.",
] as const;

const PICK_ALL = "Pilih semua yang berkaitan.";

export const SECTIONS: Section[] = [
  {
    id: "about",
    step: 1,
    title: "Tentang Anda",
    description: "Sedikit pengenalan supaya kami kenal siapa yang akan hadir.",
    questions: [
      { id: "nickname", number: 1, label: "Apakah nama panggilan anda?", type: "short", required: true, placeholder: "Nama atau nama panggilan anda", maxLength: 80 },
      { id: "occupation", number: 2, label: "Apakah pekerjaan atau bidang anda sekarang?", type: "single", required: true, options: OCCUPATIONS, otherOption: OTHER, otherKey: "occupation_other" },
    ],
  },
  {
    id: "discovery",
    step: 2,
    title: "Mengenali Claude AI",
    description: "Bantu kami memahami bagaimana orang mengetahui tentang Claude.",
    questions: [
      { id: "discovery_source", number: 3, label: "Di manakah anda mula-mula mendengar tentang Claude AI?", type: "single", required: true, options: DISCOVERY_SOURCES, otherOption: OTHER, otherKey: "discovery_source_other" },
    ],
  },
  {
    id: "experience",
    step: 3,
    title: "Pengalaman AI Anda",
    description: "Tiada jawapan betul atau salah — semua tahap dialu-alukan.",
    questions: [
      { id: "claude_experience", number: 4, label: "Sejauh manakah anda biasa dengan Claude AI?", type: "single", required: true, options: EXPERIENCE_LEVELS },
      { id: "ai_tools_used", number: 5, label: "Alat AI manakah yang pernah anda gunakan?", helper: PICK_ALL, type: "multi", required: true, options: AI_TOOLS, exclusiveOption: NEVER_USED_AI },
      { id: "ai_usage_frequency", number: 6, label: "Berapa kerap anda menggunakan AI?", type: "single", required: true, options: USAGE_FREQUENCIES },
    ],
  },
  {
    id: "goals",
    step: 4,
    title: "Matlamat Pembelajaran",
    description: "Apa yang menjadikan sesi ini berbaloi untuk anda?",
    questions: [
      { id: "learning_purposes", number: 7, label: "Mengapa anda ingin belajar Claude AI?", helper: PICK_ALL, type: "multi", required: true, options: LEARNING_PURPOSES, otherOption: OTHER_PURPOSE, otherKey: "learning_purposes_other" },
      { id: "learning_goal", number: 8, label: "Apakah perkara utama yang ingin anda capai selepas belajar Claude AI?", type: "long", required: true, placeholder: "Contoh: Saya ingin membina laman web sendiri menggunakan Claude Code...", maxLength: 1500 },
    ],
  },
  {
    id: "challenges",
    step: 5,
    title: "Cabaran Semasa",
    description: "Mengetahui di mana anda tersekat membantu kami memfokuskan sesi.",
    questions: [
      { id: "current_challenge", number: 9, label: "Apakah cabaran terbesar anda semasa menggunakan AI?", type: "single", required: true, options: CHALLENGES },
    ],
  },
  {
    id: "expectations",
    step: 6,
    title: "Harapan Terhadap Kelas",
    description: "Beritahu kami apa yang anda ingin bawa pulang daripada kelas ini.",
    questions: [
      { id: "class_expectations", number: 10, label: "Apakah yang anda harap perolehi daripada kelas ini?", helper: PICK_ALL, type: "multi", required: true, options: EXPECTATIONS },
    ],
  },
  {
    id: "additional",
    step: 7,
    title: "Maklumat Tambahan",
    description: "Ada apa-apa lagi? Soalan ini tidak wajib.",
    questions: [
      { id: "additional_questions", number: 11, label: "Adakah topik khusus yang anda mahu tenaga pengajar terangkan?", type: "long", required: false, placeholder: "Kongsi sebarang topik, soalan atau kemahiran yang anda ingin terokai.", maxLength: 1500 },
    ],
  },
];

export const TOTAL_QUESTIONS = SECTIONS.reduce((n, s) => n + s.questions.length, 0);
