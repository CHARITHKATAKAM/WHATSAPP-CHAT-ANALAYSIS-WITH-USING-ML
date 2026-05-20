/**
 * Utility color palettes and formatters for the dashboard.
 */

// Chart color palette - neon themed
export const CHART_COLORS = [
    '#00f0ff', // cyan
    '#a855f7', // purple
    '#ec4899', // pink
    '#22c55e', // green
    '#f97316', // orange
    '#3b82f6', // blue
    '#eab308', // yellow
    '#ef4444', // red
    '#06b6d4', // teal
    '#8b5cf6', // violet
];

// Sentiment colors
export const SENTIMENT_COLORS = {
    Positive: '#22c55e',
    Negative: '#ef4444',
    Neutral: '#3b82f6',
};

// Emotion colors
export const EMOTION_COLORS = {
    Happy: '#22c55e',
    Angry: '#ef4444',
    Sad: '#3b82f6',
    Love: '#ec4899',
    Fear: '#eab308',
    Surprise: '#f97316',
    Neutral: '#64748b',
};

// Emotion icons
export const EMOTION_ICONS = {
    Happy: '😊',
    Angry: '😠',
    Sad: '😢',
    Love: '❤️',
    Fear: '😨',
    Surprise: '😮',
    Neutral: '😐',
};

/**
 * Format large numbers with K/M suffixes.
 */
export function formatNumber(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num?.toString() || '0';
}

/**
 * Format seconds into human-readable duration.
 */
export function formatDuration(seconds) {
    if (seconds < 60) return `${Math.round(seconds)}s`;
    if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
    if (seconds < 86400) return `${(seconds / 3600).toFixed(1)}h`;
    return `${(seconds / 86400).toFixed(1)}d`;
}

/**
 * Format date string to a short format.
 */
export function formatDate(dateStr) {
    try {
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    } catch {
        return dateStr;
    }
}

/**
 * Calculate percentage.
 */
export function percentage(value, total) {
    if (!total) return 0;
    return Math.round((value / total) * 100);
}

/**
 * Truncate text with ellipsis.
 */
export function truncate(text, maxLength = 50) {
    if (!text) return '';
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
}

/**
 * Custom tooltip style for Recharts.
 */
export const customTooltipStyle = {
    backgroundColor: 'rgba(20, 20, 37, 0.95)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '10px',
    padding: '12px 16px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
    color: '#e2e8f0',
    fontSize: '0.85rem',
};
