import React, { useState } from 'react';

export default function StudentInput({ students, setStudents, groupCount, setGroupCount, onNext }) {
  const [bulkInput, setBulkInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Handle bulk name parsing
  const handleBulkAdd = () => {
    if (!bulkInput.trim()) {
      setErrorMsg('이름을 입력해주세요.');
      return;
    }
    
    // Split by commas, newlines, tabs, or spaces
    const names = bulkInput
      .split(/[\n,;\t]+/)
      .map(name => name.trim())
      .filter(name => name.length > 0);

    if (names.length === 0) {
      setErrorMsg('유효한 이름을 찾을 수 없습니다.');
      return;
    }

    const newStudents = names.map((name, idx) => ({
      id: Date.now() + Math.random() + idx,
      name,
      gender: Math.random() > 0.5 ? 'M' : 'F', // Random default gender
      ability: 3 // Default medium ability
    }));

    setStudents([...students, ...newStudents]);
    setBulkInput('');
    setErrorMsg('');
  };

  // Remove a single student
  const removeStudent = (id) => {
    setStudents(students.filter(s => s.id !== id));
  };

  // Toggle gender
  const toggleGender = (id) => {
    setStudents(students.map(s => {
      if (s.id === id) {
        return { ...s, gender: s.gender === 'M' ? 'F' : 'M' };
      }
      return s;
    }));
  };

  // Update ability
  const updateAbility = (id, val) => {
    setStudents(students.map(s => {
      if (s.id === id) {
        return { ...s, ability: parseInt(val, 10) };
      }
      return s;
    }));
  };

  // Clear all students
  const clearAll = () => {
    if (window.confirm('모든 학생 목록을 지우시겠습니까?')) {
      setStudents([]);
    }
  };

  // Randomize all attributes
  const randomizeAll = () => {
    setStudents(students.map(s => ({
      ...s,
      gender: Math.random() > 0.5 ? 'M' : 'F',
      ability: Math.floor(Math.random() * 5) + 1
    })));
  };

  const handleNextStep = () => {
    if (students.length === 0) {
      setErrorMsg('먼저 학생들을 추가해 주세요!');
      return;
    }
    if (groupCount <= 0 || groupCount > students.length) {
      setErrorMsg(`모둠 수는 1개 이상, 학생 수(${students.length}명) 이하여야 합니다.`);
      return;
    }
    setErrorMsg('');
    onNext();
  };

  const maleCount = students.filter(s => s.gender === 'M').length;
  const femaleCount = students.filter(s => s.gender === 'F').length;
  const avgAbility = students.length > 0 
    ? (students.reduce((sum, s) => sum + s.ability, 0) / students.length).toFixed(1)
    : 0;

  return (
    <div className="main-grid">
      {/* Left Column: Settings and Input */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div className="glass-panel">
          <h2 style={{ marginBottom: '16px', color: 'var(--neon-blue)', fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span className="material-symbols-outlined">edit_note</span> 학생 일괄 추가
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '12px' }}>
            이름을 엔터(줄바꿈)나 쉼표(,)로 구분해서 한 번에 입력할 수 있습니다.
          </p>
          <textarea
            className="textarea-custom"
            placeholder="예시:&#10;김철수&#10;이영희, 박민수&#10;최수민"
            value={bulkInput}
            onChange={(e) => setBulkInput(e.target.value)}
          />
          {errorMsg && (
            <p style={{ color: '#ff4d4d', fontSize: '0.9rem', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span className="material-symbols-outlined" style={{ fontSize: '1.1rem' }}>warning</span> {errorMsg}
            </p>
          )}
          <button 
            className="btn-primary" 
            style={{ width: '100%', marginTop: '12px', justifyContent: 'center' }}
            onClick={handleBulkAdd}
          >
            학생 추가하기
          </button>
        </div>

        <div className="glass-panel">
          <h2 style={{ marginBottom: '16px', color: 'var(--neon-purple)', fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span className="material-symbols-outlined">settings</span> 모둠 설정
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label className="input-label">구성할 모둠 개수</label>
              <input
                type="number"
                min="1"
                max={students.length || 1}
                className="input-custom"
                style={{ width: '100%' }}
                value={groupCount}
                onChange={(e) => setGroupCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
              />
            </div>
            
            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '8px', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span>총 학생 수:</span>
                <span style={{ fontWeight: 'bold' }}>{students.length}명</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', alignItems: 'center' }}>
                <span>남학생 / 여학생:</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ color: '#00d2ff', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '1.1rem' }}>male</span>{maleCount}
                  </span>
                  /
                  <span style={{ color: '#ff007f', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
                    <span className="material-symbols-outlined" style={{ fontSize: '1.1rem' }}>female</span>{femaleCount}
                  </span>
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>평균 능력치:</span>
                <span style={{ color: 'var(--neon-green)', fontWeight: 'bold' }}>{avgAbility} / 5.0</span>
              </div>
            </div>

            <button 
              className="btn-neon-purple"
              style={{ width: '100%', justifyContent: 'center', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              onClick={handleNextStep}
            >
              모둠 자동 짜기 <span className="material-symbols-outlined">rocket_launch</span>
            </button>
          </div>
        </div>
      </div>

      {/* Right Column: Student List & Detailed Setup */}
      <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
          <h2 style={{ color: 'var(--neon-blue)', fontSize: '1.4rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <span className="material-symbols-outlined">group</span> 학생 명단 ({students.length}명)
          </h2>
          {students.length > 0 && (
            <div style={{ display: 'flex', gap: '8px' }}>
              <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }} onClick={randomizeAll}>
                <span className="material-symbols-outlined" style={{ fontSize: '1.1rem' }}>shuffle</span> 랜덤 성별/능력치
              </button>
              <button className="btn-secondary" style={{ padding: '6px 12px', fontSize: '0.85rem', borderColor: 'rgba(255, 77, 77, 0.4)', color: '#ff4d4d', display: 'inline-flex', alignItems: 'center', gap: '4px' }} onClick={clearAll}>
                <span className="material-symbols-outlined" style={{ fontSize: '1.1rem' }}>delete_forever</span> 전체 삭제
              </button>
            </div>
          )}
        </div>

        {students.length === 0 ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
            <span className="material-symbols-outlined" style={{ fontSize: '3rem', marginBottom: '10px', color: 'var(--pastel-blue)' }}>science</span>
            <p>학생이 아직 등록되지 않았습니다.</p>
            <p style={{ fontSize: '0.85rem' }}>왼쪽 일괄 추가 창에 학생 이름들을 넣어 등록해 보세요!</p>
          </div>
        ) : (
          <div style={{ flex: 1, overflowY: 'auto', maxHeight: '480px', paddingRight: '8px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--card-border)', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  <th style={{ padding: '10px 8px' }}>이름</th>
                  <th style={{ padding: '10px 8px', width: '100px' }}>성별</th>
                  <th style={{ padding: '10px 8px' }}>능력치</th>
                  <th style={{ padding: '10px 8px', width: '60px', textAlign: 'center' }}>삭제</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                    <td style={{ padding: '10px 8px', fontWeight: 'bold' }}>{student.name}</td>
                    <td style={{ padding: '10px 8px' }}>
                      <button 
                        className={`badge-gender ${student.gender === 'M' ? 'gender-male' : 'gender-female'}`}
                        style={{ border: 'none', cursor: 'pointer', width: '75px', padding: '6px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '2px' }}
                        onClick={() => toggleGender(student.id)}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '1rem' }}>
                          {student.gender === 'M' ? 'male' : 'female'}
                        </span>
                        {student.gender === 'M' ? '남' : '여'}
                      </button>
                    </td>
                    <td style={{ padding: '10px 8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <input
                          type="range"
                          min="1"
                          max="5"
                          className="slider-custom"
                          value={student.ability}
                          onChange={(e) => updateAbility(student.id, e.target.value)}
                        />
                        <span style={{ minWidth: '45px', fontWeight: 'bold', color: 'var(--neon-green)', fontSize: '0.95rem' }}>
                          {student.ability} 점
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: '10px 8px', textAlign: 'center' }}>
                      <button 
                        style={{ background: 'none', border: 'none', color: '#ff4d4d', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}
                        onClick={() => removeStudent(student.id)}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: '1.2rem' }}>delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
