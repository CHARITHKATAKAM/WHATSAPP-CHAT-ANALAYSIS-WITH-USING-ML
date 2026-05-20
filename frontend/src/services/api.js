/**
 * API Service Layer
 * Handles all communication with the Flask backend.
 */

const API_BASE = '/api';

/**
 * Upload a WhatsApp chat file for analysis.
 * @param {File} file - The .txt chat file
 * @param {Function} onProgress - Progress callback
 * @returns {Promise<Object>} Upload result with session_id
 */
export async function uploadChatFile(file, onProgress) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE}/upload`, {
        method: 'POST',
        body: formData,
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || error.error || 'Upload failed');
    }

    return response.json();
}

/**
 * Get full analytics for a session.
 */
export async function getFullAnalytics(sessionId) {
    const response = await fetch(`${API_BASE}/analytics/${sessionId}`);
    if (!response.ok) throw new Error('Failed to fetch analytics');
    return response.json();
}

/**
 * Get basic statistics.
 */
export async function getBasicStats(sessionId) {
    const response = await fetch(`${API_BASE}/stats/${sessionId}`);
    if (!response.ok) throw new Error('Failed to fetch stats');
    return response.json();
}

/**
 * Get timeline data.
 */
export async function getTimeline(sessionId) {
    const response = await fetch(`${API_BASE}/timeline/${sessionId}`);
    if (!response.ok) throw new Error('Failed to fetch timeline');
    return response.json();
}

/**
 * Get word frequency data.
 */
export async function getWordCloud(sessionId) {
    const response = await fetch(`${API_BASE}/wordcloud/${sessionId}`);
    if (!response.ok) throw new Error('Failed to fetch word data');
    return response.json();
}

/**
 * Get sentiment analysis results.
 */
export async function getSentiment(sessionId) {
    const response = await fetch(`${API_BASE}/sentiment/${sessionId}`);
    if (!response.ok) throw new Error('Failed to fetch sentiment');
    return response.json();
}

/**
 * Get emotion detection results.
 */
export async function getEmotions(sessionId) {
    const response = await fetch(`${API_BASE}/emotions/${sessionId}`);
    if (!response.ok) throw new Error('Failed to fetch emotions');
    return response.json();
}

/**
 * Get toxicity detection results.
 */
export async function getToxicity(sessionId) {
    const response = await fetch(`${API_BASE}/toxicity/${sessionId}`);
    if (!response.ok) throw new Error('Failed to fetch toxicity');
    return response.json();
}

/**
 * Get response time analytics.
 */
export async function getResponseTime(sessionId) {
    const response = await fetch(`${API_BASE}/response-time/${sessionId}`);
    if (!response.ok) throw new Error('Failed to fetch response time');
    return response.json();
}

/**
 * Get relationship score.
 */
export async function getRelationship(sessionId) {
    const response = await fetch(`${API_BASE}/relationship/${sessionId}`);
    if (!response.ok) throw new Error('Failed to fetch relationship data');
    return response.json();
}

/**
 * Get personality prediction results.
 */
export async function getPersonality(sessionId) {
    const response = await fetch(`${API_BASE}/personality/${sessionId}`);
    if (!response.ok) throw new Error('Failed to fetch personality data');
    return response.json();
}

/**
 * Get mood forecast analytics.
 */
export async function getMoodForecast(sessionId) {
    const response = await fetch(`${API_BASE}/mood-forecast/${sessionId}`);
    if (!response.ok) throw new Error('Failed to fetch mood forecast');
    return response.json();
}

/**
 * Get sentiment shift detection results.
 */
export async function getSentimentShifts(sessionId) {
    const response = await fetch(`${API_BASE}/sentiment-shifts/${sessionId}`);
    if (!response.ok) throw new Error('Failed to fetch sentiment shifts');
    return response.json();
}

/**
 * Get group dominance analysis.
 */
export async function getGroupDominance(sessionId) {
    const response = await fetch(`${API_BASE}/group-dominance/${sessionId}`);
    if (!response.ok) throw new Error('Failed to fetch group dominance');
    return response.json();
}

/**
 * Export analytics as CSV.
 */
export function getExportCSVUrl(sessionId) {
    return `${API_BASE}/export/csv/${sessionId}`;
}

/**
 * Export analytics as JSON.
 */
export function getExportJSONUrl(sessionId) {
    return `${API_BASE}/export/json/${sessionId}`;
}

/**
 * Health check.
 */
export async function healthCheck() {
    try {
        const response = await fetch(`${API_BASE}/health`);
        return response.ok;
    } catch {
        return false;
    }
}
