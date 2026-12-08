export type ExplanationLevel = "beginner" | "intermediate" | "expert";

export type ConceptCategoryName =
  | "Basics"
  | "Machine Learning"
  | "Deep Learning"
  | "Generative AI"
  | "AI Ethics";

export interface ConceptCatalogItem {
  id: string;
  name: string;
  category: ConceptCategoryName;
  shortDescription: string;
}

export interface ConceptCategoryGroup {
  category: ConceptCategoryName;
  description: string;
  concepts: ConceptCatalogItem[];
}

export interface ConceptsResponse {
  categories: ConceptCategoryGroup[];
  totalCount: number;
}

export interface HowItWorksStep {
  step: string;
  description: string;
}

export interface ExplanationData {
  title: string;
  oneLineSummary: string;
  explanation: string;
  analogy: string;
  realWorldExamples: string[];
  howItWorks: HowItWorksStep[];
  commonMisconceptions: string[];
  relatedConcepts: string[];
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  reason: string;
}

export interface QuizResponse {
  questions: QuizQuestion[];
}

export interface ChatTurn {
  role: "user" | "model";
  text: string;
}

export interface SavedConceptEntry {
  concept: string;
  title: string;
  oneLineSummary: string;
  level: ExplanationLevel;
  viewedAt: number;
}
