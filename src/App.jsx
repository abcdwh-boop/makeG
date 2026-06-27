import React, { useState } from 'react';
import StudentInput from './components/StudentInput';
import TeacherAdjust from './components/TeacherAdjust';
import SlotMachineReveal from './components/SlotMachineReveal';
import EthicsGate from './components/EthicsGate';
import DocumentModal from './components/DocumentModal';
import { generateGroups } from './utils/grouping';

// Raw markdown imports from root directory
import privacyPolicyText from '../개인정보처리방침.md?raw';
import termsText from '../이용약관.md?raw';

function App() {
  const [agreed, setAgreed] = useState(() => localStorage.getItem('ethics_agreed_grouping') === 'true');
  const [step, setStep] = useState('input'); // 'input' | 'adjust' | 'reveal'
  const [modalState, setModalState] = useState({ isOpen: false, title: '', content: '' });
  const [students, setStudents] = useState([
    // Demo starting data for testing
    { id: 1, name: '이지민', gender: 'F', ability: 4 },
    { id: 2, name: '김태현', gender: 'M', ability: 5 },
    { id: 3, name: '박하은', gender: 'F', ability: 3 },
    { id: 4, name: '최재형', gender: 'M', ability: 2 },
    { id: 5, name: '정서윤', gender: 'F', ability: 5 },
    { id: 6, name: '강동우', gender: 'M', ability: 4 },
    { id: 7, name: '윤지아', gender: 'F', ability: 3 },
    { id: 8, name: '한현우', gender: 'M', ability: 1 },
    { id: 9, name: '송민서', gender: 'F', ability: 2 },
    { id: 10, name: '오준혁', gender: 'M', ability: 3 },
    { id: 11, name: '임예원', gender: 'F', ability: 4 },
    { id: 12, name: '황성민', gender: 'M', ability: 5 }
  ]);
  const [groupCount, setGroupCount] = useState(3);
  const [groups, setGroups] = useState([]);

  // Generate initial groups
  const handleGenerate = () => {
    const initialGroups = generateGroups(students, groupCount);
    setGroups(initialGroups);
    setStep('adjust');
  };

  return (
    <>
      <header className="title-container">
        <h1 className="glow-title" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '2.8rem', color: 'var(--pastel-blue)' }}>science</span>
          사이언스 모둠 생성기
        </h1>
        <p className="subtitle">
          능력치와 성비를 맞춰 공정하고 재미있게 과학 탐구 모둠을 구성해 보세요!
        </p>
      </header>

      {/* Progress Indicator */}
      {agreed && (
        <div className="step-indicator">
          <div className={`step-dot ${step === 'input' ? 'active' : 'done'}`}>
            1. 학생 등록 & 조건 설정
          </div>
          <div className={`step-dot ${step === 'adjust' ? 'active' : step === 'reveal' ? 'done' : ''}`}>
            2. 교사용 비밀 조정
          </div>
          <div className={`step-dot ${step === 'reveal' ? 'active' : ''}`}>
            3. 슬롯머신 공개
          </div>
        </div>
      )}

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {!agreed ? (
          <EthicsGate
            onAgree={() => {
              localStorage.setItem('ethics_agreed_grouping', 'true');
              setAgreed(true);
            }}
          />
        ) : (
          <>
            {step === 'input' && (
              <StudentInput
                students={students}
                setStudents={setStudents}
                groupCount={groupCount}
                setGroupCount={setGroupCount}
                onNext={handleGenerate}
              />
            )}

            {step === 'adjust' && (
              <TeacherAdjust
                groups={groups}
                setGroups={setGroups}
                onBack={() => setStep('input')}
                onStartReveal={() => setStep('reveal')}
              />
            )}

            {step === 'reveal' && (
              <SlotMachineReveal
                groups={groups}
                onBackToEdit={() => setStep('adjust')}
              />
            )}
          </>
        )}
      </main>

      <footer style={{ textAlign: 'center', marginTop: '40px', padding: '20px 0', borderTop: '1px solid var(--card-border)', color: 'var(--text-muted)', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button className="footer-link" onClick={() => setModalState({ isOpen: true, title: '이용약관', content: termsText })}>
            이용약관
          </button>
          <span>|</span>
          <button className="footer-link" onClick={() => setModalState({ isOpen: true, title: '개인정보처리방침', content: privacyPolicyText })}>
            개인정보처리방침
          </button>
          {agreed && (
            <>
              <span>|</span>
              <button 
                onClick={() => {
                  if (window.confirm('윤리 가이드 서약을 다시 확인하고 재동의하시겠습니까?')) {
                    localStorage.removeItem('ethics_agreed_grouping');
                    setAgreed(false);
                  }
                }}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--pastel-blue)',
                  textDecoration: 'underline',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '2px',
                  fontWeight: '600'
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: '0.95rem' }}>security</span>
                [윤리 가이드 다시 보기]
              </button>
            </>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', flexWrap: 'wrap', color: '#7f8c8d' }}>
          <span className="material-symbols-outlined" style={{ fontSize: '1.1rem' }}>dna</span> 
          <span>사이언스 모둠 생성기 - 중학교 과학 수업용 교구 | DB 저장 없음 (웹 브라우저 임시 보관)</span>
        </div>
        <div style={{ fontSize: '0.8rem', color: '#95a5a6', marginTop: '2px' }}>
          © 2026 김원희. All rights reserved. | 개인정보책임자: 김원희 교사 (** 중학교) | 문의: 02-000-0000
        </div>
      </footer>

      <DocumentModal
        isOpen={modalState.isOpen}
        title={modalState.title}
        content={modalState.content}
        onClose={() => setModalState({ ...modalState, isOpen: false })}
      />
    </>
  );
}

export default App;
