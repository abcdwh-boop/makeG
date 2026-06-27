import React from 'react';

export default function DocumentModal({ isOpen, title, content, onClose }) {
  if (!isOpen) return null;

  // Simple Markdown Parser to render beautiful styled text
  const renderMarkdown = (text) => {
    if (!text) return null;
    return text.split('\n').map((line, idx) => {
      const trimmed = line.trim();
      
      if (trimmed.startsWith('# ')) {
        return (
          <h1 key={idx} className="modal-md-h1">
            {trimmed.slice(2)}
          </h1>
        );
      }
      if (trimmed.startsWith('### ')) {
        return (
          <h3 key={idx} className="modal-md-h3">
            {trimmed.slice(4)}
          </h3>
        );
      }
      if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
        const itemText = trimmed.slice(2);
        const parts = itemText.split('**');
        return (
          <li key={idx} className="modal-md-li">
            {parts.map((part, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx}>{part}</strong> : part)}
          </li>
        );
      }
      if (trimmed === '---') {
        return <hr key={idx} className="modal-md-hr" />;
      }

      // Inline bold **text**
      const parts = line.split('**');
      if (parts.length > 1) {
        return (
          <p key={idx} className="modal-md-p">
            {parts.map((part, pIdx) => pIdx % 2 === 1 ? <strong key={pIdx}>{part}</strong> : part)}
          </p>
        );
      }
      
      return <p key={idx} className="modal-md-p">{line}</p>;
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card glass-panel" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            <span className="material-symbols-outlined">close</span>
          </button>
        </header>
        <div className="modal-content">
          {renderMarkdown(content)}
        </div>
        <footer className="modal-footer">
          <button className="btn-primary" onClick={onClose} style={{ padding: '8px 20px', fontSize: '0.9rem' }}>
            확인
          </button>
        </footer>
      </div>
    </div>
  );
}
