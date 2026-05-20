import { motion } from 'framer-motion';
import { formatNumber } from '../utils/helpers';

/**
 * StatsOverview — Premium Conversation Overview Dashboard
 * Stripe/Vercel level spacing, hierarchy, and card design.
 */

const statCards = [
    { key: 'total_messages', label: 'Total Messages', icon: '💬', color: '#00f0ff' },
    { key: 'total_words', label: 'Total Words', icon: '📝', color: '#a855f7' },
    { key: 'total_emojis', label: 'Emojis Used', icon: '😊', color: '#ec4899' },
    { key: 'total_media', label: 'Media Shared', icon: '📷', color: '#22c55e' },
    { key: 'total_urls', label: 'Links Shared', icon: '🔗', color: '#f97316' },
    { key: 'participant_count', label: 'Participants', icon: '👥', color: '#3b82f6' },
];

export default function StatsOverview({ stats }) {
    if (!stats?.overview) return null;

    const overview = stats.overview;

    return (
        <div>
            {/* ===== Section: Key Metrics ===== */}
            <div className="dashboard-section">
                <div className="section-header">
                    <div
                        className="section-icon"
                        style={{ background: 'rgba(0,240,255,0.06)' }}
                    >
                        📊
                    </div>
                    <div>
                        <h3 className="section-title">Key Metrics</h3>
                        <p className="section-subtitle">High-level conversation overview</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
                    {statCards.map((card, index) => (
                        <motion.div
                            key={card.key}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.07, duration: 0.5, ease: 'easeOut' }}
                            className="stat-card text-center"
                        >
                            <div className="text-2xl mb-2">{card.icon}</div>
                            <div
                                className="text-2xl font-extrabold mb-1.5 tracking-tight"
                                style={{ color: card.color }}
                            >
                                {formatNumber(overview[card.key] || 0)}
                            </div>
                            <div className="text-[11px] text-[var(--color-dark-200)] font-medium tracking-wide">
                                {card.label}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* ===== Section: Highlights ===== */}
            <div className="dashboard-section">
                <div className="section-header">
                    <div
                        className="section-icon"
                        style={{ background: 'rgba(168,85,247,0.06)' }}
                    >
                        🏆
                    </div>
                    <div>
                        <h3 className="section-title">Highlights</h3>
                        <p className="section-subtitle">Key activity insights</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Most Active User */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.45, duration: 0.5 }}
                        className="glass-card p-6"
                    >
                        <div className="flex items-center gap-2.5 mb-4">
                            <div
                                className="w-9 h-9 rounded-lg flex items-center justify-center text-base"
                                style={{ background: 'rgba(0,240,255,0.06)' }}
                            >
                                🏆
                            </div>
                            <span className="text-xs font-medium text-[var(--color-dark-100)]">Most Active User</span>
                        </div>
                        <div className="text-lg font-bold text-white mb-1 tracking-tight truncate">
                            {overview.most_active_user?.name || 'N/A'}
                        </div>
                        <div className="text-sm text-[var(--color-neon-cyan)] font-medium">
                            {formatNumber(overview.most_active_user?.messages || 0)} messages
                        </div>
                    </motion.div>

                    {/* Most Active Day */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.55, duration: 0.5 }}
                        className="glass-card p-6"
                    >
                        <div className="flex items-center gap-2.5 mb-4">
                            <div
                                className="w-9 h-9 rounded-lg flex items-center justify-center text-base"
                                style={{ background: 'rgba(168,85,247,0.06)' }}
                            >
                                📅
                            </div>
                            <span className="text-xs font-medium text-[var(--color-dark-100)]">Most Active Day</span>
                        </div>
                        <div className="text-lg font-bold text-white mb-1 tracking-tight">
                            {overview.most_active_day?.day || 'N/A'}
                        </div>
                        <div className="text-sm text-[var(--color-neon-purple)] font-medium">
                            {formatNumber(overview.most_active_day?.count || 0)} messages
                        </div>
                    </motion.div>

                    {/* Peak Hour */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.65, duration: 0.5 }}
                        className="glass-card p-6"
                    >
                        <div className="flex items-center gap-2.5 mb-4">
                            <div
                                className="w-9 h-9 rounded-lg flex items-center justify-center text-base"
                                style={{ background: 'rgba(236,72,153,0.06)' }}
                            >
                                ⏰
                            </div>
                            <span className="text-xs font-medium text-[var(--color-dark-100)]">Peak Hour</span>
                        </div>
                        <div className="text-lg font-bold text-white mb-1 tracking-tight">
                            {overview.most_active_hour?.hour !== undefined
                                ? `${overview.most_active_hour.hour}:00`
                                : 'N/A'}
                        </div>
                        <div className="text-sm text-[var(--color-neon-pink)] font-medium">
                            {formatNumber(overview.most_active_hour?.count || 0)} messages
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* ===== Section: Per-User Breakdown ===== */}
            {stats.user_stats && (
                <div className="dashboard-section">
                    <div className="section-header">
                        <div
                            className="section-icon"
                            style={{ background: 'rgba(34,197,94,0.06)' }}
                        >
                            👤
                        </div>
                        <div>
                            <h3 className="section-title">Per-User Breakdown</h3>
                            <p className="section-subtitle">
                                Individual contribution metrics across {Object.keys(stats.user_stats).length} participants
                            </p>
                        </div>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.75, duration: 0.5 }}
                    >
                        <div className="premium-table-wrapper">
                            <div className="overflow-x-auto">
                                <table className="premium-table">
                                    <thead>
                                        <tr>
                                            <th>User</th>
                                            <th style={{ textAlign: 'right' }}>Messages</th>
                                            <th style={{ textAlign: 'right' }}>Words</th>
                                            <th style={{ textAlign: 'right' }}>Emojis</th>
                                            <th style={{ textAlign: 'right' }}>Media</th>
                                            <th style={{ textAlign: 'right' }}>Avg Length</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {Object.entries(stats.user_stats).map(([user, data], i) => (
                                            <tr key={user}>
                                                <td>
                                                    <div className="flex items-center gap-3">
                                                        <span
                                                            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                                                            style={{
                                                                backgroundColor: ['#00f0ff', '#a855f7', '#ec4899', '#22c55e', '#f97316', '#3b82f6'][i % 6],
                                                                boxShadow: `0 0 6px ${['#00f0ff', '#a855f7', '#ec4899', '#22c55e', '#f97316', '#3b82f6'][i % 6]}44`,
                                                            }}
                                                        />
                                                        <span className="font-semibold text-white">{user}</span>
                                                    </div>
                                                </td>
                                                <td style={{ textAlign: 'right' }}>
                                                    <span className="font-bold text-[var(--color-neon-cyan)]">
                                                        {formatNumber(data.message_count)}
                                                    </span>
                                                </td>
                                                <td style={{ textAlign: 'right' }}>
                                                    <span className="text-[#c8c8e0]">{formatNumber(data.word_count)}</span>
                                                </td>
                                                <td style={{ textAlign: 'right' }}>
                                                    <span className="text-[#c8c8e0]">{formatNumber(data.emoji_count)}</span>
                                                </td>
                                                <td style={{ textAlign: 'right' }}>
                                                    <span className="text-[#c8c8e0]">{formatNumber(data.media_count)}</span>
                                                </td>
                                                <td style={{ textAlign: 'right' }}>
                                                    <span className="text-[var(--color-dark-100)] font-mono text-xs">
                                                        {data.avg_message_length} words
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* ===== Analysis Period ===== */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.9 }}
                className="text-center py-4"
            >
                <div className="inline-flex items-center gap-3 px-6 py-3 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
                    <span className="text-sm">📆</span>
                    <span className="text-sm text-[var(--color-dark-100)]">
                        Analysis period:
                        <span className="text-white font-medium ml-1.5">{overview.date_range?.start}</span>
                        <span className="text-[var(--color-dark-200)] mx-1.5">→</span>
                        <span className="text-white font-medium">{overview.date_range?.end}</span>
                    </span>
                </div>
            </motion.div>
        </div>
    );
}
