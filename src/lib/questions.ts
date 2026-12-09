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

export const OCCUPATIONS = [
  "Student",
  "Teacher / Educator",
  "Government employee",
  "Private-sector employee",
  "Entrepreneur / Business owner",
  "Freelancer",
  "Homemaker",
  "Job seeker",
  "Other",
] as const;

export const DISCOVERY_SOURCES = [
  "TikTok",
  "Facebook",
  "Instagram",
  "YouTube",
  "Telegram / WhatsApp",
  "Friends / Contacts",
  "Programs / Classes / Seminars",
  "Other",
] as const;

export const EXPERIENCE_LEVELS = [
  "This is my first time hearing about it.",
  "I've heard of it but never used it.",
  "I've tried it a few times.",
  "I use Claude regularly.",
  "I have experience with Claude Code.",
] as const;

export const NEVER_USED_AI = "I have never used AI tools.";
export const AI_TOOLS = [
  "Claude AI",
  "Claude Code",
  "ChatGPT",
  "Gemini",
  "Perplexity",
  "Microsoft Copilot",
  "Other AI tools",
  NEVER_USED_AI,
] as const;

export const USAGE_FREQUENCIES = [
  "Daily",
  "Several times a week",
  "Occasionally",
  "Rarely",
  "Never",
] as const;

export const LEARNING_PURPOSES = [
  "Improve work productivity.",
  "Assist with academic tasks.",
  "Build websites or systems.",
  "Learn coding and programming.",
  "Grow a business / Generate income.",
  "Create content and marketing materials.",
  "Automate tasks and workflows.",
  "Build AI-powered applications.",
  "Understand AI technology better.",
  "Other.",
] as const;

export const CHALLENGES = [
  "I don't know how to use Claude properly.",
  "I struggle to write effective prompts.",
  "I don't understand the different AI models and features.",
  "AI responses often don't match my expectations.",
  "I don't know how to apply AI to real-world tasks.",
  "I face technical or usage difficulties.",
  "I have no major difficulties but want to improve.",
  "I have never used AI before.",
] as const;

export const EXPECTATIONS = [
  "Understand Claude AI fundamentals.",
  "Learn effective prompting techniques.",
  "Understand Claude models and features.",
  "Learn how to use Claude Code.",
  "Build practical real-world projects.",
  "Learn AI automation.",
  "Discover more effective Claude workflows.",
  "Get guidance and ask questions.",
] as const;

export const SECTIONS: Section[] = [
  {
    id: "about",
    step: 1,
    title: "About You",
    description: "A little introduction so we know who's joining.",
    questions: [
      { id: "nickname", number: 1, label: "What should we call you?", type: "short", required: true, placeholder: "Your name or nickname", maxLength: 80 },
      { id: "occupation", number: 2, label: "What is your current occupation or field?", type: "single", required: true, options: OCCUPATIONS, otherOption: "Other", otherKey: "occupation_other" },
    ],
  },
  {
    id: "discovery",
    step: 2,
    title: "Discovering Claude AI",
    description: "Help us understand how people find Claude.",
    questions: [
      { id: "discovery_source", number: 3, label: "Where did you first hear about Claude AI?", type: "single", required: true, options: DISCOVERY_SOURCES, otherOption: "Other", otherKey: "discovery_source_other" },
    ],
  },
  {
    id: "experience",
    step: 3,
    title: "Your AI Experience",
    description: "No right or wrong answers — every starting point is welcome.",
    questions: [
      { id: "claude_experience", number: 4, label: "How familiar are you with Claude AI?", type: "single", required: true, options: EXPERIENCE_LEVELS },
      { id: "ai_tools_used", number: 5, label: "Which of these AI tools have you used?", helper: "Select all that apply.", type: "multi", required: true, options: AI_TOOLS, exclusiveOption: NEVER_USED_AI },
      { id: "ai_usage_frequency", number: 6, label: "How often do you use AI?", type: "single", required: true, options: USAGE_FREQUENCIES },
    ],
  },
  {
    id: "goals",
    step: 4,
    title: "Learning Goals",
    description: "What would make this session worth your time?",
    questions: [
      { id: "learning_purposes", number: 7, label: "Why do you want to learn Claude AI?", helper: "Select all that apply.", type: "multi", required: true, options: LEARNING_PURPOSES, otherOption: "Other.", otherKey: "learning_purposes_other" },
      { id: "learning_goal", number: 8, label: "What is the main thing you want to achieve after learning Claude AI?", type: "long", required: true, placeholder: "Example: I want to build my own website using Claude Code...", maxLength: 1500 },
    ],
  },
  {
    id: "challenges",
    step: 5,
    title: "Current Challenges",
    description: "Knowing where you get stuck helps us focus the session.",
    questions: [
      { id: "current_challenge", number: 9, label: "What is your biggest challenge when using AI?", type: "single", required: true, options: CHALLENGES },
    ],
  },
  {
    id: "expectations",
    step: 6,
    title: "Class Expectations",
    description: "Tell us what you'd like to walk away with.",
    questions: [
      { id: "class_expectations", number: 10, label: "What do you hope to gain from this class?", helper: "Select all that apply.", type: "multi", required: true, options: EXPECTATIONS },
    ],
  },
  {
    id: "additional",
    step: 7,
    title: "Additional Information",
    description: "Anything else on your mind? This one's optional.",
    questions: [
      { id: "additional_questions", number: 11, label: "Is there anything specific you would like the instructor to cover?", type: "long", required: false, placeholder: "Share any topics, questions or skills you'd like to explore.", maxLength: 1500 },
    ],
  },
];

export const TOTAL_QUESTIONS = SECTIONS.reduce((n, s) => n + s.questions.length, 0);
