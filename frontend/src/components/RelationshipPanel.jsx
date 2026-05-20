import { motion } from 'framer-motion';

/**
 * RelationshipPanel Component
 * Displays relationship strength scores and compatibility indices.
 */

const SCORE_CONFIG = {
    message_balance: {
        label: 'Message Balance',
        icon: '⚖️',
        description: 'How evenly distributed messages are between participants',
        color: '#00f0ff',
    },
    emoji_warmth: {
        label: 'Emoji Warmth',
        icon: '💛',
        description: 'Emotional warmth expressed through emoji usage',
        color: '#ec4899',
    },
    consistency: {
        label: 'Chat Consistency',
        icon: '📅',
        description: 'How regularly conversations happen over time',
        color: '#a855f7',
    },
    response_engagement: {
        label: 'Response Engagement',
        icon: '⚡',
        description: 'How quickly and actively participants respond',
        color: '#22c55e',
    },
    overall_strength: {
        label: 'Overall Strength',
        icon: '💪',
        description: 'Combined relationship strength score',
        color: '#f97316',
    },
};

function ScoreRing({ value, color, size = 120, strokeWidth = 8 }) {
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (value / 100) * circumference;

    return (
        <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="-rotate-90">
                {/* Background circle */}
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke="rgba(255,255,255,0.05)"
                    strokeWidth={strokeWidth}
                />
                {/* Progress circle */}
                <motion.circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={color}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 1.5, ease: 'easeOut' }}
                    style={{ filter: `drop-shadow(0 0 6px ${color}40)` }}
                />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-xl font-bold" style={{ color }}>
                    {Math.round(value)}
                </span>
            </div>
        </div>
    );
}

export default function RelationshipPanel({ relationship }) {
    if (!relationship || relationship.error) {
        return (
            <div className="glass-card p-8 text-center">
                <p className="text-[var(--color-dark-100)]">
                    {relationship?.error || 'Need at least 2 participants for relationship analysis'}
                </p>
            </div>
        );
    }

    const scores = relationship.scores || {};
    const overallScore = scores.overall_strength || 0;

    // Determine relationship label
    let relationshipLabel = 'Developing';
    let labelColor = '#eab308';
    if (overallScore >= 80) { relationshipLabel = 'Exceptional'; labelColor = '#22c55e'; }
    else if (overallScore >= 60) { relationshipLabel = 'Strong'; labelColor = '#00f0ff'; }
    else if (overallScore >= 40) { relationshipLabel = 'Good'; labelColor = '#a855f7'; }
    else if (overallScore >= 20) { relationshipLabel = 'Growing'; labelColor = '#f97316'; }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
        >
            {/* Overall Score Hero */}
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="glass-card p-8 text-center"
            >
                <h4 className="text-lg font-semibold mb-6 gradient-text">
                    💪 Relationship Strength Index
                </h4>

                <div className="flex justify-center mb-4">
                    <ScoreRing value={overallScore} color={labelColor} size={160} strokeWidth={10} />
                </div>

                <div className="text-2xl font-bold mb-1" style={{ color: labelColor }}>
                    {relationshipLabel}
                </div>
                <p className="text-sm text-[var(--color-dark-100)]">
                    Between {relationship.participants?.join(' & ')}
                </p>
                <p className="text-xs text-[var(--color-dark-200)] mt-2">
                    {relationship.analysis_period?.start} → {relationship.analysis_period?.end}
                </p>
            </motion.div>

            {/* Individual Score Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(scores)
                    .filter(([key]) => key !== 'overall_strength')
                    .map(([key, value], i) => {
                        const config = SCORE_CONFIG[key] || {
                            label: key, icon: '📊', description: '', color: '#64748b'
                        };

                        return (
                            <motion.div
                                key={key}
                                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.3 + i * 0.1 }}
                                className="glass-card p-5"
                            >
                                <div className="flex items-center gap-4">
                                    <ScoreRing value={value} color={config.color} size={80} strokeWidth={6} />
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className="text-xl">{config.icon}</span>
                                            <span className="font-semibold text-white">{config.label}</span>
                                        </div>
                                        <p className="text-xs text-[var(--color-dark-100)] leading-relaxed">
                                            {config.description}
                                        </p>
                                        <div className="mt-2 progress-bar">
                                            <motion.div
                                                className="progress-bar-fill"
                                                style={{ background: config.color }}
                                                initial={{ width: '0%' }}
                                                animate={{ width: `${value}%` }}
                                                transition={{ duration: 1, delay: 0.5 + i * 0.1 }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
            </div>

            {/* Fun Insights */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="glass-card p-6"
            >
                <h4 className="text-md font-semibold mb-4 text-white">
                    🔮 AI Insights
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {scores.message_balance > 70 && (
                        <InsightCard
                            icon="⚖️"
                            text="Great balance! Both participants contribute equally to conversations."
                            color="#22c55e"
                        />
                    )}
                    {scores.message_balance <= 70 && (
                        <InsightCard
                            icon="📝"
                            text="One participant sends significantly more messages than the other."
                            color="#eab308"
                        />
                    )}
                    {scores.emoji_warmth > 50 && (
                        <InsightCard
                            icon="💕"
                            text="High emotional expressiveness! Lots of emojis indicate warmth."
                            color="#ec4899"
                        />
                    )}
                    {scores.consistency > 60 && (
                        <InsightCard
                            icon="📅"
                            text="Consistent chatting pattern shows strong communication habits."
                            color="#a855f7"
                        />
                    )}
                    {scores.response_engagement > 70 && (
                        <InsightCard
                            icon="⚡"
                            text="Quick responses indicate high engagement and interest."
                            color="#00f0ff"
                        />
                    )}
                    {overallScore >= 70 && (
                        <InsightCard
                            icon="🌟"
                            text="Strong bond! This conversation shows healthy communication patterns."
                            color="#f97316"
                        />
                    )}
                </div>
            </motion.div>
        </motion.div>
    );
}

function InsightCard({ icon, text, color }) {
    return (
        <div
            className="flex items-start gap-3 p-3 rounded-lg"
            style={{ background: `${color}08`, borderLeft: `3px solid ${color}` }}
        >
            <span className="text-xl shrink-0">{icon}</span>
            <p className="text-sm text-gray-300">{text}</p>
        </div>
    );
}
