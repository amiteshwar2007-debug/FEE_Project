import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { FaClipboardList } from 'react-icons/fa';
import { IoFlash } from 'react-icons/io5';
import { reset } from '../store';

const subjects = {
  mixed: 'Mixed Knowledge & Tech', html: 'HTML5 & Web Semantics', css: 'CSS3 & Responsive Layouts',
  javascript: 'Modern JavaScript (ES6+)', react: 'React & Components', oops: 'OOPs & Architecture',
  logic_reasoning: 'Mathematics & Logic', gadgets: 'Gadgets & Tech', general: 'General Knowledge',
};
const difficulties = [['mixed', 'Mixed Standard'], ['easy', 'Easy (Foundational)'], ['medium', 'Medium (Interview)'], ['hard', 'Hard (Advanced)']];
const perQOptions = [['30', '30s / Question'], ['60', '60s / Question'], ['90', '90s / Question'], ['0', 'Untimed Practice']];

function ChoiceGroup({ legend, name, options, value, onChange }) {
  return (
    <fieldset className="card">
      <legend style={{ fontSize: '1.1rem', fontWeight: 700, padding: '0 0.5rem' }}>{legend}</legend>
      <div className="choice-pills">
        {options.map(([val, label]) => (
          <label key={val} className="choice-pill">
            <input type="radio" name={name} value={val} checked={value === val} onChange={() => onChange(val)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function QuizConfig() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [subject, setSubject] = useState(searchParams.get('subject') || 'mixed');
  const [difficulty, setDifficulty] = useState('mixed');
  const [questionCount, setQuestionCount] = useState('20');
  const [timerMode, setTimerMode] = useState('per_question');
  const [perQTime, setPerQTime] = useState('60');
  const [totalTestTime, setTotalTestTime] = useState('25');

  const handleLaunch = (e) => {
    e.preventDefault();
    dispatch(reset());
    const query = new URLSearchParams({ subject, difficulty, question_count: questionCount, timer_mode: timerMode, per_q_time: perQTime, total_test_time: totalTestTime });
    navigate(`/arena?${query}`);
  };

  return (
    <main className="container">
      <div style={{ marginBottom: '1.5rem' }}>
        <div className="badge" style={{ marginBottom: '0.5rem' }}><IoFlash /> Test Engine Setup</div>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '0.4rem' }}>Configure Your Assessment</h1>
        <p className="muted">Customize your subject track, difficulty level, question volume, and timer.</p>
      </div>

      <form onSubmit={handleLaunch} className="config-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <ChoiceGroup legend="1. Select Subject Track" name="subject" options={Object.entries(subjects)} value={subject} onChange={setSubject} />
          <ChoiceGroup legend="2. Difficulty Level" name="difficulty" options={difficulties} value={difficulty} onChange={setDifficulty} />
          <ChoiceGroup legend="3. Question Volume" name="question_count" options={['10', '20', '30', '40'].map((c) => [c, `${c} Questions`])} value={questionCount} onChange={setQuestionCount} />
          <fieldset className="card">
            <legend style={{ fontSize: '1.1rem', fontWeight: 700, padding: '0 0.5rem' }}>4. Pacing &amp; Timer Model</legend>
            <div style={{ display: 'flex', gap: '1.2rem', margin: '0.6rem 0 0.8rem', fontSize: '0.9rem', fontWeight: 600 }}>
              <label style={{ cursor: 'pointer' }}><input type="radio" name="timer_mode" value="per_question" checked={timerMode === 'per_question'} onChange={() => setTimerMode('per_question')} /> Per-Question Countdown</label>
              <label style={{ cursor: 'pointer' }}><input type="radio" name="timer_mode" value="total_test" checked={timerMode === 'total_test'} onChange={() => setTimerMode('total_test')} /> Total Test Clock</label>
            </div>
            <div className="choice-pills">
              {(timerMode === 'per_question' ? perQOptions : ['15', '25', '40'].map((t) => [t, `${t} Minutes`])).map(([val, label]) => (
                <label key={val} className="choice-pill">
                  <input type="radio" name="timer_val" value={val} checked={(timerMode === 'per_question' ? perQTime : totalTestTime) === val} onChange={() => (timerMode === 'per_question' ? setPerQTime(val) : setTotalTestTime(val))} />
                  <span>{label}</span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <aside className="summary-card">
          <h3 style={{ marginBottom: '1rem', display: 'inline-flex', alignItems: 'center', gap: '8px' }}><FaClipboardList /> Assessment Summary</h3>
          <div className="summary-item"><span>Question Engine:</span><span style={{ color: 'var(--primary)', fontWeight: 700 }}>Hybrid (API + Offline)</span></div>
          <div className="summary-item"><span>Track:</span><span>{subjects[subject] || subject}</span></div>
          <div className="summary-item"><span>Difficulty:</span><span>{difficulty.toUpperCase()}</span></div>
          <div className="summary-item"><span>Questions:</span><span>{questionCount} Questions</span></div>
          <div className="summary-item"><span>Pacing:</span><span>{timerMode === 'per_question' ? (perQTime === '0' ? 'Untimed Practice' : `${perQTime}s / question`) : `${totalTestTime} Mins total`}</span></div>
          <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: '1.5rem' }}>Launch Assessment →</button>
        </aside>
      </form>
    </main>
  );
}
