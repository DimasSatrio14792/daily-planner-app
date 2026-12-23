import React, { useState } from 'react';
import { X, FolderPlus } from 'lucide-react';

interface ProjectModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (payload: { name: string; description: string; color: string }) => Promise<void>;
}

const COLORS = ['#8B5CF6', '#C7E869', '#F59E0B', '#3B82F6', '#EC4899', '#10B981'];

export function ProjectModal({ open, onClose, onSave }: ProjectModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#8B5CF6');
  const [saving, setSaving] = useState(false);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onSave({ name: name.trim(), description: description.trim(), color });
      setName('');
      setDescription('');
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-zinc-950/45 backdrop-blur-sm p-3 sm:p-4">
      <div className="min-h-full flex items-center justify-center">
        <form
          onSubmit={handleSubmit}
          className="w-full max-w-md rounded-[34px] mesh-bg p-5 sm:p-7 shadow-2xl border border-white/85 my-2"
        >
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-zinc-900 text-[#C7E869] flex items-center justify-center">
              <FolderPlus className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-zinc-900">New Project</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-white/95 flex items-center justify-center text-zinc-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Project Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Website Redesign"
              className="w-full px-5 py-3 rounded-full bg-white/95 border border-white text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief overview of this project..."
              className="w-full px-5 py-3 rounded-[20px] bg-white/95 border border-white text-sm resize-none focus:outline-none focus:ring-2 focus:ring-zinc-900"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Color Tag</label>
            <div className="flex gap-2.5">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  style={{ backgroundColor: c }}
                  className={`w-8 h-8 rounded-full transition cursor-pointer ${
                    color === c ? 'ring-2 ring-offset-2 ring-zinc-900 scale-110' : 'opacity-80 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="mt-6 w-full py-3.5 rounded-full bg-zinc-950 hover:bg-zinc-800 text-white font-semibold text-sm shadow-xl transition cursor-pointer"
        >
          {saving ? 'Creating...' : 'Create Project'}
        </button>
        </form>
      </div>
    </div>
  );
}
