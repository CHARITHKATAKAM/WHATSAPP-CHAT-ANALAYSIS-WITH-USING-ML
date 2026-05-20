import { motion } from 'framer-motion';
import { formatDuration } from '../utils/helpers';

/**
 * ResponseTimePanel Component
 * Displays response time intelligence, conversation starters, and dominance analysis.
 */

export default function ResponseTimePanel({ responseTime }) {
    if (!responseTime || responseTime.error) {
        return (
            <div className="glass-card p-8 text-center">
                <p className="text-[var(--color-dark-100)]">
                    {responseTime?.error || 'Not enough data for response time analysis'}
                </p>
            </div>
        );
    }

    const userStats = responseTime.user_response_stats || {};
    const starters = responseTime.conversation_starters || {};
    const dominance = responseTime.conversation_dominance || {};

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
        >
            {/* Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="stat-card text-center"
                >
                    <div className="text-3xl mb-2">💬</div>
                    <div className="text-2xl font-bold text-[var(--color-neon-cyan)]">
                        {responseTime.total_conversations || 0}
                    </div>
                    <div className="text-xs text-[var(--color-dark-100)]">Total Conversations</div>
                </motion.div>

                {responseTime.longest_gap && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.1 }}
                        className="stat-card text-center"
                    >
                        <div className="text-3xl mb-2">⏸️</div>
                        <div className="text-2xl font-bold text-[var(--color-neon-orange)]">
                            {responseTime.longest_gap.duration_hours}h
                        </div>
                        <div className="text-xs text-[var(--color-dark-100)]">Longest Inactive Gap</div>
                    </motion.div>
                )}

                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="stat-card text-center"
                >
                    <div className="text-3xl mb-2">🚀</div>
                    <div className="text-2xl font-bold text-[var(--color-neon-green)]">
                        {Object.keys(userStats).length}
                    </div>
                    <div className="text-xs text-[var(--color-dark-100)]">Active Responders</div>
                </motion.div>
            </div>

            {/* User Response Times */}
            <div className="glass-card p-6">
                <h4 className="text-md font-semibold mb-4 text-white">
                    ⏱️ Average Response Time
                </h4>
                <div className="space-y-4">
                    {Object.entries(userStats).map(([user, data], i) => (
                        <motion.div
                            key={user}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="p-4 rounded-xl bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.04)]"
                        >
                            <div className="flex items-center justify-between mb-3">
                                <span className="font-medium text-white">{user}</span>
                                <span className="text-lg font-bold text-[var(--color-neon-cyan)]">
                                    {data.avg_response_minutes < 60
                                        ? `${data.avg_response_minutes} min`
                                        : `${(data.avg_response_minutes / 60).toFixed(1)} hrs`}
                                </span>
                            </div>
                            <div className="grid grid-cols-3 gap-3 text-xs">
                                <div>
                                    <span className="text-[var(--color-dark-100)]">Fastest</span>
                                    <p className="font-semibold text-[var(--color-neon-green)]">
                                        {formatDuration(data.fastest_response_seconds)}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-[var(--color-dark-100)]">Median</span>
                                    <p className="font-semibold text-[var(--color-neon-purple)]">
                                        {formatDuration(data.median_response_seconds)}
                                    </p>
                                </div>
                                <div>
                                    <span className="text-[var(--color-dark-100)]">Slowest</span>
                                    <p className="font-semibold text-[var(--color-neon-orange)]">
                                        {formatDuration(data.slowest_response_seconds)}
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Conversation Starters */}
                <div className="glass-card p-6">
                    <h4 className="text-md font-semibold mb-4 text-white">
                        🎯 Who Starts Conversations?
                    </h4>
                    <div className="space-y-3">
                        {Object.entries(starters)
                            .sort(([, a], [, b]) => b - a)
                            .map(([user, count], i) => {
                                const total = Object.values(starters).reduce((s, v) => s + v, 0);
                                const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                                return (
                                    <div key={user} className="flex items-center gap-3">
                                        <span className="text-sm font-medium text-white w-24 truncate">{user}</span>
                                        <div className="flex-1 progress-bar">
                                            <div
                                                className="progress-bar-fill"
                                                style={{
                                                    width: `${pct}%`,
                                                    background: i === 0
                                                        ? 'linear-gradient(90deg, #00f0ff, #a855f7)'
                                                        : 'linear-gradient(90deg, #a855f7, #ec4899)',
                                                }}
                                            />
                                        </div>
                                        <span className="text-sm font-semibold text-[var(--color-neon-cyan)] w-16 text-right">
                                            {count} ({pct}%)
                                        </span>
                                    </div>
                                );
                            })}
                    </div>
                </div>

                {/* Conversation Dominance */}
                <div className="glass-card p-6">
                    <h4 className="text-md font-semibold mb-4 text-white">
                        📊 Conversation Dominance
                    </h4>
                    <div className="space-y-4">
                        {Object.entries(dominance)
                            .sort(([, a], [, b]) => b - a)
                            .map(([user, pct], i) => (
                                <div key={user}>
                                    <div className="flex justify-between text-sm mb-1">
                                        <span className="font-medium text-white">{user}</span>
                                        <span
                                            className="font-semibold"
                                            style={{ color: ['#00f0ff', '#a855f7', '#ec4899', '#22c55e'][i % 4] }}
                                        >
                                            {pct}%
                                        </span>
                                    </div>
                                    <div className="progress-bar">
                                        <div
                                            className="progress-bar-fill"
                                            style={{
                                                width: `${pct}%`,
                                                background: ['#00f0ff', '#a855f7', '#ec4899', '#22c55e'][i % 4],
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
