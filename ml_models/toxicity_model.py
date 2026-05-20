"""
Toxicity Detection Model
=========================
Detects offensive language, hate speech, and abusive patterns in messages.
Uses keyword matching enhanced with pattern recognition.
"""

import os
import re
from collections import Counter, defaultdict

import sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from backend.utils.nlp_preprocessor import preprocessor


# Toxicity patterns and keyword categories
TOXIC_PATTERNS = {
    'offensive_language': {
        'keywords': [
            'stupid', 'idiot', 'dumb', 'fool', 'moron', 'loser', 'pathetic',
            'useless', 'worthless', 'trash', 'garbage', 'crap', 'suck',
            'shut up', 'stfu', 'wtf', 'wth', 'damn', 'hell', 'ass',
            'jerk', 'freak', 'psycho', 'lame', 'boring', 'ugly',
        ],
        'severity': 0.4,
    },
    'hate_speech': {
        'keywords': [
            'hate', 'die', 'kill', 'attack', 'destroy', 'threat',
            'racist', 'sexist', 'discriminat', 'bigot', 'supremac',
        ],
        'severity': 0.8,
    },
    'abuse': {
        'keywords': [
            'abuse', 'bully', 'harass', 'threaten', 'intimidat',
            'manipulat', 'control', 'stalk', 'victimiz',
        ],
        'severity': 0.9,
    },
    'personal_attack': {
        'keywords': [
            'you are stupid', 'you are an idiot', 'i hate you',
            'you suck', 'nobody likes you', 'you are nothing',
            'you are worthless', 'you will never',
        ],
        'severity': 0.7,
    },
}

# Aggressive punctuation patterns
AGGRESSIVE_PATTERNS = [
    (r'[A-Z]{3,}', 0.15),       # ALL CAPS words (shouting)
    (r'!{2,}', 0.1),            # Multiple exclamation marks
    (r'\?{2,}', 0.05),          # Multiple question marks
    (r'(.)\1{3,}', 0.05),       # Repeated characters (aaaaaaa)
]


class ToxicityDetector:
    """
    Toxicity and abuse detection engine for chat messages.
    """

    def __init__(self):
        self.patterns = TOXIC_PATTERNS
        self.aggressive_patterns = AGGRESSIVE_PATTERNS

    def detect_toxicity(self, text):
        """
        Detect toxicity level in a message.

        Returns:
            dict: Toxicity analysis result
        """
        if not text or len(text.strip()) < 2:
            return {
                'is_toxic': False,
                'toxicity_score': 0,
                'categories': [],
                'severity': 'none',
            }

        text_lower = text.lower()
        toxicity_score = 0
        detected_categories = []
        matched_keywords = []

        # Check keyword patterns
        for category, data in self.patterns.items():
            category_matches = []
            for keyword in data['keywords']:
                if keyword in text_lower:
                    category_matches.append(keyword)
                    toxicity_score += data['severity']

            if category_matches:
                detected_categories.append({
                    'category': category,
                    'matches': category_matches,
                    'severity': data['severity'],
                })
                matched_keywords.extend(category_matches)

        # Check aggressive patterns
        for pattern, score in self.aggressive_patterns:
            if re.search(pattern, text):
                toxicity_score += score

        # Normalize score to 0-1
        toxicity_score = min(toxicity_score, 1.0)

        # Determine severity level
        if toxicity_score >= 0.7:
            severity = 'high'
        elif toxicity_score >= 0.4:
            severity = 'medium'
        elif toxicity_score >= 0.15:
            severity = 'low'
        else:
            severity = 'none'

        return {
            'is_toxic': toxicity_score >= 0.15,
            'toxicity_score': round(toxicity_score, 3),
            'categories': detected_categories,
            'severity': severity,
            'matched_keywords': matched_keywords,
        }

    def analyze_chat(self, parsed_data):
        """
        Analyze toxicity across all messages in a chat.

        Returns:
            dict: Comprehensive toxicity analytics
        """
        messages = parsed_data['messages']
        results = []
        user_toxicity = defaultdict(list)
        toxic_messages = []
        timeline_toxicity = defaultdict(lambda: {'toxic': 0, 'clean': 0})

        for msg in messages:
            if msg['is_media']:
                continue

            result = self.detect_toxicity(msg['message'])

            results.append({
                'sender': msg['sender'],
                'message': msg['message'][:100],
                'date': msg['date'],
                'toxicity': result,
            })

            user_toxicity[msg['sender']].append(result['toxicity_score'])

            if result['is_toxic']:
                toxic_messages.append({
                    'sender': msg['sender'],
                    'message': msg['message'][:150],
                    'date': msg['date'],
                    'score': result['toxicity_score'],
                    'severity': result['severity'],
                    'categories': [c['category'] for c in result['categories']],
                })
                timeline_toxicity[msg['date']]['toxic'] += 1
            else:
                timeline_toxicity[msg['date']]['clean'] += 1

        # Per-user toxicity summary
        user_summary = {}
        for sender, scores in user_toxicity.items():
            toxic_count = sum(1 for s in scores if s >= 0.15)
            total = len(scores)
            user_summary[sender] = {
                'total_messages': total,
                'toxic_messages': toxic_count,
                'toxicity_percentage': round(toxic_count / total * 100, 1) if total > 0 else 0,
                'avg_toxicity_score': round(sum(scores) / total, 3) if total > 0 else 0,
                'max_toxicity_score': round(max(scores), 3) if scores else 0,
            }

        # Overall stats
        all_scores = [r['toxicity']['toxicity_score'] for r in results]
        total_toxic = sum(1 for s in all_scores if s >= 0.15)

        # Timeline
        toxicity_timeline = [
            {
                'date': date,
                'toxic': counts['toxic'],
                'clean': counts['clean'],
                'toxicity_rate': round(
                    counts['toxic'] / (counts['toxic'] + counts['clean']) * 100, 1
                ) if (counts['toxic'] + counts['clean']) > 0 else 0,
            }
            for date, counts in sorted(timeline_toxicity.items())
        ]

        # Sort toxic messages by severity
        toxic_messages.sort(key=lambda x: x['score'], reverse=True)

        return {
            'overall': {
                'total_analyzed': len(results),
                'total_toxic': total_toxic,
                'toxicity_rate': round(total_toxic / len(results) * 100, 1) if results else 0,
                'avg_toxicity_score': round(sum(all_scores) / len(all_scores), 3) if all_scores else 0,
            },
            'user_summary': user_summary,
            'timeline': toxicity_timeline,
            'toxic_messages': toxic_messages[:50],  # Top 50 most toxic
        }


# Singleton
toxicity_detector = ToxicityDetector()
