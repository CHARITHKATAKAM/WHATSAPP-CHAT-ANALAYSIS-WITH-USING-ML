import { useState } from 'react';
import { motion } from 'framer-motion';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

/**
 * PDFExportButton — Generates a comprehensive PDF analytics report
 * from the dashboard data using jsPDF + autoTable.
 */

export default function PDFExportButton({ analytics, filename, sessionId }) {
    const [isGenerating, setIsGenerating] = useState(false);

    const generatePDF = async () => {
        if (!analytics) return;

        setIsGenerating(true);

        try {
            const doc = new jsPDF('p', 'mm', 'a4');
            const pageWidth = doc.internal.pageSize.getWidth();
            const margin = 15;
            let y = 20;

            // ===== Title Page =====
            doc.setFillColor(10, 10, 15);
            doc.rect(0, 0, pageWidth, doc.internal.pageSize.getHeight(), 'F');

            doc.setTextColor(0, 240, 255);
            doc.setFontSize(24);
            doc.setFont('helvetica', 'bold');
            doc.text('WhatsApp Chat Intelligence Engine', pageWidth / 2, y, { align: 'center' });

            y += 10;
            doc.setTextColor(168, 85, 247);
            doc.setFontSize(12);
            doc.text('Deep NLP-Based Conversational Analytics Report', pageWidth / 2, y, { align: 'center' });

            y += 15;
            doc.setTextColor(138, 138, 165);
            doc.setFontSize(10);
            doc.text(`File: ${filename || 'Unknown'}`, pageWidth / 2, y, { align: 'center' });
            y += 6;
            doc.text(`Generated: ${new Date().toLocaleString()}`, pageWidth / 2, y, { align: 'center' });
            y += 6;
            doc.text(`Session: ${sessionId?.substring(0, 8) || 'N/A'}`, pageWidth / 2, y, { align: 'center' });

            // Divider
            y += 12;
            doc.setDrawColor(0, 240, 255);
            doc.setLineWidth(0.5);
            doc.line(margin, y, pageWidth - margin, y);

            // ===== Overview Statistics =====
            y += 12;
            doc.setTextColor(255, 255, 255);
            doc.setFontSize(16);
            doc.setFont('helvetica', 'bold');
            doc.text('📊 Conversation Overview', margin, y);

            const stats = analytics.basic_stats?.overview;
            if (stats) {
                y += 8;
                const overviewData = [
                    ['Total Messages', stats.total_messages?.toLocaleString() || '0'],
                    ['Total Words', stats.total_words?.toLocaleString() || '0'],
                    ['Total Emojis', stats.total_emojis?.toLocaleString() || '0'],
                    ['Total Media', stats.total_media?.toLocaleString() || '0'],
                    ['Participants', stats.participant_count?.toString() || '0'],
                    ['Most Active User', stats.most_active_user?.name || 'N/A'],
                    ['Most Active Day', stats.most_active_day?.day || 'N/A'],
                    ['Date Range', `${stats.date_range?.start || 'N/A'} to ${stats.date_range?.end || 'N/A'}`],
                ];

                autoTable(doc, {
                    startY: y,
                    head: [['Metric', 'Value']],
                    body: overviewData,
                    theme: 'plain',
                    styles: {
                        textColor: [200, 200, 220],
                        fillColor: [20, 20, 37],
                        fontSize: 9,
                        cellPadding: 4,
                    },
                    headStyles: {
                        textColor: [0, 240, 255],
                        fillColor: [26, 26, 48],
                        fontStyle: 'bold',
                        fontSize: 10,
                    },
                    alternateRowStyles: {
                        fillColor: [15, 15, 26],
                    },
                    margin: { left: margin, right: margin },
                });

                y = doc.lastAutoTable.finalY + 10;
            }

            // ===== Per-User Statistics =====
            const userStats = analytics.basic_stats?.user_stats;
            if (userStats) {
                if (y > 230) { doc.addPage(); y = 20; }

                doc.setTextColor(255, 255, 255);
                doc.setFontSize(14);
                doc.setFont('helvetica', 'bold');
                doc.text('👥 Per-User Statistics', margin, y);
                y += 6;

                const userData = Object.entries(userStats).map(([sender, data]) => [
                    sender,
                    data.message_count,
                    data.word_count,
                    data.emoji_count,
                    data.media_count,
                    data.avg_message_length,
                ]);

                autoTable(doc, {
                    startY: y,
                    head: [['User', 'Messages', 'Words', 'Emojis', 'Media', 'Avg Length']],
                    body: userData,
                    theme: 'plain',
                    styles: {
                        textColor: [200, 200, 220],
                        fillColor: [20, 20, 37],
                        fontSize: 8,
                        cellPadding: 3,
                    },
                    headStyles: {
                        textColor: [168, 85, 247],
                        fillColor: [26, 26, 48],
                        fontStyle: 'bold',
                        fontSize: 9,
                    },
                    alternateRowStyles: { fillColor: [15, 15, 26] },
                    margin: { left: margin, right: margin },
                });

                y = doc.lastAutoTable.finalY + 10;
            }

            // ===== Sentiment Analysis =====
            if (analytics.sentiment?.overall) {
                if (y > 230) { doc.addPage(); y = 20; }

                doc.setTextColor(255, 255, 255);
                doc.setFontSize(14);
                doc.setFont('helvetica', 'bold');
                doc.text('💬 Sentiment Analysis', margin, y);
                y += 6;

                const sentimentOverall = analytics.sentiment.overall;
                const sentimentData = [
                    ['Overall Sentiment', sentimentOverall.dominant_sentiment || 'N/A'],
                    ['Positive Messages', `${sentimentOverall.positive_percentage || 0}%`],
                    ['Negative Messages', `${sentimentOverall.negative_percentage || 0}%`],
                    ['Neutral Messages', `${sentimentOverall.neutral_percentage || 0}%`],
                    ['Avg Compound Score', sentimentOverall.avg_compound?.toFixed(3) || '0'],
                ];

                autoTable(doc, {
                    startY: y,
                    head: [['Metric', 'Value']],
                    body: sentimentData,
                    theme: 'plain',
                    styles: {
                        textColor: [200, 200, 220],
                        fillColor: [20, 20, 37],
                        fontSize: 9,
                        cellPadding: 4,
                    },
                    headStyles: {
                        textColor: [0, 240, 255],
                        fillColor: [26, 26, 48],
                        fontStyle: 'bold',
                    },
                    alternateRowStyles: { fillColor: [15, 15, 26] },
                    margin: { left: margin, right: margin },
                });

                y = doc.lastAutoTable.finalY + 10;
            }

            // ===== Emotion Detection =====
            if (analytics.emotions?.overall?.distribution) {
                if (y > 230) { doc.addPage(); y = 20; }

                doc.setTextColor(255, 255, 255);
                doc.setFontSize(14);
                doc.setFont('helvetica', 'bold');
                doc.text('❤️ Emotion Detection', margin, y);
                y += 6;

                const emotionData = Object.entries(analytics.emotions.overall.distribution).map(
                    ([emotion, count]) => [emotion, count.toString()]
                );

                autoTable(doc, {
                    startY: y,
                    head: [['Emotion', 'Count']],
                    body: emotionData,
                    theme: 'plain',
                    styles: {
                        textColor: [200, 200, 220],
                        fillColor: [20, 20, 37],
                        fontSize: 9,
                        cellPadding: 4,
                    },
                    headStyles: {
                        textColor: [236, 72, 153],
                        fillColor: [26, 26, 48],
                        fontStyle: 'bold',
                    },
                    alternateRowStyles: { fillColor: [15, 15, 26] },
                    margin: { left: margin, right: margin },
                });

                y = doc.lastAutoTable.finalY + 10;
            }

            // ===== Toxicity Report =====
            if (analytics.toxicity?.overall) {
                if (y > 230) { doc.addPage(); y = 20; }

                doc.setTextColor(255, 255, 255);
                doc.setFontSize(14);
                doc.setFont('helvetica', 'bold');
                doc.text('🚨 Toxicity Report', margin, y);
                y += 6;

                const toxData = analytics.toxicity.overall;
                const toxRows = [
                    ['Total Analyzed', toxData.total_analyzed?.toString() || '0'],
                    ['Toxic Messages', toxData.total_toxic?.toString() || '0'],
                    ['Toxicity Rate', `${toxData.toxicity_rate || 0}%`],
                    ['Avg Toxicity Score', toxData.avg_toxicity_score?.toFixed(3) || '0'],
                ];

                autoTable(doc, {
                    startY: y,
                    head: [['Metric', 'Value']],
                    body: toxRows,
                    theme: 'plain',
                    styles: {
                        textColor: [200, 200, 220],
                        fillColor: [20, 20, 37],
                        fontSize: 9,
                        cellPadding: 4,
                    },
                    headStyles: {
                        textColor: [239, 68, 68],
                        fillColor: [26, 26, 48],
                        fontStyle: 'bold',
                    },
                    alternateRowStyles: { fillColor: [15, 15, 26] },
                    margin: { left: margin, right: margin },
                });

                y = doc.lastAutoTable.finalY + 10;
            }

            // ===== Personality Prediction =====
            if (analytics.personality?.user_personalities) {
                if (y > 210) { doc.addPage(); y = 20; }

                doc.setTextColor(255, 255, 255);
                doc.setFontSize(14);
                doc.setFont('helvetica', 'bold');
                doc.text('🎭 Personality Prediction', margin, y);
                y += 6;

                for (const [sender, data] of Object.entries(analytics.personality.user_personalities)) {
                    if (y > 240) { doc.addPage(); y = 20; }

                    doc.setTextColor(168, 85, 247);
                    doc.setFontSize(11);
                    doc.text(`${sender} — ${data.personality_type?.type || 'Unknown'}`, margin, y);
                    y += 5;

                    const traitRows = Object.entries(data.traits).map(([trait, info]) => [
                        info.description,
                        `${info.score}%`,
                        info.level,
                    ]);

                    autoTable(doc, {
                        startY: y,
                        head: [['Trait', 'Score', 'Level']],
                        body: traitRows,
                        theme: 'plain',
                        styles: {
                            textColor: [200, 200, 220],
                            fillColor: [20, 20, 37],
                            fontSize: 8,
                            cellPadding: 3,
                        },
                        headStyles: {
                            textColor: [168, 85, 247],
                            fillColor: [26, 26, 48],
                            fontStyle: 'bold',
                            fontSize: 9,
                        },
                        alternateRowStyles: { fillColor: [15, 15, 26] },
                        margin: { left: margin, right: margin },
                    });

                    y = doc.lastAutoTable.finalY + 8;
                }
            }

            // ===== Relationship Score =====
            if (analytics.relationship?.scores) {
                if (y > 230) { doc.addPage(); y = 20; }

                doc.setTextColor(255, 255, 255);
                doc.setFontSize(14);
                doc.setFont('helvetica', 'bold');
                doc.text('💪 Relationship Strength', margin, y);
                y += 6;

                const relData = Object.entries(analytics.relationship.scores).map(
                    ([metric, score]) => [
                        metric.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                        typeof score === 'number' ? `${score.toFixed(1)}%` : score,
                    ]
                );

                autoTable(doc, {
                    startY: y,
                    head: [['Metric', 'Score']],
                    body: relData,
                    theme: 'plain',
                    styles: {
                        textColor: [200, 200, 220],
                        fillColor: [20, 20, 37],
                        fontSize: 9,
                        cellPadding: 4,
                    },
                    headStyles: {
                        textColor: [34, 197, 94],
                        fillColor: [26, 26, 48],
                        fontStyle: 'bold',
                    },
                    alternateRowStyles: { fillColor: [15, 15, 26] },
                    margin: { left: margin, right: margin },
                });
            }

            // ===== Footer on all pages =====
            const pageCount = doc.internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setTextColor(90, 90, 117);
                doc.setFontSize(8);
                doc.text(
                    `WhatsApp Chat Intelligence Engine — Page ${i} of ${pageCount}`,
                    pageWidth / 2,
                    doc.internal.pageSize.getHeight() - 10,
                    { align: 'center' }
                );
            }

            // Save PDF with human-readable filename
            const baseName = filename
                ? filename.replace(/\.txt$/i, '').replace(/[^a-zA-Z0-9_\- ]/g, '_')
                : 'whatsapp_analytics';
            doc.save(`${baseName}_Report.pdf`);
        } catch (err) {
            console.error('PDF generation error:', err);
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <motion.button
            onClick={generatePDF}
            disabled={isGenerating || !analytics}
            className="btn-secondary text-xs hidden sm:inline-flex items-center gap-1"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            style={{
                opacity: isGenerating ? 0.6 : 1,
                cursor: isGenerating ? 'wait' : 'pointer',
            }}
        >
            {isGenerating ? (
                <>
                    <span className="inline-block w-3 h-3 border border-white/30 border-t-[var(--color-neon-cyan)] rounded-full animate-spin" />
                    Generating...
                </>
            ) : (
                '📄 PDF Report'
            )}
        </motion.button>
    );
}
