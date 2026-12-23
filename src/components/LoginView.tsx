import React, { useState } from 'react';
import { Shield, Zap, Lock, Mail, User } from 'lucide-react';
import { DEMO_EMAIL, DEMO_PASSWORD } from '../data/seed';

interface LoginViewProps {
    onLogin: (email: string, password: string, register: boolean, username: string) => Promise<void>;
}

export const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const [register, setRegister] = useState(false);
    const [busy, setBusy] = useState(false);
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
            await onLogin(email.trim().toLowerCase(), password, register, username.trim());
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setBusy(false);
        }
    };

    return (
        <div
            style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '24px',
                position: 'relative',
            }}
        >
            {/* Decorative diagonal katana slash beams */}
            <div
                style={{
                    position: 'fixed',
                    inset: 0,
                    pointerEvents: 'none',
                    overflow: 'hidden',
                    zIndex: 0,
                }}
            >
                <div
                    style={{
                        position: 'absolute',
                        top: '22%',
                        left: '-10%',
                        width: '120%',
                        height: '2px',
                        background: 'linear-gradient(90deg, transparent, rgba(0,230,118,0.45), rgba(6,182,212,0.5), transparent)',
                        transform: 'rotate(-8deg)',
                    }}
                />
                <div
                    style={{
                        position: 'absolute',
                        bottom: '20%',
                        left: '-10%',
                        width: '120%',
                        height: '1px',
                        background: 'linear-gradient(90deg, transparent, rgba(56,189,248,0.35), transparent)',
                        transform: 'rotate(-8deg)',
                    }}
                />
            </div>

            <div
                className="cut-card animate-slash"
                style={{
                    width: '100%',
                    maxWidth: '460px',
                    padding: '40px 34px',
                    zIndex: 1,
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                    <img src="/questline.svg" alt="" width="56" height="56"/>
                    <div>
                        <div
                            className="font-display"
                            style={{ fontSize: '0.72rem', letterSpacing: '0.22em', color: '#2dd4bf', fontWeight: 700 }}
                        >
                            TRAIN · STUDY · LEVEL UP
                        </div>
                        <h1 className="font-display text-gradient" style={{ fontSize: '2.1rem', lineHeight: 1 }}>
                            QUESTLINE
                        </h1>
                    </div>
                </div>

                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '26px' }}>
                    Forge your body. Master your stack. Earn EXP, climb from Apprentice to Paragon.
                </p>

                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '16px' }}>
                    {register && (
                        <div>
                            <label htmlFor="username" className="font-display"
                                   style={{ display: 'flex', gap: 6, color: 'var(--mint)', fontSize: '0.78rem', letterSpacing: '0.1em', marginBottom: 6 }}>
                                <User size={14} /> USERNAME
                            </label>
                            <input id="username" className="sharp-input" autoComplete="username" placeholder="Your leaderboard name"
                                   value={username} onChange={e => setUsername(e.target.value)} maxLength={32} required />
                        </div>
                    )}
                    <div>
                        <label
                            className="font-display"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                fontSize: '0.78rem',
                                letterSpacing: '0.1em',
                                color: '#a7f3d0',
                                marginBottom: '6px',
                            }}
                        >
                            <Mail size={14} /> EMAIL
                        </label>
                        <input
                            className="sharp-input"
                            type="email"
                            placeholder="demo@mail.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div>
                        <label
                            className="font-display"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                fontSize: '0.78rem',
                                letterSpacing: '0.1em',
                                color: '#a7f3d0',
                                marginBottom: '6px',
                            }}
                        >
                            <Lock size={14} /> PASSWORD
                        </label>
                        <input
                            className="sharp-input"
                            type="password" minLength={8} maxLength={128} autoComplete={register ? "new-password" : "current-password"}
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    {error && (
                        <div
                            style={{
                                padding: '10px 12px',
                                border: '1px solid rgba(244,63,94,0.5)',
                                background: 'rgba(244,63,94,0.12)',
                                color: '#fda4af',
                                fontSize: '0.84rem',
                            }}
                        >
                            {error}
                        </div>
                    )}

                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        {register ? 'Use at least 8 characters for your password. The leaderboard shows your username, completed task count and points to all members.' : 'Demo progress stays in this browser. Create an account to share stats.'}
                    </p>
                    <button disabled={busy} type="submit" className="cut-btn btn-primary" style={{ marginTop: '6px', width: '100%' }}>
                        <Zap size={17} /> {busy ? 'PLEASE WAIT' : register ? 'CREATE ACCOUNT' : 'ENTER ARENA'}
                    </button>
                    <button type="button" disabled={busy} className="cut-btn btn-ghost"
                            onClick={() => { setRegister(!register); setError(''); setPassword(''); }}>
                        {register ? 'Back to sign in' : 'Create account'}
                    </button>
                </form>

                <div className="slash-divider" style={{ margin: '24px 0 18px' }} />

                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        flexWrap: 'wrap',
                        fontSize: '0.8rem',
                        color: 'var(--text-secondary)',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Shield size={14} color="#38bdf8" />
                        <span>
              Demo: <code style={{ color: '#a7f3d0' }}>{DEMO_EMAIL}</code> /{' '}
                            <code style={{ color: '#a7f3d0' }}>{DEMO_PASSWORD}</code>
            </span>
                    </div>
                </div>
            </div>
        </div>
    );
};
