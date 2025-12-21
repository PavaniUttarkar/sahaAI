import React, { useEffect, useState } from 'react';
import { Edit2, Calendar, Clock, Save, X, Plus, Mic } from 'lucide-react';
import Modal from '../components/Modal';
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

const Journal = () => {
    const [entries, setEntries] = useState([]);
    const [newEntryText, setNewEntryText] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [userLanguage, setUserLanguage] = useState('en-US');

    // Fetch user's language preference
    useEffect(() => {
        fetch(`${API_BASE}/api/settings`)
            .then(res => res.json())
            .then(data => {
                console.log('📋 Full settings data:', data);
                console.log('🌐 Selected language:', data.profile?.language);
                const langCode = LANGUAGE_MAP[data.profile?.language] || 'en-US';
                console.log('🎤 Voice recognition will use:', langCode);
                setUserLanguage(langCode);
            })
            .catch((err) => {
                console.error('❌ Failed to fetch settings:', err);
                setUserLanguage('en-US');
            });
    }, []);

    const { isListening, interimTranscript, startListening } = useVoice((finalText) => {
        // When speech recognition completes, add to the text area
        setNewEntryText(prev => prev + ' ' + finalText);
    }, userLanguage); // Pass the user's language to useVoice

    const fetchEntries = () => {
        fetch(`${API_BASE}/api/journal`)
            .then(res => res.json())
            .then(data => setEntries(data))
            .catch(err => console.error(err));
    };

    useEffect(() => {
        fetchEntries();
    }, []);

    const handleSaveNewEntry = async () => {
        if (!newEntryText.trim()) return;

        try {
            const res = await fetch(`${API_BASE}/api/journal`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    text: newEntryText.trim(),
                    date: new Date().toISOString(),
                    mood: 'neutral'
                })
            });

            if (res.ok) {
                setNewEntryText('');
                setShowAddModal(false);
                fetchEntries();
            }
        } catch (err) {
            console.error("Save failed", err);
        }
    };

    return (
        <div>
            <header style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', color: '#0f172a' }}>My Memory Journal</h1>
                    <div style={{ color: '#64748b', fontSize: '1.1rem', marginTop: '4px' }}>
                        Documenting your daily thoughts and moments.
                    </div>
                </div>
                <button
                    className="btn btn-primary"
                    style={{ display: 'flex', gap: '8px', alignItems: 'center' }}
                    onClick={() => setShowAddModal(true)}
                >
                    <Plus size={20} /> New Entry
                </button>
            </header>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {entries.length === 0 ? (
                    <div style={{ padding: '40px', textAlign: 'center', color: '#64748b', background: 'white', borderRadius: '16px' }}>
                        No memories recorded yet. Click "New Entry" or talk to me on the Dashboard to save your first memory!
                    </div>
                ) : (
                    entries.map((entry) => (
                        <div key={entry.id || Math.random()} style={{ background: 'white', padding: '24px', borderRadius: '16px', border: '1px solid #e2e8f0', position: 'relative' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                                    <span style={{
                                        background: entry.mood === 'happy' ? '#fef3c7' : '#f1f5f9',
                                        color: entry.mood === 'happy' ? '#d97706' : '#64748b',
                                        padding: '4px 12px', borderRadius: '99px', fontSize: '0.8rem', fontWeight: '600'
                                    }}>
                                        {entry.mood?.toUpperCase() || 'ENTRY'}
                                    </span>

                                </div>
                                <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>{new Date(entry.date).toLocaleString()}</span>
                            </div>
                            <p style={{ margin: 0, fontSize: '1.1rem', lineHeight: '1.6', color: '#334155' }}>
                                "{entry.text}"
                            </p>
                        </div>
                    ))
                )}
            </div>

            {/* Add New Entry Modal with Voice Input */}
            <Modal isOpen={showAddModal} onClose={() => { setShowAddModal(false); setNewEntryText(''); }} title="Create New Journal Entry">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600', color: '#475569' }}>
                            Your Thoughts
                        </label>
                        <div style={{ position: 'relative' }}>
                            <textarea
                                value={newEntryText + (isListening ? ' ' + interimTranscript : '')}
                                onChange={(e) => setNewEntryText(e.target.value)}
                                placeholder="Type or speak your journal entry..."
                                style={{
                                    width: '100%',
                                    minHeight: '150px',
                                    padding: '12px',
                                    borderRadius: '8px',
                                    border: '1px solid #cbd5e1',
                                    fontSize: '1rem',
                                    fontFamily: 'inherit',
                                    resize: 'vertical'
                                }}
                            />
                            {isListening && (
                                <div style={{
                                    position: 'absolute',
                                    top: '8px',
                                    right: '8px',
                                    background: '#ef4444',
                                    color: 'white',
                                    padding: '4px 12px',
                                    borderRadius: '99px',
                                    fontSize: '0.75rem',
                                    fontWeight: '600',
                                    animation: 'pulse 1.5s infinite'
                                }}>
                                    LISTENING...
                                </div>
                            )}
                        </div>
                        <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Mic size={14} /> Tip: Click the microphone button below to speak your entry
                            <span style={{
                                marginLeft: 'auto',
                                background: '#e0f2fe',
                                color: '#0369a1',
                                padding: '2px 8px',
                                borderRadius: '99px',
                                fontSize: '0.7rem',
                                fontWeight: '700'
                            }}>
                                🌐 {userLanguage}
                            </span>
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button
                            onClick={startListening}
                            className="btn"
                            style={{
                                background: isListening ? '#ef4444' : '#f1f5f9',
                                color: isListening ? 'white' : '#334155',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                flex: 1
                            }}
                        >
                            <Mic size={18} />
                            {isListening ? 'Listening...' : 'Speak'}
                        </button>
                        <button
                            onClick={handleSaveNewEntry}
                            disabled={!newEntryText.trim()}
                            className="btn btn-primary"
                            style={{
                                flex: 2,
                                opacity: !newEntryText.trim() ? 0.5 : 1,
                                cursor: !newEntryText.trim() ? 'not-allowed' : 'pointer'
                            }}
                        >
                            <Save size={18} /> Save Entry
                        </button>
                    </div>
                </div>
            </Modal>

        </div>
    );
};

export default Journal;
