import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import FileUpload from './components/FileUpload';
import StatsOverview from './components/StatsOverview';
import TimelineCharts from './components/TimelineCharts';
import SentimentPanel from './components/SentimentPanel';
import EmotionPanel from './components/EmotionPanel';
import ToxicityPanel from './components/ToxicityPanel';
import WordCloudPanel from './components/WordCloudPanel';
import ResponseTimePanel from './components/ResponseTimePanel';
import RelationshipPanel from './components/RelationshipPanel';
import PersonalityPanel from './components/PersonalityPanel';
import MoodForecastPanel from './components/MoodForecastPanel';
import SentimentShiftPanel from './components/SentimentShiftPanel';
import GroupDominancePanel from './components/GroupDominancePanel';
import PDFExportButton from './components/PDFExportButton';
import { uploadChatFile, getExportCSVUrl, getExportJSONUrl } from './services/api';

/**
 * Main Application — WhatsApp Chat Intelligence Engine
 * Premium SaaS AI Analytics Dashboard
 */

const DASHBOARD_TABS = [
  { key: 'overview', label: 'Overview', icon: '📊' },
  { key: 'timeline', label: 'Timeline', icon: '📈' },
  { key: 'sentiment', label: 'Sentiment', icon: '💬' },
  { key: 'emotions', label: 'Emotions', icon: '❤️' },
  { key: 'toxicity', label: 'Toxicity', icon: '🚨' },
  { key: 'words', label: 'Words', icon: '☁️' },
  { key: 'response', label: 'Response', icon: '⏱️' },
  { key: 'relationship', label: 'Relationship', icon: '💪' },
  { key: 'personality', label: 'Personality', icon: '🎭' },
  { key: 'mood', label: 'Mood', icon: '📉' },
  { key: 'shifts', label: 'Shifts', icon: '🔄' },
  { key: 'dominance', label: 'Dominance', icon: '👥' },
];

export default function App() {
  const [sessionId, setSessionId] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [filename, setFilename] = useState('');

  const handleFileSelect = useCallback(async (file) => {
    setIsUploading(true);
    setError(null);

    try {
      const result = await uploadChatFile(file);

      if (result.success) {
        setSessionId(result.session_id);
        setFilename(file.name);

        const response = await fetch(`/api/analytics/${result.session_id}`);
        const data = await response.json();
        setAnalytics(data.analytics);
      }
    } catch (err) {
      setError(err.message || 'Failed to process file. Please try again.');
      console.error('Upload error:', err);
    } finally {
      setIsUploading(false);
    }
  }, []);

  const handleReset = () => {
    setSessionId(null);
    setAnalytics(null);
    setError(null);
    setActiveTab('overview');
    setFilename('');
  };

  /**
   * Download a file from the given URL with a proper human-readable filename.
   */
  const handleDownload = useCallback(async (url, extension) => {
    try {
      const baseName = filename
        ? filename.replace(/\.txt$/i, '').replace(/[^a-zA-Z0-9_\- ]/g, '_')
        : 'whatsapp_analytics';
      const downloadFilename = `${baseName}_analytics.${extension}`;

      const response = await fetch(url);
      if (!response.ok) throw new Error('Download failed');
      const blob = await response.blob();

      // Native blob download — no external dependency needed
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = downloadFilename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      console.error(`Download error (${extension}):`, err);
    }
  }, [filename]);

  const renderTabContent = () => {
    if (!analytics) return null;

    switch (activeTab) {
      case 'overview':
        return <StatsOverview stats={analytics.basic_stats} />;
      case 'timeline':
        return <TimelineCharts timeline={analytics.timeline} />;
      case 'sentiment':
        return <SentimentPanel sentiment={analytics.sentiment} />;
      case 'emotions':
        return <EmotionPanel emotions={analytics.emotions} />;
      case 'toxicity':
        return <ToxicityPanel toxicity={analytics.toxicity} />;
      case 'words':
        return <WordCloudPanel wordData={analytics.word_frequency} />;
      case 'response':
        return <ResponseTimePanel responseTime={analytics.response_time} />;
      case 'relationship':
        return <RelationshipPanel relationship={analytics.relationship} />;
      case 'personality':
        return <PersonalityPanel personality={analytics.personality} />;
      case 'mood':
        return <MoodForecastPanel moodForecast={analytics.mood_forecast} />;
      case 'shifts':
        return <SentimentShiftPanel sentimentShifts={analytics.sentiment_shifts} />;
      case 'dominance':
        return <GroupDominancePanel groupDominance={analytics.group_dominance} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen relative">
      {/* Ambient Background */}
      <div className="ambient-bg">
        <div className="ambient-orb ambient-orb-1" />
        <div className="ambient-orb ambient-orb-2" />
        <div className="ambient-orb ambient-orb-3" />
      </div>

      {/* Main Content */}
      <div className="relative z-10">

        {/* ============ HEADER ============ */}
        <header className="app-header">
          <div className="app-header-inner">
            {/* Logo */}
            <div
              className="flex items-center gap-3 cursor-pointer select-none"
              onClick={handleReset}
            >
              <motion.div
                className="w-10 h-10 rounded-xl bg-gradient-to-br from-[var(--color-neon-cyan)] to-[var(--color-neon-purple)] flex items-center justify-center text-lg shadow-lg"
                style={{ boxShadow: '0 4px 20px rgba(0,240,255,0.15)' }}
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              >
                💬
              </motion.div>
              <div>
                <h1 className="text-base font-bold text-white leading-tight tracking-tight">
                  Chat Intelligence
                </h1>
                <p className="text-[10px] text-[var(--color-dark-200)] tracking-widest uppercase">
                  NLP Analytics Engine
                </p>
              </div>
            </div>

            {/* Header Actions */}
            <div className="header-actions">
              {sessionId && (
                <>
                  <PDFExportButton
                    analytics={analytics}
                    filename={filename}
                    sessionId={sessionId}
                  />
                  <button
                    onClick={() => handleDownload(getExportCSVUrl(sessionId), 'csv')}
                    className="btn-secondary text-xs hidden md:inline-flex items-center gap-1.5"
                  >
                    📥 CSV
                  </button>
                  <button
                    onClick={() => handleDownload(getExportJSONUrl(sessionId), 'json')}
                    className="btn-secondary text-xs hidden md:inline-flex items-center gap-1.5"
                  >
                    📄 JSON
                  </button>
                  <div className="w-px h-6 bg-[rgba(255,255,255,0.06)] hidden md:block" />
                  <button
                    onClick={handleReset}
                    className="btn-secondary text-xs"
                  >
                    🔄 New
                  </button>
                </>
              )}
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[var(--color-neon-cyan)] to-[var(--color-neon-purple)] flex items-center justify-center text-[11px] font-bold text-white ml-1 shadow-lg"
                style={{ boxShadow: '0 2px 12px rgba(0,240,255,0.12)' }}>
                AI
              </div>
            </div>
          </div>
        </header>

        {/* ============ MAIN ============ */}
        <main style={{ maxWidth: 1280, marginLeft: 'auto', marginRight: 'auto', paddingLeft: 24, paddingRight: 24 }}>
          <AnimatePresence mode="wait">
            {!sessionId ? (
              /* ====== UPLOAD VIEW ====== */
              <motion.div
                key="upload"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex flex-col items-center w-full text-center pt-28 sm:pt-32 pb-20"
              >
                {/* ── Hero Section ── */}
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7 }}
                  className="text-center"
                >
                  {/* Brain Icon */}
                  <motion.div
                    className="text-7xl sm:text-8xl mb-10"
                    animate={{ scale: [1, 1.06, 1] }}
                    transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    🧠
                  </motion.div>

                  {/* Main Title */}
                  <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.15] mb-8">
                    <span className="gradient-text block">WhatsApp Chat</span>
                    <span className="text-white block mt-2">Intelligence Engine</span>
                  </h1>

                  {/* Subtitle */}
                  <p className="text-base sm:text-lg text-[var(--color-dark-100)] max-w-xl mx-auto leading-relaxed mb-0">
                    Deep NLP-Based Conversational Analytics.
                    <br className="hidden sm:block" />
                    Transform your chats into behavioral intelligence.
                  </p>
                </motion.div>

                {/* ── Spacer ── */}
                <div className="h-14 sm:h-16" />

                {/* ── Upload Box ── */}
                <FileUpload
                  onFileSelect={handleFileSelect}
                  isUploading={isUploading}
                />

                {/* ── Error ── */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-10 p-5 rounded-2xl bg-[rgba(239,68,68,0.06)] border border-[rgba(239,68,68,0.12)] text-red-400 text-sm max-w-md text-center"
                  >
                    ❌ {error}
                  </motion.div>
                )}

                {/* ── Spacer ── */}
                <div className="h-16 sm:h-20" />

                {/* ── Feature Cards ── */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.6 }}
                  className="w-full max-w-4xl"
                >
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    {[
                      { icon: '💬', title: 'Sentiment Analysis', desc: 'AI-powered mood detection across conversations' },
                      { icon: '❤️', title: 'Emotion Engine', desc: '6 emotion categories with deep analysis' },
                      { icon: '📈', title: 'Timeline Intel', desc: 'Activity patterns, trends & peak hours' },
                      { icon: '💪', title: 'Relationship Score', desc: 'Bond strength & interaction metrics' },
                    ].map((feature, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.75 + i * 0.1, duration: 0.5 }}
                        className="glass-card p-8 text-center group cursor-default"
                      >
                        <div className="text-4xl mb-5 group-hover:scale-110 transition-transform duration-300">{feature.icon}</div>
                        <h3 className="text-sm font-bold text-white mb-2 tracking-tight">{feature.title}</h3>
                        <p className="text-xs text-[var(--color-dark-100)] leading-relaxed">{feature.desc}</p>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            ) : (
              /* ====== DASHBOARD VIEW ====== */
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="py-10"
              >
                {/* Dashboard Header */}
                <div className="mb-8">
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Analytics Dashboard
                  </h2>
                  <p className="text-sm text-[var(--color-dark-100)] mt-1">
                    Analyzing{' '}
                    <span className="text-[var(--color-neon-cyan)] font-medium">{filename}</span>
                  </p>
                </div>

                {/* Tab Navigation */}
                <div className="mb-8">
                  <div className="tab-nav-wrapper">
                    <div className="flex gap-1 p-0.5">
                      {DASHBOARD_TABS.map((tab) => (
                        <button
                          key={tab.key}
                          onClick={() => setActiveTab(tab.key)}
                          className={`tab-btn flex items-center gap-1.5 ${activeTab === tab.key ? 'active' : ''
                            }`}
                        >
                          <span className="text-xs">{tab.icon}</span>
                          <span>{tab.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Tab Content */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.3 }}
                  >
                    {renderTabContent()}
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* ============ FOOTER ============ */}
        <footer className="mt-20 py-8">
          <div className="section-divider" style={{ margin: '0 auto 32px', maxWidth: '1280px' }} />
          <div className="max-w-[1280px] mx-auto px-8 text-center">
            <p className="text-xs text-[var(--color-dark-200)] tracking-wide">
              💬 WhatsApp Chat Intelligence Engine &nbsp;·&nbsp; Deep NLP Analytics Platform &nbsp;·&nbsp;
              Built with React, Flask & scikit-learn
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
