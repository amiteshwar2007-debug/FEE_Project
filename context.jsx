import { createContext, useContext, useEffect, useState } from 'react';

const readJson = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key) || fallback); }
  catch { return JSON.parse(fallback); }
};

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => readJson('qm_session', 'null'));

  const startSession = ({ id, name, email }) => {
    const session = { id, name, email };
    localStorage.setItem('qm_session', JSON.stringify(session));
    setUser(session);
  };

  const register = ({ name, email, password }) => {
    const users = readJson('qm_users', '[]');
    if (users.some((u) => u.email === email)) return 'An account with this email already exists.';
    const account = { id: email, name, email, password };
    localStorage.setItem('qm_users', JSON.stringify([...users, account]));
    startSession(account);
    return null;
  };

  const login = ({ email, password }) => {
    const account = readJson('qm_users', '[]').find((u) => u.email === email && u.password === password);
    if (!account) return 'Email or password is incorrect.';
    startSession(account);
    return null;
  };

  const guest = () => startSession({ id: 'guest', name: 'Guest', email: '' });

  const logout = () => {
    localStorage.removeItem('qm_session');
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, register, login, guest, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('qm_theme') || 'light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('qm_theme', theme);
  }, [theme]);

  const toggle = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));
  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

const CustomBankContext = createContext(null);
const BANK_KEY = 'qm_custom_questions';

export function CustomBankProvider({ children }) {
  const [questions, setQuestions] = useState(() => readJson(BANK_KEY, '[]'));

  const save = (next) => {
    setQuestions(next);
    localStorage.setItem(BANK_KEY, JSON.stringify(next));
  };

  const add = (q) => {
    if (questions.some((p) => p.question === q.question)) return false;
    save([{ id: Date.now() + Math.random(), ...q }, ...questions]);
    return true;
  };

  const update = (id, patch) => save(questions.map((q) => (q.id === id ? { ...q, ...patch } : q)));
  const remove = (id) => save(questions.filter((q) => q.id !== id));
  const isSaved = (text) => questions.some((q) => q.question === text);

  return (
    <CustomBankContext.Provider value={{ questions, add, update, remove, isSaved }}>
      {children}
    </CustomBankContext.Provider>
  );
}

export const useCustomBank = () => useContext(CustomBankContext);
