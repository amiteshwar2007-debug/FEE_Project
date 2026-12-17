import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FaHistory, FaTrashAlt, FaFileAlt } from 'react-icons/fa';
import { useAuth } from '../context';
import { clearHistory } from '../store';
import { Modal } from '../components/UI';

export default function History() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const logs = useSelector((s) => s.history[user.id]) || [];
  const [detail, setDetail] = useState(null);

  const total = logs.length;
  const avg = total ? Math.round(logs.reduce((sum, l) => sum + (l.percentage || 0), 0) / total) : 0;
  const best = logs.reduce((max, l) => (l.percentage > max.percentage ? l : max), { percentage: 0, score: 0, total: 0 });

  return (
    <main className="container">
      <div style={{ marginBottom: '2rem' }}>
        <div className="badge" style={{ marginBottom: '0.5rem' }}><FaHistory /> Personal Performance Logs</div>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '0.4rem' }}>{user.name}&apos;s Assessment History</h1>
        <p className="muted">Review your personal test records, accuracy scores, and placement preparation drills.</p>
      </div>

      {logs.length > 0 ? (
        <>
          <div className="stats-strip" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: '1.5rem' }}>
            <div><span className="stat-num">{total}</span><span className="stat-label">Tests Completed</span></div>
            <div><span className="stat-num">{avg}%</span><span className="stat-label">Average Accuracy</span></div>
            <div><span className="stat-num">{best.score} / {best.total}</span><span className="stat-label">Best Score</span></div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem', gap: '0.6rem' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => window.confirm('Clear your assessment history?') && dispatch(clearHistory(user.id))}>
              <FaTrashAlt /> Clear History
            </button>
            <Link to="/quiz" className="btn btn-primary btn-sm">+ Start New Assessment</Link>
          </div>

          <div className="table-container">
            <table className="data-table">
              <thead><tr><th>#</th><th>Date</th><th>Subject Track</th><th>Difficulty</th><th>Score</th><th>Accuracy</th><th>Action</th></tr></thead>
              <tbody>
                {logs.map((log, i) => (
                  <tr key={log.id ?? i}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>#{i + 1}</td>
                    <td>{log.date}</td>
                    <td style={{ fontWeight: 700 }}>{log.subject}</td>
                    <td style={{ textTransform: 'capitalize' }}>{log.difficulty}</td>
                    <td style={{ fontWeight: 700 }}>{log.score} / {log.total}</td>
                    <td><span className={`pct-pill ${log.percentage >= 75 ? 'pct-high' : log.percentage >= 50 ? 'pct-mid' : 'pct-low'}`}>{log.percentage}%</span></td>
                    <td><button type="button" className="btn btn-outline btn-sm" onClick={() => setDetail(log)}>Details</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="card empty-state">
          <div className="empty-icon"><FaFileAlt style={{ fontSize: '3rem', color: 'var(--text-muted)' }} /></div>
          <h3 style={{ marginBottom: '0.4rem' }}>No assessment attempts recorded for this account!</h3>
          <p className="muted" style={{ marginBottom: '1.2rem' }}>Complete a quiz assessment in the arena to log your scores.</p>
          <Link to="/quiz" className="btn btn-primary">Take Your First Quiz Now →</Link>
        </div>
      )}

      <Modal open={Boolean(detail)} onClose={() => setDetail(null)} title="Attempt details">
        {detail && (
          <div>
            {[['Date', detail.date], ['Subject', detail.subject], ['Difficulty', detail.difficulty], ['Score', `${detail.score} / ${detail.total}`], ['Accuracy', `${detail.percentage}%`]].map(([k, v]) => (
              <div key={k} className="summary-item"><span>{k}</span><span>{v}</span></div>
            ))}
          </div>
        )}
      </Modal>
    </main>
  );
}
