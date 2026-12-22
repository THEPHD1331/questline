import React from 'react';
import { Flame, Sparkles, Swords, Trophy, X } from 'lucide-react';
import type { MotivationPopupData } from '../types';

interface MotivationModalProps {
  popup: MotivationPopupData | null;
  onClose: () => void;
}

export const MotivationModal: React.FC<MotivationModalProps> = ({ popup, onClose }) => {
  if (!popup) return null;

  const isLevelUp = popup.type === 'levelup';
  const isComplete = popup.type === 'complete';

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(2, 6, 9, 0.78)',
        backdropFilter: 'blur(6px)',
        display: 'grid',
        placeItems: 'center',
        padding: '20px',
        zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="cut-card animate-pop"
        style={{
          width: '100%',
          maxWidth: '480px',
          padding: '32px',
          borderColor: isLevelUp ? '#00e676' : 'rgba(45, 212, 191, 0.55)',
          boxShadow: isLevelUp
            ? '0 0 60px rgba(0, 230, 118, 0.32), 0 0 24px rgba(6, 182, 212, 0.25)'
            : '0 0 40px rgba(6, 182, 212, 0.22)',
          textAlign: 'center',
        }}
      >
        <button
          onClick={onClose}
          aria-label="Close popup"
          style={{
            position: 'absolute',
            top: '14px',
            right: '14px',
            background: 'transparent',
            border: '1px solid var(--border-sharp)',
            color: 'var(--text-secondary)',
            width: '30px',
            height: '30px',
            display: 'grid',
            placeItems: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={16} />
        </button>

        <div
          style={{
            width: '62px',
            height: '62px',
            margin: '0 auto 16px',
            display: 'grid',
            placeItems: 'center',
            background: isLevelUp
              ? 'linear-gradient(135deg, rgba(0,230,118,0.28), rgba(6,182,212,0.28))'
              : 'rgba(20, 184, 166, 0.14)',
            border: `1px solid ${isLevelUp ? '#00e676' : '#2dd4bf'}`,
            clipPath: 'polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px)',
          }}
        >
          {isLevelUp ? (
            <Trophy size={30} color="#00e676" />
          ) : isComplete ? (
            <Sparkles size={28} color="#38bdf8" />
          ) : (
            <Swords size={28} color="#2dd4bf" />
          )}
        </div>

        <div
          className="font-display"
          style={{
            fontSize: '0.78rem',
            letterSpacing: '0.2em',
            color: isLevelUp ? '#00e676' : '#38bdf8',
            fontWeight: 700,
            marginBottom: '6px',
          }}
        >
          {isLevelUp
            ? 'BREAKTHROUGH ACHIEVED'
            : isComplete
              ? 'QUEST CLEARED'
              : popup.type === 'login'
                ? 'BLADE UNSHEATHED'
                : 'DISCIPLINE PULSE'}
        </div>

        <h2 className="font-display text-gradient" style={{ fontSize: '1.9rem', marginBottom: '12px' }}>
          {popup.title}
        </h2>

        {(isComplete || isLevelUp) && popup.expGained !== undefined && (
          <div
            className="font-mono"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              marginBottom: '16px',
              background: 'rgba(0, 230, 118, 0.12)',
              border: '1px solid rgba(0, 230, 118, 0.45)',
              color: '#00e676',
              fontWeight: 700,
              fontSize: '1rem',
            }}
          >
            <Flame size={16} /> +{popup.expGained} EXP
          </div>
        )}

        {isLevelUp && popup.newLevel && popup.newRank && (
          <div
            style={{
              padding: '10px 14px',
              marginBottom: '16px',
              background: 'rgba(6, 182, 212, 0.12)',
              border: '1px solid rgba(6, 182, 212, 0.45)',
              color: '#ecfeff',
              fontFamily: 'var(--font-display)',
              letterSpacing: '0.06em',
            }}
          >
            LV. {popup.newLevel} — <strong style={{ color: '#00e676' }}>{popup.newRank.toUpperCase()}</strong>
          </div>
        )}

        <p
          style={{
            fontSize: '1.05rem',
            lineHeight: 1.55,
            color: '#ecfeff',
            fontStyle: 'italic',
            marginBottom: '10px',
          }}
        >
          “{popup.quote}”
        </p>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '24px' }}>
          {popup.subtext}
        </p>

        <button onClick={onClose} className="cut-btn btn-primary" style={{ width: '100%' }}>
          {isLevelUp ? 'CLAIM POWER' : 'KEEP GRINDING'}
        </button>
      </div>
    </div>
  );
};
