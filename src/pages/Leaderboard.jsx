import React, { useEffect, useState } from 'react';
import { fetchLeaderboard, fetchMyScores } from '../services/api';

const Leaderboard = () => {
  const [activeTab, setActiveTab] = useState('global');
  const [globalScores, setGlobalScores] = useState([]);
  const [personalScores, setPersonalScores] = useState([]);
  const [loading, setLoading] = useState(true);

  const userStr = localStorage.getItem('profile');
  const isLoggedIn = !!userStr;

  useEffect(() => {
    const getScores = async () => {
      try {
        setLoading(true);
        const [globalRes, personalRes] = await Promise.all([
          fetchLeaderboard(),
          isLoggedIn ? fetchMyScores() : Promise.resolve({ data: [] })
        ]);
        setGlobalScores(globalRes.data);
        if (isLoggedIn) {
          setPersonalScores(personalRes.data);
        }
      } catch (err) {
        console.error("Error fetching scores", err);
      } finally {
        setLoading(false);
      }
    };
    getScores();
  }, [isLoggedIn]);

  const scores = activeTab === 'global' ? globalScores : personalScores;

  return (
    <div className="row justify-content-center mt-4">
      <div className="col-lg-10">
        <div className="custom-card overflow-hidden">
          {/* Header Section */}
          <div className="p-5 text-center border-bottom border-secondary border-opacity-10">
            <h1 className="fw-extra-bold text-white mb-2">🏆 Leaderboard</h1>
            <p className="text-muted text-uppercase small tracking-widest">{activeTab === 'global' ? 'The fastest fingers in the system' : 'Your personal bests'}</p>
            
            {isLoggedIn && (
              <div className="d-flex justify-content-center mt-4">
                <div className="btn-group" role="group" style={{ background: 'rgba(255,255,255,0.05)', padding: '5px', borderRadius: '12px' }}>
                  <button 
                    onClick={() => setActiveTab('global')}
                    className={`btn shadow-none ${activeTab === 'global' ? 'btn-cyber' : 'text-muted'}`}
                    style={{ borderRadius: '8px', border: 'none' }}
                  >
                    Global Rankings
                  </button>
                  <button 
                    onClick={() => setActiveTab('personal')}
                    className={`btn shadow-none ${activeTab === 'personal' ? 'btn-cyber' : 'text-muted'}`}
                    style={{ borderRadius: '8px', border: 'none' }}
                  >
                    Personal Best
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="card-body p-0">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status"></div>
                <p className="mt-3 text-muted font-monospace">Syncing data from uplink...</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover mb-0 align-middle border-0">
                  <thead>
                    <tr className="text-muted text-uppercase small tracking-wider" style={{ backgroundColor: 'rgba(255,255,255,0.02)' }}>
                      <th className="ps-5 py-4 border-0">Rank</th>
                      <th className="py-4 border-0">Typist</th>
                      <th className="py-4 border-0">Speed</th>
                      <th className="py-4 border-0 text-center">Accuracy</th>
                      <th className="pe-5 py-4 border-0 text-end">Log Date</th>
                    </tr>
                  </thead>
                  <tbody className="border-0">
                    {scores.map((score, index) => (
                      <tr key={score._id} className="border-bottom border-secondary border-opacity-10 transition-all" style={{ cursor: 'default' }}>
                        <td className="ps-5 py-4 border-0">
                          <span className={`
                            d-flex align-items-center justify-content-center rounded-circle fw-bold
                            ${index === 0 ? 'bg-warning text-dark' : index === 1 ? 'bg-light text-dark' : index === 2 ? 'bg-opacity-25 bg-danger text-danger' : 'text-muted'}
                          `} style={{ width: '32px', height: '32px', fontSize: '14px' }}>
                            {index + 1}
                          </span>
                        </td>
                        <td className="py-4 border-0">
                          <span className="fw-bold text-white">{score.user?.username || 'Anonymous'}</span>
                        </td>
                        <td className="py-4 border-0">
                          <div className="d-flex align-items-center">
                            <span className="fw-extra-bold fs-5" style={{ color: 'var(--accent-primary)' }}>{score.wpm}</span>
                            <span className="ms-2 text-muted small">WPM</span>
                          </div>
                        </td>
                        <td className="py-4 border-0 text-center">
                          <div className="progress bg-dark" style={{ height: '6px', borderRadius: '10px', maxWidth: '100px', margin: '0 auto' }}>
                            <div
                              className="progress-bar"
                              style={{
                                width: `${score.accuracy}%`,
                                backgroundColor: score.accuracy > 90 ? '#22c55e' : '#6366f1',
                                borderRadius: '10px'
                              }}
                            ></div>
                          </div>
                          <span className="small mt-1 d-block text-muted">{score.accuracy}%</span>
                        </td>
                        <td className="pe-5 py-4 border-0 text-end text-muted font-monospace small">
                          {new Date(score.createdAt).toLocaleDateString('en-GB')}
                        </td>
                      </tr>
                    ))}
                    {scores.length === 0 && (
                      <tr>
                        <td colSpan="5" className="text-center py-5">
                          <p className="text-muted mb-0">
                            {activeTab === 'global' 
                              ? 'The leaderboard is currently empty. Start a test to claim your spot!'
                              : 'No personal scores yet. Complete a challenge to see your stats here!'
                            }
                          </p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;