import { useState } from 'react';
import { motion } from 'framer-motion';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Cell
} from 'recharts';
import { CHART_COLORS, customTooltipStyle } from '../utils/helpers';

/**
 * WordCloudPanel Component
 * Displays word and emoji frequency analysis with interactive word cloud visualization.
 */

function CustomTooltip({ active, payload }) {
    if (!active || !payload?.length) return null;
    return (
        <div style={customTooltipStyle}>
            <p className="font-medium text-white">
                {payload[0]?.payload?.word || payload[0]?.payload?.emoji}
            </p>
            <p className="text-sm text-[var(--color-neon-cyan)]">
                Count: <span className="font-semibold">{payload[0]?.value}</span>
            </p>
        </div>
    );
}

export default function WordCloudPanel({ wordData }) {
    const [view, setView] = useState('words');
    const [selectedUser, setSelectedUser] = useState('all');

    if (!wordData) return null;

    const users = Object.keys(wordData.user_top_words || {});

    // Get data based on selection
    const getWords = () => {
        if (selectedUser === 'all') return wordData.top_words || [];
        return wordData.user_top_words?.[selectedUser] || [];
    };

    const getEmojis = () => {
        if (selectedUser === 'all') return wordData.top_emojis || [];
        return wordData.user_top_emojis?.[selectedUser] || [];
    };

    const words = getWords();
    const emojis = getEmojis();

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
        >
            {/* Controls */}
            <div className="flex flex-wrap gap-3 items-center justify-between">
                <div className="flex gap-2">
                    <button
                        onClick={() => setView('words')}
                        className={`tab-btn ${view === 'words' ? 'active' : ''}`}
                    >
                        📝 Words
                    </button>
                    <button
                        onClick={() => setView('emojis')}
                        className={`tab-btn ${view === 'emojis' ? 'active' : ''}`}
                    >
                        😊 Emojis
                    </button>
                    <button
                        onClick={() => setView('cloud')}
                        className={`tab-btn ${view === 'cloud' ? 'active' : ''}`}
                    >
                        ☁️ Cloud
                    </button>
                </div>

                {/* User Filter */}
                <select
                    value={selectedUser}
                    onChange={(e) => setSelectedUser(e.target.value)}
                    className="bg-[var(--color-dark-500)] text-white text-sm rounded-lg px-3 py-2 border border-[var(--color-dark-400)] focus:outline-none focus:border-[var(--color-neon-cyan)]"
                >
                    <option value="all">All Users</option>
                    {users.map((user) => (
                        <option key={user} value={user}>{user}</option>
                    ))}
                </select>
            </div>

            {/* Stats Bar */}
            <div className="flex gap-4">
                <div className="glass-card-static px-4 py-2 text-sm">
                    <span className="text-[var(--color-dark-100)]">Unique Words: </span>
                    <span className="font-semibold text-[var(--color-neon-cyan)]">{wordData.total_unique_words || 0}</span>
                </div>
                <div className="glass-card-static px-4 py-2 text-sm">
                    <span className="text-[var(--color-dark-100)]">Unique Emojis: </span>
                    <span className="font-semibold text-[var(--color-neon-pink)]">{wordData.total_unique_emojis || 0}</span>
                </div>
            </div>

            {/* Content */}
            {view === 'words' && (
                <div className="glass-card p-6">
                    <h4 className="text-md font-semibold mb-4 text-white">
                        🔤 Top {words.length} Words
                    </h4>
                    <div className="chart-container">
                        <ResponsiveContainer width="100%" height={400}>
                            <BarChart data={words.slice(0, 25)} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                                <XAxis type="number" stroke="rgba(255,255,255,0.3)" fontSize={11} />
                                <YAxis
                                    dataKey="word"
                                    type="category"
                                    stroke="rgba(255,255,255,0.3)"
                                    fontSize={11}
                                    width={80}
                                    tick={{ fill: '#e2e8f0' }}
                                />
                                <Tooltip content={<CustomTooltip />} />
                                <Bar dataKey="count" name="Frequency" radius={[0, 6, 6, 0]}>
                                    {words.slice(0, 25).map((_, i) => (
                                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} fillOpacity={0.8} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}

            {view === 'emojis' && (
                <div className="glass-card p-6">
                    <h4 className="text-md font-semibold mb-4 text-white">
                        😊 Emoji Frequency
                    </h4>
                    {emojis.length > 0 ? (
                        <div className="grid grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-3">
                            {emojis.map((item, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, scale: 0.8 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: i * 0.03 }}
                                    className="stat-card text-center py-4"
                                >
                                    <div className="text-3xl mb-2">{item.emoji}</div>
                                    <div className="text-sm font-bold text-[var(--color-neon-cyan)]">{item.count}</div>
                                </motion.div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-center text-[var(--color-dark-100)] py-8">No emojis found</p>
                    )}
                </div>
            )}

            {view === 'cloud' && (
                <div className="glass-card p-6">
                    <h4 className="text-md font-semibold mb-4 text-white">
                        ☁️ Word Cloud
                    </h4>
                    <div className="chart-container flex flex-wrap justify-center items-center gap-2 p-8 min-h-[300px]">
                        {words.slice(0, 40).map((item, i) => {
                            const maxCount = words[0]?.count || 1;
                            const ratio = item.count / maxCount;
                            const fontSize = Math.max(0.7, ratio * 2.5);
                            const opacity = Math.max(0.4, ratio);

                            return (
                                <motion.span
                                    key={i}
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: i * 0.03, type: 'spring' }}
                                    className="inline-block cursor-pointer transition-all duration-200 hover:scale-110"
                                    style={{
                                        fontSize: `${fontSize}rem`,
                                        color: CHART_COLORS[i % CHART_COLORS.length],
                                        opacity,
                                        fontWeight: ratio > 0.5 ? 700 : ratio > 0.3 ? 600 : 400,
                                        padding: '2px 6px',
                                    }}
                                    title={`${item.word}: ${item.count} times`}
                                >
                                    {item.word}
                                </motion.span>
                            );
                        })}
                    </div>
                </div>
            )}
        </motion.div>
    );
}
