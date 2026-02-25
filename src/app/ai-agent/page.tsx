'use client';

import { useState, useRef, useEffect } from 'react';
import { useDataStore } from '@/lib/dataStore';
import { getCompanyStats, getTopSkills } from '@/lib/analytics';
import { Bot, User, Send, Sparkles } from 'lucide-react';
import styles from './page.module.css';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    content: string;
}

export default function AIAgentPage() {
    const jobs = useDataStore((state) => state.jobs);

    const [messages, setMessages] = useState<Message[]>([
        {
            id: 'welcome',
            role: 'assistant',
            content: "Hello! I'm your Talent Intelligence AI. I have real-time access to the live job feed, salary data, competitor metrics, and skill trends. How can I help you today?"
        }
    ]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const generateAIResponse = (query: string) => {
        const q = query.toLowerCase();
        const skills = getTopSkills(jobs);
        const topSkill = skills[0]?.name || 'Unknown';
        const companies = getCompanyStats(jobs);
        const topCompany = companies[0]?.name || 'Unknown';
        const activeJobs = jobs.filter(j => j.status === 'active').length;

        setTimeout(() => {
            let response = "I couldn't find specific insights for that query. Try asking about trending skills, competitor hiring, or next quarter recommendations.";

            if (q.includes('trending') || q.includes('skill')) {
                response = `Based on the latest data stream comprising ${activeJobs} active postings, **${topSkill}** is currently the most requested skill, showing a significant upward trend. We're also seeing rising demand in ${skills[1]?.name} and ${skills[2]?.name}.`;
            }
            else if (q.includes('competitor') || q.includes('hiring most')) {
                response = `**${topCompany}** is aggressively hiring right now with an intensity score higher than the rest of the cohort. They are particularly targeting ${companies[0]?.topRoles[0]} and ${companies[0]?.topRoles[1]} roles, posing a direct threat to your acquisition pipeline.`;
            }
            else if (q.includes('recommend') || q.includes('next quarter')) {
                response = `My recommendation for next quarter: Pivot your sourcing efforts towards ${skills[0]?.name} developers with a focus on remote hiring. Offering a 5% salary premium over the market average of $132k should yield a higher acceptance rate compared to current benchmarks.`;
            }

            setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: response }]);
            setIsTyping(false);
        }, 1200);
    };

    const handleSend = (text: string) => {
        if (!text.trim()) return;

        // Add user message
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', content: text }]);
        setInput('');
        setIsTyping(true);

        generateAIResponse(text);
    };

    const suggestions = [
        "Which skills are trending up?",
        "Which competitor is hiring the most?",
        "What roles should we hire for next quarter?"
    ];

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Sparkles className="text-gradient-primary" />
                        AI Recruitment Analyst
                    </h1>
                    <p className={styles.subtitle}>Natural-language queries powered by real-time talent data.</p>
                </div>
            </div>

            <div className={styles.chatContainer}>
                <div className={styles.messagesArea}>
                    {messages.map(msg => (
                        <div key={msg.id} className={`${styles.message} ${msg.role === 'user' ? styles.userMessage : styles.aiMessage}`}>
                            <div className={`${styles.avatar} ${msg.role === 'user' ? styles.userAvatar : styles.aiAvatar}`}>
                                {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
                            </div>
                            <div className={`${styles.bubble} ${msg.role === 'user' ? styles.userBubble : styles.aiBubble}`}>
                                {/* Simple bold parser for UI polish */}
                                {msg.content.split('**').map((part, i) => i % 2 === 1 ? <strong key={i}>{part}</strong> : part)}
                            </div>
                        </div>
                    ))}
                    {isTyping && (
                        <div className={`${styles.message} ${styles.aiMessage}`}>
                            <div className={`${styles.avatar} ${styles.aiAvatar}`}>
                                <Bot size={20} />
                            </div>
                            <div className={`${styles.bubble} ${styles.aiBubble}`} style={{ display: 'flex', gap: '4px', alignItems: 'center', height: '44px' }}>
                                <div style={{ width: '6px', height: '6px', background: 'var(--accent)', borderRadius: '50%', animation: 'pulse 1s infinite' }} />
                                <div style={{ width: '6px', height: '6px', background: 'var(--accent)', borderRadius: '50%', animation: 'pulse 1s infinite 0.2s' }} />
                                <div style={{ width: '6px', height: '6px', background: 'var(--accent)', borderRadius: '50%', animation: 'pulse 1s infinite 0.4s' }} />
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <div className={styles.inputArea}>
                    <div className={styles.suggestions}>
                        {suggestions.map(s => (
                            <button key={s} className={styles.suggestionBadge} onClick={() => handleSend(s)}>
                                {s}
                            </button>
                        ))}
                    </div>
                    <div className={styles.inputRow}>
                        <input
                            type="text"
                            className={styles.input}
                            placeholder="Ask the AI data analyst..."
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && handleSend(input)}
                        />
                        <button
                            className={styles.sendButton}
                            disabled={!input.trim() || isTyping}
                            onClick={() => handleSend(input)}
                        >
                            <Send size={20} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
