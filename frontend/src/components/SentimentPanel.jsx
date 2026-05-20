import { motion } from 'framer-motion';
import {
    PieChart, Pie, Cell, BarChart, Bar, AreaChart, Area,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { SENTIMENT_COLORS, customTooltipStyle, formatDate } from '../utils/helpers';

/**
 * SentimentPanel Component
 * Displays sentiment analysis results with pie chart, timeline, and per-user breakdown.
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

export default function SentimentPanel({ sentiment }) {
    if (!sentiment) return null;

    // Prepare pie data
    const pieData = Object.entries(sentiment.overall || {}).map(([name, value]) => ({
        name, value
    }));

    // Per-user comparison data
    const userComparisonData = Object.entries(sentiment.user_distribution || {}).map(
        ([user, data]) => ({
            user,
            Positive: data.Positive || 0,
            Negative: data.Negative || 0,
            Neutral: data.Neutral || 0,
        })
    );

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
        >
            {/* Header Stats */}
            <div className="grid grid-cols-3 gap-4">
                {['Positive', 'Negative', 'Neutral'].map((label, i) => (
                    <motion.div
                        key={label}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className="stat-card text-center"
                    >
                        <div className="text-3xl mb-2">
                            {label === 'Positive' ? '😊' : label === 'Negative' ? '😞' : '😐'}
                        </div>
                        <div
                            className="text-2xl font-bold"
                            style={{ color: SENTIMENT_COLORS[label] }}
                        >
                            {sentiment.overall?.[label] || 0}
                        </div>
                        <div className="text-xs text-[var(--color-dark-100)] mt-1">{label}</div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pie Chart */}
                <div className="glass-card p-6">
                    <h4 className="text-md font-semibold mb-4 text-white">
                        Sentiment Distribution
                    </h4>
                    <div className="chart-container flex justify-center">
                        <ResponsiveContainer width="100%" height={280}>
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={100}
                                    paddingAngle={3}
                                    dataKey="value"
                                    stroke="none"
                                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    labelLine={{ stroke: 'rgba(255,255,255,0.3)' }}
                                >
                                    {pieData.map((entry) => (
                                        <Cell
                                            key={entry.name}
                                            fill={SENTIMENT_COLORS[entry.name] || '#64748b'}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Per-User Comparison */}
                <div className="glass-card p-6">
                    <h4 className="text-md font-semibold mb-4 text-white">
                        Sentiment by User
                    </h4>
                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={userComparisonData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                                <XAxis type="number" stroke="rgba(255,255,255,0.3)" fontSize={11} />
                                <YAxis
                                    dataKey="user"
                                    type="category"
                                    stroke="rgba(255,255,255,0.3)"
                                    fontSize={11}
                                    width={80}
                                    tick={{ fill: '#e2e8f0' }}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Legend />
                                <Bar dataKey="Positive" fill={SENTIMENT_COLORS.Positive} stackId="a" radius={[0, 0, 0, 0]} />
                                <Bar dataKey="Neutral" fill={SENTIMENT_COLORS.Neutral} stackId="a" />
                                <Bar dataKey="Negative" fill={SENTIMENT_COLORS.Negative} stackId="a" radius={[0, 4, 4, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Sentiment Timeline */}
            {sentiment.timeline?.length > 0 && (
                <div className="glass-card p-6">
                    <h4 className="text-md font-semibold mb-4 text-white">
                        📈 Sentiment Over Time
                    </h4>
                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height={300}>
                            <AreaChart data={sentiment.timeline.slice(-60)}>
                                <defs>
                                    <linearGradient id="posGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="negGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                                <XAxis dataKey="date" tickFormatter={formatDate} stroke="rgba(255,255,255,0.3)" fontSize={11} />
                                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={11} />
                                <Tooltip content={<CustomTooltip />} />
                                <Legend />
                                <Area type="monotone" dataKey="Positive" stroke="#22c55e" fill="url(#posGrad)" strokeWidth={2} dot={false} />
                                <Area type="monotone" dataKey="Negative" stroke="#ef4444" fill="url(#negGrad)" strokeWidth={2} dot={false} />
                                <Area type="monotone" dataKey="Neutral" stroke="#3b82f6" fill="transparent" strokeWidth={1} dot={false} strokeDasharray="4 4" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            {/* Per-User Positivity Rates */}
            {sentiment.user_distribution && (
                <div className="glass-card p-6">
                    <h4 className="text-md font-semibold mb-4 text-white">
                        💡 Positivity Index
                    </h4>
                    <div className="space-y-3">
                        {Object.entries(sentiment.user_distribution).map(([user, data]) => (
                            <div key={user} className="flex items-center gap-4">
                                <span className="text-sm font-medium text-white w-28 truncate">{user}</span>
                                <div className="flex-1 progress-bar">
                                    <div
                                        className="progress-bar-fill"
                                        style={{
                                            width: `${data.positivity_rate}%`,
                                            background: `linear-gradient(90deg, #22c55e, #06b6d4)`,
                                        }}
                                    />
                                </div>
                                <span className="text-sm font-semibold text-[var(--color-neon-green)] w-14 text-right">
                                    {data.positivity_rate}%
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </motion.div>
    );
}
