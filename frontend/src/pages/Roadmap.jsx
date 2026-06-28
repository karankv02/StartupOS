import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import { Map, CheckSquare, Square, RefreshCw, Milestone, Flag } from 'lucide-react';

const Roadmap = () => {
  const { getAuthHeaders, API_BASE, user } = useAuth();
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completedTasks, setCompletedTasks] = useState({});

  const fetchRoadmap = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/roadmap`, {
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (res.ok) {
        setRoadmap(data);
        
        const completedMap = {};
        if (data.completedTasks) {
          data.completedTasks.forEach(key => {
            completedMap[key] = true;
          });
        }
        setCompletedTasks(completedMap);
      }
    } catch (err) {
      console.error('Error fetching roadmap:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmap();
  }, [user]);

  const handleTaskToggle = async (weekIndex, taskIndex) => {
    const key = `${weekIndex}_${taskIndex}`;
    const updated = {
      ...completedTasks,
      [key]: !completedTasks[key]
    };
    setCompletedTasks(updated);
    
    try {
      const res = await fetch(`${API_BASE}/roadmap/toggle-task`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ weekIndex, taskIndex })
      });
      if (!res.ok) {
        // Rollback
        fetchRoadmap();
      }
    } catch (err) {
      console.error('Error toggling task:', err);
      // Rollback
      fetchRoadmap();
    }
  };

  // Calculate completeness progress
  const getRoadmapProgress = () => {
    if (!roadmap || !roadmap.steps) return 0;
    
    let totalTasks = 0;
    let completedCount = 0;
    
    roadmap.steps.forEach((step, weekIdx) => {
      step.tasks.forEach((_, taskIdx) => {
        totalTasks++;
        if (completedTasks[`${weekIdx}_${taskIdx}`]) {
          completedCount++;
        }
      });
    });

    if (totalTasks === 0) return 0;
    return Math.round((completedCount / totalTasks) * 100);
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>Strategic Startup Roadmap</h2>
          <p>Your step-by-step execution roadmap customized for the **{user?.industry}** industry and **{user?.startupStage}** stage.</p>
        </div>
        <button onClick={fetchRoadmap} className="btn btn-secondary" style={{ padding: '0.5rem 0.75rem' }}>
          <RefreshCw size={16} className={loading ? 'spin-animation' : ''} />
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-secondary)' }}>
          <RefreshCw size={24} className="spin-animation" style={{ marginBottom: '1rem' }} />
          <p>Generating tailored tasks from sector databases...</p>
        </div>
      ) : !roadmap ? (
        <GlassCard style={{ textAlign: 'center', padding: '3rem' }}>
          <h3>Could not load or generate roadmap</h3>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
            Check settings in the Profile section and try reloading.
          </p>
        </GlassCard>
      ) : (
        <div>
          {/* Progress bar */}
          <GlassCard style={{ marginBottom: '2.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Milestone size={20} style={{ color: 'var(--primary)' }} />
                <h3 style={{ fontSize: '1.15rem' }}>Execution Progress</h3>
              </div>
              <span style={{ fontSize: '1.1rem', color: 'var(--primary)', fontWeight: 700 }}>{getRoadmapProgress()}% Tasks Done</span>
            </div>
            <div className="progress-bar-track">
              <div className="progress-bar-fill" style={{ width: `${getRoadmapProgress()}%` }}></div>
            </div>
          </GlassCard>

          {/* Timeline */}
          <div className="roadmap-container">
            {roadmap.steps.map((step, weekIdx) => {
              const weekCompleted = step.tasks.every((_, taskIdx) => completedTasks[`${weekIdx}_${taskIdx}`]);
              
              return (
                <div key={weekIdx} className={`roadmap-week ${weekCompleted ? 'completed' : ''}`}>
                  <div className="roadmap-marker" style={{ borderColor: weekCompleted ? 'var(--success)' : 'var(--primary)' }}>
                    {weekCompleted && <CheckSquare size={10} style={{ color: 'var(--success)' }} />}
                  </div>
                  
                  <GlassCard className="roadmap-card" style={{ borderColor: weekCompleted ? 'rgba(16, 185, 129, 0.2)' : 'var(--card-border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <h3 style={{ margin: 0, color: weekCompleted ? 'var(--success)' : 'var(--primary)' }}>
                        Week {step.week}: {step.title}
                      </h3>
                      {weekCompleted && (
                        <span className="badge badge-eligible" style={{ fontSize: '0.65rem' }}>
                          Week Complete
                        </span>
                      )}
                    </div>

                    <ul className="roadmap-tasks-list">
                      {step.tasks.map((task, taskIdx) => {
                        const isDone = completedTasks[`${weekIdx}_${taskIdx}`];
                        return (
                          <li 
                            key={taskIdx} 
                            className="roadmap-task-item"
                            onClick={() => handleTaskToggle(weekIdx, taskIdx)}
                            style={{ cursor: 'pointer', opacity: isDone ? 0.6 : 1 }}
                          >
                            {isDone ? (
                              <CheckSquare size={18} style={{ color: 'var(--success)', flexShrink: 0 }} />
                            ) : (
                              <Square size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                            )}
                            <span style={{ textDecoration: isDone ? 'line-through' : 'none' }}>
                              {task}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </GlassCard>
                </div>
              );
            })}
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem', marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              <Flag size={14} />
              <span>Continue completing weekly benchmarks to unlock advanced scaling milestones.</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Roadmap;
