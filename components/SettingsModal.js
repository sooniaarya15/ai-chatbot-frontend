import { useState } from 'react';
import { api } from '@/services/api';
import { useAuth } from '@/context/AuthContext';

export default function SettingsModal({ onClose }) {
  const { user, setUser } = useAuth();
  const [botName, setBotName] = useState(user.settings.botName);
  const [theme, setTheme] = useState(user.settings.theme);
  const [category, setCategory] = useState(user.settings.category);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const d = await api('/user/settings', { method: 'PUT', body: { botName, theme, category } });
      setUser(d.user);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const input = 'w-full rounded-lg border px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-700';

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/50 p-4">
      <form onSubmit={save} className="w-full max-w-sm space-y-4 rounded-xl bg-white p-6 shadow dark:bg-gray-800 dark:text-gray-100">
        <h2 className="text-lg font-semibold">Chatbot settings</h2>
        <label className="block text-sm">
          Chatbot name
          <input value={botName} onChange={(e) => setBotName(e.target.value)} maxLength={30} className={`${input} mt-1`} />
        </label>
        <label className="block text-sm">
          Theme
          <select value={theme} onChange={(e) => setTheme(e.target.value)} className={`${input} mt-1`}>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
        <label className="block text-sm">
          Default chat style
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={`${input} mt-1`}>
            <option value="casual">Casual</option>
            <option value="professional">Professional</option>
            <option value="creative">Creative</option>
          </select>
        </label>
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-gray-500">
            Cancel
          </button>
          <button disabled={busy} className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-60">
            Save
          </button>
        </div>
      </form>
    </div>
  );
}