"""
Emotion Detection Engine
=========================
Detects emotions in messages: Happy, Angry, Sad, Love, Fear, Surprise.
Uses keyword-based approach enhanced with ML when training data is available.
"""

import os
import re
import pickle
from collections import Counter, defaultdict

import sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from backend.utils.nlp_preprocessor import preprocessor


# Emotion lexicons - curated word lists for each emotion
EMOTION_LEXICON = {
    'Happy': {
        'keywords': [
            'happy', 'joy', 'excited', 'great', 'awesome', 'amazing', 'wonderful',
            'fantastic', 'good', 'nice', 'love', 'beautiful', 'excellent', 'brilliant',
            'glad', 'cheerful', 'delighted', 'thrilled', 'ecstatic', 'pleased',
            'fun', 'enjoy', 'smile', 'laugh', 'celebrate', 'congrats', 'congratulations',
            'yay', 'woohoo', 'hurray', 'blessed', 'grateful', 'thankful', 'perfect',
            'best', 'cool', 'super', 'magnificent', 'outstanding', 'lovely', 'sweet',
            'party', 'win', 'success', 'achievement', 'proud', 'hahaha', 'haha', 'lol',
        ],
        'emojis': ['😊', '😄', '😃', '😁', '🎉', '🥳', '😆', '🤗', '✨', '🎊', '🙌', '💯', '🔥', '😍'],
        'weight': 1.0,
    },
    'Angry': {
        'keywords': [
            'angry', 'mad', 'furious', 'rage', 'hate', 'stupid', 'idiot', 'annoyed',
            'irritated', 'frustrated', 'disgusted', 'terrible', 'horrible', 'awful',
            'worst', 'damn', 'hell', 'pissed', 'outraged', 'livid', 'fuming',
            'unacceptable', 'ridiculous', 'pathetic', 'bullshit', 'crap', 'sucks',
            'fight', 'argue', 'shut', 'stop', 'enough', 'fed', 'sick',
        ],
        'emojis': ['😠', '😡', '🤬', '💢', '😤', '👊', '💀', '🖕'],
        'weight': 1.2,
    },
    'Sad': {
        'keywords': [
            'sad', 'unhappy', 'depressed', 'down', 'cry', 'crying', 'tears',
            'heartbroken', 'lonely', 'alone', 'miss', 'missing', 'lost', 'pain',
            'hurt', 'sorry', 'regret', 'disappointed', 'unfortunate', 'tragic',
            'miserable', 'hopeless', 'despair', 'grief', 'sorrow', 'broken',
            'awful', 'terrible', 'worst', 'bad',  'suffer', 'struggling',
        ],
        'emojis': ['😢', '😭', '😞', '😔', '💔', '😿', '🥺', '😥', '😰'],
        'weight': 1.1,
    },
    'Love': {
        'keywords': [
            'love', 'adore', 'darling', 'dear', 'sweetheart', 'honey', 'babe',
            'baby', 'heart', 'kiss', 'hug', 'cuddle', 'romantic', 'passion',
            'affection', 'care', 'cherish', 'forever', 'soulmate', 'crush',
            'miss', 'beautiful', 'gorgeous', 'handsome', 'cute', 'precious',
            'treasure', 'beloved', 'valentine', 'romance', 'marry', 'wedding',
        ],
        'emojis': ['❤️', '💕', '💖', '💗', '💘', '💝', '😘', '😍', '🥰', '💑', '💏', '💋', '🌹'],
        'weight': 1.0,
    },
    'Fear': {
        'keywords': [
            'fear', 'afraid', 'scared', 'terrified', 'worried', 'anxious', 'nervous',
            'panic', 'horror', 'dread', 'nightmare', 'creepy', 'scary', 'frightened',
            'alarmed', 'concerned', 'uncertain', 'insecure', 'danger', 'risk',
            'threat', 'warning', 'careful', 'caution', 'emergency', 'helpless',
        ],
        'emojis': ['😨', '😱', '😰', '😟', '😧', '🫣', '😬', '💀', '👻'],
        'weight': 1.1,
    },
    'Surprise': {
        'keywords': [
            'surprise', 'surprised', 'shocked', 'wow', 'omg', 'unbelievable',
            'incredible', 'unexpected', 'sudden', 'astonished', 'amazed',
            'speechless', 'stunned', 'whoa', 'seriously', 'really', 'wait',
            'what', 'impossible', 'crazy', 'insane', 'mind', 'blown',
        ],
        'emojis': ['😮', '😲', '😯', '🤯', '😳', '🫢', '👀', '‼️', '⁉️'],
        'weight': 0.9,
    },
}


class EmotionDetector:
    """
    Multi-emotion detection engine for chat messages.
    """

    def __init__(self):
        self.lexicon = EMOTION_LEXICON
        self.model = None
        self.vectorizer = None

    def detect_emotion(self, text, emojis_list=None):
        """
        Detect the primary emotion in a message.

        Args:
            text: Message text
            emojis_list: Optional list of emojis in the message

        Returns:
            dict: Detected emotion with confidence scores
        """
        if not text or len(text.strip()) < 2:
            return {
                'primary_emotion': 'Neutral',
                'scores': {e: 0 for e in self.lexicon},
                'confidence': 0,
            }

        text_lower = text.lower()
        words = set(re.findall(r'[a-zA-Z]+', text_lower))
        emojis_in_text = emojis_list or []

        emotion_scores = {}

        for emotion, data in self.lexicon.items():
            score = 0

            # Keyword matching
            keyword_matches = words.intersection(data['keywords'])
            score += len(keyword_matches) * data['weight']

            # Emoji matching
            for em in emojis_in_text:
                if em in data['emojis']:
                    score += 1.5 * data['weight']

            emotion_scores[emotion] = round(score, 2)

        # Determine primary emotion
        total_score = sum(emotion_scores.values())
        if total_score == 0:
            return {
                'primary_emotion': 'Neutral',
                'scores': emotion_scores,
                'confidence': 0,
            }

        # Normalize scores
        normalized = {
            e: round(s / total_score, 3)
            for e, s in emotion_scores.items()
        }

        primary = max(emotion_scores.items(), key=lambda x: x[1])

        return {
            'primary_emotion': primary[0],
            'scores': normalized,
            'confidence': round(primary[1] / total_score, 3),
        }

    def analyze_chat(self, parsed_data):
        """
        Analyze emotions across all messages in a chat.

        Returns:
            dict: Comprehensive emotion analytics
        """
        messages = parsed_data['messages']
        results = []
        user_emotions = defaultdict(list)
        timeline_emotions = defaultdict(lambda: Counter())
        emotion_messages = defaultdict(list)

        for msg in messages:
            if msg['is_media']:
                continue

            result = self.detect_emotion(msg['message'], msg.get('emojis', []))

            results.append({
                'sender': msg['sender'],
                'message': msg['message'][:80],
                'date': msg['date'],
                'emotion': result,
            })

            emotion = result['primary_emotion']
            user_emotions[msg['sender']].append(emotion)
            timeline_emotions[msg['date']][emotion] += 1

            if emotion != 'Neutral' and result['confidence'] > 0.3:
                emotion_messages[emotion].append({
                    'sender': msg['sender'],
                    'message': msg['message'][:100],
                    'date': msg['date'],
                    'confidence': result['confidence'],
                })

        # Overall distribution
        all_emotions = [r['emotion']['primary_emotion'] for r in results]
        overall_distribution = dict(Counter(all_emotions))

        # Per-user emotion distribution
        user_distribution = {}
        for sender, emotions in user_emotions.items():
            counts = Counter(emotions)
            total = len(emotions)
            user_distribution[sender] = {
                emotion: round(count / total * 100, 1)
                for emotion, count in counts.items()
            }
            user_distribution[sender]['dominant_emotion'] = counts.most_common(1)[0][0]

        # Timeline data
        emotion_timeline = []
        for date in sorted(timeline_emotions.keys()):
            entry = {'date': date}
            for emotion in list(self.lexicon.keys()) + ['Neutral']:
                entry[emotion] = timeline_emotions[date].get(emotion, 0)
            emotion_timeline.append(entry)

        # Top emotional messages per emotion
        top_emotional = {}
        for emotion, msgs in emotion_messages.items():
            top_emotional[emotion] = sorted(
                msgs, key=lambda x: x['confidence'], reverse=True
            )[:10]

        return {
            'overall': overall_distribution,
            'user_distribution': user_distribution,
            'timeline': emotion_timeline,
            'top_emotional_messages': top_emotional,
            'total_analyzed': len(results),
        }


# Singleton
emotion_detector = EmotionDetector()
