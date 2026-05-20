"""
NLP Preprocessing Pipeline
===========================
Comprehensive NLP preprocessing for WhatsApp messages.
Includes tokenization, stopword removal, lemmatization,
emoji extraction, and TF-IDF vectorization.
"""

import re
import string
import nltk
from nltk.tokenize import word_tokenize
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
import emoji as emoji_lib


# Ensure NLTK data is downloaded
def ensure_nltk_data():
    """Download required NLTK data packages."""
    packages = ['punkt', 'stopwords', 'wordnet', 'vader_lexicon', 'punkt_tab', 'averaged_perceptron_tagger']
    for package in packages:
        try:
            nltk.data.find(f'tokenizers/{package}' if 'punkt' in package
                          else f'corpora/{package}' if package in ['stopwords', 'wordnet']
                          else f'sentiment/{package}' if 'vader' in package
                          else f'taggers/{package}')
        except LookupError:
            nltk.download(package, quiet=True)


ensure_nltk_data()


class NLPPreprocessor:
    """
    NLP preprocessing pipeline for chat messages.
    """

    def __init__(self):
        self.lemmatizer = WordNetLemmatizer()
        self.stop_words = set(stopwords.words('english'))
        # Add chat-specific stopwords
        self.stop_words.update({
            'ok', 'okay', 'yes', 'no', 'yeah', 'yep', 'nope', 'hey',
            'hi', 'hello', 'bye', 'lol', 'haha', 'hehe', 'hmm', 'ohh',
            'ahh', 'umm', 'like', 'omg', 'wtf', 'idk', 'imo', 'tbh',
            'brb', 'btw', 'gonna', 'wanna', 'gotta', 'kinda', 'sorta',
            'ur', 'ya', 'na', 'bro', 'dude', 'yo', 'smh', 'lmao',
            'rofl', 'jk', 'np', 'ty', 'thx', 'media', 'omitted',
        })

    def clean_text(self, text):
        """Remove URLs, mentions, special characters."""
        # Remove URLs
        text = re.sub(r'http\S+|www\.\S+', '', text)
        # Remove email addresses
        text = re.sub(r'\S+@\S+', '', text)
        # Remove phone numbers
        text = re.sub(r'\+?\d[\d\s-]{8,}', '', text)
        # Remove emojis (keep for separate analysis)
        text = emoji_lib.replace_emoji(text, replace='')
        # Remove special characters but keep basic punctuation
        text = re.sub(r'[^\w\s.,!?\'"-]', '', text)
        # Remove extra whitespace
        text = re.sub(r'\s+', ' ', text).strip()
        return text

    def tokenize(self, text):
        """Tokenize text into words."""
        try:
            return word_tokenize(text.lower())
        except Exception:
            return text.lower().split()

    def remove_stopwords(self, tokens):
        """Remove stopwords from token list."""
        return [t for t in tokens if t not in self.stop_words and len(t) > 1]

    def lemmatize(self, tokens):
        """Lemmatize tokens."""
        return [self.lemmatizer.lemmatize(t) for t in tokens]

    def preprocess(self, text):
        """
        Full preprocessing pipeline.

        Args:
            text (str): Raw message text

        Returns:
            str: Preprocessed text ready for ML models
        """
        if not text or not isinstance(text, str):
            return ''

        cleaned = self.clean_text(text)
        tokens = self.tokenize(cleaned)
        tokens = self.remove_stopwords(tokens)
        tokens = self.lemmatize(tokens)

        # Remove punctuation tokens
        tokens = [t for t in tokens if t not in string.punctuation]

        return ' '.join(tokens)

    def preprocess_batch(self, texts):
        """Preprocess a batch of texts."""
        return [self.preprocess(text) for text in texts]

    def extract_features(self, text):
        """
        Extract linguistic features from text for enhanced ML.

        Returns:
            dict: Feature dictionary
        """
        if not text:
            return self._empty_features()

        original_text = text
        cleaned = self.clean_text(text)
        tokens = self.tokenize(cleaned)

        # Extract emojis from original text
        emojis = [c for c in original_text if c in emoji_lib.EMOJI_DATA]

        # Features
        features = {
            'word_count': len(tokens),
            'char_count': len(cleaned),
            'emoji_count': len(emojis),
            'exclamation_count': original_text.count('!'),
            'question_count': original_text.count('?'),
            'caps_ratio': sum(1 for c in cleaned if c.isupper()) / max(len(cleaned), 1),
            'avg_word_length': sum(len(t) for t in tokens) / max(len(tokens), 1),
            'unique_word_ratio': len(set(tokens)) / max(len(tokens), 1),
            'has_url': 1 if re.search(r'http\S+', original_text) else 0,
            'punctuation_count': sum(1 for c in original_text if c in string.punctuation),
        }

        return features

    def _empty_features(self):
        return {
            'word_count': 0, 'char_count': 0, 'emoji_count': 0,
            'exclamation_count': 0, 'question_count': 0, 'caps_ratio': 0,
            'avg_word_length': 0, 'unique_word_ratio': 0, 'has_url': 0,
            'punctuation_count': 0,
        }


# Singleton instance
preprocessor = NLPPreprocessor()
