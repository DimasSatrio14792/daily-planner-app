import { useCallback, useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LandingPage } from './pages/LandingPage';
import { DashboardPage } from './pages/DashboardPage';
import { SchedulePage } from './pages/SchedulePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { GoalsPage } from './pages/GoalsPage';
import { DiaryPage } from './pages/DiaryPage';
import { CareerPage } from './pages/CareerPage';
import { ProfilePage } from './pages/ProfilePage';
import { BottomNav, NavTab } from './components/BottomNav';
import { TaskModal } from './components/TaskModal';
import { GoalModal } from './components/GoalModal';
import { ProjectModal } from './components/ProjectModal';
import { apiFetch } from './lib/api';
import { todayISO } from './lib/date';
import {
  CareerRecommendation,
  DailyNote,
  DiaryEntry,
  DiaryMood,
  Goal,
  Project,
  PsychometricProfile,
  SmartCoaching,
  SmartSuggestedTask,
  Task,
  TaskStats,
  TaskStatus,
} from './types';

function WorkspaceApp() {
  const { user, loading: authLoading, logout, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedDate, setSelectedDate] = useState<string>(todayISO());
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [dailyNote, setDailyNote] = useState<DailyNote | null>(null);
  const [insights, setInsights] = useState<PsychometricProfile | null>(null);
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>([]);

  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskDefaultProjectId, setTaskDefaultProjectId] = useState<string | null>(null);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [goalPreset, setGoalPreset] = useState<{
    title: string;
    description: string;
    category: Goal['category'];
  } | null>(null);
  const [projectModalOpen, setProjectModalOpen] = useState(false);

  const today = todayISO();

  const refreshWorkspace = useCallback(async () => {
    if (!user) return;
    const [tasksRes, statsRes, projectsRes, goalsRes, noteRes, insightsRes, diaryRes] = await Promise.all([
      apiFetch<{ tasks: Task[] }>('/tasks'),
      apiFetch<TaskStats>(`/tasks/stats?date=${today}`),
      apiFetch<{ projects: Project[] }>('/projects'),
      apiFetch<{ goals: Goal[] }>('/goals'),
      apiFetch<{ note: DailyNote }>(`/daily/${today}`),
      apiFetch<{ profile: PsychometricProfile | null }>('/insights'),
      apiFetch<{ entries: DiaryEntry[] }>('/diary'),
    ]);
    setTasks(tasksRes.tasks);
    setStats(statsRes);
    setProjects(projectsRes.projects);
    setGoals(goalsRes.goals);
    setDailyNote(noteRes.note);
    setInsights(insightsRes.profile);
    setDiaryEntries(diaryRes.entries);
  }, [user, today]);

  useEffect(() => {
    if (user) {
      refreshWorkspace().catch(() => {});
    }
  }, [user, refreshWorkspace]);

  if (authLoading) {
    return (
      <div className="min-h-screen mesh-bg flex items-center justify-center">
        <div className="glass-card px-6 py-4 rounded-full text-sm font-bold text-zinc-800">
          Loading Planify...
        </div>
      </div>
    );
  }

  if (!user) {
    return <LandingPage />;
  }

  const todayTasks = tasks.filter((t) => t.due_date === today);

  async function handleSaveTask(payload: {
    title: string;
    description: string;
    due_date: string;
    start_time: string;
    end_time: string;
    priority: Task['priority'];
    status: Task['status'];
    category: Task['category'];
    project_id: string | null;
    tags: string[];
    meeting_url: string;
  }) {
    if (editingTask) {
      await apiFetch(`/tasks/${editingTask.id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
    } else {
      await apiFetch('/tasks', {
        method: 'POST',
        body: JSON.stringify({
          ...payload,
          project_id: payload.project_id ?? taskDefaultProjectId,
        }),
      });
    }
    await refreshWorkspace();
  }

  async function handleUpdateTaskStatus(taskId: string, status: TaskStatus) {
    await apiFetch(`/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await refreshWorkspace();
  }

  async function handleDeleteTask(taskId: string) {
    await apiFetch(`/tasks/${taskId}`, { method: 'DELETE' });
    await refreshWorkspace();
  }

  async function handleSaveDailyNote(note: Partial<Omit<DailyNote, 'date' | 'xp'>>) {
    const res = await apiFetch<{ note: DailyNote }>(`/daily/${today}`, {
      method: 'PUT',
      body: JSON.stringify(note),
    });
    setDailyNote(res.note);
  }

  async function handleSaveProject(payload: { name: string; description: string; color: string }) {
    await apiFetch('/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await refreshWorkspace();
  }

  async function handleDeleteProject(projectId: string) {
    await apiFetch(`/projects/${projectId}`, { method: 'DELETE' });
    await refreshWorkspace();
  }

  async function handleSaveGoal(payload: {
    title: string;
    description: string;
    category: Goal['category'];
    target_date: string;
    color: string;
    milestones: string[];
    smart?: SmartCoaching | null;
  }) {
    await apiFetch('/goals', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await refreshWorkspace();
  }

  async function handleScheduleSmartTask(task: SmartSuggestedTask) {
    await apiFetch('/tasks', {
      method: 'POST',
      body: JSON.stringify({
        ...task,
        due_date: today,
        status: 'todo',
        project_id: projects[0]?.id || null,
        meeting_url: '',
      }),
    });
    await refreshWorkspace();
  }

  async function handleToggleMilestone(goalId: string, milestoneId: string, completed: boolean) {
    const res = await apiFetch<{ goal: Goal }>(`/goals/${goalId}/milestones/${milestoneId}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed }),
    });
    setGoals((prev) => prev.map((g) => (g.id === goalId ? res.goal : g)));
  }

  async function handleAddMilestone(goalId: string, title: string) {
    const res = await apiFetch<{ goal: Goal }>(`/goals/${goalId}/milestones`, {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
    setGoals((prev) => prev.map((g) => (g.id === goalId ? res.goal : g)));
  }

  async function handleDeleteGoal(goalId: string) {
    await apiFetch(`/goals/${goalId}`, { method: 'DELETE' });
    await refreshWorkspace();
  }

  async function handleSaveReflection(goalId: string, unachieved: string, adjustment: string) {
    const res = await apiFetch<{ goal: Goal }>(`/goals/${goalId}/reflection`, {
      method: 'PATCH',
      body: JSON.stringify({ unachieved, adjustment }),
    });
    setGoals((prev) => prev.map((g) => (g.id === goalId ? res.goal : g)));
  }

  async function handleCreateDiaryEntry(payload: {
    entry_date: string;
    title: string;
    content: string;
    mood: DiaryMood;
    reflection_prompt: string;
    tags: string[];
    is_pinned: boolean;
  }) {
    const res = await apiFetch<{ entry: DiaryEntry }>('/diary', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    setDiaryEntries((prev) => [res.entry, ...prev]);
  }

  async function handleUpdateDiaryEntry(
    id: string,
    payload: Partial<{
      entry_date: string;
      title: string;
      content: string;
      mood: DiaryMood;
      reflection_prompt: string;
      tags: string[];
      is_pinned: boolean;
    }>
  ) {
    const res = await apiFetch<{ entry: DiaryEntry }>(`/diary/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    setDiaryEntries((prev) => prev.map((e) => (e.id === id ? res.entry : e)));
  }

  async function handleDeleteDiaryEntry(id: string) {
    await apiFetch(`/diary/${id}`, { method: 'DELETE' });
    setDiaryEntries((prev) => prev.filter((e) => e.id !== id));
  }

  function handleCreateCareerGoal(career: CareerRecommendation) {
    const sampleRoles = career.clusters.flatMap((c) => c.roles).slice(0, 3).join(', ');
    setGoalPreset({
      title: `Eksplorasi & Bangun Skill Karir ${career.title} (${sampleRoles})`,
      description: `Menyelaraskan target karir ${career.archetype} dengan skor minat ${career.score}. Fokus pada 1 proyek portofolio & sertifikasi terstruktur.`,
      category: 'Career',
    });
    setGoalModalOpen(true);
  }

  async function handleApplyBlueprint() {
    await apiFetch('/insights/apply-blueprint', { method: 'POST' });
    await refreshWorkspace();
  }

  async function handleQuickAddRoutine(routine: {
    title: string;
    description: string;
    start_time: string;
    end_time: string;
    priority: Task['priority'];
    category: Task['category'];
    tags: string[];
  }) {
    await apiFetch('/tasks', {
      method: 'POST',
      body: JSON.stringify({
        ...routine,
        due_date: today,
        status: 'todo',
        project_id: projects[0]?.id || null,
        meeting_url: '',
      }),
    });
    await refreshWorkspace();
  }

  function openNewTask(defaultProjId: string | null = null) {
    setEditingTask(null);
    setTaskDefaultProjectId(defaultProjId);
    setTaskModalOpen(true);
  }

  return (
    <div className="min-h-screen mesh-bg text-zinc-900">
      <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
        {activeTab === 'home' && (
          <DashboardPage
            user={user}
            today={today}
            tasks={todayTasks}
            stats={stats}
            dailyNote={dailyNote}
            insights={insights}
            onAddTask={() => openNewTask(null)}
            onEditTask={(t) => {
              setEditingTask(t);
              setTaskModalOpen(true);
            }}
            onUpdateTaskStatus={handleUpdateTaskStatus}
            onDeleteTask={handleDeleteTask}
            onSaveDailyNote={handleSaveDailyNote}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'calendar' && (
          <SchedulePage
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            tasks={tasks}
            onBackHome={() => setActiveTab('home')}
            onAddTask={() => openNewTask(null)}
            onEditTask={(t) => {
              setEditingTask(t);
              setTaskModalOpen(true);
            }}
            onUpdateTaskStatus={handleUpdateTaskStatus}
          />
        )}

        {activeTab === 'projects' && (
          <ProjectsPage
            projects={projects}
            tasks={tasks}
            onNewProject={() => setProjectModalOpen(true)}
            onAddTaskForProject={(pid) => openNewTask(pid)}
            onDeleteProject={handleDeleteProject}
          />
        )}

        {activeTab === 'goals' && (
          <GoalsPage
            goals={goals}
            onNewGoal={() => {
              setGoalPreset(null);
              setGoalModalOpen(true);
            }}
            onToggleMilestone={handleToggleMilestone}
            onAddMilestone={handleAddMilestone}
            onScheduleSmartTask={handleScheduleSmartTask}
            onSaveReflection={handleSaveReflection}
            onDeleteGoal={handleDeleteGoal}
          />
        )}

        {activeTab === 'diary' && (
          <DiaryPage
            entries={diaryEntries}
            onCreateEntry={handleCreateDiaryEntry}
            onUpdateEntry={handleUpdateDiaryEntry}
            onDeleteEntry={handleDeleteDiaryEntry}
          />
        )}

        {activeTab === 'career' && (
          <CareerPage
            insights={insights}
            onApplyBlueprint={handleApplyBlueprint}
            onCreateCareerGoal={handleCreateCareerGoal}
          />
        )}

        {activeTab === 'profile' && (
          <ProfilePage
            user={user}
            insights={insights}
            today={today}
            onUpdateProfile={updateProfile}
            onApplyBlueprint={handleApplyBlueprint}
            onQuickAddRoutine={handleQuickAddRoutine}
            onLogout={logout}
          />
        )}
      </main>

      <BottomNav active={activeTab} onChange={setActiveTab} />

      <TaskModal
        open={taskModalOpen}
        initialTask={editingTask}
        defaultDate={activeTab === 'calendar' ? selectedDate : today}
        defaultProjectId={taskDefaultProjectId}
        projects={projects}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
          setTaskDefaultProjectId(null);
        }}
        onSave={handleSaveTask}
      />

      <GoalModal
        open={goalModalOpen}
        initialPreset={goalPreset}
        onClose={() => {
          setGoalModalOpen(false);
          setGoalPreset(null);
        }}
        onSave={handleSaveGoal}
      />

      <ProjectModal
        open={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        onSave={handleSaveProject}
      />
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <WorkspaceApp />
    </AuthProvider>
  );
}

export default App;
