import { motion } from 'framer-motion';
import {
    RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
    BarChart, Bar, AreaChart, Area,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell
} from 'recharts';
import { EMOTION_COLORS, EMOTION_ICONS, customTooltipStyle, formatDate } from '../utils/helpers';

/**
 * EmotionPanel Component
 * Displays emotion detection results with radar chart, bar charts, and timeline.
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

export default function EmotionPanel({ emotions }) {
    if (!emotions) return null;

    // Prepare emotion distribution data
    const emotionData = Object.entries(emotions.overall || {})
        .filter(([key]) => key !== 'Neutral')
        .map(([name, value]) => ({
            name,
            value,
            icon: EMOTION_ICONS[name] || '😐',
            color: EMOTION_COLORS[name] || '#64748b',
        }))
        .sort((a, b) => b.value - a.value);

    // User emotion radar data
    const userEmotionData = Object.entries(emotions.user_distribution || {}).map(
        ([user, data]) => ({ user, ...data })
    );

    // Radar chart data format
    const radarCategories = ['Happy', 'Angry', 'Sad', 'Love', 'Fear', 'Surprise'];
    const radarData = radarCategories.map((emotion) => {
        const entry = { emotion: `${EMOTION_ICONS[emotion]} ${emotion}` };
        Object.entries(emotions.user_distribution || {}).forEach(([user, data]) => {
            entry[user] = data[emotion] || 0;
        });
        return entry;
    });

    const users = Object.keys(emotions.user_distribution || {});
    const radarColors = ['#00f0ff', '#a855f7', '#ec4899', '#22c55e', '#f97316'];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
        >
            {/* Emotion Overview Cards */}
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                {emotionData.map((emotion, i) => (
                    <motion.div
                        key={emotion.name}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.08 }}
                        className="stat-card text-center"
                    >
                        <div className="text-3xl mb-1">{emotion.icon}</div>
                        <div className="text-xl font-bold" style={{ color: emotion.color }}>
                            {emotion.value}
                        </div>
                        <div className="text-[10px] text-[var(--color-dark-100)] mt-1 font-medium">
                            {emotion.name}
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Emotion Bar Chart */}
                <div className="glass-card p-6">
                    <h4 className="text-md font-semibold mb-4 text-white">
                        Emotion Distribution
                    </h4>
                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={emotionData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                                <XAxis
                                    dataKey="name"
                                    stroke="rgba(255,255,255,0.3)"
                                    fontSize={11}
                                    tick={{ fill: '#e2e8f0' }}
                                />
                                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={11} />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="value" name="Count" radius={[6, 6, 0, 0]}>
                                    {emotionData.map((entry) => (
                                        <Cell key={entry.name} fill={entry.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Radar Chart - Per User Emotions */}
                <div className="glass-card p-6">
                    <h4 className="text-md font-semibold mb-4 text-white">
                        User Emotion Profile
                    </h4>
                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height={280}>
                            <RadarChart data={radarData}>
                                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                                <PolarAngleAxis
                                    dataKey="emotion"
                                    stroke="rgba(255,255,255,0.5)"
                                    fontSize={10}
                                    tick={{ fill: '#e2e8f0' }}
                                />
                                <PolarRadiusAxis stroke="rgba(255,255,255,0.1)" fontSize={9} />
                                {users.map((user, i) => (
                                    <Radar
                                        key={user}
                                        name={user}
                                        dataKey={user}
                                        stroke={radarColors[i % radarColors.length]}
                                        fill={radarColors[i % radarColors.length]}
                                        fillOpacity={0.15}
                                        strokeWidth={2}
                                    />
                                ))}
                                <Legend />
                                <Tooltip content={<CustomTooltip />} />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Emotion Timeline */}
            {emotions.timeline?.length > 0 && (
                <div className="glass-card p-6">
                    <h4 className="text-md font-semibold mb-4 text-white">
                        📈 Emotional Trend Over Time
                    </h4>
                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height={300}>
                            <AreaChart data={emotions.timeline.slice(-60)}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                                <XAxis dataKey="date" tickFormatter={formatDate} stroke="rgba(255,255,255,0.3)" fontSize={11} />
                                <YAxis stroke="rgba(255,255,255,0.3)" fontSize={11} />
                                <Tooltip content={<CustomTooltip />} />
                                <Legend />
                                {radarCategories.map((emotion) => (
                                    <Area
                                        key={emotion}
                                        type="monotone"
                                        dataKey={emotion}
                                        stroke={EMOTION_COLORS[emotion]}
                                        fill="transparent"
                                        strokeWidth={1.5}
                                        dot={false}
                                    />
                                ))}
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            {/* Dominant Emotion per User */}
            {emotions.user_distribution && (
                <div className="glass-card p-6">
                    <h4 className="text-md font-semibold mb-4 text-white">
                        🎭 Dominant Emotion by User
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Object.entries(emotions.user_distribution).map(([user, data]) => (
                            <div key={user} className="flex items-center gap-4 p-3 rounded-xl bg-[rgba(255,255,255,0.02)]">
                                <div className="text-3xl">
                                    {EMOTION_ICONS[data.dominant_emotion] || '😐'}
                                </div>
                                <div>
                                    <p className="font-medium text-white">{user}</p>
                                    <p className="text-sm" style={{ color: EMOTION_COLORS[data.dominant_emotion] }}>
                                        {data.dominant_emotion}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </motion.div>
    );
}
