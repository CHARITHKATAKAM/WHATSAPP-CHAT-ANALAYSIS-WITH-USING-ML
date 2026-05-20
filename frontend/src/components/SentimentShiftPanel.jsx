import { motion } from 'framer-motion';

/**
 * SentimentShiftPanel — Detects and visualizes significant mood changes
 * in conversations, identifying emotional turning points.
 */

function ShiftCard({ shift, index }) {
    const isPositive = shift.shift_type === 'positive_shift';
    const accentColor = isPositive ? '#22c55e' : '#ef4444';
    const bgGradient = isPositive
        ? 'linear-gradient(135deg, rgba(34,197,94,0.08), rgba(0,240,255,0.05))'
        : 'linear-gradient(135deg, rgba(239,68,68,0.08), rgba(249,115,22,0.05))';

    return (
        <motion.div
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.06, duration: 0.4 }}
            className="p-4 rounded-xl border"
            style={{
                background: bgGradient,
                borderColor: `${accentColor}22`,
            }}
        >
            <div className="flex items-start gap-3">
                {/* Shift Icon */}
                <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-lg flex-shrink-0"
                    style={{ background: `${accentColor}15` }}
                >
                    {shift.icon}
                </div>

                <div className="flex-1 min-w-0">
                    {/* Shift Info */}
                    <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-white">{shift.label}</span>
                        <span
                            className="text-[10px] px-2 py-0.5 rounded-full font-bold"
                            style={{ background: `${accentColor}22`, color: accentColor }}
                        >
                            {Math.abs(shift.magnitude * 100).toFixed(0)}% shift
                        </span>
                    </div>

                    {/* Date and sender */}
                    <div className="flex items-center gap-2 text-[10px] text-[var(--color-dark-100)] mb-2">
                        <span>📅 {shift.date}</span>
                        <span>•</span>
                        <span>🕐 {shift.time}</span>
                        <span>•</span>
                        <span>👤 {shift.sender}</span>
                    </div>

                    {/* Message Preview */}
                    <p className="text-xs text-[var(--color-dark-200)] italic truncate">
                        "{shift.message_preview}"
                    </p>

                    {/* Before/After */}
                    <div className="flex gap-4 mt-2">
                        <div className="text-center">
                            <p className="text-[10px] text-[var(--color-dark-100)]">Before</p>
                            <p className="text-xs font-bold" style={{ color: shift.before_avg > 0 ? '#22c55e' : '#ef4444' }}>
                                {(shift.before_avg * 100).toFixed(0)}%
                            </p>
                        </div>
                        <div className="text-base text-[var(--color-dark-200)]">→</div>
                        <div className="text-center">
                            <p className="text-[10px] text-[var(--color-dark-100)]">After</p>
                            <p className="text-xs font-bold" style={{ color: shift.after_avg > 0 ? '#22c55e' : '#ef4444' }}>
                                {(shift.after_avg * 100).toFixed(0)}%
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

export default function SentimentShiftPanel({ sentimentShifts }) {
    if (!sentimentShifts || sentimentShifts.error) {
        return (
            <div className="glass-card p-8 text-center">
                <p className="text-[var(--color-dark-100)]">
                    {sentimentShifts?.error || 'No sentiment shift data available'}
                </p>
            </div>
        );
    }

    const {
        shifts = [],
        total_shifts = 0,
        positive_shifts = 0,
        negative_shifts = 0,
        user_shifts = {},
        volatility = {},
        biggest_positive,
        biggest_negative,
    } = sentimentShifts;

    return (
        <div>
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">🔄</span>
                    <div>
                        <h2 className="text-lg font-bold text-white">Sentiment Shift Detection</h2>
                        <p className="text-xs text-[var(--color-dark-100)]">
                            Detecting significant emotional turning points in conversations
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Summary Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0 }}
                    className="stat-card text-center"
                >
                    <div className="text-2xl mb-2">{volatility.label?.includes('⚡') ? '⚡' : volatility.label?.includes('🌊') ? '🌊' : '🏔️'}</div>
                    <p className="text-[10px] text-[var(--color-dark-100)] uppercase tracking-wider mb-1">Volatility</p>
                    <p className="text-sm font-bold text-white">{volatility.label || 'N/A'}</p>
                    <p className="text-[10px] text-[var(--color-dark-200)] mt-1">Score: {volatility.score?.toFixed(3)}</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="stat-card text-center"
                >
                    <div className="text-2xl mb-2">🔀</div>
                    <p className="text-[10px] text-[var(--color-dark-100)] uppercase tracking-wider mb-1">Total Shifts</p>
                    <p className="text-xl font-bold gradient-text">{total_shifts}</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="stat-card text-center"
                >
                    <div className="text-2xl mb-2">🔺</div>
                    <p className="text-[10px] text-[var(--color-dark-100)] uppercase tracking-wider mb-1">Positive Shifts</p>
                    <p className="text-xl font-bold neon-text-cyan">{positive_shifts}</p>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="stat-card text-center"
                >
                    <div className="text-2xl mb-2">🔻</div>
                    <p className="text-[10px] text-[var(--color-dark-100)] uppercase tracking-wider mb-1">Negative Shifts</p>
                    <p className="text-xl font-bold text-red-400">{negative_shifts}</p>
                </motion.div>
            </div>

            {/* Biggest Shifts Highlight */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {biggest_positive && (
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.35 }}
                        className="glass-card p-5"
                    >
                        <div className="flex items-center gap-2 mb-3">
                            <span className="text-lg">🏆</span>
                            <h3 className="text-sm font-semibold text-white">Biggest Positive Shift</h3>
                        </div>
                        <p className="text-xs text-[var(--color-dark-100)] mb-1">
                            📅 {biggest_positive.date} • 👤 {biggest_positive.sender}
                        </p>
                        <p className="text-xs text-[var(--color-dark-200)] italic mb-2">
                            "{biggest_positive.message_preview}"
                        </p>
                        <div className="flex items-center gap-2">
                            <span className="badge badge-positive">
                                +{(biggest_positive.magnitude * 100).toFixed(0)}% mood boost
                            </span>
                        </div>
                    </motion.div>
                )}

                {biggest_negative && (
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="glass-card p-5"
                    >
                        <div className="flex items-center gap-2 mb-3">
                            <span className="text-lg">⚠️</span>
                            <h3 className="text-sm font-semibold text-white">Biggest Negative Shift</h3>
                        </div>
                        <p className="text-xs text-[var(--color-dark-100)] mb-1">
                            📅 {biggest_negative.date} • 👤 {biggest_negative.sender}
                        </p>
                        <p className="text-xs text-[var(--color-dark-200)] italic mb-2">
                            "{biggest_negative.message_preview}"
                        </p>
                        <div className="flex items-center gap-2">
                            <span className="badge badge-negative">
                                {(biggest_negative.magnitude * 100).toFixed(0)}% mood drop
                            </span>
                        </div>
                    </motion.div>
                )}
            </div>

            {/* Per-User Shift Summary */}
            {Object.keys(user_shifts).length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 }}
                    className="glass-card p-5 mb-6"
                >
                    <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                        <span>👥</span> Shift Patterns by User
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {Object.entries(user_shifts).map(([sender, data], i) => (
                            <motion.div
                                key={sender}
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.5 + i * 0.05 }}
                                className="p-3 rounded-lg flex items-center gap-3"
                                style={{ background: 'rgba(255,255,255,0.03)' }}
                            >
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[var(--color-neon-cyan)] to-[var(--color-neon-purple)] flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                                    {sender.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-white truncate">{sender}</p>
                                    <div className="flex gap-3 text-[10px]">
                                        <span style={{ color: '#22c55e' }}>🔺 {data.positive} positive</span>
                                        <span style={{ color: '#ef4444' }}>🔻 {data.negative} negative</span>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </motion.div>
            )}

            {/* Shift Timeline */}
            {shifts.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="glass-card p-5"
                >
                    <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                        <span>📋</span> Detected Shifts ({shifts.length})
                    </h3>
                    <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                        {shifts.map((shift, i) => (
                            <ShiftCard key={i} shift={shift} index={i} />
                        ))}
                    </div>
                </motion.div>
            )}
        </div>
    );
}
