import { useState } from 'react';
import { motion } from 'framer-motion';
import {
    AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { customTooltipStyle, formatDate, CHART_COLORS } from '../utils/helpers';

/**
 * TimelineCharts Component
 * Interactive timeline visualizations: daily, monthly, hourly, weekly, heatmap.
 */

const TABS = [
    { key: 'daily', label: '📈 Daily', icon: '📈' },
    { key: 'monthly', label: '📊 Monthly', icon: '📊' },
    { key: 'hourly', label: '⏰ Hourly', icon: '⏰' },
    { key: 'weekly', label: '📅 Weekly', icon: '📅' },
    { key: 'heatmap', label: '🔥 Heatmap', icon: '🔥' },
];

function CustomTooltip({ active, payload, label }) {
    if (!active || !payload?.length) return null;
    return (
        <div style={customTooltipStyle}>
            <p className="font-medium text-white mb-1">{label}</p>
            {payload.map((entry, i) => (
                <p key={i} style={{ color: entry.color }} className="text-sm">
                    {entry.name}: <span className="font-semibold">{entry.value}</span>
                </p>
            ))}
        </div>
    );
}

export default function TimelineCharts({ timeline }) {
    const [activeTab, setActiveTab] = useState('daily');

    if (!timeline) return null;

    const renderChart = () => {
        switch (activeTab) {
            case 'daily':
                return (
                    <ResponsiveContainer width="100%" height={350}>
                        <AreaChart data={timeline.daily?.slice(-90) || []}>
                            <defs>
                                <linearGradient id="dailyGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#00f0ff" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#00f0ff" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                            <XAxis
                                dataKey="date"
                                tickFormatter={formatDate}
                                stroke="rgba(255,255,255,0.3)"
                                fontSize={11}
                                interval="preserveStartEnd"
                            />
                            <YAxis stroke="rgba(255,255,255,0.3)" fontSize={11} />
                            <Tooltip content={<CustomTooltip />} />
                            <Area
                                type="monotone"
                                dataKey="count"
                                stroke="#00f0ff"
                                fill="url(#dailyGrad)"
                                strokeWidth={2}
                                name="Messages"
                                dot={false}
                                activeDot={{ r: 4, fill: '#00f0ff' }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                );

            case 'monthly':
                return (
                    <ResponsiveContainer width="100%" height={350}>
                        <BarChart data={timeline.monthly || []}>
                            <defs>
                                <linearGradient id="monthlyGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#a855f7" stopOpacity={0.9} />
                                    <stop offset="100%" stopColor="#a855f7" stopOpacity={0.3} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                            <XAxis dataKey="month" stroke="rgba(255,255,255,0.3)" fontSize={11} />
                            <YAxis stroke="rgba(255,255,255,0.3)" fontSize={11} />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="count" fill="url(#monthlyGrad)" name="Messages" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                );

            case 'hourly':
                return (
                    <ResponsiveContainer width="100%" height={350}>
                        <BarChart data={timeline.hourly || []}>
                            <defs>
                                <linearGradient id="hourlyGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#ec4899" stopOpacity={0.9} />
                                    <stop offset="100%" stopColor="#ec4899" stopOpacity={0.3} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                            <XAxis
                                dataKey="hour"
                                stroke="rgba(255,255,255,0.3)"
                                fontSize={11}
                                tickFormatter={(h) => `${h}:00`}
                            />
                            <YAxis stroke="rgba(255,255,255,0.3)" fontSize={11} />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="count" fill="url(#hourlyGrad)" name="Messages" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                );

            case 'weekly':
                return (
                    <ResponsiveContainer width="100%" height={350}>
                        <BarChart data={timeline.weekly || []}>
                            <defs>
                                <linearGradient id="weeklyGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#22c55e" stopOpacity={0.9} />
                                    <stop offset="100%" stopColor="#22c55e" stopOpacity={0.3} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                            <XAxis dataKey="day" stroke="rgba(255,255,255,0.3)" fontSize={11} />
                            <YAxis stroke="rgba(255,255,255,0.3)" fontSize={11} />
                            <Tooltip content={<CustomTooltip />} />
                            <Bar dataKey="count" fill="url(#weeklyGrad)" name="Messages" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                );

            case 'heatmap':
                return <HeatmapView data={timeline.heatmap || []} />;

            default:
                return null;
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="glass-card p-6"
        >
            <h3 className="text-lg font-semibold mb-4 gradient-text">
                📈 Timeline Intelligence
            </h3>

            {/* Tab Navigation */}
            <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
                {TABS.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`tab-btn ${activeTab === tab.key ? 'active' : ''}`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Chart */}
            <div className="chart-container">
                {renderChart()}
            </div>
        </motion.div>
    );
}

/**
 * Heatmap View - Hour vs Day activity visualization
 */
function HeatmapView({ data }) {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const hours = Array.from({ length: 24 }, (_, i) => i);

    // Build lookup
    const lookup = {};
    let maxCount = 1;
    data.forEach((d) => {
        const key = `${d.day}-${d.hour}`;
        lookup[key] = d.count;
        if (d.count > maxCount) maxCount = d.count;
    });

    const getColor = (count) => {
        if (count === 0) return 'rgba(255, 255, 255, 0.02)';
        const intensity = count / maxCount;
        if (intensity < 0.25) return 'rgba(0, 240, 255, 0.1)';
        if (intensity < 0.5) return 'rgba(0, 240, 255, 0.25)';
        if (intensity < 0.75) return 'rgba(0, 240, 255, 0.5)';
        return 'rgba(0, 240, 255, 0.8)';
    };

    return (
        <div className="overflow-x-auto">
            <div className="min-w-[700px]">
                {/* Hour labels */}
                <div className="flex ml-24 mb-1">
                    {hours.map((h) => (
                        <div key={h} className="flex-1 text-center text-[10px] text-[var(--color-dark-100)]">
                            {h % 3 === 0 ? `${h}` : ''}
                        </div>
                    ))}
                </div>

                {/* Grid */}
                {days.map((day) => (
                    <div key={day} className="flex items-center mb-1">
                        <div className="w-24 text-xs text-[var(--color-dark-100)] text-right pr-3 shrink-0">
                            {day.slice(0, 3)}
                        </div>
                        <div className="flex flex-1 gap-[2px]">
                            {hours.map((hour) => {
                                const count = lookup[`${day}-${hour}`] || 0;
                                return (
                                    <div
                                        key={hour}
                                        className="flex-1 h-6 rounded-sm transition-all duration-200 hover:scale-110 cursor-pointer"
                                        style={{ backgroundColor: getColor(count) }}
                                        title={`${day} ${hour}:00 - ${count} messages`}
                                    />
                                );
                            })}
                        </div>
                    </div>
                ))}

                {/* Legend */}
                <div className="flex items-center justify-end gap-2 mt-3">
                    <span className="text-[10px] text-[var(--color-dark-100)]">Less</span>
                    {[0.02, 0.1, 0.25, 0.5, 0.8].map((opacity, i) => (
                        <div
                            key={i}
                            className="w-4 h-4 rounded-sm"
                            style={{ backgroundColor: `rgba(0, 240, 255, ${opacity})` }}
                        />
                    ))}
                    <span className="text-[10px] text-[var(--color-dark-100)]">More</span>
                </div>
            </div>
        </div>
    );
}
