"""
ML Model Training Pipeline
============================
Trains and saves all ML models for the WhatsApp Chat Intelligence Engine.
Generates synthetic training data and evaluates model performance.
"""

import os
import sys
import pickle
import numpy as np
import json

# Add parent directory to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))

try:
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.linear_model import LogisticRegression
    from sklearn.naive_bayes import MultinomialNB
    from sklearn.svm import LinearSVC
    from sklearn.model_selection import train_test_split
    from sklearn.metrics import classification_report, accuracy_score, confusion_matrix
    SKLEARN_AVAILABLE = True
except ImportError:
    SKLEARN_AVAILABLE = False
    print("WARNING: scikit-learn not installed. ML models will use rule-based fallback.")

from backend.utils.nlp_preprocessor import preprocessor


# ============== Synthetic Training Data ==============
# This generates balanced training data for model training

SENTIMENT_DATA = {
    'Positive': [
        "I'm so happy today!", "This is amazing!", "Great job everyone!",
        "Love this so much!", "Best day ever!", "You are awesome!",
        "Thank you so much!", "That's wonderful news!", "I'm excited about this!",
        "Perfect, that works great!", "So proud of you!", "This made my day!",
        "You're the best!", "Absolutely brilliant!", "I really appreciate it!",
        "What a beautiful day!", "This is fantastic!", "I'm so grateful!",
        "That's incredible!", "Super excited!", "You made me smile!",
        "I love spending time with you", "This is the best thing ever",
        "You always make me happy", "That was really thoughtful of you",
        "I'm so thankful for everything", "What an awesome surprise!",
        "You're amazing at what you do", "This party is incredible!",
        "I feel so blessed", "Life is beautiful!", "Our team is the best!",
        "What a great achievement!", "I'm delighted to hear that!",
        "Keep up the excellent work!", "You inspire me every day!",
        "This food is absolutely delicious!", "Such a fun experience!",
        "I couldn't be happier!", "Everything is perfect!",
        "That joke was hilarious!", "You have such a kind heart!",
        "I admire your dedication!", "What a pleasant surprise!",
    ],
    'Negative': [
        "I'm so annoyed right now", "This is terrible", "I hate this",
        "Worst day ever", "So disappointed", "This sucks",
        "I can't believe how bad this is", "Everything is going wrong",
        "I'm frustrated with everything", "This is unacceptable",
        "So angry right now", "I'm really upset", "Things couldn't be worse",
        "I feel so down today", "Nothing seems to work", "I'm fed up",
        "This is a disaster", "I regret everything", "I'm miserable",
        "Why does everything go wrong?", "I'm so stressed out",
        "Stop being so annoying", "You ruined everything",
        "I can never trust anyone", "This place is horrible",
        "I'm sick of dealing with this", "Nothing ever changes",
        "You always let me down", "I feel so alone",
        "This was a complete waste", "I'm done with all of this",
        "Terrible service, never again", "You should be ashamed",
        "I'm losing my patience", "Nobody understands me",
        "This is so unfair", "I feel like giving up",
        "Everything about this is wrong", "The situation is hopeless",
        "I'm extremely unhappy about this", "You never listen to me",
    ],
    'Neutral': [
        "okay, I'll be there", "let me check", "what time?",
        "yes, got it", "I'll send it", "see you later",
        "meeting at 5pm", "sounds good", "no problem",
        "I'll let you know", "sure, we can do that", "noted",
        "just checking in", "on my way", "will do",
        "let me know when you're free", "works for me",
        "I'll think about it", "maybe tomorrow", "we'll see",
        "can you send me that file?", "the meeting is at 3",
        "I'll be there in 10 minutes", "what's the plan for today?",
        "did you get my message?", "let me look into it",
        "the deadline is next Friday", "I need to finish this first",
        "we should discuss this later", "I'll forward the email",
        "the report is ready", "I'll call you back",
        "please share the document", "alright, makes sense",
        "got the update, thanks", "that's fine",
        "the appointment is confirmed", "I'll be working from home",
        "just a reminder about tomorrow", "can we reschedule?",
        "I'll handle it", "understood",
    ],
}

EMOTION_DATA = {
    'Happy': [
        "I'm so happy! 😊", "Best day of my life!", "I love everything about this!",
        "YAYYY! We won!", "This party is amazing!", "I'm over the moon!",
        "Life is so good right now!", "Can't stop smiling!",
        "Everything worked out perfectly!", "So much joy today!",
    ],
    'Angry': [
        "I'm furious right now!", "This makes me so mad!", "How could you do this?!",
        "STOP IT RIGHT NOW!", "I can't tolerate this anymore!",
        "You're driving me crazy!", "I'm absolutely livid!",
        "This is outrageous!", "ENOUGH IS ENOUGH!", "I'm fed up with your behavior!",
    ],
    'Sad': [
        "I feel so lonely...", "This breaks my heart 💔", "I'm crying right now",
        "Nothing feels right anymore", "I miss the old days",
        "Why am I so unhappy?", "Life feels empty", "I can't stop crying",
        "Everything reminds me of what I lost", "I feel so hopeless",
    ],
    'Love': [
        "I love you so much ❤️", "You mean the world to me", "My heart belongs to you",
        "I can't imagine life without you", "You're my everything",
        "Forever and always, darling", "You make my heart skip a beat",
        "I'm falling deeper in love with you", "Every moment with you is magical",
        "You're the love of my life 💕",
    ],
    'Fear': [
        "I'm really scared about this", "What if something bad happens?",
        "I'm terrified of the future", "This situation is frightening",
        "I can't sleep because of anxiety", "I'm worried about everything",
        "The uncertainty is killing me", "I feel so vulnerable",
        "Something doesn't feel right", "I'm panicking right now!",
    ],
    'Surprise': [
        "OMG I can't believe this!", "WHAT?! Are you serious?!",
        "I'm completely shocked!", "This is unbelievable!",
        "I did NOT see that coming!", "Wait, WHAT just happened?!",
        "You're kidding me, right?!", "That's insane!",
        "I'm absolutely speechless!", "No way! Is this real?!",
    ],
}


def train_sentiment_model(save_dir='ml_models/saved'):
    """Train and save the sentiment classification model."""
    if not SKLEARN_AVAILABLE:
        print("⚠️  scikit-learn not available. Skipping model training.")
        return None

    print("\n🔄 Training Sentiment Analysis Model...")
    print("=" * 50)

    # Prepare data
    texts = []
    labels = []
    for label, samples in SENTIMENT_DATA.items():
        texts.extend(samples)
        labels.extend([label] * len(samples))

    # Preprocess
    processed = preprocessor.preprocess_batch(texts)

    # TF-IDF Vectorization
    vectorizer = TfidfVectorizer(max_features=5000, ngram_range=(1, 2))
    X = vectorizer.fit_transform(processed)
    y = np.array(labels)

    # Train/Test Split
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    # Train Logistic Regression
    model = LogisticRegression(max_iter=1000, random_state=42, C=1.0)
    model.fit(X_train, y_train)

    # Evaluate
    y_pred = model.predict(X_test)
    accuracy = accuracy_score(y_test, y_pred)
    report = classification_report(y_test, y_pred)
    conf_matrix = confusion_matrix(y_test, y_pred).tolist()

    print(f"\n📊 Accuracy: {accuracy:.4f}")
    print(f"\n📋 Classification Report:\n{report}")

    # Save model
    os.makedirs(save_dir, exist_ok=True)
    model_path = os.path.join(save_dir, 'sentiment_model.pkl')
    vectorizer_path = os.path.join(save_dir, 'sentiment_vectorizer.pkl')

    with open(model_path, 'wb') as f:
        pickle.dump(model, f)
    with open(vectorizer_path, 'wb') as f:
        pickle.dump(vectorizer, f)

    print(f"✅ Model saved to {model_path}")
    print(f"✅ Vectorizer saved to {vectorizer_path}")

    return {
        'accuracy': accuracy,
        'confusion_matrix': conf_matrix,
        'report': report,
    }


def train_emotion_model(save_dir='ml_models/saved'):
    """Train and save the emotion detection model."""
    if not SKLEARN_AVAILABLE:
        print("⚠️  scikit-learn not available. Skipping model training.")
        return None

    print("\n🔄 Training Emotion Detection Model...")
    print("=" * 50)

    # Prepare data
    texts = []
    labels = []
    for label, samples in EMOTION_DATA.items():
        texts.extend(samples)
        labels.extend([label] * len(samples))

    # Preprocess
    processed = preprocessor.preprocess_batch(texts)

    # TF-IDF Vectorization
    vectorizer = TfidfVectorizer(max_features=3000, ngram_range=(1, 2))
    X = vectorizer.fit_transform(processed)
    y = np.array(labels)

    # Train Naive Bayes
    model = MultinomialNB(alpha=0.5)
    model.fit(X, y)  # Using full data due to small dataset

    # Evaluate on training data (for small synthetic datasets)
    y_pred = model.predict(X)
    accuracy = accuracy_score(y, y_pred)
    report = classification_report(y, y_pred)

    print(f"\n📊 Training Accuracy: {accuracy:.4f}")
    print(f"\n📋 Classification Report:\n{report}")

    # Save
    os.makedirs(save_dir, exist_ok=True)
    with open(os.path.join(save_dir, 'emotion_model.pkl'), 'wb') as f:
        pickle.dump(model, f)
    with open(os.path.join(save_dir, 'emotion_vectorizer.pkl'), 'wb') as f:
        pickle.dump(vectorizer, f)

    print("✅ Emotion model saved!")
    return {'accuracy': accuracy, 'report': report}


def train_all():
    """Train all ML models."""
    print("🧠 WhatsApp Chat Intelligence Engine - Model Training Pipeline")
    print("=" * 60)

    results = {}

    # Train sentiment model
    sentiment_result = train_sentiment_model()
    if sentiment_result:
        results['sentiment'] = sentiment_result

    # Train emotion model
    emotion_result = train_emotion_model()
    if emotion_result:
        results['emotion'] = emotion_result

    # Save training results
    results_path = os.path.join('ml_models', 'saved', 'training_results.json')
    os.makedirs(os.path.dirname(results_path), exist_ok=True)

    serializable_results = {}
    for key, value in results.items():
        serializable_results[key] = {
            'accuracy': value.get('accuracy', 0),
        }

    with open(results_path, 'w') as f:
        json.dump(serializable_results, f, indent=2)

    print("\n" + "=" * 60)
    print("🎉 All models trained successfully!")
    print("=" * 60)

    return results


if __name__ == '__main__':
    train_all()
