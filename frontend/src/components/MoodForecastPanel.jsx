import { motion } from 'framer-motion';
import {
    LineChart, Line, BarChart, Bar,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    Area, AreaChart, Legend,
} from 'recharts';

/**
 * MoodForecastPanel — Mood Trend Analysis & Forecasting Dashboard
 * Displays mood timelines, weekly patterns, forecasts, and trend analysis.
 */

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="tooltip-custom p-3">
                <p className="text-xs mb-1 text-white font-semibold">{label}</p>
                {payload.map((item, idx) => (
                    <p key={idx} className="text-xs" style={{ color: item.color }}>
                        {item.name}: {typeof item.value === 'number' ? item.value.toFixed(3) : item.value}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

function StatCard({ icon, label, value, subtext, colorClass, delay }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.4 }}
            className="stat-card text-center"
        >
            <div className="text-2xl mb-2">{icon}</div>
            <p className="text-[10px] text-[var(--color-dark-100)] uppercase tracking-wider mb-1">
                {label}
            </p>
            <p className={`text-lg font-bold ${colorClass || 'text-white'}`}>
                {value}
            </p>
            {subtext && (
                <p className="text-[10px] text-[var(--color-dark-200)] mt-1">{subtext}</p>
            )}
        </motion.div>
    );
}

export default function MoodForecastPanel({ moodForecast }) {
    if (!moodForecast) {
        return (
            <div className="glass-card p-8 text-center">
                <p className="text-[var(--color-dark-100)]">No mood forecast data available</p>
            </div>
        );
    }

    const {
        timeline = [],
        trend = {},
        forecast = {},
        weekly_pattern = [],
        best_day,
        worst_day,
        overall_mood,
        overall_label,
    } = moodForecast;

    // Prepare chart data
    const timelineData = timeline.map(item => ({
        ...item,
        date: item.date.substring(5), // MM-DD format
    }));

    // Forecast chart data
    const forecastData = forecast?.forecast_days || [];

    return (
        <div>
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6"
            >
                <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">📉</span>
                    <div>
                        <h2 className="text-lg font-bold text-white">Mood Forecasting</h2>
                        <p className="text-xs text-[var(--color-dark-100)]">
                            Sentiment trend analysis & future mood prediction
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <StatCard
                    icon={trend.icon || '➡️'}
                    label="Current Trend"
                    value={trend.label || 'N/A'}
                    subtext={trend.change ? `Change: ${(trend.change * 100).toFixed(1)}%` : undefined}
                    colorClass={
                        trend.direction === 'improving' ? 'neon-text-cyan' :
                            trend.direction === 'declining' ? 'text-red-400' : 'text-white'
                    }
                    delay={0}
                />
                <StatCard
                    icon="🎯"
                    label="Overall Mood"
                    value={overall_label || 'N/A'}
                    subtext={`Score: ${overall_mood?.toFixed(3) || '0'}`}
                    delay={0.1}
                />
                <StatCard
                    icon="☀️"
                    label="Best Day"
                    value={best_day?.date?.substring(5) || 'N/A'}
                    subtext={best_day?.mood_label || ''}
                    colorClass="neon-text-cyan"
                    delay={0.2}
                />
                <StatCard
                    icon="🌧️"
                    label="Worst Day"
                    value={worst_day?.date?.substring(5) || 'N/A'}
                    subtext={worst_day?.mood_label || ''}
                    colorClass="text-red-400"
                    delay={0.3}
                />
            </div>

            {/* Mood Timeline Chart */}
            {timelineData.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="glass-card p-6 mb-6"
                >
                    <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                        <span>📈</span> Mood Timeline
                    </h3>
                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height={300}>
                            <AreaChart data={timelineData}>
                                <defs>
                                    <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#00f0ff" stopOpacity={0.0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                                <XAxis
                                    dataKey="date"
                                    tick={{ fill: '#5a5a75', fontSize: 10 }}
                                    interval={Math.max(0, Math.floor(timelineData.length / 15))}
                                    axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
                                />
                                <YAxis
                                    tick={{ fill: '#5a5a75', fontSize: 10 }}
                                    domain={[-1, 1]}
                                    axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Legend
                                    wrapperStyle={{ fontSize: 11, color: '#8a8aa5' }}
                                />
                                <Area
                                    type="monotone"
                                    dataKey="mood_score"
                                    stroke="#00f0ff"
                                    fill="url(#moodGradient)"
                                    strokeWidth={2}
                                    name="Daily Mood"
                                    dot={false}
                                />
                                {timelineData[0]?.ma_7 !== null && (
                                    <Line
                                        type="monotone"
                                        dataKey="ma_7"
                                        stroke="#a855f7"
                                        strokeWidth={2}
                                        dot={false}
                                        name="7-Day Average"
                                        strokeDasharray="5 5"
                                    />
                                )}
                                {timelineData[0]?.ma_30 !== null && (
                                    <Line
                                        type="monotone"
                                        dataKey="ma_30"
                                        stroke="#ec4899"
                                        strokeWidth={2}
                                        dot={false}
                                        name="30-Day Average"
                                        strokeDasharray="8 4"
                                    />
                                )}
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </motion.div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Weekly Mood Pattern */}
                {weekly_pattern.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="glass-card p-6"
                    >
                        <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                            <span>📊</span> Weekly Mood Pattern
                        </h3>
                        <div className="chart-container">
                            <ResponsiveContainer width="100%" height={220}>
                                <BarChart data={weekly_pattern}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                                    <XAxis
                                        dataKey="day"
                                        tick={{ fill: '#5a5a75', fontSize: 10 }}
                                        axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
                                        tickFormatter={(val) => val.substring(0, 3)}
                                    />
                                    <YAxis
                                        tick={{ fill: '#5a5a75', fontSize: 10 }}
                                        domain={[-1, 1]}
                                        axisLine={{ stroke: 'rgba(255,255,255,0.06)' }}
                                    />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Bar
                                        dataKey="avg_mood"
                                        name="Avg Mood"
                                        radius={[6, 6, 0, 0]}
                                        fill="#00f0ff"
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </motion.div>
                )}

                {/* Mood Forecast */}
                {forecastData.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="glass-card p-6"
                    >
                        <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                            <span>🔮</span> 7-Day Mood Forecast
                            <span
                                className="text-[10px] px-2 py-0.5 rounded-full ml-auto font-semibold"
                                style={{
                                    background: forecast.confidence === 'high'
                                        ? 'rgba(34,197,94,0.15)' : forecast.confidence === 'medium'
                                            ? 'rgba(234,179,8,0.15)' : 'rgba(239,68,68,0.15)',
                                    color: forecast.confidence === 'high'
                                        ? '#22c55e' : forecast.confidence === 'medium'
                                            ? '#eab308' : '#ef4444',
                                }}
                            >
                                {forecast.confidence} confidence
                            </span>
                        </h3>
                        <div className="space-y-2">
                            {forecastData.map((day, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.6 + i * 0.05 }}
                                    className="flex items-center gap-3 p-2 rounded-lg"
                                    style={{ background: 'rgba(255,255,255,0.02)' }}
                                >
                                    <span className="text-xs font-mono text-[var(--color-dark-100)] w-10">
                                        Day {day.day_offset}
                                    </span>
                                    <div className="flex-1">
                                        <div className="progress-bar h-2 rounded-full" style={{ background: 'rgba(255,255,255,0.05)' }}>
                                            <div
                                                className="h-full rounded-full"
                                                style={{
                                                    width: `${Math.max(5, (day.projected_score + 1) * 50)}%`,
                                                    background: day.projected_score > 0
                                                        ? `linear-gradient(90deg, #22c55e, #00f0ff)`
                                                        : `linear-gradient(90deg, #ef4444, #f97316)`,
                                                    boxShadow: `0 0 8px ${day.projected_score > 0 ? '#22c55e44' : '#ef444444'}`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <span className="text-xs text-white font-medium w-24 text-right">
                                        {day.mood_label}
                                    </span>
                                </motion.div>
                            ))}
                        </div>
                        {forecast.trend_per_day !== undefined && (
                            <p className="text-[10px] text-[var(--color-dark-200)] mt-3 text-center">
                                Trend: {forecast.trend_per_day > 0 ? '+' : ''}{(forecast.trend_per_day * 100).toFixed(2)}% per day
                            </p>
                        )}
                    </motion.div>
                )}
            </div>
        </div>
    );
}
