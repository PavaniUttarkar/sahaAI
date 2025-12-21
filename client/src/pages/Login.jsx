import React from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const navigate = useNavigate();

    return (
        <div style={{
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)'
        }}>
            <div style={{
                background: 'white',
                padding: '40px',
                borderRadius: '24px',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
                maxWidth: '400px',
                width: '100%',
                textAlign: 'center'
            }}>
                <div style={{ width: '60px', height: '60px', background: '#0d9488', borderRadius: '16px', margin: '0 auto 20px auto' }}></div>
                <h1 style={{ marginBottom: '10px', color: '#0f172a' }}>Welcome Back</h1>
                <p style={{ color: '#64748b', marginBottom: '30px' }}>Who is using this device today?</p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <button
                        onClick={() => navigate('/dashboard')}
                        className="btn"
                        style={{
                            background: '#f0fdfa',
                            color: '#0d9488',
                            border: '2px solid #0d9488',
                            padding: '16px',
                            fontSize: '1.1rem',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px'
                        }}
                    >
                        <span>👵</span> Martha (Patient)
                    </button>

                    <button
                        onClick={() => navigate('/dashboard')}
                        className="btn"
                        style={{
                            background: 'white',
                            color: '#0f172a',
                            border: '2px solid #e2e8f0',
                            padding: '16px',
                            fontSize: '1.1rem',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px'
                        }}
                    >
                        <span>👩‍⚕️</span> Sarah (Caregiver)
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Login;
