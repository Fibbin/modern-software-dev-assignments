import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Note } from '@/types';

type Message = { text: string; kind: 'success' | 'error' } | null;

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [message, setMessage] = useState<Message>(null);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const successTimer = useRef<number | null>(null);

  const showMessage = useCallback((text: string, kind: 'success' | 'error') => {
    if (successTimer.current !== null) {
      window.clearTimeout(successTimer.current);
      successTimer.current = null;
    }
    setMessage({ text, kind });
    if (kind === 'success') {
      successTimer.current = window.setTimeout(() => {
        setMessage(null);
        successTimer.current = null;
      }, 3000);
    }
  }, []);

  const loadNotes = useCallback(async () => {
    const { data, error } = await supabase
      .from('notes')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) {
      showMessage(`Load failed: ${error.message}`, 'error');
      return;
    }
    setNotes(data ?? []);
  }, [showMessage]);

  useEffect(() => {
    loadNotes();
  }, [loadNotes]);

  const handleAdd = async () => {
    const t = title.trim();
    const c = content.trim();
    if (!t && !c) {
      showMessage('Title and content cannot be empty', 'error');
      return;
    }
    if (!t) {
      showMessage('Title cannot be empty', 'error');
      return;
    }
    if (!c) {
      showMessage('Content cannot be empty', 'error');
      return;
    }
    const { error } = await supabase.from('notes').insert({ title: t, content: c });
    if (error) {
      showMessage(`Create failed: ${error.message}`, 'error');
      return;
    }
    setTitle('');
    setContent('');
    showMessage('Added', 'success');
    await loadNotes();
  };

  const startEdit = (note: Note) => {
    setEditingId(note.id);
    setEditTitle(note.title);
    setEditContent(note.content);
    setMessage(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle('');
    setEditContent('');
  };

  const handleSave = async (id: number) => {
    const t = editTitle.trim();
    const c = editContent.trim();
    if (!t && !c) {
      showMessage('Title and content cannot be empty', 'error');
      return;
    }
    if (!t) {
      showMessage('Title cannot be empty', 'error');
      return;
    }
    if (!c) {
      showMessage('Content cannot be empty', 'error');
      return;
    }
    setSaving(true);
    const { data, error } = await supabase
      .from('notes')
      .update({ title: t, content: c })
      .eq('id', id)
      .select();
    setSaving(false);
    if (error || !data || data.length === 0) {
      showMessage(
        `Save failed: ${error ? error.message : 'no rows were updated'}`,
        'error'
      );
      return;
    }
    setEditingId(null);
    setEditTitle('');
    setEditContent('');
    showMessage('Saved', 'success');
    await loadNotes();
  };

  const handleDelete = async (note: Note, index: number) => {
    if (!window.confirm('Delete this note?')) return;

    setNotes((prev) => prev.filter((n) => n.id !== note.id));

    const { data, error } = await supabase
      .from('notes')
      .delete()
      .eq('id', note.id)
      .select();

    if (error || !data || data.length === 0) {
      setNotes((prev) => {
        const restored = prev.filter((n) => n.id !== note.id);
        restored.splice(index, 0, note);
        return restored;
      });
      showMessage(
        `Delete failed: ${error ? error.message : 'no rows were deleted'}`,
        'error'
      );
      return;
    }
    showMessage('Deleted', 'success');
  };

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="mx-auto w-full max-w-[720px] bg-white border border-gray-200 rounded p-8 font-sans text-gray-900">
        <h1 className="text-2xl font-bold mb-6">Modern Software Dev Starter</h1>

        <form
          className="flex flex-col gap-3 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            handleAdd();
          }}
        >
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="flex-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-gray-500"
          />
          <input
            type="text"
            placeholder="Content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="flex-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-gray-500"
          />
          <button
            type="submit"
            className="border border-gray-300 rounded px-5 py-2 hover:bg-gray-100"
          >
            Add
          </button>
        </form>

        {message && (
          <p
            className={`mt-3 text-sm ${message.kind === 'error' ? 'text-red-600' : 'text-green-700'}`}
            role="status"
          >
            {message.text}
          </p>
        )}

        <ul className="mt-6 divide-y divide-gray-200">
          {notes.map((note, index) =>
            editingId === note.id ? (
              <li key={note.id} className="py-3">
                <form
                  className="flex flex-col gap-3 sm:flex-row"
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSave(note.id);
                  }}
                >
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="flex-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-gray-500"
                  />
                  <input
                    type="text"
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="flex-1 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-gray-500"
                  />
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="border border-gray-300 rounded px-4 py-2 hover:bg-gray-100 disabled:opacity-50"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="border border-gray-300 rounded px-4 py-2 hover:bg-gray-100"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </li>
            ) : (
              <li key={note.id} className="py-3 flex items-start justify-between gap-4">
                <span className="whitespace-pre-wrap">
                  {note.title}: {note.content}
                </span>
                <span className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(note)}
                    className="border border-gray-300 rounded px-3 py-1 hover:bg-gray-100"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(note, index)}
                    className="border border-gray-300 rounded px-3 py-1 hover:bg-gray-100"
                  >
                    Delete
                  </button>
                </span>
              </li>
            )
          )}
        </ul>
      </div>
    </div>
  );
}
