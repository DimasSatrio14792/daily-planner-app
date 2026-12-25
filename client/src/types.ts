export interface User {
  id: string;
  name: string;
  email: string;
  role_title: string;
  avatar_url: string;
  created_at: string;
}

export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done';
export type TaskCategory = 'Work' | 'Personal' | 'Health' | 'Learning';

export interface Task {
  id: string;
  project_id: string | null;
  project_name: string | null;
  project_color: string | null;
  title: string;
  description: string;
  due_date: string;
  start_time: string;
  end_time: string;
  priority: TaskPriority;
  status: TaskStatus;
  category: TaskCategory;
  tags: string[];
  meeting_url: string;
  created_at: string;
  updated_at: string;
}

export interface TaskStats {
  date: string;
  total: number;
  completed: number;
  pending: number;
  todo: number;
  in_progress: number;
  in_review: number;
  percentage: number;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  color: string;
  total_tasks: number;
  completed_tasks: number;
  created_at: string;
}

export interface GoalMilestone {
  id: string;
  title: string;
  completed: boolean;
  sort_order: number;
}

export interface SmartCriterion {
  key: 'S' | 'M' | 'A' | 'R' | 'T';
  name: string;
  passed: boolean;
  feedback: string;
}

export interface SmartSuggestedTask {
  title: string;
  description: string;
  start_time: string;
  end_time: string;
  priority: TaskPriority;
  category: TaskCategory;
  tags: string[];
}

export interface SmartCoaching {
  score: number;
  criteria: SmartCriterion[];
  refinedTitle: string;
  refinedDescription: string;
  personalTip: string;
  suggestedMilestones: string[];
  suggestedTasks: SmartSuggestedTask[];
}

export interface GoalReflection {
  unachieved: string;
  adjustment: string;
  updated_at: string;
}

export interface Goal {
  id: string;
  title: string;
  description: string;
  category: 'Career' | 'Health' | 'Learning' | 'Finance' | 'Personal';
  target_date: string;
  color: string;
  status: 'active' | 'completed';
  progress: number;
  smart?: SmartCoaching | null;
  reflection?: GoalReflection;
  milestones: GoalMilestone[];
  created_at: string;
}

export type SceneVibe = 'auto' | 'meadow' | 'coral' | 'koi' | 'night';

export interface DailyNote {
  date: string;
  mood: 'energized' | 'focused' | 'calm' | 'tired';
  focus_intention: string;
  gratitude: string;
  water_glasses?: number;
  water_goal?: number;
  sleep_hours?: number;
  energy_level?: number;
  scene_vibe?: SceneVibe;
  xp?: number;
}

export type DiaryMood = 'calm' | 'focused' | 'energized' | 'grateful' | 'tired' | 'overwhelmed';

export interface DiaryEntry {
  id: string;
  entry_date: string;
  title: string;
  content: string;
  mood: DiaryMood;
  reflection_prompt: string;
  tags: string[];
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
}

export interface YearReviewMonth {
  key: string;
  label: string;
  shortLabel: string;
  entryCount: number;
  moodLogCount: number;
  completedTasks: number;
  happinessScore: number | null;
  statusLabel: string;
  moodCounts: Record<string, number>;
  entries: DiaryEntry[];
}

export interface YearReviewData {
  range: { start: string; end: string };
  summary: {
    totalEntries: number;
    totalMoodLogs: number;
    totalTasks: number;
    completedTasks: number;
    totalGoals: number;
    milestonesDone: number;
    milestonesTotal: number;
    topMood: DiaryMood | null;
    overallHappiness: number | null;
    overallStatus: string;
    moodCounts: Record<string, number>;
  };
  months: YearReviewMonth[];
  goalReflections: {
    id: string;
    title: string;
    unachieved: string;
    adjustment: string;
  }[];
}

export interface CareerCluster {
  field: string;
  roles: string[];
}

export interface CareerRecommendation {
  key: string;
  title: string;
  archetype: string;
  score: number;
  matchReason: string;
  clusters: CareerCluster[];
  majors: string[];
}

export interface BlueprintData {
  personName: string;
  assessedDate: string;
  sourceName: string;
  headline: string;
  summary: string;
  riasec: {
    code: string;
    top: { key: string; label: string; score: number; desc: string }[];
  };
  ocean: { trait: string; level: string; score: number; note: string }[];
  values: { name: string; score: number; max: number; note: string }[];
  motivations: { name: string; score: number; max: number; fuel: string }[];
  workStyle: {
    dominant: string;
    scores: { label: string; score: number }[];
    leadership: string;
    disc: string;
    learningStyle: string;
  };
  potentials: {
    iq: { score: number; label: string; scaleMax: number; note: string };
    eq: { score: number; max: number; label: string; pillars: { name: string; level: string }[] };
    creativity: { score: number; max: number; label: string; pillars: { name: string; score: string; note: string }[] };
    english: { level: string; note: string };
  };
  strengths: string[];
  growthAreas: string[];
  recommendedRoutines: {
    title: string;
    description: string;
    start_time: string;
    end_time: string;
    priority: TaskPriority;
    category: TaskCategory;
    tags: string[];
  }[];
  careerRecommendations?: CareerRecommendation[];
}

export interface PsychometricProfile {
  source_name: string;
  assessed_date: string;
  headline: string;
  data: BlueprintData | null;
  updated_at: string;
}
