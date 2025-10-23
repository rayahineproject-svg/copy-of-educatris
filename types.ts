export interface Criterion {
  id: string;
  name: string;
  description: string;
}

export type Scores = {
  [key: string]: number;
};

export interface Analysis {
  strengths: string[];
  weaknesses: string[];
  summary: string;
}

export interface SavedEvaluation {
  id: string;
  caregiverName: string;
  scores: Scores;
  analysis: Analysis;
  date: string; // ISO string date
}
