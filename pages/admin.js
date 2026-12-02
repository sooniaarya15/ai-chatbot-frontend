import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';

function Card({ label, value }) {
  return (
    <div className="rounded-xl bg-white p-4 shadow dark:bg-gray-800">
      <div className="text-sm text-gray-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
    </div>
  );
}

export default function Admin() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (loading) return;
    if (!user) return void router.replace('/login');
    if (user.role !== 'admin') return void router.replace('/chat');
    api('/admin/stats')
      .then(setStats)
      .catch((e) => setError(e.message));
  }, [user, loading, router]);

  if (error) return <p className="p-6 text-red-500">{error}</p>;
  if (!stats) return <p className="p-6">Loading…</p>;

  const max = Math.max(1, ...stats.messagesPerDay.map((d) => d.count));
  const rated = stats.positive + stats.negative;

  return (
    <div className="min-h-screen bg-gray-50 p-6 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Admin dashboard</h1>
          <Link href="/chat" className="text-blue-600 hover:underline">
            ← Back to chat
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <Card label="Total users" value={stats.totalUsers} />
          <Card label="Active users (7d)" value={stats.activeUsers7d} />
          <Card label="Conversations" value={stats.totalConversations} />
          <Card label="Messages" value={stats.totalMessages} />
          <Card label="AI replies" value={stats.aiMessages} />
          <Card label="Avg AI latency" value={`${stats.avgLatencyMs} ms`} />
          <Card label="Positive ratings" value={stats.positive} />
          <Card label="Satisfaction" value={rated ? `${Math.round((stats.positive / rated) * 100)}%` : '–'} />
        </div>

        <section className="rounded-xl bg-white p-4 shadow dark:bg-gray-800">
          <h2 className="mb-3 font-semibold">Messages per day (last 14 days)</h2>
          {stats.messagesPerDay.length === 0 && <p className="text-sm text-gray-500">No data yet</p>}
          <div className="flex h-40 items-end gap-2">
            {stats.messagesPerDay.map((d) => (
              <div key={d.date} className="flex flex-1 flex-col items-center justify-end">
                <span className="text-xs">{d.count}</span>
                <div className="w-full rounded-t bg-blue-500" style={{ height: `${(d.count / max) * 100}%` }} />
                <span className="mt-1 text-[10px] text-gray-500">{d.date.slice(5)}</span>
              </div>
            ))}
          </div>
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-xl bg-white p-4 shadow dark:bg-gray-800">
            <h2 className="mb-3 font-semibold">Chats by category</h2>
            {stats.byCategory.map((c) => (
              <div key={c.category} className="flex justify-between py-1 text-sm">
                <span className="capitalize">{c.category}</span>
                <span>{c.count}</span>
              </div>
            ))}
          </section>
          <section className="rounded-xl bg-white p-4 shadow dark:bg-gray-800">
            <h2 className="mb-3 font-semibold">Newest users</h2>
            {stats.recentUsers.map((u) => (
              <div key={u._id} className="flex justify-between py-1 text-sm">
                <span>{u.name}</span>
                <span className="text-gray-500">{u.email}</span>
              </div>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
}