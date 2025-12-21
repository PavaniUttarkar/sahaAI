import React, { useState, useEffect } from 'react';
import { User, Bot, Languages, BrainCircuit, Shield, Lock, Save, Camera, Edit2, CheckCircle, AlertCircle } from 'lucide-react';
import { Bell, Activity } from 'lucide-react';
import { API_BASE } from '../config';

const ProfileSettings = () => {
    const [activeTab, setActiveTab] = useState('profile');
    const [notification, setNotification] = useState(null);
    const [isDirty, setIsDirty] = useState(false);
    const [settings, setSettings] = useState({
        profile: {
            fullName: 'Martha Miller',
            nickname: 'Martha',
            emergencyContacts: [
                { name: '', phone: '' },
                { name: '', phone: '' }
            ],
            language: 'English (US)',
            dialect: 'None'
        },
        cognitive: {
            fallDetection: true,
            wandering: true,
            distressVoice: true,
            missedMedication: true,
            morningWakeUp: true
        }
    });

    const languageMap = {
        'English (US)': 'en',
        'Spanish (ES)': 'es',
        'French (FR)': 'fr',
        'Hindi': 'hi',
        'Telugu': 'te',
        'Tamil': 'ta',
        'Malayalam': 'ml',
        'Kannada': 'kn',
        'Marathi': 'mr',
        'Gujarati': 'gu',
        'Punjabi': 'pa',
        'Bengali': 'bn'
    };

    const fetchSettings = () => {
        fetch(`${API_BASE}/api/settings`)
            .then(res => res.json())
            .then(data => {
                setSettings(data);
                // Apply translation on load if needed
                if (data.profile.language) {
                    applyTranslation(languageMap[data.profile.language]);
                }
            })
            .catch(err => console.error('Error fetching settings:', err));
    };

    useEffect(() => {
        fetchSettings();
    }, []);

    const showNotification = (message, type = 'success') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 3000);
    };

    const applyTranslation = (langCode) => {
        if (!langCode) return;

        // Helper to set the Google Translate cookie
        const setTranslateCookie = (code) => {
            document.cookie = `googtrans=/en/${code}; path=/`;
            document.cookie = `googtrans=/en/${code}; path=/; domain=${window.location.hostname}`;
        };

        const triggerCombo = () => {
            const select = document.querySelector('.goog-te-combo');
            if (select) {
                select.value = langCode;
                select.dispatchEvent(new Event('change'));
                return true;
            }
            return false;
        };

        // Try triggering the combo box with polling
        let attempts = 0;
        const interval = setInterval(() => {
            attempts++;
            const success = triggerCombo();
            if (success || attempts > 20) {
                clearInterval(interval);
                // Even if combo not found, setting cookie helps on next reload
                setTranslateCookie(langCode);
                if (!success && attempts > 20) {
                    console.warn('Google Translate combo not found after 10s');
                }
            }
        }, 500);
    };

    const handleSave = () => {
        fetch(`${API_BASE}/api/settings`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(settings)
        })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    showNotification('Settings saved successfully!');
                    setIsDirty(false);
                    applyTranslation(languageMap[settings.profile.language]);
                }
            })
            .catch(err => {
                console.error('Error saving settings:', err);
                showNotification('Failed to save settings', 'error');
            });
    };

    const updateProfile = (field, value) => {
        setSettings(prev => ({
            ...prev,
            profile: { ...prev.profile, [field]: value }
        }));
        setIsDirty(true);
    };

    const updateCognitive = (field, value) => {
        setSettings(prev => ({
            ...prev,
            cognitive: { ...prev.cognitive, [field]: value }
        }));
        setIsDirty(true);
    };

    return (
        <div style={{ display: 'flex', gap: '2rem', height: 'calc(100vh - 4rem)', overflow: 'hidden' }}>
            {/* Settings Sidebar */}
            <aside style={{ width: '250px', flexShrink: 0 }}>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Settings</h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.875rem' }}>Manage preferences & agent</p>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <SettingsNavItem icon={User} label="My Profile" isActive={activeTab === 'profile'} onClick={() => setActiveTab('profile')} />
                    <SettingsNavItem icon={BrainCircuit} label="Cognitive Support" isActive={activeTab === 'cognitive'} onClick={() => setActiveTab('cognitive')} />
                    <SettingsNavItem icon={Bot} label="Agent Persona" isActive={activeTab === 'persona'} onClick={() => setActiveTab('persona')} />
                    <SettingsNavItem icon={Languages} label="Language & Region" isActive={activeTab === 'language'} onClick={() => setActiveTab('language')} />
                    <SettingsNavItem icon={Lock} label="Privacy" isActive={activeTab === 'privacy'} onClick={() => setActiveTab('privacy')} />
                </nav>
            </aside>

            {/* Main Content Area */}
            <main style={{ flex: 1, overflowY: 'auto', paddingRight: '1rem', position: 'relative' }}>
                {notification && (
                    <div style={{
                        position: 'fixed', top: '24px', left: '50%', transform: 'translateX(-50%)',
                        backgroundColor: notification.type === 'success' ? '#ECFDF5' : '#FEF2F2',
                        color: notification.type === 'success' ? '#065F46' : '#991B1B',
                        padding: '0.75rem 1.5rem', borderRadius: '2rem',
                        border: `1px solid ${notification.type === 'success' ? '#6EE7B7' : '#FECACA'}`,
                        display: 'flex', alignItems: 'center', gap: '0.5rem',
                        boxShadow: 'var(--shadow)', zIndex: 100
                    }}>
                        {notification.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                        {notification.message}
                    </div>
                )}

                {activeTab === 'profile' && <MyProfileTab data={settings.profile} onChange={updateProfile} />}
                {activeTab === 'cognitive' && <CognitiveSupportTab data={settings.cognitive} onChange={updateCognitive} />}
                {activeTab === 'persona' && <PlaceholderTab title="Agent Persona" />}
                {activeTab === 'language' && <PlaceholderTab title="Language & Region" />}
                {activeTab === 'privacy' && <PlaceholderTab title="Privacy Settings" />}

                {/* Unified Save Footer */}
                {(activeTab === 'profile' || activeTab === 'cognitive') && (
                    <div style={{
                        position: 'fixed', bottom: 0, left: '260px', right: 0,
                        backgroundColor: 'white', padding: '1.25rem 3rem',
                        borderTop: '1px solid #e2e8f0',
                        display: 'flex', justifyContent: 'flex-end', gap: '1rem',
                        zIndex: 50,
                        boxShadow: '0 -4px 6px -1px rgba(0,0,0,0.05)'
                    }}>
                        <button
                            onClick={() => { fetchSettings(); setIsDirty(false); }}
                            disabled={!isDirty}
                            style={{
                                padding: '0.75rem 1.5rem', borderRadius: '0.75rem', border: '1px solid #e2e8f0',
                                background: 'transparent', cursor: isDirty ? 'pointer' : 'not-allowed',
                                color: '#64748b', fontWeight: '600',
                                opacity: isDirty ? 1 : 0.5
                            }}>
                            Discard Changes
                        </button>
                        <button
                            onClick={handleSave}
                            style={{
                                padding: '0.75rem 1.5rem', borderRadius: '0.75rem', border: 'none',
                                backgroundColor: '#0d9488', color: 'white', fontWeight: '600',
                                display: 'flex', alignItems: 'center', gap: '0.6rem',
                                cursor: 'pointer',
                                transition: 'all 0.2s',
                                boxShadow: '0 4px 14px 0 rgba(13, 148, 136, 0.3)'
                            }}>
                            <Save size={18} /> Save Changes
                        </button>
                    </div>
                )}
            </main>
        </div>
    );
};

const SettingsNavItem = ({ icon: Icon, label, isActive, onClick }) => (
    <button
        onClick={onClick}
        style={{
            display: 'flex', alignItems: 'center', gap: '0.75rem',
            padding: '0.75rem 1rem',
            backgroundColor: isActive ? '#f0fdfa' : 'transparent',
            color: isActive ? '#0d9488' : '#64748b',
            border: 'none', borderRadius: '0.75rem',
            fontWeight: isActive ? 600 : 500,
            textAlign: 'left', cursor: 'pointer',
            transition: 'all 0.2s'
        }}
    >
        <Icon size={20} />
        {label}
    </button>
);

const MyProfileTab = ({ data, onChange }) => {
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem', paddingBottom: '6rem' }}>
            {/* Header / Avatar Card */}
            <div className="glass-panel" style={{
                background: 'white', padding: '2rem', borderRadius: '1.5rem',
                display: 'flex', alignItems: 'center', gap: '2rem', border: '1px solid #e2e8f0'
            }}>
                <div style={{ position: 'relative' }}>
                    <img
                        src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${data.fullName}`}
                        alt="Profile"
                        style={{ width: '100px', height: '100px', borderRadius: '50%', backgroundColor: '#f1f5f9' }}
                    />
                    <button style={{
                        position: 'absolute', bottom: 0, right: 0,
                        backgroundColor: '#0d9488', color: 'white',
                        borderRadius: '50%', width: '32px', height: '32px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        cursor: 'pointer', border: '2px solid white'
                    }}>
                        <Edit2 size={14} />
                    </button>
                </div>
                <div>
                    <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem', color: '#0f172a' }}>{data.fullName}</h1>
                    <p style={{ color: '#64748b', marginBottom: '1rem' }}>Managing personal details & caregiver access</p>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <Badge label="Active" color="green" icon={CheckCircle} />
                        <Badge label="Premium Plan" color="blue" icon={Shield} />
                    </div>
                </div>
            </div>

            {/* Personal Details Form */}
            <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#0f172a' }}>
                    <User size={22} color="#0d9488" /> Personal Details
                </h3>
                <div className="glass-panel" style={{ background: 'white', padding: '2rem', borderRadius: '1.5rem', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                        <InputGroup label="Full Name" name="fullName" value={data.fullName} onChange={(e) => onChange('fullName', e.target.value)} />
                        <InputGroup label="Nickname (What Agent calls you)" name="nickname" value={data.nickname} onChange={(e) => onChange('nickname', e.target.value)} />
                    </div>

                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '1rem', fontWeight: '600', color: '#475569', fontSize: '0.9rem' }}>Emergency Contacts (Up to 2)</label>

                        {/* Emergency Contact 1 */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                            <input
                                type="text"
                                placeholder="Contact 1 Name"
                                value={(data.emergencyContacts && data.emergencyContacts[0]?.name) || ''}
                                onChange={(e) => {
                                    const contacts = data.emergencyContacts || [{ name: '', phone: '' }, { name: '', phone: '' }];
                                    const updated = [...contacts];
                                    updated[0] = { ...updated[0], name: e.target.value };
                                    onChange('emergencyContacts', updated);
                                }}
                                style={{
                                    padding: '0.875rem 1.25rem', borderRadius: '0.875rem',
                                    border: '1px solid #e2e8f0', fontSize: '1rem',
                                    outline: 'none', backgroundColor: '#f8fafc', color: '#1e293b'
                                }}
                            />
                            <input
                                type="tel"
                                placeholder="Contact 1 Phone"
                                value={(data.emergencyContacts && data.emergencyContacts[0]?.phone) || ''}
                                onChange={(e) => {
                                    const contacts = data.emergencyContacts || [{ name: '', phone: '' }, { name: '', phone: '' }];
                                    const updated = [...contacts];
                                    updated[0] = { ...updated[0], phone: e.target.value };
                                    onChange('emergencyContacts', updated);
                                }}
                                style={{
                                    padding: '0.875rem 1.25rem', borderRadius: '0.875rem',
                                    border: '1px solid #e2e8f0', fontSize: '1rem',
                                    outline: 'none', backgroundColor: '#f8fafc', color: '#1e293b'
                                }}
                            />
                        </div>

                        {/* Emergency Contact 2 */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                            <input
                                type="text"
                                placeholder="Contact 2 Name"
                                value={(data.emergencyContacts && data.emergencyContacts[1]?.name) || ''}
                                onChange={(e) => {
                                    const contacts = data.emergencyContacts || [{ name: '', phone: '' }, { name: '', phone: '' }];
                                    const updated = [...contacts];
                                    updated[1] = { ...updated[1], name: e.target.value };
                                    onChange('emergencyContacts', updated);
                                }}
                                style={{
                                    padding: '0.875rem 1.25rem', borderRadius: '0.875rem',
                                    border: '1px solid #e2e8f0', fontSize: '1rem',
                                    outline: 'none', backgroundColor: '#f8fafc', color: '#1e293b'
                                }}
                            />
                            <input
                                type="tel"
                                placeholder="Contact 2 Phone"
                                value={(data.emergencyContacts && data.emergencyContacts[1]?.phone) || ''}
                                onChange={(e) => {
                                    const contacts = data.emergencyContacts || [{ name: '', phone: '' }, { name: '', phone: '' }];
                                    const updated = [...contacts];
                                    updated[1] = { ...updated[1], phone: e.target.value };
                                    onChange('emergencyContacts', updated);
                                }}
                                style={{
                                    padding: '0.875rem 1.25rem', borderRadius: '0.875rem',
                                    border: '1px solid #e2e8f0', fontSize: '1rem',
                                    outline: 'none', backgroundColor: '#f8fafc', color: '#1e293b'
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Language Preferences */}
            <div>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.6rem', color: '#0f172a' }}>
                    <Languages size={22} color="#0d9488" /> Language Preferences
                </h3>
                <div className="glass-panel" style={{ background: 'white', padding: '2rem', borderRadius: '1.5rem', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                        <SelectGroup
                            label="Primary Language"
                            name="language"
                            value={data.language}
                            options={['English (US)', 'Spanish (ES)', 'French (FR)', 'Hindi', 'Telugu', 'Tamil', 'Malayalam', 'Kannada', 'Marathi', 'Gujarati', 'Punjabi', 'Bengali']}
                            onChange={(e) => onChange('language', e.target.value)}
                        />
                        <SelectGroup
                            label="Secondary Dialect (Optional)"
                            name="dialect"
                            value={data.dialect}
                            options={['None', 'Southern US', 'British English']}
                            onChange={(e) => onChange('dialect', e.target.value)}
                        />
                    </div>
                    <p style={{ marginTop: '1.25rem', fontSize: '0.9rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Bot size={16} /> The agent will translate in this language.
                    </p>
                </div>
            </div>
        </div>
    );
};

const CognitiveSupportTab = ({ data, onChange }) => {
    const toggle = (field) => onChange(field, !data[field]);

    return (
        <div style={{ maxWidth: '900px', paddingBottom: '6rem' }}>
            <header style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '2rem', marginBottom: '0.6rem', color: '#0f172a' }}>Cognitive Support Settings</h1>
                <p style={{ color: '#64748b', fontSize: '1.1rem' }}>Manage safety alerts and routine monitoring for peace of mind.</p>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
                <div className="glass-panel" style={{ background: 'white', borderRadius: '1.5rem', overflow: 'hidden', border: '1px solid #e2e8f0', padding: 0 }}>
                    <div style={{
                        padding: '1.5rem 2rem', backgroundColor: '#fef2f2', borderBottom: '1px solid #fecaca',
                        display: 'flex', alignItems: 'center', gap: '1.25rem'
                    }}>
                        <Shield color="#dc2626" size={28} />
                        <div>
                            <h2 style={{ fontSize: '1.25rem', color: '#991b1b', margin: 0 }}>Emergency Alerts</h2>
                            <span style={{ fontSize: '0.7rem', fontWeight: '800', backgroundColor: '#fecaca', color: '#991b1b', padding: '2px 8px', borderRadius: '4px', textTransform: 'uppercase' }}>High Priority</span>
                        </div>
                    </div>

                    <div style={{ padding: '2rem' }}>
                        <ToggleItem label="Fall Detection" description="Immediate alert to emergency contacts upon impact" checked={data.fallDetection} onChange={() => toggle('fallDetection')} />
                        <div style={{ height: '1px', backgroundColor: '#f1f5f9', margin: '1.5rem 0' }}></div>
                        <ToggleItem label="Wandering Alerts" description="Notify caregiver if Martha leaves the safe zone" checked={data.wandering} onChange={() => toggle('wandering')} />
                        <div style={{ height: '1px', backgroundColor: '#f1f5f9', margin: '1.5rem 0' }}></div>
                        <ToggleItem label="Voice distress monitoring" description="AI listens for keywords like 'Help' or 'Stop'" checked={data.distressVoice} onChange={() => toggle('distressVoice')} />
                    </div>
                </div>

                <div className="glass-panel" style={{ background: 'white', borderRadius: '1.5rem', padding: '2rem', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                        <Activity color="#2563eb" size={28} />
                        <h2 style={{ fontSize: '1.25rem', color: '#0f172a', margin: 0 }}>Health & Routine</h2>
                    </div>
                    <ToggleItem label="Missed Medication" description="Notify family if medication isn't marked as taken after 30 mins" checked={data.missedMedication} onChange={() => toggle('missedMedication')} color="blue" />
                    <div style={{ height: '1px', backgroundColor: '#f1f5f9', margin: '1.5rem 0' }}></div>
                    <ToggleItem label="Activity Check-in" description="Morning alerts if no motion detected by 9:30 AM" checked={data.morningWakeUp} onChange={() => toggle('morningWakeUp')} color="blue" />
                </div>
            </div>
        </div>
    );
};

const PlaceholderTab = ({ title }) => (
    <div style={{ padding: '4rem 2rem', textAlign: 'center', color: '#64748b' }}>
        <Bot size={48} style={{ marginBottom: '1.5rem', opacity: 0.3 }} />
        <h2 style={{ color: '#0f172a' }}>{title}</h2>
        <p>This personalization feature is arriving in the next update.</p>
    </div>
);

const Badge = ({ label, color, icon: Icon }) => {
    const isGreen = color === 'green';
    return (
        <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
            padding: '0.3rem 0.8rem', borderRadius: '99px', fontSize: '0.8rem', fontWeight: '700',
            backgroundColor: isGreen ? '#dcfce7' : '#dbeafe', color: isGreen ? '#166534' : '#1e40af',
            border: `1px solid ${isGreen ? '#bbf7d0' : '#bfdbfe'}`
        }}>
            {Icon && <Icon size={14} />} {label}
        </span>
    );
};

const InputGroup = ({ label, name, value, onChange }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
        <label style={{ fontWeight: '600', color: '#475569', fontSize: '0.9rem' }}>{label}</label>
        <input
            type="text"
            name={name}
            value={value}
            onChange={onChange}
            style={{
                padding: '0.875rem 1.25rem', borderRadius: '0.875rem',
                border: '1px solid #e2e8f0', fontSize: '1rem',
                outline: 'none', backgroundColor: '#f8fafc',
                fontWeight: '500', color: '#1e293b',
                transition: 'border-color 0.2s'
            }}
        />
    </div>
);

const SelectGroup = ({ label, name, value, options, onChange }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
        <label style={{ fontWeight: '600', color: '#475569', fontSize: '0.9rem' }}>{label}</label>
        <div style={{ position: 'relative' }}>
            <select
                name={name}
                value={value}
                onChange={onChange}
                style={{
                    width: '100%',
                    padding: '0.875rem 1.25rem', borderRadius: '0.875rem',
                    border: '1px solid #e2e8f0', fontSize: '1rem',
                    outline: 'none', backgroundColor: '#f8fafc',
                    fontWeight: '500', color: '#1e293b',
                    appearance: 'none', cursor: 'pointer'
                }}
            >
                {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
            </select>
            <div style={{ position: 'absolute', right: '1.25rem', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: '#64748b' }}>
                <Edit2 size={16} />
            </div>
        </div>
    </div>
);

const ToggleItem = ({ label, description, checked, onChange, color = 'red' }) => {
    return (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ flex: 1 }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.3rem', color: '#0f172a' }}>{label}</h3>
                <p style={{ fontSize: '0.95rem', color: '#64748b', margin: 0, lineHeight: '1.5' }}>{description}</p>
            </div>
            <div
                onClick={onChange}
                style={{
                    width: '56px', height: '32px',
                    backgroundColor: checked ? (color === 'red' ? '#ef4444' : '#3b82f6') : '#e2e8f0',
                    borderRadius: '99px',
                    position: 'relative',
                    cursor: 'pointer',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    flexShrink: 0,
                    marginLeft: '2rem'
                }}
            >
                <div style={{
                    width: '24px', height: '24px',
                    backgroundColor: 'white',
                    borderRadius: '50%',
                    position: 'absolute',
                    top: '4px',
                    left: checked ? '28px' : '4px',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }} />
            </div>
        </div>
    )
}

export default ProfileSettings;
