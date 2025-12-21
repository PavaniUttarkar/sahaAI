import React, { useState, useEffect } from 'react';
import Scheduler from '../components/Scheduler';
import Modal from '../components/Modal';
import { Calendar, CheckCircle, Trash2, Clock } from 'lucide-react';
import { API_BASE } from '../config';

const RemindersPage = () => {
    const [reminders, setReminders] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [lastAdded, setLastAdded] = useState('');

    const fetchReminders = () => {
        fetch(`${API_BASE}/api/reminders`)
            .then(res => res.json())
            .then(data => setReminders(data))
            .catch(err => console.error(err));
    };

    useEffect(() => {
        fetchReminders();
    }, []);

    const handleSchedule = (task) => {
        const newReminder = { ...task, id: Date.now(), status: 'pending' };
        setReminders(prev => [...prev, newReminder]);
        setLastAdded(`${task.title} at ${new Date(task.time).toLocaleString()}`);
        setShowModal(true);

        fetch(`${API_BASE}/api/reminders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newReminder)
        });
    };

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

    const pendingTasks = reminders.filter(r => r.status === 'pending');
    const completedTasks = reminders.filter(r => r.status === 'done');

    return (
        <div>
            <header style={{ marginBottom: '32px' }}>
                <h1 style={{ fontSize: '2rem', color: '#0f172a' }}>Reminders & Routine</h1>
                <div style={{ color: '#64748b', fontSize: '1.1rem', marginTop: '4px' }}>
                    Manage your daily tasks and medications.
                </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '400px 1fr', gap: '32px' }}>
                {/* Form Section */}
                <div>
                    <Scheduler onSchedule={handleSchedule} />
                </div>

                {/* List Section */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

                    {/* UPCOMING TASKS */}
                    <div className="glass-panel" style={{ height: 'fit-content' }}>
                        <h3 style={{ marginTop: 0, display: 'flex', gap: '10px', alignItems: 'center', color: '#0d9488' }}>
                            <Clock size={20} /> Upcoming Tasks
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
                            {pendingTasks.length === 0 && <p style={{ color: '#94a3b8' }}>No pending tasks.</p>}
                            {pendingTasks.map((r) => (
                                <div key={r.id} style={{
                                    padding: '16px', borderRadius: '12px', background: 'white',
                                    borderLeft: `4px solid ${r.type === 'medication' ? '#ef4444' : '#3b82f6'}`,
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                                    display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                                }}>
                                    <div>
                                        <div style={{ fontWeight: '600', color: '#1e293b' }}>{r.title}</div>
                                        <div style={{ fontSize: '0.85rem', color: '#64748b' }}>
                                            {new Date(r.time).toLocaleString()}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleMarkDone(r.id)}
                                        style={{
                                            background: '#f1f5f9', border: 'none', borderRadius: '8px',
                                            padding: '8px 12px', color: '#059669', cursor: 'pointer',
                                            display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.9rem', fontWeight: '500'
                                        }}
                                    >
                                        <CheckCircle size={18} /> Done
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* COMPLETED TASKS */}
                    {completedTasks.length > 0 && (
                        <div className="glass-panel" style={{ height: 'fit-content', opacity: 0.8 }}>
                            <h3 style={{ marginTop: 0, display: 'flex', gap: '10px', alignItems: 'center', color: '#64748b' }}>
                                <CheckCircle size={20} /> Completed Tasks
                            </h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
                                {completedTasks.map((r) => (
                                    <div key={r.id} style={{
                                        padding: '12px 16px', borderRadius: '12px', background: '#f8fafc',
                                        borderLeft: '4px solid #94a3b8',
                                        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                                    }}>
                                        <div>
                                            <div style={{ fontWeight: '500', color: '#64748b', textDecoration: 'line-through' }}>{r.title}</div>
                                            <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                                                {new Date(r.time).toLocaleTimeString()}
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleDelete(r.id)}
                                            style={{
                                                background: 'none', border: 'none', color: '#ef4444',
                                                cursor: 'pointer', padding: '8px'
                                            }}
                                            title="Delete completed task"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Success Modal */}
            <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Reminder Set! ✅">
                <div style={{ textAlign: 'center', padding: '10px 0' }}>
                    <div style={{ marginBottom: '16px', color: '#64748b' }}>
                        I will remind you to:
                    </div>
                    <div style={{ fontWeight: 'bold', fontSize: '1.1rem', color: '#0f172a', marginBottom: '24px' }}>
                        {lastAdded}
                    </div>
                    <button className="btn btn-primary" onClick={() => setShowModal(false)} style={{ width: '100%' }}>
                        Okay, got it
                    </button>
                </div>
            </Modal>
        </div>
    );
};

export default RemindersPage;
