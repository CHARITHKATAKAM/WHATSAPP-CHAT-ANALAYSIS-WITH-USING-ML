"""
Sentiment Analysis Model
=========================
Classifies messages as Positive, Negative, or Neutral.
Uses NLTK VADER for rule-based sentiment + TextBlob for polarity.
Includes a trainable Logistic Regression model with TF-IDF features.
"""

import os
import pickle
import numpy as np
from collections import Counter, defaultdict
from datetime import datetime

from nltk.sentiment.vader import SentimentIntensityAnalyzer

# Try to import sklearn components
try:
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.linear_model import LogisticRegression
    from sklearn.model_selection import train_test_split
    from sklearn.metrics import classification_report, accuracy_score
    SKLEARN_AVAILABLE = True
except ImportError:
    SKLEARN_AVAILABLE = False

import sys
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from backend.utils.nlp_preprocessor import preprocessor


class SentimentAnalyzer:
    """
    Multi-approach sentiment analysis engine.
    Combines VADER (rule-based) with ML-based classification.
    """

    def __init__(self):
        self.vader = SentimentIntensityAnalyzer()
        self.model = None
        self.vectorizer = None
        self.model_path = os.path.join(
            os.path.dirname(__file__), 'saved', 'sentiment_model.pkl'
        )
        self.vectorizer_path = os.path.join(
            os.path.dirname(__file__), 'saved', 'sentiment_vectorizer.pkl'
        )
        self._load_model()

    def _load_model(self):
        """Load pre-trained model if available."""
        try:
            if os.path.exists(self.model_path) and os.path.exists(self.vectorizer_path):
                with open(self.model_path, 'rb') as f:
                    self.model = pickle.load(f)
                with open(self.vectorizer_path, 'rb') as f:
                    self.vectorizer = pickle.load(f)
        except Exception:
            self.model = None
            self.vectorizer = None

    def analyze_vader(self, text):
        """
        Analyze sentiment using VADER (rule-based).

        Returns:
            dict: Sentiment scores and classification
        """
        if not text or len(text.strip()) < 2:
            return {
                'label': 'Neutral',
                'scores': {'positive': 0, 'negative': 0, 'neutral': 1, 'compound': 0}
            }

        scores = self.vader.polarity_scores(text)

        compound = scores['compound']
        if compound >= 0.05:
            label = 'Positive'
        elif compound <= -0.05:
            label = 'Negative'
        else:
            label = 'Neutral'

        return {
            'label': label,
            'scores': {
                'positive': round(scores['pos'], 3),
                'negative': round(scores['neg'], 3),
                'neutral': round(scores['neu'], 3),
                'compound': round(compound, 3),
            }
        }

    def analyze_message(self, text):
        """
        Analyze a single message using combined approaches.
        """
        vader_result = self.analyze_vader(text)

        # If ML model is available, use ensemble
        if self.model and self.vectorizer:
            try:
                processed = preprocessor.preprocess(text)
                if processed:
                    features = self.vectorizer.transform([processed])
                    ml_label = self.model.predict(features)[0]
                    ml_proba = self.model.predict_proba(features)[0]

                    return {
                        'label': ml_label,
                        'confidence': round(float(max(ml_proba)), 3),
                        'vader_label': vader_result['label'],
                        'scores': vader_result['scores'],
                    }
            except Exception:
                pass

        return {
            'label': vader_result['label'],
            'confidence': abs(vader_result['scores']['compound']),
            'vader_label': vader_result['label'],
            'scores': vader_result['scores'],
        }

    def analyze_chat(self, parsed_data):
        """
        Analyze sentiment for all messages in a parsed chat.

        Returns:
            dict: Comprehensive sentiment analytics
        """
        messages = parsed_data['messages']
        results = []
        user_sentiments = defaultdict(list)
        timeline_sentiments = defaultdict(lambda: {'Positive': 0, 'Negative': 0, 'Neutral': 0})

        for msg in messages:
            if msg['is_media'] or len(msg['cleaned_message'].strip()) < 2:
                result = {
                    'label': 'Neutral',
                    'confidence': 0,
                    'scores': {'positive': 0, 'negative': 0, 'neutral': 1, 'compound': 0},
                }
            else:
                result = self.analyze_message(msg['message'])

            results.append({
                'sender': msg['sender'],
                'message': msg['message'][:100],  # Truncate for privacy
                'date': msg['date'],
                'sentiment': result,
            })

            user_sentiments[msg['sender']].append(result['label'])
            timeline_sentiments[msg['date']][result['label']] += 1

        # Compute distributions
        all_labels = [r['sentiment']['label'] for r in results]
        overall_distribution = dict(Counter(all_labels))

        # Per-user distribution
        user_distribution = {}
        for sender, labels in user_sentiments.items():
            counts = Counter(labels)
            total = len(labels)
            user_distribution[sender] = {
                'Positive': counts.get('Positive', 0),
                'Negative': counts.get('Negative', 0),
                'Neutral': counts.get('Neutral', 0),
                'total': total,
                'positivity_rate': round(counts.get('Positive', 0) / total * 100, 1),
                'negativity_rate': round(counts.get('Negative', 0) / total * 100, 1),
            }

        # Timeline
        sentiment_timeline = [
            {
                'date': date,
                'Positive': counts['Positive'],
                'Negative': counts['Negative'],
                'Neutral': counts['Neutral'],
            }
            for date, counts in sorted(timeline_sentiments.items())
        ]

        return {
            'overall': overall_distribution,
            'user_distribution': user_distribution,
            'timeline': sentiment_timeline,
            'messages': results[:500],  # Limit to 500 for performance
            'total_analyzed': len(results),
        }

    def train(self, texts, labels):
        """
        Train the ML sentiment model.

        Args:
            texts: List of preprocessed texts
            labels: List of sentiment labels
        """
        if not SKLEARN_AVAILABLE:
            return {'error': 'scikit-learn not available'}

        # Preprocess
        processed = preprocessor.preprocess_batch(texts)

        # TF-IDF
        self.vectorizer = TfidfVectorizer(max_features=5000, ngram_range=(1, 2))
        X = self.vectorizer.fit_transform(processed)

        # Split
        X_train, X_test, y_train, y_test = train_test_split(
            X, labels, test_size=0.2, random_state=42
        )

        # Train
        self.model = LogisticRegression(max_iter=1000, random_state=42)
        self.model.fit(X_train, y_train)

        # Evaluate
        y_pred = self.model.predict(X_test)
        accuracy = accuracy_score(y_test, y_pred)
        report = classification_report(y_test, y_pred, output_dict=True)

        # Save model
        os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
        with open(self.model_path, 'wb') as f:
            pickle.dump(self.model, f)
        with open(self.vectorizer_path, 'wb') as f:
            pickle.dump(self.vectorizer, f)

        return {
            'accuracy': round(accuracy, 4),
            'report': report,
        }


# Singleton
sentiment_analyzer = SentimentAnalyzer()
