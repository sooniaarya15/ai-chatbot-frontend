import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

// Name: only letters (any language), spaces, dot, apostrophe, hyphen. No digits.
const NAME_REGEX = /^[\p{L}][\p{L} .'-]{1,49}$/u;
// Email: must have a proper domain like name@example.com
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

export default function AuthForm({ mode }) {
  const isSignup = mode === 'signup';
  const { login, signup } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const validate = () => {
    if (isSignup) {
      const name = form.name.trim();
      if (!NAME_REGEX.test(name)) {
        return 'Name can contain only letters and spaces (2-50 characters, no numbers).';
      }
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      return 'Please enter a valid email address (e.g. name@example.com).';
    }
    if (isSignup && form.password.length < 6) {
      return 'Password must be at least 6 characters.';
    }
    return '';
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    try {
      if (isSignup) await signup(form.name.trim(), form.email.trim(), form.password);
      else await login(form.email.trim(), form.password);
      router.push('/chat');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const input =
    'w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-800';

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4 dark:bg-gray-900">
      <form
        onSubmit={submit}
        noValidate
        className="w-full max-w-sm space-y-4 rounded-xl bg-white p-6 shadow dark:bg-gray-800 dark:text-gray-100"
      >
        <h1 className="text-xl font-semibold">{isSignup ? 'Create account' : 'Welcome back'}</h1>

        {isSignup && (
          <input
            name="name"
            placeholder="Name (letters only)"
            value={form.name}
            onChange={change}
            maxLength={50}
            className={input}
            autoComplete="name"
          />
        )}

        <input
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={change}
          className={input}
          autoComplete="email"
        />

        <div className="relative">
          <input
            name="password"
            type={showPassword ? 'text' : 'password'}
            placeholder={isSignup ? 'Password (min 6 chars)' : 'Password'}
            value={form.password}
            onChange={change}
            className={`${input} pr-16`}
            autoComplete={isSignup ? 'new-password' : 'current-password'}
          />
          <button
            type="button"
            onClick={() => setShowPassword((s) => !s)}
            className="absolute inset-y-0 right-0 px-3 text-xs font-medium text-blue-600 hover:underline"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <button
          disabled={busy}
          className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {busy ? 'Please wait…' : isSignup ? 'Sign up' : 'Log in'}
        </button>

        <p className="text-center text-sm text-gray-500">
          {isSignup ? 'Already have an account? ' : "Don't have an account? "}
          <Link href={isSignup ? '/login' : '/signup'} className="text-blue-600 hover:underline">
            {isSignup ? 'Log in' : 'Sign up'}
          </Link>
        </p>
      </form>
    </div>
  );
}