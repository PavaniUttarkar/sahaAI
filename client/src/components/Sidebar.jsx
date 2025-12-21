import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Book, Settings, Phone, Bell, User } from 'lucide-react';

const Sidebar = () => {
    const linkStyle = ({ isActive }) => ({
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 16px',
        borderRadius: '12px',
        textDecoration: 'none',
        color: isActive ? '#0d9488' : '#64748b',
        background: isActive ? '#f0fdfa' : 'transparent',
        fontWeight: isActive ? '600' : '500',
        marginBottom: '8px',
        transition: 'all 0.2s'
    });

    return (
        <div style={{
            width: '260px',
            background: 'white',
            height: '100vh',
            padding: '24px',
            borderRight: '1px solid #e2e8f0',
            position: 'fixed',
            left: 0,
            top: 0
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '40px' }}>
                <div style={{ width: '32px', height: '32px', background: '#0d9488', borderRadius: '8px' }}></div>
                <h2 style={{ fontSize: '1.2rem', color: '#1e293b' }}>Cognitive Support</h2>
            </div>

            <nav>
                <NavLink to="/dashboard" style={linkStyle}><Home size={20} /> Dashboard</NavLink>
                <NavLink to="/journal" style={linkStyle}><Book size={20} /> Journal</NavLink>
                <NavLink to="/caregivers" style={linkStyle}><User size={20} /> Caregivers</NavLink>
                <NavLink to="/settings" style={linkStyle}><Settings size={20} /> Settings</NavLink>
            </nav>

            <div style={{ marginTop: 'auto', paddingTop: '40px' }}>
                <NavLink to="/settings" style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div style={{ padding: '16px', background: '#f8fafc', borderRadius: '12px', display: 'flex', gap: '12px', alignItems: 'center', cursor: 'pointer', transition: 'background 0.2s' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#cbd5e1' }}></div>
                        <div>
                            <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>Martha Miller</div>
                            <div style={{ fontSize: '0.8rem', color: '#64748b' }}>Premium Member</div>
                        </div>
                    </div>
                </NavLink>
            </div>
        </div>
    );
};

export default Sidebar;
