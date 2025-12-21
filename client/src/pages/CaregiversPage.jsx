import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Phone, Video, User, Plus, PhoneCall, Mic, MicOff, Volume2, X, AlertCircle, Trash2 } from 'lucide-react';
import Modal from '../components/Modal';
import { API_BASE } from '../config';

const CaregiversPage = () => {
    const [contacts, setContacts] = useState([]);

    // Call States: 'IDLE' | 'DIALING' | 'RINGING' | 'CONNECTED' | 'ERROR'
    const [callStatus, setCallStatus] = useState('IDLE');
    const [callingContact, setCallingContact] = useState(null);
    const [callTime, setCallTime] = useState(0);
    const [isMuted, setIsMuted] = useState(false);
    const [isSpeaker, setIsSpeaker] = useState(true);

    const [showAddModal, setShowAddModal] = useState(false);
    const [newContact, setNewContact] = useState({ name: '', role: '', phone: '' });

    const timerRef = useRef(null);

    useEffect(() => {
        fetch(`${API_BASE}/api/caregivers`)
            .then(res => res.json())
            .then(data => {
                if (data.length > 0) setContacts(data);
                else {
                    const defaults = [
                        { name: "Sarah Miller", role: "Primary Caregiver", phone: "6301026976", id: 1 },
                        { name: "Dr. Smith", role: "Cardiologist", phone: "9704676414", id: 2 },
                        { name: "Emergency Services", role: "Public Safety", phone: "911", id: 3, alert: true },
                    ];
                    setContacts(defaults);
                }
            })
            .catch(console.error);
    }, []);

    // Call Timer Logic
    useEffect(() => {
        if (callStatus === 'CONNECTED') {
            timerRef.current = setInterval(() => {
                setCallTime(prev => prev + 1);
            }, 1000);
        } else {
            clearInterval(timerRef.current);
            if (callStatus === 'IDLE') setCallTime(0);
        }
        return () => clearInterval(timerRef.current);
    }, [callStatus]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const validateNumber = (phone) => {
        const clean = phone.replace(/\D/g, '');
        return clean.length >= 10 && clean.length <= 12;
    };

    const simulateVoice = useCallback((text) => {
        const synth = window.speechSynthesis;
        synth.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        const voices = synth.getVoices();
        utterance.voice = voices.find(v => v.name.includes("Female") || v.name.includes("US")) || voices[0];
        utterance.rate = 0.9;
        synth.speak(utterance);
    }, []);

    const handleCall = (contact) => {
        setCallingContact(contact);

        if (!validateNumber(contact.phone) && contact.phone !== '911') {
            setCallStatus('ERROR');
            return;
        }

        setCallStatus('RINGING');

        // Simulation Sequence
        setTimeout(() => {
            setCallStatus('CONNECTED');
            simulateVoice(`Hello Martha! This is ${contact.name} speaking. I'm so glad you called. How are you feeling today?`);
        }, 4000);
    };

    const endCall = () => {
        window.speechSynthesis.cancel();
        setCallStatus('IDLE');
        setCallingContact(null);
    };

    const handleAddMember = (e) => {
        e.preventDefault();
        const contact = { ...newContact, id: Date.now() };
        setContacts(prev => [...prev, contact]);
        fetch(`${API_BASE}/api/caregivers`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(contact)
        }).catch(err => console.error("Save failed", err));

        setShowAddModal(false);
        setNewContact({ name: '', role: '', phone: '' });
    };

    const handleDelete = (id) => {
        setContacts(prev => prev.filter(c => c.id !== id));
        fetch(`${API_BASE}/api/caregivers/${id}`, { method: 'DELETE' })
            .catch(err => console.error("Delete failed", err));
    };

    return (
        <div style={{ position: 'relative', minHeight: 'calc(100vh - 64px)' }}>
            <header style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h1 style={{ fontSize: '2rem', color: '#0f172a' }}>Care Team & Family</h1>
                    <div style={{ color: '#64748b', fontSize: '1.1rem', marginTop: '4px' }}>
                        People you can contact for help or chat.
                    </div>
                </div>
                <button className="btn btn-primary" style={{ display: 'flex', gap: '8px', alignItems: 'center' }} onClick={() => setShowAddModal(true)}>
                    <Plus size={20} /> Add Member
                </button>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '24px' }}>
                {contacts.map((contact, idx) => (
                    <div key={idx} style={{
                        background: 'white',
                        padding: '24px',
                        borderRadius: '24px',
                        border: contact.alert ? '2px solid #ef4444' : '1px solid #e2e8f0',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        textAlign: 'center',
                        position: 'relative'
                    }}>
                        {/* Delete Button */}
                        <button
                            onClick={() => handleDelete(contact.id)}
                            style={{
                                position: 'absolute',
                                top: '12px',
                                right: '12px',
                                background: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '8px',
                                borderRadius: '8px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.2s',
                                opacity: 0.5
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.opacity = '1';
                                e.currentTarget.style.background = '#fee2e2';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.opacity = '0.5';
                                e.currentTarget.style.background = 'transparent';
                            }}
                        >
                            <Trash2 size={18} color="#ef4444" />
                        </button>

                        <div style={{
                            width: '80px', height: '80px', borderRadius: '50%',
                            background: contact.alert ? '#fee2e2' : '#e0f2fe',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            marginBottom: '16px'
                        }}>
                            <User size={32} color={contact.alert ? '#ef4444' : '#0369a1'} />
                        </div>

                        <h3 style={{ margin: '0 0 4px 0', color: '#0f172a' }}>{contact.name}</h3>
                        <div style={{ color: '#64748b', marginBottom: '24px' }}>{contact.role}</div>

                        <div style={{ display: 'flex', gap: '12px', width: '100%' }}>
                            <button
                                className="btn"
                                onClick={() => handleCall(contact)}
                                style={{
                                    flex: 1, background: '#f1f5f9', color: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                                }}
                            >
                                <Phone size={18} /> Call
                            </button>
                            <button className="btn btn-primary" style={{
                                flex: 1, background: contact.alert ? '#ef4444' : 'var(--primary-color)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px'
                            }}>
                                <Video size={18} /> Video
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* CALL OVERLAY (WhatsApp Style) */}
            {(callStatus !== 'IDLE') && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    zIndex: 9999, background: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(20px)',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    color: 'white', animation: 'fadeIn 0.3s ease-out'
                }}>
                    <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                        <div style={{
                            width: '120px', height: '120px', borderRadius: '50%',
                            background: 'rgba(255,255,255,0.1)', display: 'flex',
                            alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px',
                            position: 'relative'
                        }}>
                            <User size={60} color="white" />
                            {callStatus === 'RINGING' && (
                                <div style={{
                                    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                                    border: '2px solid #3b82f6', borderRadius: '50%',
                                    animation: 'pulse 1.5s infinite'
                                }} />
                            )}
                        </div>
                        <h1 style={{ fontSize: '2.5rem', marginBottom: '8px' }}>{callingContact?.name}</h1>
                        <p style={{ fontSize: '1.2rem', opacity: 0.8, letterSpacing: '1px' }}>
                            {callStatus === 'RINGING' ? 'RINGING...' : (callStatus === 'CONNECTED' ? formatTime(callTime) : 'ERROR')}
                        </p>
                    </div>

                    {callStatus === 'ERROR' ? (
                        <div style={{ textAlign: 'center', maxWidth: '300px' }}>
                            <AlertCircle size={48} color="#ef4444" style={{ marginBottom: '16px' }} />
                            <h2 style={{ color: '#ef4444', marginBottom: '8px' }}>Incorrect Number</h2>
                            <p style={{ opacity: 0.7, marginBottom: '32px' }}>This number seems to be incorrect. Please check the digits and try again.</p>
                            <button onClick={endCall} className="btn" style={{ background: 'white', color: '#0f172a', width: '100%' }}>Go Back</button>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', gap: '40px', alignItems: 'center' }}>
                            <button onClick={() => setIsMuted(!isMuted)} style={{
                                background: isMuted ? '#ef4444' : 'rgba(255,255,255,0.1)',
                                border: 'none', padding: '20px', borderRadius: '50%', color: 'white', cursor: 'pointer'
                            }}>
                                {isMuted ? <MicOff size={28} /> : <Mic size={28} />}
                            </button>

                            <button onClick={endCall} style={{
                                background: '#ef4444', border: 'none', padding: '24px',
                                borderRadius: '50%', color: 'white', cursor: 'pointer',
                                transform: 'scale(1.2)', boxShadow: '0 0 30px rgba(239, 44, 44, 0.4)'
                            }}>
                                <PhoneOff size={32} style={{ transform: 'rotate(135deg)' }} />
                            </button>

                            <button onClick={() => setIsSpeaker(!isSpeaker)} style={{
                                background: isSpeaker ? '#3b82f6' : 'rgba(255,255,255,0.1)',
                                border: 'none', padding: '20px', borderRadius: '50%', color: 'white', cursor: 'pointer'
                            }}>
                                <Volume2 size={28} />
                            </button>
                        </div>
                    )}
                </div>
            )}

            <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Family / Caregiver">
                <form onSubmit={handleAddMember} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px' }}>Name</label>
                        <input required value={newContact.name} onChange={e => setNewContact({ ...newContact, name: e.target.value })} placeholder="e.g. Grandson Tom" />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px' }}>Role</label>
                        <input required value={newContact.role} onChange={e => setNewContact({ ...newContact, role: e.target.value })} placeholder="e.g. Family" />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '8px' }}>Phone Number</label>
                        <input required value={newContact.phone} onChange={e => setNewContact({ ...newContact, phone: e.target.value })} placeholder="6301026976" />
                    </div>
                    <button type="submit" className="btn btn-primary">Save Member</button>
                </form>
            </Modal>
        </div>
    );
};

// Add PhoneOff as a prop since it's used in the overlay
const PhoneOff = ({ size, style }) => <span style={{ ...style, display: 'inline-block' }}><Phone size={size} /></span>

export default CaregiversPage;
