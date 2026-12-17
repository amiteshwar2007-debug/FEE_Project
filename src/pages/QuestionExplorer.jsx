import { useEffect, useState } from 'react';
import axios from 'axios';
import { FaRedo, FaBookmark, FaRegBookmark, FaTrashAlt, FaEdit, FaPlay, FaArrowRight } from 'react-icons/fa';
import { useCustomBank } from '../context';
import { getManualQuestions } from '../quizquestions';
import { useToast, Modal } from '../components/UI';

const API_URL = import.meta.env.VITE_TRIVIA_API_BASE || 'https://opentdb.com/api.php';
const BATCH_SIZE = Number(import.meta.env.VITE_TRIVIA_BATCH_SIZE) || 10;
const decode = (s = '') => Object.assign(document.createElement('textarea'), { innerHTML: s }).value;
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

export default function QuestionExplorer() {
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [questions, setQuestions] = useState([]);
  const [status, setStatus] = useState('loading');
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState(null);
  const [practicing, setPracticing] = useState(false);
  const { questions: saved, add, update, remove, isSaved } = useCustomBank();
  const { addToast } = useToast();

  useEffect(() => {
    axios.get('https://opentdb.com/api_category.php', { timeout: 6000 })
      .then((res) => setCategories(res.data.trivia_categories || [])).catch(() => {});
  }, []);

  const loadBatch = async (append = false, signal) => {
    setStatus(append ? 'loading-more' : 'loading');
    setNotice('');
    try {
      const params = { amount: BATCH_SIZE, type: 'multiple', ...(category && { category }), ...(difficulty && { difficulty }) };
      const res = await axios.get(API_URL, { params, signal, timeout: 6000 });
      if (res.data.response_code !== 0) throw new Error('Empty');
      const batch = res.data.results.map((q, i) => {
        const answerText = decode(q.correct_answer);
        return {
          id: `${Date.now()}-${i}-${Math.random()}`,
          question: decode(q.question),
          category: decode(q.category),
          difficulty: q.difficulty,
          options: shuffle([answerText, ...q.incorrect_answers.map(decode)]),
          answerText,
        };
      });
      setQuestions((prev) => (append ? [...prev, ...batch] : batch));
    } catch (err) {
      if (signal?.aborted || axios.isCancel(err)) return;
      if (!append) {
        setQuestions(getManualQuestions({ difficulty: difficulty || 'mixed', count: BATCH_SIZE }).map((q, i) => ({
          id: `offline-${Date.now()}-${i}`, question: q.question, category: q.category,
          difficulty: q.difficulty.toLowerCase(), options: q.options, answerText: q.options[q.answer],
        })));
        setNotice('Open Trivia DB is unreachable or rate-limited right now, so offline practice questions are shown below.');
      } else {
        addToast('Could not load more online questions right now. Please wait a moment and retry.', 'warning');
      }
    }
    setStatus('ready');
  };

  useEffect(() => {
    const controller = new AbortController();
    loadBatch(false, controller.signal);
    return () => controller.abort();
  }, [category, difficulty]);

  const toggleSave = (q) => {
    if (isSaved(q.question)) {
      const match = saved.find((s) => s.question === q.question);
      if (match) remove(match.id);
      return addToast('Removed from your Custom Question Bank', 'info');
    }
    add({ question: q.question, options: q.options, answer: q.options.indexOf(q.answerText), category: q.category, difficulty: (q.difficulty || 'medium').toUpperCase() });
    addToast('Saved to your Custom Question Bank', 'success');
  };

  return (
    <main className="container">
      <div style={{ marginBottom: '2rem' }}>
        <div className="badge" style={{ marginBottom: '0.5rem' }}>Question Explorer</div>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '0.4rem' }}>Discover practice questions</h1>
        <p className="muted">Browse trivia questions from Open Trivia DB and save favorites to your Custom Question Bank.</p>
      </div>

      <div className="filter-search-wrap" style={{ justifyContent: 'flex-start' }}>
        <label className="dropdown">
          <span className="dropdown-label">Category</span>
          <select className="dropdown-toggle" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label className="dropdown">
          <span className="dropdown-label">Difficulty</span>
          <select className="dropdown-toggle" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="">Any difficulty</option>
            <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
          </select>
        </label>
      </div>

      {notice && (
        <div className="notice" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <span>{notice}</span>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => loadBatch(false)}><FaRedo /> Retry API</button>
        </div>
      )}

      {status === 'loading' ? (
        <div className="card center"><div className="spinner" /><p className="muted">Loading trivia questions…</p></div>
      ) : (
        <>
          <div className="grid">
            {questions.map((q) => (
              <QuestionCard key={q.id} q={q} actions={
                <button type="button" className="btn btn-outline btn-sm" onClick={() => toggleSave(q)} aria-label={isSaved(q.question) ? 'Remove from custom bank' : 'Save to custom bank'}>
                  {isSaved(q.question) ? <FaBookmark /> : <FaRegBookmark />}
                </button>
              } />
            ))}
          </div>
          {status === 'loading-more' && <div className="spinner" style={{ margin: '2rem auto' }} />}
          {status === 'ready' && !notice && (
            <div className="center" style={{ marginTop: '1rem' }}>
              <button type="button" className="btn btn-outline" onClick={() => loadBatch(true)}>Load more questions</button>
            </div>
          )}
        </>
      )}

      {saved.length > 0 && (
        <section style={{ marginTop: '2.5rem' }}>
          <div className="section-header"><h2>Your Custom Question Bank</h2><p>Manage questions you&apos;ve saved from the explorer above.</p></div>
          <div className="center" style={{ marginBottom: '1rem' }}>
            <button type="button" className="btn btn-primary" onClick={() => setPracticing(true)}>
              <FaPlay /> Practice these {saved.length} question{saved.length === 1 ? '' : 's'}
            </button>
          </div>
          <div className="grid">
            {saved.map((q) => (
              <QuestionCard key={q.id} q={q} actions={
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(q)} aria-label="Edit question"><FaEdit /></button>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => remove(q.id)} aria-label="Delete question"><FaTrashAlt /></button>
                </div>
              } />
            ))}
          </div>
          <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit saved question">
            {editing && <EditForm question={editing} onSave={(patch) => { update(editing.id, patch); setEditing(null); }} />}
          </Modal>
        </section>
      )}
      {practicing && <PracticeModal questions={saved} onClose={() => setPracticing(false)} />}
    </main>
  );
}

function QuestionCard({ q, actions }) {
  return (
    <article className="card">
      <div className="card-top"><h3 style={{ fontSize: '1rem' }}>{q.question}</h3>{actions}</div>
      <div className="card-tags"><span>{q.category}</span><span>{q.difficulty}</span></div>
    </article>
  );
}

function EditForm({ question, onSave }) {
  const [text, setText] = useState(question.question);
  const [options, setOptions] = useState(question.options);
  const [answer, setAnswer] = useState(question.answer);
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave({ question: text, options, answer: Number(answer) }); }}>
      <label className="field" htmlFor="edit-question" style={{ marginBottom: '0.75rem' }}>
        <span>Question</span>
        <textarea id="edit-question" className="form-control" value={text} onChange={(e) => setText(e.target.value)} rows={3} />
      </label>
      {options.map((opt, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <input type="radio" name="answer" checked={Number(answer) === i} onChange={() => setAnswer(i)} aria-label={`Mark option ${i + 1} correct`} />
          <input type="text" className="form-control" value={opt} onChange={(e) => setOptions(options.map((o, idx) => (idx === i ? e.target.value : o)))} />
        </div>
      ))}
      <button type="submit" className="btn btn-primary" style={{ marginTop: '0.5rem' }}>Save changes</button>
    </form>
  );
}

function PracticeModal({ questions, onClose }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const current = questions[index];
  const finished = index >= questions.length;
  const pick = (i) => { if (picked === null) { setPicked(i); if (i === current.answer) setScore(score + 1); } };

  return (
    <Modal open onClose={onClose} title={finished ? 'Practice complete' : `Question ${index + 1} of ${questions.length}`}>
      {finished ? (
        <div><p>You scored {score} / {questions.length}.</p><button type="button" className="btn btn-primary" style={{ marginTop: '1rem' }} onClick={onClose}>Close</button></div>
      ) : (
        <div>
          <p style={{ marginBottom: '1rem' }}>{current.question}</p>
          {current.options.map((opt, i) => (
            <button key={i} type="button" className={`btn btn-outline ${picked !== null && i === current.answer ? 'btn-primary' : ''}`}
              style={{ display: 'block', width: '100%', textAlign: 'left', marginBottom: '0.5rem' }} onClick={() => pick(i)} disabled={picked !== null}>{opt}</button>
          ))}
          {picked !== null && (
            <button type="button" className="btn btn-primary" style={{ marginTop: '0.75rem' }} onClick={() => { setPicked(null); setIndex(index + 1); }}>
              Next <FaArrowRight />
            </button>
          )}
        </div>
      )}
    </Modal>
  );
}
