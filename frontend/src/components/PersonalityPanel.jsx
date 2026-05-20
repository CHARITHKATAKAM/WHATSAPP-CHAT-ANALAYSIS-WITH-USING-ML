import { motion } from 'framer-motion';

/**
 * PersonalityPanel — Big Five Personality Prediction Dashboard
 * Displays personality traits, types, and messaging styles per user.
 */

const TRAIT_COLORS = {
    openness: { bar: 'from-violet-500 to-fuchsia-500', bg: 'rgba(139,92,246,0.15)', text: '#a78bfa' },
    conscientiousness: { bar: 'from-blue-500 to-cyan-500', bg: 'rgba(59,130,246,0.15)', text: '#60a5fa' },
    extraversion: { bar: 'from-amber-500 to-orange-500', bg: 'rgba(245,158,11,0.15)', text: '#fbbf24' },
    agreeableness: { bar: 'from-emerald-500 to-green-500', bg: 'rgba(16,185,129,0.15)', text: '#34d399' },
    neuroticism: { bar: 'from-rose-500 to-pink-500', bg: 'rgba(244,63,94,0.15)', text: '#fb7185' },
};

function TraitBar({ name, data, delay }) {
    const colors = TRAIT_COLORS[name] || TRAIT_COLORS.openness;
    const levelColor = data.level === 'High' ? '#22c55e' : data.level === 'Medium' ? '#eab308' : '#ef4444';

    return (
        <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: delay * 0.1, duration: 0.4 }}
            className="mb-4"
        >
            <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2">
                    <span className="text-base">{data.icon}</span>
                    <span className="text-sm font-medium text-white">{data.description}</span>
                </div>
                <div className="flex items-center gap-2">
                    <span
                        className="text-xs font-bold px-2 py-0.5 rounded-full"
                        style={{ background: `${levelColor}22`, color: levelColor }}
                    >
                        {data.level}
                    </span>
                    <span className="text-sm font-bold" style={{ color: colors.text }}>
                        {data.score}%
                    </span>
                </div>
            </div>
            <div className="progress-bar h-2.5 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
                <motion.div
                    className={`h-full rounded-full bg-gradient-to-r ${colors.bar}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${data.score}%` }}
                    transition={{ delay: delay * 0.1 + 0.2, duration: 0.8, ease: 'easeOut' }}
                    style={{ boxShadow: `0 0 12px ${colors.text}44` }}
                />
            </div>
        </motion.div>
    );
}

function UserPersonalityCard({ sender, data, index }) {
    const traits = data.traits;
    const personalityType = data.personality_type;
    const msgStyle = data.messaging_style;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.15, duration: 0.5 }}
            className="glass-card p-6"
        >
            {/* User Header */}
            <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[var(--color-neon-purple)] to-[var(--color-neon-pink)] flex items-center justify-center text-sm font-bold text-white">
                        {sender.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h3 className="text-white font-semibold text-base">{sender}</h3>
                        <p className="text-[var(--color-dark-100)] text-xs">Personality Profile</p>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-xs text-[var(--color-dark-100)]">Dominant Trait</p>
                    <p className="text-sm font-semibold text-[var(--color-neon-cyan)]">
                        {data.dominant_trait.description}
                    </p>
                </div>
            </div>

            {/* Personality Type Badge */}
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.15 + 0.3 }}
                className="mb-5 p-4 rounded-xl text-center"
                style={{ background: 'linear-gradient(135deg, rgba(168,85,247,0.12), rgba(236,72,153,0.12))' }}
            >
                <p className="text-xl mb-1">{personalityType.type}</p>
                <p className="text-xs text-[var(--color-dark-100)]">{personalityType.desc}</p>
            </motion.div>

            {/* Trait Bars */}
            <div className="mb-5">
                {Object.entries(traits).map(([name, traitData], i) => (
                    <TraitBar key={name} name={name} data={traitData} delay={i + index * 5} />
                ))}
            </div>

            {/* Messaging Style */}
            <div className="border-t border-[rgba(255,255,255,0.06)] pt-4">
                <h4 className="text-xs text-[var(--color-dark-100)] uppercase tracking-wider mb-3 font-semibold">
                    Messaging Style
                </h4>
                <div className="grid grid-cols-3 gap-3">
                    <div className="text-center p-2 rounded-lg" style={{ background: 'rgba(0,240,255,0.05)' }}>
                        <p className="text-[10px] text-[var(--color-dark-100)] mb-0.5">Communication</p>
                        <p className="text-xs font-medium text-white">{msgStyle.length_style}</p>
                    </div>
                    <div className="text-center p-2 rounded-lg" style={{ background: 'rgba(168,85,247,0.05)' }}>
                        <p className="text-[10px] text-[var(--color-dark-100)] mb-0.5">Emoji Usage</p>
                        <p className="text-xs font-medium text-white">{msgStyle.emoji_style}</p>
                    </div>
                    <div className="text-center p-2 rounded-lg" style={{ background: 'rgba(236,72,153,0.05)' }}>
                        <p className="text-[10px] text-[var(--color-dark-100)] mb-0.5">Active Time</p>
                        <p className="text-xs font-medium text-white">{msgStyle.time_style}</p>
                    </div>
                </div>
                <div className="flex justify-between mt-3 text-[10px] text-[var(--color-dark-200)]">
                    <span>Avg message: {msgStyle.avg_message_length} words</span>
                    <span>Emoji/msg: {msgStyle.emoji_per_message}</span>
                </div>
            </div>
        </motion.div>
    );
}

export default function PersonalityPanel({ personality }) {
    if (!personality || !personality.user_personalities) {
        return (
            <div className="glass-card p-8 text-center">
                <p className="text-[var(--color-dark-100)]">No personality data available</p>
            </div>
        );
    }

    const users = Object.entries(personality.user_personalities);

    return (
        <div>
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">🎭</span>
                    <div>
                        <h2 className="text-lg font-bold text-white">Personality Prediction</h2>
                        <p className="text-xs text-[var(--color-dark-100)]">
                            {personality.model} • {users.length} participant{users.length !== 1 ? 's' : ''} analyzed
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* User Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {users.map(([sender, data], index) => (
                    <UserPersonalityCard
                        key={sender}
                        sender={sender}
                        data={data}
                        index={index}
                    />
                ))}
            </div>
        </div>
    );
}
