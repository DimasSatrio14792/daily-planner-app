import { FolderKanban, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { Project, Task } from '../types';

interface ProjectsPageProps {
  projects: Project[];
  tasks: Task[];
  onNewProject: () => void;
  onAddTaskForProject: (projectId: string) => void;
  onDeleteProject: (projectId: string) => Promise<void>;
}

export function ProjectsPage({
  projects,
  tasks,
  onNewProject,
  onAddTaskForProject,
  onDeleteProject,
}: ProjectsPageProps) {
  return (
    <div className="space-y-6 pb-28">
      <header className="flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Workspace</p>
          <h1 className="text-3xl font-extrabold text-zinc-900">Projects</h1>
        </div>
        <button
          type="button"
          onClick={onNewProject}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white text-xs sm:text-sm font-bold shadow-lg transition cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#C7E869]" />
          New Project
        </button>
      </header>

      {projects.length === 0 ? (
        <div className="glass-card rounded-[28px] p-10 text-center space-y-3">
          <FolderKanban className="w-10 h-10 text-zinc-400 mx-auto" />
          <p className="text-sm font-semibold text-zinc-700">No projects yet.</p>
          <button
            type="button"
            onClick={onNewProject}
            className="px-5 py-2.5 rounded-full bg-zinc-950 text-white text-xs font-bold cursor-pointer"
          >
            Create First Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {projects.map((proj) => {
            const projTasks = tasks.filter((t) => t.project_id === proj.id);
            const total = proj.total_tasks || projTasks.length;
            const done =
              proj.completed_tasks || projTasks.filter((t) => t.status === 'done').length;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;

            return (
              <div
                key={proj.id}
                className="glass-card rounded-[28px] p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-4 h-4 rounded-full shrink-0"
                        style={{ backgroundColor: proj.color }}
                      />
                      <h2 className="font-extrabold text-lg text-zinc-900 leading-snug">
                        {proj.name}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteProject(proj.id)}
                      aria-label="Delete project"
                      className="w-8 h-8 rounded-full bg-white/80 hover:bg-rose-100 text-zinc-400 hover:text-rose-600 flex items-center justify-center transition cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {proj.description && (
                    <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                      {proj.description}
                    </p>
                  )}

                  {/* Progress Bar */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-xs font-bold text-zinc-700">
                      <span>
                        {done}/{total} Tasks Done
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-zinc-200/70 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%`, backgroundColor: proj.color }}
                      />
                    </div>
                  </div>

                  {/* Preview of tasks in project */}
                  {projTasks.length > 0 && (
                    <div className="pt-2 space-y-1.5">
                      {projTasks.slice(0, 3).map((t) => (
                        <div
                          key={t.id}
                          className="flex items-center gap-2 text-xs text-zinc-700 bg-white/75 rounded-xl px-3 py-2"
                        >
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 ${
                              t.status === 'done' ? 'text-emerald-600' : 'text-zinc-300'
                            }`}
                          />
                          <span className={`truncate ${t.status === 'done' ? 'line-through text-zinc-400' : ''}`}>
                            {t.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onAddTaskForProject(proj.id)}
                  className="w-full py-2.5 rounded-full bg-white hover:bg-zinc-950 hover:text-white text-zinc-900 border border-white text-xs font-bold transition cursor-pointer"
                >
                  + Add Task to Project
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
