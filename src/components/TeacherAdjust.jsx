import React from 'react';

export default function TeacherAdjust({ groups, setGroups, onBack, onStartReveal }) {
  // Move student from one group to another
  const handleMoveStudent = (studentId, targetGroupId) => {
    // Find student in groups
    let studentToMove = null;
    const updatedGroups = groups.map(g => {
      const idx = g.members.findIndex(m => m.id === studentId);
      if (idx !== -1) {
        studentToMove = g.members[idx];
        const newMembers = [...g.members];
        newMembers.splice(idx, 1);
        return { ...g, members: newMembers };
      }
      return g;
    });

    if (!studentToMove) return;

    // Add student to target group
    const finalGroups = updatedGroups.map(g => {
      if (g.id === targetGroupId) {
        return { ...g, members: [...g.members, studentToMove] };
      }
      return g;
    });

    setGroups(finalGroups);
  };

  return (
    <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
        <div>
          <h2 style={{ color: 'var(--neon-purple)', fontSize: '1.6rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span className="material-symbols-outlined">visibility_off</span> 교사용 비밀 모둠 조정 화면
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '4px' }}>
            학생들에게 결과를 보여주기 전에 모둠 구성원을 원하는 대로 변경할 수 있습니다. 변경된 사항은 통계에 실시간 반영됩니다.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button className="btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }} onClick={onBack}>
            <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>arrow_back</span> 이전 단계
          </button>
          <button className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }} onClick={onStartReveal}>
            슬롯머신 발표 시작 <span className="material-symbols-outlined">auto_awesome</span>
          </button>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '20px'
      }}>
        {groups.map((group) => {
          const mCount = group.members.filter(m => m.gender === 'M').length;
          const fCount = group.members.filter(m => m.gender === 'F').length;
          const totalAb = group.members.reduce((sum, m) => sum + m.ability, 0);
          const avgAb = group.members.length > 0 ? (totalAb / group.members.length).toFixed(1) : '0.0';

          return (
            <div 
              key={group.id} 
              style={{
                background: 'rgba(0,0,0,0.3)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: '12px',
                padding: '16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '8px' }}>
                <span style={{ fontWeight: 'bold', fontSize: '1.15rem', color: 'var(--neon-blue)' }}>{group.name}</span>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  총 {group.members.length}명
                </span>
              </div>

              {/* Real-time stats */}
              <div style={{ display: 'flex', gap: '10px', fontSize: '0.8rem', background: 'rgba(255,255,255,0.02)', padding: '6px 10px', borderRadius: '6px', alignItems: 'center' }}>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                  성비: 
                  <span style={{ color: '#00d2ff', display: 'inline-flex', alignItems: 'center', gap: '1px' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '0.9rem' }}>male</span>{mCount}
                  </span> 
                  / 
                  <span style={{ color: '#ff007f', display: 'inline-flex', alignItems: 'center', gap: '1px' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '0.9rem' }}>female</span>{fCount}
                  </span>
                </div>
                <div style={{ marginLeft: 'auto' }}>평균 능력: <span style={{ color: 'var(--neon-green)', fontWeight: 'bold' }}>{avgAb}</span></div>
              </div>

              {/* Members List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minHeight: '120px' }}>
                {group.members.length === 0 ? (
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '20px 0' }}>
                    비어 있음
                  </div>
                ) : (
                  group.members.map((member) => (
                    <div 
                      key={member.id} 
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: 'rgba(255,255,255,0.03)',
                        padding: '6px 10px',
                        borderRadius: '6px',
                        border: '1px solid rgba(255,255,255,0.02)'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: '600', fontSize: '0.95rem' }}>{member.name}</span>
                        <span style={{
                          fontSize: '0.75rem',
                          color: member.gender === 'M' ? '#00d2ff' : '#ff007f',
                          background: member.gender === 'M' ? 'rgba(0,150,255,0.1)' : 'rgba(255,0,150,0.1)',
                          padding: '2px 6px',
                          borderRadius: '10px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '1px'
                        }}>
                          <span className="material-symbols-outlined" style={{ fontSize: '0.8rem' }}>
                            {member.gender === 'M' ? 'male' : 'female'}
                          </span>
                          {member.gender === 'M' ? '남' : '여'}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--neon-green)', display: 'inline-flex', alignItems: 'center', gap: '1px' }}>
                          <span className="material-symbols-outlined" style={{ fontSize: '0.85rem' }}>star</span>{member.ability}
                        </span>
                      </div>

                      {/* Dropdown Menu for assignment adjustment */}
                      <select
                        className="select-custom"
                        style={{ padding: '4px 8px', fontSize: '0.8rem', background: '#111' }}
                        value={group.id}
                        onChange={(e) => handleMoveStudent(member.id, parseInt(e.target.value, 10))}
                      >
                        {groups.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
