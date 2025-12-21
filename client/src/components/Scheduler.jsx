import React, { useState } from 'react';

const Scheduler = ({ onSchedule }) => {
    const [task, setTask] = useState('');
    const [time, setTime] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!task || !time) return;

        // Create timestamp
        const scheduledTime = new Date(time).getTime();
        if (isNaN(scheduledTime)) return;

        onSchedule({ title: task, time: scheduledTime, type: 'routine' });
        setTask('');
        setTime('');
    };

    return (
        <div className="glass-panel">
            <h3>📅 Schedule Activity</h3>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Activity Name</label>
                    <input
                        type="text"
                        value={task}
                        onChange={(e) => setTask(e.target.value)}
                        placeholder="e.g., Take heart medication"
                    />
                </div>
                <div>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500' }}>Time</label>
                    <input
                        type="datetime-local"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                    />
                </div>
                <button type="submit" className="btn btn-primary">Set Reminder</button>
            </form>
        </div>
    );
};

export default Scheduler;
