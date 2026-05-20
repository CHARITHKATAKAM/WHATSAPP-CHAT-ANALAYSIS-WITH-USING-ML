import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * FileUpload — Premium drag-and-drop zone with luxurious spacing.
 */
export default function FileUpload({ onFileSelect, isUploading }) {
    const [dragMessage, setDragMessage] = useState('');

    const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
        if (rejectedFiles.length > 0) {
            setDragMessage('❌ Only .txt files are accepted');
            setTimeout(() => setDragMessage(''), 3000);
            return;
        }
        if (acceptedFiles.length > 0) {
            onFileSelect(acceptedFiles[0]);
        }
    }, [onFileSelect]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'text/plain': ['.txt'] },
        maxFiles: 1,
        maxSize: 50 * 1024 * 1024,
        disabled: isUploading,
    });

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }}
            className="w-full max-w-2xl mx-auto"
        >
            <div
                {...getRootProps()}
                className={`upload-zone px-8 py-20 text-center ${isDragActive ? 'drag-active' : ''} ${isUploading ? 'opacity-60 cursor-wait' : ''}`}
            >
                <input {...getInputProps()} id="file-upload-input" />

                <AnimatePresence mode="wait">
                    {isUploading ? (
                        <motion.div
                            key="uploading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center gap-6"
                        >
                            <div className="spinner" style={{ width: 48, height: 48 }} />
                            <div>
                                <p className="text-xl font-semibold text-[var(--color-neon-cyan)] mb-2">
                                    🧠 Analyzing your conversation...
                                </p>
                                <p className="text-sm text-[var(--color-dark-100)]">
                                    Running NLP pipeline & ML models
                                </p>
                            </div>
                            <div className="w-72 progress-bar mt-2">
                                <motion.div
                                    className="progress-bar-fill"
                                    style={{ background: 'linear-gradient(90deg, #00f0ff, #a855f7)' }}
                                    initial={{ width: '0%' }}
                                    animate={{ width: '90%' }}
                                    transition={{ duration: 8, ease: 'easeInOut' }}
                                />
                            </div>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="idle"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center"
                        >
                            {/* Upload Icon */}
                            <motion.div
                                className="text-7xl mb-8"
                                animate={{ y: [0, -8, 0] }}
                                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                            >
                                💬
                            </motion.div>

                            {isDragActive ? (
                                <p className="text-xl font-semibold neon-text-cyan">
                                    Drop your chat file here!
                                </p>
                            ) : (
                                <>
                                    {/* Upload Title */}
                                    <p className="text-xl font-bold text-white tracking-tight mb-4">
                                        Upload WhatsApp Chat Export
                                    </p>

                                    {/* Description */}
                                    <p className="text-sm text-[var(--color-dark-100)] max-w-sm leading-relaxed mb-6">
                                        Drag & drop your exported{' '}
                                        <span className="text-[var(--color-neon-cyan)] font-medium">.txt</span> file here,
                                        or <span className="text-[var(--color-neon-purple)] font-medium underline cursor-pointer">browse</span> to select
                                    </p>

                                    {/* Badges */}
                                    <div className="flex items-center gap-4">
                                        <span className="badge badge-positive">Secure</span>
                                        <span className="badge badge-neutral">Max 50MB</span>
                                        <span className="badge" style={{ background: 'rgba(168, 85, 247, 0.1)', color: '#a855f7', border: '1px solid rgba(168, 85, 247, 0.15)' }}>
                                            .txt only
                                        </span>
                                    </div>
                                </>
                            )}

                            {dragMessage && (
                                <motion.p
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="text-red-400 text-sm font-medium mt-4"
                                >
                                    {dragMessage}
                                </motion.p>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* How to Export Guide */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-10 text-center"
            >
                <details className="text-sm text-[var(--color-dark-200)]">
                    <summary className="cursor-pointer hover:text-[var(--color-neon-cyan)] transition-colors font-medium">
                        📱 How to export WhatsApp chat?
                    </summary>
                    <div className="mt-5 glass-card-static p-7 text-left text-xs leading-[1.9] space-y-1.5">
                        <p>1. Open the WhatsApp chat you want to analyze</p>
                        <p>2. Tap <strong>⋮ Menu</strong> → <strong>More</strong> → <strong>Export chat</strong></p>
                        <p>3. Choose <strong>"Without Media"</strong></p>
                        <p>4. Save the <code className="text-[var(--color-neon-cyan)]">.txt</code> file and upload it here</p>
                    </div>
                </details>
            </motion.div>
        </motion.div>
    );
}
