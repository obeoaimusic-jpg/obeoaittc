

export enum Role {
  Admin = 'Admin',
  Teacher = 'Teacher',
  Student = 'Student',
}

export enum AgeGroup {
  EarlyChildhood = '3-5 years',
  Primary = '6-10 years',
  MiddleSchool = '11-14 years',
  HighSchool = '15-18 years',
  Undergraduate = 'Undergraduate',
  Postgraduate = 'Postgraduate',
}

export enum Difficulty {
  Easy = 'Easy',
  Medium = 'Hard',
  Hard = 'Hard',
}

export enum Language {
  EN = 'English',
  HI = 'हिन्दी', // Hindi
  BN = 'বাংলা', // Bengali
  TA = 'தமிழ்', // Tamil
  MR = 'मराठी', // Marathi
  TE = 'తెలుగు', // Telugu
  GU = 'ગુજરાતી', // Gujarati
  KN = 'ಕನ್ನಡ', // Kannada
  ML = 'മലയാളം', // Malayalam
  PA = 'ਪੰਜਾਬੀ', // Punjabi
  UR = 'اردو', // Urdu
}

export enum PracticalWorkIntensity {
    None = 'None',
    Low = 'Low',
    Medium = 'Medium',
    High = 'High',
}

export enum CourseType {
    Standard = 'Standard',
    ExamPrep = 'Exam Prep',
}

export const LANGUAGE_CODES: { [key in Language]: string } = {
  [Language.EN]: 'en-US',
  [Language.HI]: 'hi-IN',
  [Language.BN]: 'bn-IN',
  [Language.TA]: 'ta-IN',
  [Language.MR]: 'mr-IN',
  [Language.TE]: 'te-IN',
  [Language.GU]: 'gu-IN',
  [Language.KN]: 'kn-IN',
  [Language.ML]: 'ml-IN',
  [Language.PA]: 'pa-IN',
  [Language.UR]: 'ur-IN',
};

export interface User {
  id: string;
  name: string;
  role: Role;
  email: string;
  createdAt: number;
}

export interface DynamicContent {
    vocabulary?: { word: string; definition: string }[];
    dialogues?: { character: string; line: string }[];
    formulas?: { formula: string; explanation: string }[];
    keyConcepts?: { concept: string; explanation: string }[];
}

export interface Topic {
  id: string;
  title: string;
  textContent: string;
  imagePrompt: string;
  imageBase64: string | null;
  audioBase64: string | null;
  characters?: string[];
  practicalWorkIntensity: PracticalWorkIntensity;
  dynamicContent?: DynamicContent;
  references?: string[];
}

export interface Course {
  id: string;
  title: string;
  subject: string;
  grade: string;
  ageGroup: AgeGroup;
  difficulty: Difficulty;
  teacherId: string;
  topics: Topic[];
  createdAt: number;
  language: Language;
  courseType: CourseType;
  // Fix: Add optional 'examId' property to support exam preparation courses.
  examId?: string;
}

export interface AssistantMessage {
    sender: 'user' | 'ai';
    text: string;
    audioBase64?: string;
    imageBase64?: string;
}

export interface MultipleChoiceQuestion {
  type: 'mcq';
  question: string;
  options: string[];
  correctAnswerIndex: number;
}

export interface FillInTheBlankQuestion {
  type: 'fitb';
  question: string; // e.g., "The process plants use to make food is called ____."
  answer: string;
}

export type QuizQuestion = MultipleChoiceQuestion | FillInTheBlankQuestion;

export interface Doubt {
    question: string;
    topicId: string;
    timestamp: number;
}

export interface StudentProgress {
  [studentId: string]: {
    gamification: {
      points: number;
      level: number;
    };
    courses: {
      [courseId: string]: {
        completedTopics: Set<string>;
        quizScores: { [topicId: string]: number };
        doubts: Doubt[];
        practicalHomework?: { [topicId: string]: { assignment: string; isCompleted: boolean } };
      };
    };
    badges: Set<string>;
  };
}

export enum IssueCategory {
    TechnicalBug = 'Technical Bug',
    AIContentQuality = 'AI Content Quality',
    Suggestion = 'Suggestion',
    Other = 'Other',
}

export enum IssueStatus {
    Open = 'Open',
    InProgress = 'In Progress',
    Resolved = 'Resolved',
}

export interface IssueReport {
    id: string;
    reporterId: string;
    timestamp: number;
    category: IssueCategory;
    description: string;
    status: IssueStatus;
}

export interface LiveTranscriptMessage {
    userId: string;
    userName: string;
    text: string;
    isAI: boolean;
    timestamp: number;
}

export interface Exam {
  id: string;
  name: string;
  acronym?: string;
  levels: AgeGroup[];
  objective: string;
  eligibility: string;
  conductedBy: string;
  structure: string[];
  note?: string;
}

export interface Settings {
    isDynamicWhiteboardEnabled: boolean;
    isGamificationEnabled: boolean;
    isLeaderboardEnabled: boolean;
    isPathwaysEnabled: boolean;
    isAIGenerationForTeachersEnabled: boolean;
    isVideoExportEnabled: boolean;
    isLiveVoiceClassroomEnabled: boolean;
    isTextClassroomEnabled: boolean;
    globalSystemInstruction: string;
}

export type Action =
  | { type: 'ADD_COURSE'; payload: Course }
  | { type: 'UPDATE_COURSE'; payload: Course }
  | { type: 'DELETE_COURSE'; payload: string }
  | { type: 'ADD_USER'; payload: User }
  | { type: 'UPDATE_USER'; payload: User }
  | { type: 'DELETE_USER'; payload: string }
  | { type: 'COMPLETE_TOPIC'; payload: { studentId: string; courseId: string; topicId: string } }
  | { type: 'SET_QUIZ_SCORE'; payload: { studentId: string; courseId: string; topicId: string; score: number } }
  | { type: 'LOG_DOUBT'; payload: { studentId: string; courseId: string; topicId: string; question: string } }
  | { type: 'SET_LANGUAGE'; payload: Language }
  | { type: 'SET_SAFETY_INSTRUCTION'; payload: string }
  | { type: 'ADD_ISSUE_REPORT'; payload: Omit<IssueReport, 'id' | 'timestamp' | 'status'> }
  | { type: 'UPDATE_ISSUE_STATUS'; payload: { issueId: string; status: IssueStatus } }
  | { type: 'ADD_COMPLETE_TRANSCRIPT_MESSAGE'; payload: LiveTranscriptMessage }
  | { type: 'CLEAR_LIVE_TRANSCRIPT' }
  | { type: 'SET_HOMEWORK'; payload: { studentId: string; courseId: string; topicId: string; assignment: string } }
  | { type: 'COMPLETE_HOMEWORK'; payload: { studentId: string; courseId: string; topicId: string } }
  | { type: 'UPDATE_SETTINGS'; payload: Partial<Settings> };