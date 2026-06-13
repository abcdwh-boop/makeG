import React, { useState, useEffect, useRef } from 'react';

// Web Audio API helper for sound effects (so no external files are required)
const playSound = (type) => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    
    if (type === 'tick') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(600, ctx.currentTime);
      gain.gain.setValueAtTime(0.05, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } else if (type === 'chime') {
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc1.connect(gain);
      osc2.connect(gain);
      gain.connect(ctx.destination);
      
      osc1.frequency.setValueAtTime(880, ctx.currentTime); // A5
      osc2.frequency.setValueAtTime(1109, ctx.currentTime); // C#6
      
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      
      osc1.start();
      osc2.start();
      
      osc1.stop(ctx.currentTime + 0.5);
      osc2.stop(ctx.currentTime + 0.5);
    }
  } catch (e) {
    // Ignore audio context errors if blocked by browser policy
  }
};

export default function SlotMachineReveal({ groups, onBackToEdit }) {
  // Max members in any group
  const maxMembers = Math.max(...groups.map(g => g.members.length), 0);
  
  // Track status of each group's slots
  // Structure: { [groupId]: { [memberIndex]: 'hidden' | 'spinning' | 'revealed' } }
  const [slotStatus, setSlotStatus] = useState({});
  const [activeRow, setActiveRow] = useState(-1); // -1 means not started
  const [isPlaying, setIsPlaying] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  
  // To show rolling names, we keep a pool of all student names
  const allNames = groups.flatMap(g => g.members.map(m => m.name));
  
  // Timer references
  const autoPlayRef = useRef(null);

  // Initialize slots status
  useEffect(() => {
    const initial = {};
    groups.forEach(g => {
      initial[g.id] = {};
      for (let i = 0; i < maxMembers; i++) {
        initial[g.id][i] = 'hidden';
      }
    });
    setSlotStatus(initial);
  }, [groups, maxMembers]);

  // Clean up timers
  useEffect(() => {
    return () => {
      if (autoPlayRef.current) clearInterval(autoPlayRef.current);
    };
  }, []);

  // Spin and reveal a specific row
  const revealRow = (rowIndex) => {
    if (rowIndex >= maxMembers) {
      setIsPlaying(false);
      setIsFinished(true);
      return;
    }
    
    setActiveRow(rowIndex);
    setIsPlaying(true);

    // Set row to spinning
    setSlotStatus(prev => {
      const next = { ...prev };
      groups.forEach(g => {
        if (g.members[rowIndex]) {
          next[g.id][rowIndex] = 'spinning';
        }
      });
      return next;
    });

    // Tick sound intervals during spinning
    let tickCount = 0;
    const tickInterval = setInterval(() => {
      if (tickCount < 8) {
        playSound('tick');
        tickCount++;
      } else {
        clearInterval(tickInterval);
      }
    }, 120);

    // Stop spin and reveal after 1.2s
    setTimeout(() => {
      setSlotStatus(prev => {
        const next = { ...prev };
        groups.forEach(g => {
          if (g.members[rowIndex]) {
            next[g.id][rowIndex] = 'revealed';
          }
        });
        return next;
      });
      
      playSound('chime');
      setIsPlaying(false);

      if (rowIndex === maxMembers - 1) {
        setIsFinished(true);
      }
    }, 1200);
  };

  // Trigger next step
  const handleNext = () => {
    if (isPlaying) return;
    const nextRow = activeRow + 1;
    revealRow(nextRow);
  };

  // Auto-play the entire reveal process
  const startAutoPlay = () => {
    if (isPlaying || isFinished) return;
    
    let currentRow = activeRow;
    
    const runNextStep = () => {
      currentRow++;
      if (currentRow < maxMembers) {
        revealRow(currentRow);
      } else {
        clearInterval(autoPlayRef.current);
      }
    };

    // Trigger first immediately
    runNextStep();

    // Schedule subsequent rows (every 2.2 seconds to allow 1.2s spin + 1s pause)
    autoPlayRef.current = setInterval(() => {
      currentRow++;
      if (currentRow < maxMembers) {
        revealRow(currentRow);
      } else {
        clearInterval(autoPlayRef.current);
      }
    }, 2200);
  };

  // Reel component that shows names rolling
  const RollingReel = () => {
    // Generate a set of random names for the rolling animation
    const shuffledNames = [...allNames].sort(() => Math.random() - 0.5);
    // Pad to ensure enough items
    while (shuffledNames.length < 8) {
      shuffledNames.push(...shuffledNames);
    }
    
    return (
      <div className="reel-container">
        {shuffledNames.slice(0, 6).map((name, i) => (
          <div key={i} className="reel-item">
            {name}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px', minHeight: '500px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h2 className="glow-title" style={{ fontSize: '2rem', marginBottom: '0', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '2.2rem', color: 'var(--pastel-purple)' }}>casino</span>
            모둠 배정 슬롯머신
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
            화면을 학생들에게 띄워두고 아래 버튼을 눌러 모둠을 공개해 보세요!
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }} onClick={onBackToEdit} disabled={isPlaying}>
            <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>arrow_back</span> 돌아가기
          </button>
          {!isFinished && activeRow < maxMembers - 1 && (
            <>
              <button 
                className="btn-primary" 
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                onClick={handleNext}
                disabled={isPlaying}
              >
                {activeRow === -1 ? '첫 번째 멤버 공개' : '다음 멤버 공개'} 
                <span className="material-symbols-outlined">casino</span>
              </button>
              <button 
                className="btn-neon-purple" 
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                onClick={startAutoPlay}
                disabled={isPlaying || autoPlayRef.current !== null}
              >
                자동 공개 시작 <span className="material-symbols-outlined">bolt</span>
              </button>
            </>
          )}
          {isFinished && (
            <button className="btn-primary" onClick={onBackToEdit} style={{ background: 'linear-gradient(135deg, var(--neon-green), #00ba13)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              발표 완료! 처음으로 돌아가기 <span className="material-symbols-outlined">celebration</span>
            </button>
          )}
        </div>
      </div>

      {/* Grid of group slots */}
      <div className="slot-machine-grid">
        {groups.map((group) => {
          const finishedCount = group.members.filter((_, idx) => slotStatus[group.id]?.[idx] === 'revealed').length;
          const isGroupCompleted = finishedCount === group.members.length;

          return (
            <div 
              key={group.id} 
              className={`group-card ${isGroupCompleted ? 'finished' : ''}`}
            >
              <div className="group-header">
                <span style={{ color: 'var(--neon-blue)' }}>{group.name}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  ({finishedCount}/{group.members.length} 공개)
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, justifyContent: 'center' }}>
                {Array.from({ length: maxMembers }).map((_, memberIdx) => {
                  const member = group.members[memberIdx];
                  if (!member) return null; // In case of uneven group sizes

                  const status = slotStatus[group.id]?.[memberIdx] || 'hidden';

                  if (status === 'hidden') {
                    return (
                      <div key={memberIdx} className="member-slot empty">
                        ?
                      </div>
                    );
                  }

                  if (status === 'spinning') {
                    return (
                      <div key={memberIdx} className="member-slot active-spin">
                        <RollingReel />
                      </div>
                    );
                  }

                  // Revealed state
                  return (
                    <div 
                      key={memberIdx} 
                      className="member-slot revealed"
                      style={{
                        borderColor: member.gender === 'M' ? 'rgba(0, 210, 255, 0.4)' : 'rgba(255, 0, 127, 0.4)',
                        background: member.gender === 'M' ? 'rgba(0, 210, 255, 0.04)' : 'rgba(255, 0, 127, 0.04)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', width: '100%', padding: '0 12px' }}>
                        <span style={{ fontWeight: '700', fontSize: '1.05rem' }}>{member.name}</span>
                        <span style={{
                          marginLeft: 'auto',
                          fontSize: '0.75rem',
                          color: member.gender === 'M' ? '#00d2ff' : '#ff007f',
                          fontWeight: 'bold',
                          display: 'inline-flex',
                          alignItems: 'center'
                        }}>
                          <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>
                            {member.gender === 'M' ? 'male' : 'female'}
                          </span>
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {isFinished && (
        <div style={{
          textAlign: 'center',
          padding: '20px',
          animation: 'popIn 0.5s ease-out',
          background: 'rgba(57, 255, 20, 0.05)',
          border: '1px solid rgba(57, 255, 20, 0.2)',
          borderRadius: '8px',
          marginTop: '20px'
        }}>
          <h3 style={{ color: 'var(--neon-green)', fontSize: '1.5rem', marginBottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '2rem' }}>celebration</span> 
            모든 모둠이 공개되었습니다! 
            <span className="material-symbols-outlined" style={{ fontSize: '2rem' }}>celebration</span>
          </h3>
          <p style={{ color: 'var(--text-secondary)' }}>학생들과 함께 즐거운 과학 탐구 실험/수업을 시작해 보세요!</p>
        </div>
      )}
    </div>
  );
}
