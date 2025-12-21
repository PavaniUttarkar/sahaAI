import React, { useState, useEffect, useRef } from 'react';

const Chatbox = ({ messages, onSendMessage, isListening }) => {
    const [inputObj, setInputObj] = useState('');
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = () => {
        if (!inputObj.trim()) return;
        onSendMessage(inputObj);
        setInputObj('');
    };

    return (
        <div className="glass-panel" style={{ height: '500px', display: 'flex', flexDirection: 'column' }}>
            <div style={{ flex: 1, overflowY: 'auto', marginBottom: '1rem', paddingRight: '10px' }}>
                {messages.map((msg, idx) => (
                    <div key={idx} style={{
                        display: 'flex',
                        justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                        marginBottom: '10px'
                    }}>
                        <div style={{
                            maxWidth: '70%',
                            padding: '12px 16px',
                            borderRadius: '12px',
                            background: msg.sender === 'user' ? 'var(--primary-color)' : 'white',
                            color: msg.sender === 'user' ? 'white' : 'var(--text-main)',
                            boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
                        }}>
                            <strong>{msg.sender === 'user' ? 'You' : 'CCSA Assistant'}</strong>
                            <div style={{ marginTop: '4px' }}>{msg.text}</div>
                            <small style={{ opacity: 0.7, fontSize: '0.7em' }}>{msg.time}</small>
                        </div>
                    </div>
                ))}
                <div ref={bottomRef} />
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
                <input
                    type="text"
                    value={inputObj}
                    onChange={(e) => setInputObj(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder={isListening ? "Listening..." : "Type a message..."}
                    disabled={isListening}
                />
                <button className="btn btn-primary" onClick={handleSend}>Send</button>
            </div>
        </div>
    );
};

export default Chatbox;
