import { motion } from 'framer-motion';
import {
    BarChart, Bar, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
} from 'recharts';

/**
 * GroupDominancePanel — Group Chat Dominance & Influence Analysis
 * Displays influence rankings, interaction matrices, conversation
 * initiation patterns, and activity distributions.
 */

const CHART_COLORS = [
    '#00f0ff', '#a855f7', '#ec4899', '#22c55e', '#f97316',
    '#3b82f6', '#eab308', '#ef4444', '#14b8a6', '#8b5cf6',
];

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="tooltip-custom p-3">
                <p className="text-xs mb-1 text-white font-semibold">{label}</p>
                {payload.map((item, idx) => (
                    <p key={idx} className="text-xs" style={{ color: item.color || item.fill }}>
                        {item.name}: {typeof item.value === 'number' ? item.value.toFixed(1) : item.value}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

const CustomPieLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, name }) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 1.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    if (percent < 0.05) return null;

    return (
        <text
            x={x}
            y={y}
            fill="#8a8aa5"
            textAnchor={x > cx ? 'start' : 'end'}
            dominantBaseline="central"
            fontSize={11}
        >
            {name} ({(percent * 100).toFixed(0)}%)
        </text>
    );
};

function RankingCard({ item, index }) {
    const rank = item.rank;
    const metrics = item.metrics;
    const rankColors = { 1: '#fbbf24', 2: '#94a3b8', 3: '#cd7f32' };
    const rankBg = { 1: 'rgba(251,191,36,0.12)', 2: 'rgba(148,163,184,0.08)', 3: 'rgba(205,127,50,0.08)' };
    const rankIcon = { 1: '👑', 2: '🥈', 3: '🥉' };

    return (
        <motion.div
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.08, duration: 0.4 }}
            className="p-4 rounded-xl border flex items-center gap-4"
            style={{
                background: rankBg[rank] || 'rgba(255,255,255,0.02)',
                borderColor: rank <= 3 ? `${rankColors[rank]}33` : 'rgba(255,255,255,0.04)',
            }}
        >
            {/* Rank Badge */}
            <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold flex-shrink-0"
                style={{
                    background: rankBg[rank] || 'rgba(255,255,255,0.04)',
                    color: rankColors[rank] || '#8a8aa5',
                }}
            >
                {rankIcon[rank] || `#${rank}`}
            </div>

            {/* User Info */}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                    <h4 className="text-sm font-semibold text-white truncate">{item.sender}</h4>
                    <span
                        className="text-[10px] px-2 py-0.5 rounded-full font-bold"
                        style={{
                            background: metrics.score > 50
                                ? 'rgba(0,240,255,0.15)' : 'rgba(168,85,247,0.15)',
                            color: metrics.score > 50 ? '#00f0ff' : '#a855f7',
                        }}
                    >
                        {metrics.score.toFixed(1)} influence
                    </span>
                </div>

                {/* Mini Stats */}
                <div className="grid grid-cols-4 gap-2 text-[10px]">
                    <div>
                        <p className="text-[var(--color-dark-200)]">Messages</p>
                        <p className="text-white font-medium">{metrics.message_contribution}%</p>
                    </div>
                    <div>
                        <p className="text-[var(--color-dark-200)]">Words</p>
                        <p className="text-white font-medium">{metrics.word_contribution}%</p>
                    </div>
                    <div>
                        <p className="text-[var(--color-dark-200)]">Initiation</p>
                        <p className="text-white font-medium">{metrics.initiation_rate}%</p>
                    </div>
                    <div>
                        <p className="text-[var(--color-dark-200)]">Responses</p>
                        <p className="text-white font-medium">{metrics.responses_received}</p>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}

export default function GroupDominancePanel({ groupDominance }) {
    if (!groupDominance || groupDominance.error) {
        return (
            <div className="glass-card p-8 text-center">
                <p className="text-[var(--color-dark-100)]">
                    {groupDominance?.error || 'No group dominance data available'}
                </p>
            </div>
        );
    }

    const {
        dominance_scores = {},
        influence_ranking = [],
        interaction_matrix = {},
        conversation_initiators = {},
        word_contributions = {},
        emoji_contributions = {},
        activity_patterns = {},
        participants = [],
        total_messages = 0,
    } = groupDominance;

    // Prepare pie chart data for message distribution
    const pieData = Object.entries(dominance_scores).map(([sender, data], i) => ({
        name: sender,
        value: data.message_count,
        percentage: data.percentage,
        fill: CHART_COLORS[i % CHART_COLORS.length],
    }));

    // Prepare bar chart for conversation initiators
    const initiatorData = Object.entries(conversation_initiators)
        .map(([sender, count]) => ({ sender, count }))
        .sort((a, b) => b.count - a.count);

    // Radar chart data for top user
    const radarData = influence_ranking.slice(0, 5).map(item => ({
        name: item.sender.length > 8 ? item.sender.substring(0, 8) + '…' : item.sender,
        influence: item.metrics.score,
        messages: item.metrics.message_contribution,
        words: item.metrics.word_contribution,
        initiation: item.metrics.initiation_rate,
        responses: item.metrics.response_attraction,
    }));

    return (
        <div>
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">👥</span>
                    <div>
                        <h2 className="text-lg font-bold text-white">Group Chat Dominance</h2>
                        <p className="text-xs text-[var(--color-dark-100)]">
                            Influence mapping, interaction analysis & conversation dynamics •{' '}
                            {participants.length} participants • {total_messages.toLocaleString()} messages
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Influence Rankings */}
            <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass-card p-6 mb-6"
            >
                <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                    <span>🏆</span> Influence Ranking
                </h3>
                <div className="space-y-3">
                    {influence_ranking.map((item, i) => (
                        <RankingCard key={item.sender} item={item} index={i} />
                    ))}
                </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* Message Distribution Pie */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25 }}
                    className="glass-card p-6"
                >
                    <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                        <span>📊</span> Message Distribution
                    </h3>
                    <div className="chart-container flex justify-center">
                        <ResponsiveContainer width="100%" height={280}>
                            <PieChart>
                                <Pie
                                    data={pieData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={90}
                                    paddingAngle={3}
                                    dataKey="value"
                                    label={CustomPieLabel}
                                    animationBegin={300}
                                    animationDuration={800}
                                >
                                    {pieData.map((entry, i) => (
                                        <Cell
                                            key={i}
                                            fill={entry.fill}
                                            stroke="rgba(10,10,15,0.5)"
                                            strokeWidth={2}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip content={<CustomTooltip />} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>

                {/* Conversation Initiators */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="glass-card p-6"
                >
                    <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                        <span>🚀</span> Conversation Initiators
                    </h3>
                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={initiatorData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                                <XAxis
                                    type="number"
                                    tick={{ fill: '#5a5a75', fontSize: 10 }}
                                    axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
                                />
                                <YAxis
                                    type="category"
                                    dataKey="sender"
                                    tick={{ fill: '#8a8aa5', fontSize: 11 }}
                                    width={80}
                                    axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
                                    tickFormatter={(val) => val.length > 10 ? val.substring(0, 10) + '…' : val}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar
                                    dataKey="count"
                                    name="Conversations Started"
                                    radius={[0, 6, 6, 0]}
                                    fill="url(#initiatorGradient)"
                                />
                                <defs>
                                    <linearGradient id="initiatorGradient" x1="0" y1="0" x2="1" y2="0">
                                        <stop offset="0%" stopColor="#a855f7" />
                                        <stop offset="100%" stopColor="#ec4899" />
                                    </linearGradient>
                                </defs>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            </div>

            {/* Interaction Matrix */}
            {Object.keys(interaction_matrix).length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                    className="glass-card p-6 mb-6"
                >
                    <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                        <span>🔗</span> Interaction Matrix
                        <span className="text-[10px] text-[var(--color-dark-100)] font-normal ml-auto">
                            (who responds to whom)
                        </span>
                    </h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                            <thead>
                                <tr>
                                    <th className="text-left p-2 text-[var(--color-dark-100)] font-medium border-b border-[rgba(255,255,255,0.06)]">
                                        Responder ↓ / Trigger →
                                    </th>
                                    {participants.map(p => (
                                        <th
                                            key={p}
                                            className="p-2 text-center text-[var(--color-neon-cyan)] font-medium border-b border-[rgba(255,255,255,0.06)]"
                                        >
                                            {p.length > 10 ? p.substring(0, 10) + '…' : p}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {participants.map((responder, ri) => (
                                    <tr key={responder}>
                                        <td className="p-2 text-[var(--color-neon-purple)] font-medium border-b border-[rgba(255,255,255,0.03)]">
                                            {responder.length > 12 ? responder.substring(0, 12) + '…' : responder}
                                        </td>
                                        {participants.map((trigger, ti) => {
                                            const count = interaction_matrix[responder]?.[trigger] || 0;
                                            const maxCount = Math.max(
                                                1,
                                                ...Object.values(interaction_matrix).flatMap(v => Object.values(v))
                                            );
                                            const intensity = count / maxCount;
                                            const bg = responder === trigger
                                                ? 'rgba(255,255,255,0.02)'
                                                : `rgba(0,240,255,${intensity * 0.3})`;

                                            return (
                                                <td
                                                    key={trigger}
                                                    className="p-2 text-center text-white font-mono border-b border-[rgba(255,255,255,0.03)]"
                                                    style={{ background: bg }}
                                                >
                                                    {responder === trigger ? '—' : count || '·'}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </motion.div>
            )}

            {/* Word & Emoji Contributions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Word Contributions */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="glass-card p-6"
                >
                    <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                        <span>📝</span> Word Contributions
                    </h3>
                    <div className="space-y-3">
                        {Object.entries(word_contributions)
                            .sort(([, a], [, b]) => b.total_words - a.total_words)
                            .map(([sender, data], i) => (
                                <div key={sender} className="flex items-center gap-3">
                                    <span className="text-xs text-[var(--color-dark-100)] w-20 truncate">
                                        {sender}
                                    </span>
                                    <div className="flex-1">
                                        <div className="progress-bar h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
                                            <motion.div
                                                className="h-full rounded-full"
                                                style={{
                                                    background: `linear-gradient(90deg, ${CHART_COLORS[i % CHART_COLORS.length]}, ${CHART_COLORS[(i + 1) % CHART_COLORS.length]})`,
                                                }}
                                                initial={{ width: 0 }}
                                                animate={{ width: `${data.percentage}%` }}
                                                transition={{ delay: 0.5 + i * 0.1, duration: 0.6 }}
                                            />
                                        </div>
                                    </div>
                                    <span className="text-xs text-white font-medium w-14 text-right">
                                        {data.percentage}%
                                    </span>
                                </div>
                            ))}
                    </div>
                </motion.div>

                {/* Emoji Contributions */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 }}
                    className="glass-card p-6"
                >
                    <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                        <span>😊</span> Emoji Contributions
                    </h3>
                    <div className="space-y-3">
                        {Object.entries(emoji_contributions)
                            .sort(([, a], [, b]) => b - a)
                            .map(([sender, count], i) => {
                                const totalEmojis = Object.values(emoji_contributions).reduce((a, b) => a + b, 0);
                                const pct = totalEmojis > 0 ? (count / totalEmojis * 100).toFixed(1) : '0';
                                return (
                                    <div key={sender} className="flex items-center gap-3">
                                        <span className="text-xs text-[var(--color-dark-100)] w-20 truncate">
                                            {sender}
                                        </span>
                                        <div className="flex-1">
                                            <div className="progress-bar h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
                                                <motion.div
                                                    className="h-full rounded-full"
                                                    style={{
                                                        background: `linear-gradient(90deg, ${CHART_COLORS[(i + 2) % CHART_COLORS.length]}, ${CHART_COLORS[(i + 3) % CHART_COLORS.length]})`,
                                                    }}
                                                    initial={{ width: 0 }}
                                                    animate={{ width: `${pct}%` }}
                                                    transition={{ delay: 0.55 + i * 0.1, duration: 0.6 }}
                                                />
                                            </div>
                                        </div>
                                        <span className="text-xs text-white font-medium w-20 text-right">
                                            {count} ({pct}%)
                                        </span>
                                    </div>
                                );
                            })}
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
