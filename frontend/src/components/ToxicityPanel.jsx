import { motion } from 'framer-motion';
import {
    BarChart, Bar, AreaChart, Area,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { customTooltipStyle, formatDate } from '../utils/helpers';

/**
 * ToxicityPanel Component
 * Displays toxicity detection results with severity breakdown and toxic messages list.
 */

function CustomTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null;
    return (
        <div style={customTooltipStyle}>
            <p className="font-medium text-white mb-1">{label}</p>
            {payload.map((entry, i) => (
                <p key={i} style={{ color: entry.color || entry.fill }} className="text-sm">
                    {entry.name}: <span className="font-semibold">{entry.value}</span>
                </p>
            ))}
        </div>
    );
}

const SEVERITY_COLORS = {
    high: '#ef4444',
    medium: '#f97316',
    low: '#eab308',
    none: '#22c55e',
};

const SEVERITY_LABELS = {
    high: '🔴 High',
    medium: '🟠 Medium',
    low: '🟡 Low',
    none: '🟢 Clean',
};

export default function ToxicityPanel({ toxicity }) {
    if (!toxicity) return null;

    const overall = toxicity.overall || {};

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
        >
            {/* Overview Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="stat-card text-center"
                >
                    <div className="text-3xl mb-2">📊</div>
                    <div className="text-2xl font-bold text-white">{overall.total_analyzed || 0}</div>
                    <div className="text-xs text-[var(--color-dark-100)]">Total Analyzed</div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                    className="stat-card text-center"
                >
                    <div className="text-3xl mb-2">🚨</div>
                    <div className="text-2xl font-bold text-[var(--color-neon-red)]">{overall.total_toxic || 0}</div>
                    <div className="text-xs text-[var(--color-dark-100)]">Toxic Messages</div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="stat-card text-center"
                >
                    <div className="text-3xl mb-2">📉</div>
                    <div className="text-2xl font-bold text-[var(--color-neon-orange)]">{overall.toxicity_rate || 0}%</div>
                    <div className="text-xs text-[var(--color-dark-100)]">Toxicity Rate</div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 }}
                    className="stat-card text-center"
                >
                    <div className="text-3xl mb-2">{overall.toxicity_rate < 5 ? '✅' : overall.toxicity_rate < 15 ? '⚠️' : '❌'}</div>
                    <div
                        className="text-2xl font-bold"
                        style={{
                            color: overall.toxicity_rate < 5
                                ? '#22c55e'
                                : overall.toxicity_rate < 15
                                    ? '#eab308'
                                    : '#ef4444'
                        }}
                    >
                        {overall.toxicity_rate < 5 ? 'Healthy' : overall.toxicity_rate < 15 ? 'Moderate' : 'Concerning'}
                    </div>
                    <div className="text-xs text-[var(--color-dark-100)]">Overall Health</div>
                </motion.div>
            </div>

            {/* Per-User Toxicity */}
            {toxicity.user_summary && (
                <div className="glass-card p-6">
                    <h4 className="text-md font-semibold mb-4 text-white">
                        👤 Toxicity by User
                    </h4>
                    <div className="space-y-4">
                        {Object.entries(toxicity.user_summary).map(([user, data]) => (
                            <div key={user} className="flex items-center gap-4">
                                <span className="text-sm font-medium text-white w-28 truncate">{user}</span>
                                <div className="flex-1 progress-bar">
                                    <div
                                        className="progress-bar-fill"
                                        style={{
                                            width: `${Math.min(data.toxicity_percentage, 100)}%`,
                                            background: data.toxicity_percentage < 5
                                                ? '#22c55e'
                                                : data.toxicity_percentage < 15
                                                    ? '#eab308'
                                                    : '#ef4444',
                                        }}
                                    />
                                </div>
                                <span
                                    className="text-sm font-semibold w-16 text-right"
                                    style={{
                                        color: data.toxicity_percentage < 5
                                            ? '#22c55e'
                                            : data.toxicity_percentage < 15
                                                ? '#eab308'
                                                : '#ef4444'
                                    }}
                                >
                                    {data.toxicity_percentage}%
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Toxicity Timeline */}
            {toxicity.timeline?.length > 0 && (
                <div className="glass-card p-6">
                    <h4 className="text-md font-semibold mb-4 text-white">
                        📈 Toxicity Over Time
                    </h4>
                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height={280}>
                            <AreaChart data={toxicity.timeline.slice(-60)}>
                                <defs>
                                    <linearGradient id="toxicGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                                <XAxis dataKey="date" tickFormatter={formatDate} stroke="rgba(255,255,255,0.3)" fontSize={11} />
                                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={11} />
                                <Tooltip content={<CustomTooltip />} />
                                <Area
                                    type="monotone"
                                    dataKey="toxic"
                                    stroke="#ef4444"
                                    fill="url(#toxicGrad)"
                                    strokeWidth={2}
                                    name="Toxic"
                                    dot={false}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            {/* Flagged Messages */}
            {toxicity.toxic_messages?.length > 0 && (
                <div className="glass-card p-6">
                    <h4 className="text-md font-semibold mb-4 text-white">
                        🚩 Flagged Messages
                    </h4>
                    <div className="space-y-2 max-h-80 overflow-y-auto">
                        {toxicity.toxic_messages.slice(0, 20).map((msg, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="flex items-start gap-3 p-3 rounded-lg"
                                style={{
                                    background: `rgba(${msg.severity === 'high' ? '239,68,68' : msg.severity === 'medium' ? '249,115,22' : '234,179,8'}, 0.06)`,
                                    borderLeft: `3px solid ${SEVERITY_COLORS[msg.severity]}`,
                                }}
                            >
                                <span className="text-sm shrink-0">{SEVERITY_LABELS[msg.severity]?.split(' ')[0]}</span>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs text-[var(--color-dark-100)] mb-1">
                                        <span className="font-medium text-white">{msg.sender}</span>
                                        {' · '}
                                        {msg.date}
                                    </p>
                                    <p className="text-sm text-gray-300 break-words">{msg.message}</p>
                                    {msg.categories?.length > 0 && (
                                        <div className="flex gap-1 mt-1">
                                            {msg.categories.map((cat, j) => (
                                                <span
                                                    key={j}
                                                    className="text-[10px] px-2 py-0.5 rounded-full bg-[rgba(255,255,255,0.05)] text-[var(--color-dark-100)]"
                                                >
                                                    {cat}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}
        </motion.div>
    );
}
