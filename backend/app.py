"""
WhatsApp Chat Intelligence Engine - Flask API
===============================================
Main application entry point.
Provides REST API endpoints for chat analysis, ML predictions,
and analytics data retrieval.
"""

import os
import sys
import uuid
import json
import csv
import io
from datetime import datetime

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS

# Add project root to path
PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, PROJECT_ROOT)

from backend.utils.chat_parser import parse_chat
from backend.services.analytics_engine import (
    compute_basic_stats,
    compute_timeline,
    compute_word_frequency,
    compute_response_time,
    compute_relationship_score,
)
from backend.services.premium_analytics import (
    compute_personality_prediction,
    compute_mood_forecast,
    compute_sentiment_shifts,
    compute_group_dominance,
)
from ml_models.sentiment_model import sentiment_analyzer
from ml_models.emotion_model import emotion_detector
from ml_models.toxicity_model import toxicity_detector

# ============== App Configuration ==============
app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Configuration
UPLOAD_FOLDER = os.path.join(PROJECT_ROOT, 'backend', 'uploads')
ALLOWED_EXTENSIONS = {'txt'}
MAX_FILE_SIZE = 50 * 1024 * 1024  # 50 MB

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

# In-memory session storage (use database for production)
sessions = {}


def allowed_file(filename):
    """Check if file extension is allowed."""
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS


def validate_session(session_id):
    """Validate that a session exists."""
    if session_id not in sessions:
        return None, jsonify({
            'error': 'Session not found',
            'message': 'Please upload a chat file first.',
        }), 404
    return sessions[session_id], None, None


# ============== API Routes ==============

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint."""
    return jsonify({
        'status': 'healthy',
        'version': '1.0.0',
        'service': 'WhatsApp Chat Intelligence Engine',
        'timestamp': datetime.now().isoformat(),
    })


@app.route('/api/upload', methods=['POST'])
def upload_chat():
    """
    Upload and process a WhatsApp exported chat file.
    Returns a session ID for subsequent analytics queries.
    """
    try:
        # Validate file presence
        if 'file' not in request.files:
            return jsonify({'error': 'No file provided'}), 400

        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400

        if not allowed_file(file.filename):
            return jsonify({'error': 'Invalid file type. Only .txt files are accepted.'}), 400

        # Read file content
        content = file.read()

        # Validate file size
        if len(content) > MAX_FILE_SIZE:
            return jsonify({'error': f'File too large. Maximum size: {MAX_FILE_SIZE // (1024*1024)}MB'}), 400

        # Decode content
        try:
            file_content = content.decode('utf-8')
        except UnicodeDecodeError:
            try:
                file_content = content.decode('latin-1')
            except UnicodeDecodeError:
                return jsonify({'error': 'Unable to read file. Unsupported encoding.'}), 400

        # Parse chat
        parsed_data = parse_chat(file_content)
        if not parsed_data:
            return jsonify({
                'error': 'Unable to parse chat file',
                'message': 'The file format is not recognized as a valid WhatsApp export. '
                           'Please export your chat from WhatsApp and try again.',
            }), 400

        # Generate session ID
        session_id = str(uuid.uuid4())

        # Compute all analytics
        print(f"[ANALYTICS] Computing analytics for session {session_id}...")

        basic_stats = compute_basic_stats(parsed_data)
        timeline = compute_timeline(parsed_data)
        word_freq = compute_word_frequency(parsed_data)
        response_time = compute_response_time(parsed_data)
        relationship = compute_relationship_score(parsed_data)

        print(f"[ML] Running ML analysis...")
        sentiment = sentiment_analyzer.analyze_chat(parsed_data)
        emotions = emotion_detector.analyze_chat(parsed_data)
        toxicity = toxicity_detector.analyze_chat(parsed_data)

        print(f"[PREMIUM] Computing premium analytics...")
        personality = compute_personality_prediction(parsed_data)
        mood_forecast = compute_mood_forecast(parsed_data, sentiment)
        sentiment_shifts = compute_sentiment_shifts(parsed_data)
        group_dominance = compute_group_dominance(parsed_data)

        # Store session data
        sessions[session_id] = {
            'session_id': session_id,
            'filename': file.filename,
            'uploaded_at': datetime.now().isoformat(),
            'parsed_data': parsed_data,
            'analytics': {
                'basic_stats': basic_stats,
                'timeline': timeline,
                'word_frequency': word_freq,
                'response_time': response_time,
                'relationship': relationship,
                'sentiment': sentiment,
                'emotions': emotions,
                'toxicity': toxicity,
                'personality': personality,
                'mood_forecast': mood_forecast,
                'sentiment_shifts': sentiment_shifts,
                'group_dominance': group_dominance,
            },
        }

        print(f"[DONE] Analysis complete for session {session_id}")

        return jsonify({
            'success': True,
            'session_id': session_id,
            'filename': file.filename,
            'summary': {
                'total_messages': parsed_data['metadata']['total_messages'],
                'participants': parsed_data['metadata']['participants'],
                'date_range': parsed_data['metadata']['date_range'],
            },
        }), 200

    except Exception as e:
        print(f"[ERROR] Error processing upload: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'error': 'Internal server error',
            'message': str(e),
        }), 500


@app.route('/api/analytics/<session_id>', methods=['GET'])
def get_full_analytics(session_id):
    """Get complete analytics for a session."""
    session, error, status = validate_session(session_id)
    if error:
        return error, status

    return jsonify({
        'session_id': session_id,
        'filename': session['filename'],
        'uploaded_at': session['uploaded_at'],
        'analytics': session['analytics'],
    })


@app.route('/api/stats/<session_id>', methods=['GET'])
def get_basic_stats(session_id):
    """Get basic conversation statistics."""
    session, error, status = validate_session(session_id)
    if error:
        return error, status

    return jsonify(session['analytics']['basic_stats'])


@app.route('/api/timeline/<session_id>', methods=['GET'])
def get_timeline(session_id):
    """Get timeline analytics."""
    session, error, status = validate_session(session_id)
    if error:
        return error, status

    return jsonify(session['analytics']['timeline'])


@app.route('/api/wordcloud/<session_id>', methods=['GET'])
def get_word_frequency(session_id):
    """Get word and emoji frequency data."""
    session, error, status = validate_session(session_id)
    if error:
        return error, status

    return jsonify(session['analytics']['word_frequency'])


@app.route('/api/sentiment/<session_id>', methods=['GET'])
def get_sentiment(session_id):
    """Get sentiment analysis results."""
    session, error, status = validate_session(session_id)
    if error:
        return error, status

    return jsonify(session['analytics']['sentiment'])


@app.route('/api/emotions/<session_id>', methods=['GET'])
def get_emotions(session_id):
    """Get emotion detection results."""
    session, error, status = validate_session(session_id)
    if error:
        return error, status

    return jsonify(session['analytics']['emotions'])


@app.route('/api/toxicity/<session_id>', methods=['GET'])
def get_toxicity(session_id):
    """Get toxicity detection results."""
    session, error, status = validate_session(session_id)
    if error:
        return error, status

    return jsonify(session['analytics']['toxicity'])


@app.route('/api/response-time/<session_id>', methods=['GET'])
def get_response_time(session_id):
    """Get response time analytics."""
    session, error, status = validate_session(session_id)
    if error:
        return error, status

    return jsonify(session['analytics']['response_time'])


@app.route('/api/relationship/<session_id>', methods=['GET'])
def get_relationship(session_id):
    """Get relationship strength analysis."""
    session, error, status = validate_session(session_id)
    if error:
        return error, status

    return jsonify(session['analytics']['relationship'])


@app.route('/api/personality/<session_id>', methods=['GET'])
def get_personality(session_id):
    """Get personality prediction results."""
    session, error, status = validate_session(session_id)
    if error:
        return error, status

    return jsonify(session['analytics']['personality'])


@app.route('/api/mood-forecast/<session_id>', methods=['GET'])
def get_mood_forecast(session_id):
    """Get mood forecast analytics."""
    session, error, status = validate_session(session_id)
    if error:
        return error, status

    return jsonify(session['analytics']['mood_forecast'])


@app.route('/api/sentiment-shifts/<session_id>', methods=['GET'])
def get_sentiment_shifts(session_id):
    """Get sentiment shift detection results."""
    session, error, status = validate_session(session_id)
    if error:
        return error, status

    return jsonify(session['analytics']['sentiment_shifts'])


@app.route('/api/group-dominance/<session_id>', methods=['GET'])
def get_group_dominance(session_id):
    """Get group chat dominance analysis."""
    session, error, status = validate_session(session_id)
    if error:
        return error, status

    return jsonify(session['analytics']['group_dominance'])


@app.route('/api/export/csv/<session_id>', methods=['GET'])
def export_csv(session_id):
    """Export analytics data as CSV."""
    session, error, status = validate_session(session_id)
    if error:
        return error, status

    try:
        output = io.StringIO()
        writer = csv.writer(output)

        # Header
        writer.writerow([
            'Date', 'Time', 'Sender', 'Message', 'Word Count',
            'Emoji Count', 'Is Media', 'Sentiment', 'Emotion'
        ])

        parsed = session['parsed_data']
        sentiment_data = session['analytics']['sentiment']
        emotion_data = session['analytics']['emotions']

        for i, msg in enumerate(parsed['messages']):
            sentiment_label = ''
            emotion_label = ''

            if i < len(sentiment_data.get('messages', [])):
                sentiment_label = sentiment_data['messages'][i].get('sentiment', {}).get('label', '')

            writer.writerow([
                msg['date'],
                msg['time'],
                msg['sender'],
                msg['message'][:200],
                msg['word_count'],
                len(msg['emojis']),
                msg['is_media'],
                sentiment_label,
                emotion_label,
            ])

        output.seek(0)
        return send_file(
            io.BytesIO(output.getvalue().encode('utf-8')),
            mimetype='text/csv',
            as_attachment=True,
            download_name=f'whatsapp_analytics_{session_id[:8]}.csv',
        )

    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/export/json/<session_id>', methods=['GET'])
def export_json(session_id):
    """Export full analytics as JSON."""
    session, error, status = validate_session(session_id)
    if error:
        return error, status

    try:
        analytics = session['analytics'].copy()
        # Remove parsed_data to reduce size
        export_data = {
            'session_id': session_id,
            'filename': session['filename'],
            'exported_at': datetime.now().isoformat(),
            'analytics': {
                'basic_stats': analytics['basic_stats'],
                'sentiment': analytics['sentiment'],
                'emotions': analytics['emotions'],
                'toxicity': analytics['toxicity'],
                'response_time': analytics['response_time'],
                'relationship': analytics['relationship'],
            },
        }

        output = json.dumps(export_data, indent=2, default=str)
        return send_file(
            io.BytesIO(output.encode('utf-8')),
            mimetype='application/json',
            as_attachment=True,
            download_name=f'whatsapp_analytics_{session_id[:8]}.json',
        )

    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ============== Error Handlers ==============

@app.errorhandler(404)
def not_found(e):
    return jsonify({'error': 'Endpoint not found'}), 404


@app.errorhandler(500)
def server_error(e):
    return jsonify({'error': 'Internal server error'}), 500


@app.errorhandler(413)
def too_large(e):
    return jsonify({'error': 'File too large'}), 413


# ============== Main ==============

if __name__ == '__main__':
    print("\n" + "=" * 60)
    print("  WhatsApp Chat Intelligence Engine")
    print("  Backend API Server")
    print("=" * 60)
    print(f"  Running on http://localhost:5000")
    print(f"  Upload folder: {UPLOAD_FOLDER}")
    print("=" * 60 + "\n")

    app.run(
        host='0.0.0.0',
        port=5000,
        debug=True,
    )
