import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Calendar, Phone, Book, Bell, CheckCircle, Trash2, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useVoice } from '../hooks/useVoice';
import { API_BASE } from '../config';

// Language mapping from display names to speech recognition codes
const LANGUAGE_MAP = {
    'English (US)': 'en-US',
    'Spanish (ES)': 'es-ES',
    'French (FR)': 'fr-FR',
    'Hindi': 'hi-IN',
    'Telugu': 'te-IN',
    'Tamil': 'ta-IN',
    'Malayalam': 'ml-IN',
    'Kannada': 'kn-IN',
    'Marathi': 'mr-IN',
    'Gujarati': 'gu-IN',
    'Punjabi': 'pa-IN',
    'Bengali': 'bn-IN'
};

const Dashboard = () => {
    const [response, setResponse] = useState("I'm here, Martha. What do you need?");
    const [isProcessing, setIsProcessing] = useState(false);
    const [reminders, setReminders] = useState([]);
    const [userLanguage, setUserLanguage] = useState('en-US');

    const [mood, setMood] = useState('neutral');

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return "Morning";
        if (hour < 17) return "Afternoon";
        return "Evening";
    };

    // Fetch user's language preference
    useEffect(() => {
        fetch(`${API_BASE}/api/settings`)
            .then(res => res.json())
            .then(data => {
                console.log('📋 Dashboard settings data:', data);
                console.log('🌐 Dashboard selected language:', data.profile?.language);
                const langCode = LANGUAGE_MAP[data.profile?.language] || 'en-US';
                console.log('🎤 Dashboard voice recognition will use:', langCode);
                setUserLanguage(langCode);
            })
            .catch((err) => {
                console.error('❌ Dashboard failed to fetch settings:', err);
                setUserLanguage('en-US');
            });
    }, []);

    const fetchReminders = () => {
        fetch(`${API_BASE}/api/reminders`)
            .then(res => res.json())
            .then(data => setReminders(data))
            .catch(err => console.error(err));
    };

    useEffect(() => {
        fetchReminders();
    }, []);

    const handleMarkDone = (id) => {
        setReminders(prev => prev.map(r => r.id === id ? { ...r, status: 'done' } : r));
        fetch(`${API_BASE}/api/reminders/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'done' })
        });
    };

    const handleDelete = (id) => {
        setReminders(prev => prev.filter(r => r.id !== id));
        fetch(`${API_BASE}/api/reminders/${id}`, { method: 'DELETE' });
    };

    const { isListening, isSpeaking, startListening, speak, interimTranscript } = useVoice(async (text) => {
        setIsProcessing(true);
        try {
            const res = await fetch(`${API_BASE}/api/process`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text })
            });
            const data = await res.json();
            setResponse(data.response);
            setMood(data.mood || 'neutral'); // Update mood
            speak(data.response);

            // Refresh reminders in case the AI added one or changed something
            if (data.action === "AUTO_REMINDER") fetchReminders();

        } catch (error) {
            console.error('Error:', error);
            setResponse("I'm having trouble right now. Can you try again?");
        } finally {
            setIsProcessing(false);
        }
    }, userLanguage);

    const pendingTasks = reminders.filter(r => r.status === 'pending');
    const completedTasks = reminders.filter(r => r.status === 'done');

    // Mood color mapping
    const getMoodColor = () => {
        if (isListening) return '#22c55e'; // Green when listening
        if (isSpeaking) return '#3b82f6'; // Blue when speaking

        switch (mood) {
            case 'happy': return '#f59e0b'; // Amber
            case 'sad': return '#64748b'; // Slate
            case 'anxious': return '#8b5cf6'; // Violet
            case 'distressed': return '#ef4444'; // Red
            case 'lonely': return '#0ea5e9'; // Sky
            case 'calm': return '#10b981'; // Emerald
            case 'frustrated': return '#f97316'; // Orange
            case 'confused': return '#fbbf24'; // Yellow
            default: return '#1e293b'; // Default dark
        }
    };

    return (
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
            {/* Header */}
            {/* ... */}

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.6fr) minmax(320px, 1fr)', gap: '40px' }}>

                {/* Left Column: Interaction */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>

                    {/* Main Interaction Card */}
                    <div style={{
                        background: '#0f172a',
                        borderRadius: '32px',
                        padding: '48px',
                        color: 'white',
                        minHeight: '340px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        position: 'relative',
                        overflow: 'hidden',
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                        transition: 'box-shadow 0.5s',
                        boxShadow: `0 20px 25px -5px ${getMoodColor()}20` // Subtle glow of mood color
                    }}>
                        <div style={{
                            position: 'absolute', top: 0, left: 0, right: 0, height: '8px',
                            background: getMoodColor(),
                            transition: 'all 1s ease-in-out',
                            zIndex: 10
                        }} />

                        <div style={{ zIndex: 2 }}>
                            <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                                {isListening && <div style={{ background: 'rgba(34, 197, 94, 0.2)', color: '#4ade80', padding: '4px 12px', borderRadius: '99px', fontSize: '0.8rem', fontWeight: '700', letterSpacing: '1px' }}>● LISTENING</div>}
                                {isSpeaking && <div style={{ background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', padding: '4px 12px', borderRadius: '99px', fontSize: '0.8rem', fontWeight: '700', letterSpacing: '1px' }}>● SPEAKING</div>}
                            </div>
                            <h2 style={{ fontSize: '2.8rem', lineHeight: '1.2', marginBottom: '32px', fontWeight: '700', color: '#f8fafc' }}>
                                {isListening ? (interimTranscript || "Listening...") : (isProcessing ? "Thinking..." : response)}
                            </h2>
                            <button onClick={startListening} style={{
                                background: isListening ? '#ef4444' : '#ffffff',
                                color: isListening ? 'white' : '#0f172a',
                                border: 'none',
                                padding: '18px 36px',
                                borderRadius: '999px',
                                fontSize: '1.1rem',
                                fontWeight: '700',
                                cursor: 'pointer',
                                display: 'flex',
                                gap: '12px',
                                alignItems: 'center',
                                transition: 'all 0.2s',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                            }}>
                                {isListening ? <><MicOff size={22} /> Stop</> : <><Mic size={22} /> Tap to Speak</>}
                            </button>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div>
                        <h3 style={{ marginBottom: '20px', color: '#0f172a', fontSize: '1.4rem' }}>Quick Actions</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                            <ActionButton icon={<Mic size={24} color="#3b82f6" />} label="Talk to Agent" sub="Ask anything" onClick={startListening} />
                            <Link to="/reminders" style={{ textDecoration: 'none' }}><ActionButton icon={<Bell size={24} color="#a855f7" />} label="Schedule" sub="View reminders" /></Link>
                            <Link to="/caregivers" style={{ textDecoration: 'none' }}><ActionButton icon={<Phone size={24} color="#22c55e" />} label="Call Family" sub="Video chat" /></Link>
                            <Link to="/journal" style={{ textDecoration: 'none' }}><ActionButton icon={<Book size={24} color="#f97316" />} label="Memory Journal" sub="Reflect & read" /></Link>
                        </div>
                    </div>
                </div>

                {/* Right Column: Refined Schedule */}
                <div className="glass-panel" style={{ background: 'white', borderRadius: '32px', padding: '32px', height: 'fit-content', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
                        <h3 style={{ margin: 0, fontSize: '1.4rem', color: '#0f172a' }}>My Schedule</h3>
                        <Link to="/reminders" style={{ color: '#3b82f6', textDecoration: 'none', fontWeight: '700', fontSize: '0.9rem' }}>View All</Link>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                        {pendingTasks.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '40px 0' }}>
                                <div style={{ fontSize: '2rem', marginBottom: '12px' }}>✨</div>
                                <p style={{ color: '#94a3b8', margin: 0 }}>All caught up for now!</p>
                            </div>
                        )}
                        {pendingTasks.map((r, i) => (
                            <TimelineItem
                                key={r.id}
                                icon={r.type === 'medication' ? "💊" : (r.type === 'routine' ? "📅" : "🔔")}
                                color={r.type === 'medication' ? "#fee2e2" : "#f1f5f9"}
                                title={r.title}
                                time={new Date(r.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                isLast={i === pendingTasks.length - 1}
                                onDone={() => handleMarkDone(r.id)}
                            />
                        ))}
                    </div>

                    {/* Completed Today section */}
                    {completedTasks.length > 0 && (
                        <div style={{ marginTop: '32px', paddingTop: '24px', borderTop: '1px solid #f1f5f9' }}>
                            <h4 style={{ margin: '0 0 16px 0', color: '#64748b', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                <CheckCircle size={16} /> Completed Today
                            </h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {completedTasks.map((r) => (
                                    <div key={r.id} style={{
                                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                        background: '#f8fafc', padding: '12px 16px', borderRadius: '12px'
                                    }}>
                                        <div style={{ display: 'flex', flexCombine: 'column' }}>
                                            <span style={{ color: '#94a3b8', fontSize: '0.95rem', textDecoration: 'line-through', fontWeight: '500' }}>{r.title}</span>
                                        </div>
                                        <button
                                            onClick={() => handleDelete(r.id)}
                                            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px', transition: 'color 0.2s' }}
                                            onMouseEnter={e => e.currentTarget.style.color = '#ef4444'}
                                            onMouseLeave={e => e.currentTarget.style.color = '#94a3b8'}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

// UI Helpers
const ActionButton = ({ icon, label, sub, onClick }) => (
    <div style={{
        background: 'white', padding: '20px', borderRadius: '16px', display: 'flex', alignItems: 'center', gap: '16px',
        cursor: onClick ? 'pointer' : 'default', border: '1px solid #e2e8f0', transition: 'transform 0.1s'
    }} onClick={onClick}>
        <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '12px' }}>{icon}</div>
        <div>
            <div style={{ fontWeight: '700', color: '#1e293b' }}>{label}</div>
            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{sub}</div>
        </div>
    </div>
);

const TimelineItem = ({ icon, color, title, time, isLast, onDone }) => (
    <div style={{ display: 'flex', position: 'relative' }}>
        {!isLast && <div style={{ position: 'absolute', left: '24px', top: '50px', bottom: '-10px', width: '2px', background: '#e2e8f0' }} />}
        <div style={{
            width: '50px', height: '50px', borderRadius: '50%', background: color,
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem',
            flexShrink: 0, zIndex: 1
        }}>{icon}</div>
        <div style={{ marginLeft: '16px', paddingBottom: '32px', flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                    <div style={{ fontWeight: '700', color: '#0f172a', fontSize: '1rem' }}>{title}</div>
                    <div style={{ color: '#64748b', fontSize: '0.85rem', marginTop: '4px' }}>{time}</div>
                </div>
                <button
                    onClick={onDone}
                    style={{ background: '#f8fafc', border: '1px solid #e2e8f0', padding: '6px 12px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: '600', cursor: 'pointer', color: '#059669' }}
                >
                    Done
                </button>
            </div>
        </div>
    </div>
);

export default Dashboard;
