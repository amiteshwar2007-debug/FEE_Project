import { configureStore, createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getManualQuestions } from './quizquestions';

const shuffle = (list) => list.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((p) => p[1]);
const decode = (text) => new DOMParser().parseFromString(text, 'text/html').documentElement.textContent;
const CATEGORY = { html: 18, css: 18, javascript: 18, react: 18, oops: 18, logic_reasoning: 19, gadgets: 30, general: 9 };

// Quiz attempts grouped by user id: { [userId]: [attempt, ...] }
const historySlice = createSlice({
  name: 'history',
  initialState: JSON.parse(localStorage.getItem('qm_history') || '{}'),
  reducers: {
    addAttempt: (state, { payload }) => {
      const { userId, ...attempt } = payload;
      (state[userId] ||= []).unshift({ id: Date.now(), date: new Date().toLocaleDateString('en-GB'), ...attempt });
    },
    clearHistory: (state, { payload: userId }) => {
      delete state[userId];
    },
  },
});

// Async thunk: half the questions come from Open Trivia DB, the rest from the offline bank.
// If the network call fails we still start the quiz and show a warning (error handling).
export const loadQuestions = createAsyncThunk(
  'quiz/load',
  async ({ subject, difficulty, count }) => {
    let online = [];
    let warning = '';
    try {
      const category = CATEGORY[subject] ? `&category=${CATEGORY[subject]}` : '';
      const level = difficulty !== 'mixed' ? `&difficulty=${difficulty}` : '';
      const base = import.meta.env.VITE_TRIVIA_API_BASE || 'https://opentdb.com/api.php';
      const res = await fetch(`${base}?amount=${Math.floor(count / 2)}${category}${level}`, { signal: AbortSignal.timeout(6000) });
      const data = await res.json();
      if (data.response_code !== 0) throw new Error('No online questions');
      online = data.results.map((q) => {
        const correct = decode(q.correct_answer);
        const options = q.type === 'boolean' ? ['True', 'False'] : shuffle([correct, ...q.incorrect_answers.map(decode)]);
        return { question: decode(q.question), options, answer: options.indexOf(correct), category: decode(q.category), difficulty: q.difficulty.toUpperCase(), explanation: `Correct answer: ${correct}` };
      });
    } catch {
      warning = 'Online questions are unavailable, so this quiz uses the offline question bank.';
    }
    const offline = getManualQuestions({ subject, difficulty, count: count - online.length });
    return { questions: shuffle([...online, ...offline]), warning };
  },
  { condition: (_, { getState }) => getState().quiz.status !== 'loading' },
);

const initialQuiz = { status: 'idle', questions: [], answers: [], current: 0, warning: '', result: null, subject: '', difficulty: '' };

const quizSlice = createSlice({
  name: 'quiz',
  initialState: initialQuiz,
  reducers: {
    reset: () => initialQuiz,
    answer: (state, { payload }) => { state.answers[state.current] = payload; },
    goTo: (state, { payload }) => { state.current = payload; },
    finish: (state) => {
      const score = state.questions.filter((q, i) => state.answers[i] === q.answer).length;
      state.result = { score, total: state.questions.length, percentage: Math.round((score / (state.questions.length || 1)) * 100) };
      state.status = 'finished';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadQuestions.pending, (_, { meta }) => ({ ...initialQuiz, status: 'loading', subject: meta.arg.subject, difficulty: meta.arg.difficulty }))
      .addCase(loadQuestions.fulfilled, (state, { payload }) => {
        state.status = 'ready';
        state.questions = payload.questions;
        state.warning = payload.warning;
        state.answers = Array(payload.questions.length).fill(null);
      });
  },
});

export const { addAttempt, clearHistory } = historySlice.actions;
export const { reset, answer, goTo } = quizSlice.actions;

// Thunk: score the quiz, then save the attempt. The status check blocks double submits (e.g. timer + click).
export const submitQuiz = (user) => (dispatch, getState) => {
  if (getState().quiz.status !== 'ready') return;
  dispatch(quizSlice.actions.finish());
  const { result, subject, difficulty } = getState().quiz;
  dispatch(addAttempt({ userId: user.id, name: user.name, subject: `${subject.replace('_', ' ')}`.toUpperCase(), difficulty: difficulty.toUpperCase(), ...result }));
};

export const store = configureStore({
  reducer: { quiz: quizSlice.reducer, history: historySlice.reducer },
});

// Save history to localStorage whenever it changes.
store.subscribe(() => localStorage.setItem('qm_history', JSON.stringify(store.getState().history)));
