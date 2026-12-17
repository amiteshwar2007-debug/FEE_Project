import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { FaTrophy, FaCrown, FaMedal } from 'react-icons/fa';
import { useAuth } from '../context';

const tracks = ['all', 'HTML', 'CSS', 'JavaScript', 'React', 'OOPs', 'Logic Reasoning'];
const rankIcons = {
  1: <FaCrown style={{ color: '#000', fontSize: '0.8rem' }} />,
  2: <FaMedal style={{ color: '#000', fontSize: '0.8rem' }} />,
  3: <FaMedal style={{ color: '#fff', fontSize: '0.8rem' }} />,
};

export default function Leaderboard() {
  const [activeTrack, setActiveTrack] = useState('all');
  const { user } = useAuth();
  const history = useSelector((s) => s.history);

  const topScores = Object.entries(history)
    .flatMap(([userId, list]) => list.map((a) => ({ ...a, userId })))
    .filter((a) => activeTrack === 'all' || a.subject.toLowerCase().includes(activeTrack.toLowerCase()))
    .sort((a, b) => b.percentage - a.percentage || b.score - a.score)
    .slice(0, 10)
    .map((a, i) => ({ ...a, rank: i + 1 }));

  const podium = [
    [topScores[1], 2, 'podium-2', <FaMedal key={2} style={{ color: '#94a3b8', fontSize: '2rem' }} />],
    [topScores[0], 1, 'podium-1', <FaCrown key={1} style={{ color: '#f59e0b', fontSize: '2.1rem' }} />],
    [topScores[2], 3, 'podium-3', <FaMedal key={3} style={{ color: '#d97706', fontSize: '2rem' }} />],
  ];

  return (
    <main className="container">
      <div className="center" style={{ marginBottom: '2rem' }}>
        <div className="badge" style={{ marginBottom: '0.5rem' }}><FaTrophy style={{ color: '#f59e0b' }} /> Top 10 Leaderboard</div>
        <h1 style={{ fontSize: '2.4rem', marginBottom: '0.4rem' }}>Placement Drill Leaderboard</h1>
        <p className="muted" style={{ maxWidth: '640px', margin: '0 auto' }}>The 10 best attempts saved on this device, across every account.</p>
      </div>

      {topScores.length >= 3 && (
        <div className="podium-wrap">
          {podium.map(([item, rank, cls, icon]) => (
            <div key={rank} className={`podium-card ${cls}`}>
              <div className="podium-crown">{icon}</div>
              <div className={`rank-badge rank-${rank}`} style={{ margin: '0 auto 0.4rem' }}>{rank}</div>
              <div className="podium-name">{item.name}</div>
              <div className="podium-score">{item.percentage}%</div>
              <div className="muted" style={{ fontSize: '0.8rem' }}>{item.score} / {item.total} pts</div>
            </div>
          ))}
        </div>
      )}

      <div className="filter-pills" style={{ justifyContent: 'center', marginBottom: '1.5rem' }}>
        {tracks.map((t) => (
          <button key={t} type="button" className={`filter-btn ${activeTrack === t ? 'active' : ''}`} onClick={() => setActiveTrack(t)}>
            {t === 'all' ? 'All Subjects' : t}
          </button>
        ))}
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead><tr><th style={{ width: '80px' }}>Rank</th><th>Student Candidate</th><th>Subject / Track</th><th>Score</th><th>Accuracy</th><th>Date</th></tr></thead>
          <tbody>
            {topScores.length === 0 ? (
              <tr><td colSpan="6" className="center" style={{ padding: '2rem' }}>No scores found for this filter.</td></tr>
            ) : topScores.map((item, idx) => {
              const isMe = user.id === item.userId;
              const pct = item.percentage >= 90 ? 'pct-high' : item.percentage >= 75 ? 'pct-mid' : 'pct-low';
              return (
                <tr key={idx} className={isMe ? 'highlight-user' : ''}>
                  <td><span className={`rank-badge ${item.rank <= 3 ? `rank-${item.rank}` : 'rank-other'}`}>{rankIcons[item.rank] || `#${item.rank}`}</span></td>
                  <td>
                    <div className="player-cell">
                      <div className="player-avatar">{item.name?.[0] || 'S'}</div>
                      <strong>{item.name}</strong>
                      {isMe && <span className="badge" style={{ padding: '0.1rem 0.4rem', fontSize: '0.7rem' }}>YOU</span>}
                    </div>
                  </td>
                  <td style={{ fontWeight: 600 }}>{item.subject}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{item.score} / {item.total}</td>
                  <td><span className={`pct-pill ${pct}`}>{item.percentage}%</span></td>
                  <td className="muted" style={{ fontSize: '0.85rem' }}>{item.date || 'Recent'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="card center" style={{ marginTop: '2.5rem', padding: '2rem' }}>
        <h3 style={{ marginBottom: '0.4rem' }}>Want to make the Top 10?</h3>
        <p className="muted" style={{ marginBottom: '1rem' }}>Complete timed assessments to record your score and compete with other accounts on this device.</p>
        <Link to="/quiz" className="btn btn-primary">Take an Assessment Now →</Link>
      </div>
    </main>
  );
}
