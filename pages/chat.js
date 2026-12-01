import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';
import Sidebar from '@/components/Sidebar';
import ChatWindow from '@/components/ChatWindow';
import { getSocket, closeSocket } from '@/utils/socket';
import SettingsModal from '@/components/SettingsModal';

export default function ChatPage() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();

  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const activeRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('casual');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const selectActive = (id) => {
    activeRef.current = id;
    setActiveId(id);
  };

  const loadConversations = async () => {
    try {
      const d = await api('/chat/conversations');
      setConversations(d.conversations);
    } catch (e) {
      setError(e.message);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace('/login');
      return;
    }
    setCategory(user.settings?.category || 'casual');
    loadConversations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authLoading]);

  const openConversation = async (id) => {
    setError('');
    try {
      const d = await api(`/chat/conversations/${id}`);
      selectActive(id);
      setMessages(d.conversation.messages);
    } catch (e) {
      setError(e.message);
    }
  };

  const newChat = () => {
    selectActive(null);
    setMessages([]);
    setError('');
  };

  const deleteConversation = async (id) => {
    if (!confirm('Delete this conversation?')) return;
    try {
      await api(`/chat/conversations/${id}`, { method: 'DELETE' });
      if (activeRef.current === id) newChat();
      loadConversations();
    } catch (e) {
      setError(e.message);
    }
  };

  // ---- sending (Socket.io) ----
  const sendMessage = (text) => {
    setError('');
    setMessages((m) => [...m, { role: 'user', content: text }]);
    setLoading(true);
    getSocket().emit('chat:message', {
      conversationId: activeRef.current,
      content: text,
      category,
    });
  };

  useEffect(() => {
    if (!user) return;
    const socket = getSocket();

    const onStarted = ({ conversationId }) => {
      if (!activeRef.current) selectActive(conversationId);
    };
    const onResponse = ({ conversation }) => {
      if (activeRef.current === conversation._id) {
        setMessages(conversation.messages);
        setLoading(false);
      }
      loadConversations();
    };
    const onError = ({ message }) => {
      setError(message);
      setLoading(false);
    };
    const onConnectError = () => setError('Real-time connection failed. Try refreshing the page.');

    socket.on('chat:started', onStarted);
    socket.on('chat:response', onResponse);
    socket.on('chat:error', onError);
    socket.on('connect_error', onConnectError);
    return () => {
      socket.off('chat:started', onStarted);
      socket.off('chat:response', onResponse);
      socket.off('chat:error', onError);
      socket.off('connect_error', onConnectError);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);
  // ---- end sending ----

  const rateMessage = async (messageId, rating, feedback) => {
    try {
      await api(`/chat/conversations/${activeRef.current}/messages/${messageId}/rate`, {
        method: 'PATCH',
        body: { rating, feedback },
      });
      setMessages((ms) => ms.map((m) => (m._id === messageId ? { ...m, rating, feedback } : m)));
    } catch (e) {
      setError(e.message);
    }
  };

  const handleLogout = () => {
    closeSocket();
    logout();
    router.replace('/login');
  };

  if (authLoading || !user) {
    return <div className="flex h-screen items-center justify-center">Loading…</div>;
  }

  return (
    <>
      <Head>
        <title>{user.settings.botName}</title>
      </Head>
      <div className="flex h-screen bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
        <Sidebar
          conversations={conversations}
          activeId={activeId}
          onSelect={openConversation}
          onNew={newChat}
          onDelete={deleteConversation}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <main className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b px-4 py-3 dark:border-gray-700">
            <div className="flex items-center gap-3">
              <button className="md:hidden" onClick={() => setSidebarOpen(true)}>
                ☰
              </button>
              <h1 className="font-semibold">{user.settings.botName}</h1>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span className="hidden text-gray-500 sm:inline">{user.name}</span>
              {user.role === 'admin' && (
                <Link href="/admin" className="text-blue-600 hover:underline">
                  Admin
                </Link>
              )}
              {messages.length === 0 && (
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded border px-2 py-1 text-xs dark:border-gray-600 dark:bg-gray-800"
                  title="Chat style for new conversation"
                >
                  <option value="casual">Casual</option>
                  <option value="professional">Professional</option>
                  <option value="creative">Creative</option>
                </select>
              )}
              <button onClick={() => setShowSettings(true)} title="Settings">
                ⚙️
              </button>
              <button onClick={handleLogout} className="text-gray-500 hover:text-red-500">
                Logout
              </button>
            </div>
          </header>
          <ChatWindow
            messages={messages}
            loading={loading}
            error={error}
            botName={user.settings.botName}
            onSend={sendMessage}
            onRate={rateMessage}
          />
        </main>
        {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
      </div>
    </>
  );
}