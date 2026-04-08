import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const EmotionDashboard = ({ currentExpressions }) => {
    // Determine the dominant emotion
    let maxEmotion = 'neutral';
    let maxScore = 0;

    const baseEmotions = {
        happy: 0,
        sad: 0,
        angry: 0,
        surprised: 0,
        fear: 0,
        disgust: 0,
        neutral: 1,
    };

    const expressions = currentExpressions || baseEmotions;

    Object.entries(expressions).forEach(([emotion, score]) => {
        if (score > maxScore) {
            maxScore = score;
            maxEmotion = emotion;
        }
    });

    const getEmotionColor = (emotion) => {
        const colorVar = `--emotion-${emotion.toLowerCase()}`;
        return `var(${colorVar})`;
    };

    return (
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', height: '100%' }}>
            <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem' }}>Real-time Analysis</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                    Tracking the current detected facial expression confidence percentages.
                </p>
            </div>

            <AnimatePresence mode="popLayout">
                <motion.div
                    key={maxEmotion}
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0, position: 'absolute' }}
                    style={{
                        padding: '1.5rem',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'rgba(255,255,255,0.02)',
                        border: '1px solid var(--border)',
                        textAlign: 'center',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '0.5rem'
                    }}
                >
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textTransform: 'uppercase', letterSpacing: '2px' }}>
                        Primary Emotion
                    </span>
                    <h3 style={{ 
                        fontSize: '2.5rem', 
                        fontWeight: 700, 
                        color: getEmotionColor(maxEmotion),
                        textShadow: `0 0 20px ${getEmotionColor(maxEmotion)}40`,
                        textTransform: 'capitalize'
                    }}>
                        {maxEmotion}
                    </h3>
                </motion.div>
            </AnimatePresence>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: 'auto' }}>
                {Object.entries(expressions)
                    .sort(([, a], [, b]) => b - a)
                    .map(([emotion, score]) => (
                    <div key={emotion} className="progress-group">
                        <div className="progress-header">
                            <span style={{ textTransform: 'capitalize', color: 'var(--text-main)' }}>{emotion}</span>
                            <span style={{ color: 'var(--text-muted)' }}>{Math.round(score * 100)}%</span>
                        </div>
                        <div className="progress-track">
                            <motion.div 
                                className="progress-fill"
                                initial={{ width: 0 }}
                                animate={{ 
                                    width: `${score * 100}%`,
                                    backgroundColor: getEmotionColor(emotion)
                                }}
                                transition={{ type: 'spring', damping: 20, stiffness: 100 }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default EmotionDashboard;
