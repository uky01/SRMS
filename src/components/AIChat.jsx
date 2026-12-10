// AI 聊天机器人浮窗：右下角悬浮按钮，点击展开聊天面板
// 后端 /api/ai/chat 提供 FAQ 回答（特惠、饮食信息、营业时间等）
import React, { useRef, useState, useEffect } from 'react';
import { apiFetch } from '../services/api.js';

const styles = {
    red: '#C92B39',
    yellow: '#FFC72C',
    fab: {
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        width: '60px',
        height: '60px',
        borderRadius: '50%',
        background: '#C92B39',
        border: '3px solid #FFC72C',
        color: '#fff',
        fontSize: '26px',
        boxShadow: '0 6px 20px rgba(0,0,0,0.25)',
        cursor: 'pointer',
        zIndex: 1050,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
    },
    panel: {
        position: 'fixed',
        bottom: '96px',
        right: '24px',
        width: '340px',
        maxWidth: 'calc(100vw - 32px)',
        height: '460px',
        maxHeight: 'calc(100vh - 140px)',
        background: '#fff',
        borderRadius: '16px',
        boxShadow: '0 12px 40px rgba(0,0,0,0.3)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        zIndex: 1051
    }
};

const QUICK_QUESTIONS = ["Today's deals?", "Vegetarian options", "What's popular?", "Opening hours?"];

export default function AIChat() {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState([
        { from: 'bot', text: "Hi! 👋 I'm the Jollibee assistant. Ask me about deals, menu items, dietary info, or reservations!" }
    ]);
    const [input, setInput] = useState('');
    const [typing, setTyping] = useState(false);
    const bottomRef = useRef(null);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, open]);

    async function send(text) {
        const msg = (text || input).trim();
        if (!msg || typing) return;

        setInput('');
        setMessages(prev => [...prev, { from: 'me', text: msg }]);
        setTyping(true);

        try {
            const data = await apiFetch('/ai/chat', {
                method: 'POST',
                body: JSON.stringify({ message: msg })
            });
            setMessages(prev => [...prev, { from: 'bot', text: data.reply }]);
        } catch {
            setMessages(prev => [...prev, { from: 'bot', text: 'Sorry, I am having trouble connecting. Please try again later.' }]);
        } finally {
            setTyping(false);
        }
    }

    return (
        <>
            <button style={styles.fab} onClick={() => setOpen(o => !o)} title="Jollibee AI Assistant">
                {open ? '✕' : '🐝'}
            </button>

            {open && (
                <div style={styles.panel}>
                    {/* 头部 */}
                    <div className="p-3 text-white" style={{ background: styles.red }}>
                        <div className="fw-bold">Jollibee Assistant 🤖</div>
                        <div style={{ fontSize: '12px', opacity: 0.85 }}>AI FAQ · deals · dietary info</div>
                    </div>

                    {/* 消息区 */}
                    <div className="flex-grow-1 p-3 overflow-auto" style={{ background: '#FAF7F2' }}>
                        {messages.map((m, i) => (
                            <div key={i} className={`d-flex mb-2 ${m.from === 'me' ? 'justify-content-end' : ''}`}>
                                <div className="px-3 py-2" style={{
                                    maxWidth: '80%',
                                    borderRadius: '14px',
                                    fontSize: '13px',
                                    background: m.from === 'me' ? styles.yellow : '#fff',
                                    color: '#222',
                                    border: m.from === 'me' ? 'none' : '1px solid #eee'
                                }}>
                                    {m.text}
                                </div>
                            </div>
                        ))}
                        {typing && (
                            <div className="text-muted px-3" style={{ fontSize: '12px' }}>assistant is typing...</div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* 快捷问题 */}
                    <div className="d-flex gap-1 px-2 pb-1 flex-wrap" style={{ background: '#FAF7F2' }}>
                        {QUICK_QUESTIONS.map(q => (
                            <button key={q} className="btn btn-sm rounded-pill border"
                                style={{ fontSize: '11px' }} onClick={() => send(q)}>
                                {q}
                            </button>
                        ))}
                    </div>

                    {/* 输入区 */}
                    <div className="d-flex p-2 border-top gap-2">
                        <input
                            className="form-control form-control-sm"
                            placeholder="Type a question..."
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && send()}
                        />
                        <button className="btn btn-sm rounded-pill px-3 fw-bold"
                            style={{ background: styles.red, color: '#fff' }}
                            onClick={() => send()}>
                            Send
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}