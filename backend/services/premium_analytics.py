"""
Premium Analytics Engine
=========================
Advanced ML-powered analytics modules for WhatsApp conversations.

Modules:
1. Personality Prediction (Big Five traits)
2. Mood Forecasting (Sentiment trend analysis)
3. Sentiment Shift Detection (Change point analysis)
4. Group Chat Dominance Analysis (Influence mapping)

These are premium features extending the core analytics.
"""

import re
import math
from collections import Counter, defaultdict
from datetime import datetime, timedelta


# ============== Big Five Personality Traits Lexicon ==============

PERSONALITY_TRAITS = {
    'openness': {
        'high_keywords': [
            'imagine', 'creative', 'idea', 'explore', 'discover', 'art',
            'philosophy', 'abstract', 'curious', 'wonder', 'dream', 'invent',
            'innovation', 'experiment', 'unique', 'novel', 'original',
            'interesting', 'fascinating', 'culture', 'museum', 'travel',
            'adventure', 'new', 'different', 'unusual', 'poetry', 'music',
            'beautiful', 'aesthetic', 'design', 'inspire', 'vision',
        ],
        'low_keywords': [
            'routine', 'traditional', 'same', 'always', 'usual', 'normal',
            'boring', 'simple', 'basic', 'regular', 'standard', 'conventional',
        ],
        'description': 'Openness to Experience',
        'icon': '🎨',
    },
    'conscientiousness': {
        'high_keywords': [
            'plan', 'schedule', 'organize', 'careful', 'detail', 'prepare',
            'discipline', 'responsible', 'duty', 'goal', 'achieve', 'deadline',
            'punctual', 'systematic', 'thorough', 'efficient', 'productive',
            'task', 'list', 'priority', 'manage', 'complete', 'finish',
            'submit', 'reminder', 'meeting', 'appointment', 'calendar',
            'study', 'work', 'homework', 'assignment', 'project',
        ],
        'low_keywords': [
            'lazy', 'procrastinate', 'forget', 'late', 'messy', 'careless',
            'disorganized', 'whatever', 'chill', 'relax', 'later',
        ],
        'description': 'Conscientiousness',
        'icon': '📋',
    },
    'extraversion': {
        'high_keywords': [
            'party', 'hangout', 'meet', 'fun', 'together', 'group',
            'excited', 'amazing', 'awesome', 'love', 'social', 'friends',
            'celebrate', 'dance', 'energy', 'outgoing', 'talk', 'chat',
            'call', 'video', 'join', 'invite', 'weekend', 'plan',
            'let\'s go', 'come', 'everyone', 'club', 'event', 'festival',
            'haha', 'lol', 'omg', 'yay', 'woohoo', 'lit',
        ],
        'low_keywords': [
            'alone', 'quiet', 'peace', 'solitude', 'introvert', 'tired',
            'home', 'rest', 'sleep', 'book', 'read', 'think', 'reflect',
        ],
        'description': 'Extraversion',
        'icon': '🎉',
    },
    'agreeableness': {
        'high_keywords': [
            'please', 'thank', 'sorry', 'help', 'kind', 'care', 'support',
            'understand', 'agree', 'trust', 'respect', 'compassion', 'empathy',
            'gentle', 'warm', 'friendly', 'nice', 'sweet', 'cooperate',
            'share', 'give', 'generous', 'forgive', 'patient', 'love',
            'welcome', 'appreciate', 'grateful', 'bless', 'wish', 'hope',
            'congratulations', 'well done', 'good job', 'proud',
        ],
        'low_keywords': [
            'argue', 'fight', 'disagree', 'compete', 'selfish', 'rude',
            'mean', 'stubborn', 'demanding', 'critical', 'judge', 'blame',
        ],
        'description': 'Agreeableness',
        'icon': '🤝',
    },
    'neuroticism': {
        'high_keywords': [
            'worried', 'anxious', 'stressed', 'nervous', 'panic', 'fear',
            'angry', 'upset', 'sad', 'depressed', 'frustrated', 'annoyed',
            'overwhelmed', 'cry', 'hate', 'terrible', 'worst', 'can\'t',
            'impossible', 'hopeless', 'trouble', 'problem', 'issue', 'crisis',
            'emergency', 'wrong', 'bad', 'awful', 'scared', 'confused',
            'tension', 'pressure', 'difficult', 'struggle',
        ],
        'low_keywords': [
            'calm', 'relaxed', 'peaceful', 'stable', 'confident', 'secure',
            'composed', 'steady', 'balanced', 'fine', 'good', 'great',
        ],
        'description': 'Emotional Stability',
        'icon': '🧠',
    },
}


def compute_personality_prediction(parsed_data):
    """
    Predict Big Five personality traits for each participant
    based on their messaging patterns and word usage.

    Returns:
        dict: Personality prediction for each user
    """
    messages = parsed_data['messages']
    metadata = parsed_data['metadata']

    user_texts = defaultdict(list)
    user_message_stats = defaultdict(lambda: {
        'total_messages': 0,
        'total_words': 0,
        'total_emojis': 0,
        'avg_message_length': 0,
        'exclamation_count': 0,
        'question_count': 0,
        'caps_ratio': 0,
        'unique_words': set(),
        'active_hours': Counter(),
        'response_initiated': 0,
    })

    for msg in messages:
        if msg['is_media']:
            continue
        sender = msg['sender']
        text = msg['message'].lower()
        user_texts[sender].append(text)

        stats = user_message_stats[sender]
        stats['total_messages'] += 1
        stats['total_words'] += msg['word_count']
        stats['total_emojis'] += len(msg['emojis'])
        stats['exclamation_count'] += msg['message'].count('!')
        stats['question_count'] += msg['message'].count('?')
        stats['caps_ratio'] += sum(1 for c in msg['message'] if c.isupper())
        words = re.findall(r'[a-zA-Z]+', text)
        stats['unique_words'].update(words)
        stats['active_hours'][msg['hour']] += 1

    user_personalities = {}

    for sender, texts in user_texts.items():
        combined_text = ' '.join(texts)
        trait_scores = {}

        for trait_name, trait_data in PERSONALITY_TRAITS.items():
            high_count = sum(
                combined_text.count(kw)
                for kw in trait_data['high_keywords']
            )
            low_count = sum(
                combined_text.count(kw)
                for kw in trait_data['low_keywords']
            )

            total_keywords = high_count + low_count
            if total_keywords > 0:
                raw_score = (high_count - low_count * 0.5) / total_keywords
            else:
                raw_score = 0.5

            # Normalize to 0-100
            score = max(0, min(100, round((raw_score + 0.5) * 66.67, 1)))

            # Adjust based on messaging patterns
            stats = user_message_stats[sender]

            if trait_name == 'extraversion':
                # Extraverts tend to send more messages and use more emojis
                emoji_ratio = stats['total_emojis'] / max(stats['total_messages'], 1)
                exclaim_ratio = stats['exclamation_count'] / max(stats['total_messages'], 1)
                score = min(100, score + emoji_ratio * 5 + exclaim_ratio * 3)

            elif trait_name == 'conscientiousness':
                # Conscientious people have diverse vocabulary
                vocab_diversity = len(stats['unique_words']) / max(stats['total_words'], 1)
                score = min(100, score + vocab_diversity * 20)

            elif trait_name == 'openness':
                # Open people use more unique words
                vocab_diversity = len(stats['unique_words']) / max(stats['total_words'], 1)
                question_ratio = stats['question_count'] / max(stats['total_messages'], 1)
                score = min(100, score + vocab_diversity * 15 + question_ratio * 5)

            elif trait_name == 'neuroticism':
                # Invert to show emotional stability (high = stable)
                score = max(0, 100 - score)

            trait_scores[trait_name] = {
                'score': round(score, 1),
                'level': 'High' if score >= 65 else 'Medium' if score >= 35 else 'Low',
                'description': trait_data['description'],
                'icon': trait_data['icon'],
            }

        # Determine dominant personality type
        dominant_trait = max(trait_scores.items(), key=lambda x: x[1]['score'])
        personality_type = _get_personality_type(trait_scores)

        user_personalities[sender] = {
            'traits': trait_scores,
            'dominant_trait': {
                'name': dominant_trait[0],
                'score': dominant_trait[1]['score'],
                'description': dominant_trait[1]['description'],
            },
            'personality_type': personality_type,
            'messaging_style': _analyze_messaging_style(user_message_stats[sender]),
        }

    return {
        'user_personalities': user_personalities,
        'participants': metadata['participants'],
        'model': 'Big Five Personality Model (Lexicon-Based)',
    }


def _get_personality_type(trait_scores):
    """Map trait combination to a personality type label."""
    high_traits = [
        name for name, data in trait_scores.items()
        if data['score'] >= 60
    ]

    if 'extraversion' in high_traits and 'agreeableness' in high_traits:
        return {'type': 'The Social Butterfly 🦋', 'desc': 'Outgoing, warm, and socially engaging'}
    elif 'conscientiousness' in high_traits and 'openness' in high_traits:
        return {'type': 'The Visionary Leader 🚀', 'desc': 'Organized, creative, and goal-oriented'}
    elif 'agreeableness' in high_traits and 'neuroticism' in high_traits:
        return {'type': 'The Empathetic Stabilizer 💚', 'desc': 'Caring, stable, and emotionally balanced'}
    elif 'openness' in high_traits and 'extraversion' in high_traits:
        return {'type': 'The Adventurous Explorer 🌍', 'desc': 'Curious, energetic, and experience-seeking'}
    elif 'conscientiousness' in high_traits:
        return {'type': 'The Reliable Achiever ⭐', 'desc': 'Dependable, hardworking, and detail-oriented'}
    elif 'agreeableness' in high_traits:
        return {'type': 'The Harmonizer 🕊️', 'desc': 'Cooperative, kind, and people-pleasing'}
    elif 'openness' in high_traits:
        return {'type': 'The Creative Thinker 💡', 'desc': 'Imaginative, intellectual, and open-minded'}
    elif 'extraversion' in high_traits:
        return {'type': 'The Energizer 🔥', 'desc': 'Enthusiastic, talkative, and action-oriented'}
    else:
        return {'type': 'The Balanced Individual ⚖️', 'desc': 'Well-rounded and adaptable personality'}


def _analyze_messaging_style(stats):
    """Analyze messaging style from user stats."""
    total_msgs = max(stats['total_messages'], 1)
    avg_len = stats['total_words'] / total_msgs

    if avg_len > 15:
        length_style = 'Detailed Communicator'
    elif avg_len > 8:
        length_style = 'Balanced Communicator'
    else:
        length_style = 'Concise Texter'

    emoji_per_msg = stats['total_emojis'] / total_msgs
    if emoji_per_msg > 1:
        emoji_style = 'Emoji Enthusiast'
    elif emoji_per_msg > 0.3:
        emoji_style = 'Moderate Emoji User'
    else:
        emoji_style = 'Text Purist'

    peak_hour = stats['active_hours'].most_common(1)
    if peak_hour:
        hour = peak_hour[0][0]
        if hour < 6:
            time_style = 'Night Owl 🦉'
        elif hour < 12:
            time_style = 'Morning Person 🌅'
        elif hour < 18:
            time_style = 'Afternoon Chatter ☀️'
        else:
            time_style = 'Evening Texter 🌙'
    else:
        time_style = 'Flexible Schedule'

    return {
        'length_style': length_style,
        'emoji_style': emoji_style,
        'time_style': time_style,
        'avg_message_length': round(avg_len, 1),
        'emoji_per_message': round(emoji_per_msg, 2),
    }


# ============== Mood Forecasting ==============

def compute_mood_forecast(parsed_data, sentiment_data):
    """
    Analyze mood trends over time and forecast future mood.
    Uses sentiment data to detect mood patterns and predict trends.

    Args:
        parsed_data: Parsed chat data
        sentiment_data: Sentiment analysis results

    Returns:
        dict: Mood forecast analytics
    """
    messages = parsed_data['messages']

    # Build daily mood scores
    daily_mood = defaultdict(lambda: {'scores': [], 'count': 0})

    for msg in messages:
        if msg['is_media']:
            continue

        date = msg['date']
        # Simple polarity from message content
        text = msg['message'].lower()
        score = _compute_simple_mood_score(text, msg.get('emojis', []))
        daily_mood[date]['scores'].append(score)
        daily_mood[date]['count'] += 1

    # Calculate daily averages
    mood_timeline = []
    dates_sorted = sorted(daily_mood.keys())

    for date in dates_sorted:
        data = daily_mood[date]
        avg_score = sum(data['scores']) / len(data['scores']) if data['scores'] else 0
        mood_timeline.append({
            'date': date,
            'mood_score': round(avg_score, 3),
            'message_count': data['count'],
            'mood_label': _score_to_mood_label(avg_score),
        })

    # Calculate moving averages (7-day and 30-day)
    mood_scores = [m['mood_score'] for m in mood_timeline]

    ma_7 = _moving_average(mood_scores, 7)
    ma_30 = _moving_average(mood_scores, 30)

    for i, entry in enumerate(mood_timeline):
        entry['ma_7'] = round(ma_7[i], 3) if i < len(ma_7) else None
        entry['ma_30'] = round(ma_30[i], 3) if i < len(ma_30) else None

    # Trend analysis
    if len(mood_scores) >= 7:
        recent_7 = mood_scores[-7:]
        previous_7 = mood_scores[-14:-7] if len(mood_scores) >= 14 else mood_scores[:7]

        recent_avg = sum(recent_7) / len(recent_7)
        previous_avg = sum(previous_7) / len(previous_7)
        trend_direction = recent_avg - previous_avg

        if trend_direction > 0.1:
            trend = {'direction': 'improving', 'icon': '📈', 'label': 'Mood Improving'}
        elif trend_direction < -0.1:
            trend = {'direction': 'declining', 'icon': '📉', 'label': 'Mood Declining'}
        else:
            trend = {'direction': 'stable', 'icon': '➡️', 'label': 'Mood Stable'}

        trend['change'] = round(trend_direction, 3)
    else:
        trend = {'direction': 'insufficient_data', 'icon': '❓', 'label': 'Not Enough Data'}

    # Mood forecast (simple linear projection)
    forecast = _project_mood(mood_scores)

    # Weekly mood patterns
    weekly_mood = defaultdict(list)
    for msg in messages:
        if not msg['is_media']:
            score = _compute_simple_mood_score(msg['message'].lower(), msg.get('emojis', []))
            weekly_mood[msg['day_name']].append(score)

    day_order = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    weekly_pattern = []
    for day in day_order:
        scores = weekly_mood.get(day, [0])
        weekly_pattern.append({
            'day': day,
            'avg_mood': round(sum(scores) / max(len(scores), 1), 3),
            'message_count': len(scores),
        })

    # Best and worst mood days
    if mood_timeline:
        best_day = max(mood_timeline, key=lambda x: x['mood_score'])
        worst_day = min(mood_timeline, key=lambda x: x['mood_score'])
    else:
        best_day = worst_day = None

    return {
        'timeline': mood_timeline[-90:],  # Last 90 days
        'trend': trend,
        'forecast': forecast,
        'weekly_pattern': weekly_pattern,
        'best_day': best_day,
        'worst_day': worst_day,
        'overall_mood': round(sum(mood_scores) / max(len(mood_scores), 1), 3),
        'overall_label': _score_to_mood_label(
            sum(mood_scores) / max(len(mood_scores), 1)
        ),
    }


def _compute_simple_mood_score(text, emojis):
    """Compute a simple mood score from -1 (negative) to +1 (positive)."""
    positive_words = {
        'happy', 'love', 'great', 'good', 'nice', 'amazing', 'awesome',
        'wonderful', 'beautiful', 'excellent', 'fantastic', 'perfect',
        'excited', 'joy', 'fun', 'best', 'brilliant', 'lovely', 'sweet',
        'thanks', 'thank', 'grateful', 'blessed', 'proud', 'congrats',
        'welcome', 'yes', 'sure', 'absolutely', 'definitely',
    }
    negative_words = {
        'sad', 'bad', 'hate', 'terrible', 'awful', 'worst', 'angry',
        'annoyed', 'frustrated', 'upset', 'depressed', 'disappointed',
        'boring', 'lonely', 'scared', 'worried', 'stressed', 'tired',
        'sick', 'hurt', 'pain', 'cry', 'sorry', 'problem', 'wrong',
        'never', 'can\'t', 'won\'t', 'don\'t', 'stupid', 'ugly',
    }
    positive_emojis = {'😊', '😄', '😍', '🥰', '❤️', '💕', '💖', '👍', '🎉',
                       '😂', '🤣', '💯', '🙏', '🌟', '⭐', '🔥', '💪', '😘'}
    negative_emojis = {'😢', '😭', '😡', '😠', '😤', '💔', '👎', '😰', '😨',
                       '😱', '🤮', '😞', '😔', '😟', '☹️', '😩', '😫'}

    words = set(re.findall(r'[a-zA-Z]+', text))
    pos_count = len(words & positive_words)
    neg_count = len(words & negative_words)

    emoji_pos = sum(1 for e in emojis if e in positive_emojis)
    emoji_neg = sum(1 for e in emojis if e in negative_emojis)

    total_pos = pos_count + emoji_pos
    total_neg = neg_count + emoji_neg
    total = total_pos + total_neg

    if total == 0:
        return 0.0

    return (total_pos - total_neg) / total


def _score_to_mood_label(score):
    """Convert mood score to human-readable label."""
    if score > 0.5:
        return 'Very Positive 😄'
    elif score > 0.15:
        return 'Positive 🙂'
    elif score > -0.15:
        return 'Neutral 😐'
    elif score > -0.5:
        return 'Negative 😕'
    else:
        return 'Very Negative 😢'


def _moving_average(data, window):
    """Compute simple moving average."""
    if len(data) < window:
        return data[:]

    result = []
    for i in range(len(data)):
        start = max(0, i - window + 1)
        window_data = data[start:i + 1]
        result.append(sum(window_data) / len(window_data))
    return result


def _project_mood(scores, days_ahead=7):
    """Simple linear projection for mood forecast."""
    if len(scores) < 3:
        return {'forecast_days': [], 'confidence': 'low'}

    # Use last 14 days for projection
    recent = scores[-14:]
    n = len(recent)

    # Simple linear regression
    x_mean = (n - 1) / 2
    y_mean = sum(recent) / n

    num = sum((i - x_mean) * (recent[i] - y_mean) for i in range(n))
    den = sum((i - x_mean) ** 2 for i in range(n))

    if den == 0:
        slope = 0
    else:
        slope = num / den

    intercept = y_mean - slope * x_mean

    # Project future
    forecast_days = []
    for d in range(1, days_ahead + 1):
        projected = slope * (n + d - 1) + intercept
        projected = max(-1, min(1, projected))
        forecast_days.append({
            'day_offset': d,
            'projected_score': round(projected, 3),
            'mood_label': _score_to_mood_label(projected),
        })

    # Confidence based on data consistency
    variance = sum((s - y_mean) ** 2 for s in recent) / n
    confidence = 'high' if variance < 0.1 else 'medium' if variance < 0.3 else 'low'

    return {
        'forecast_days': forecast_days,
        'slope': round(slope, 5),
        'confidence': confidence,
        'trend_per_day': round(slope, 5),
    }


# ============== Sentiment Shift Detection ==============

def compute_sentiment_shifts(parsed_data):
    """
    Detect significant sentiment shifts in conversations.
    Identifies moments where emotional tone changes dramatically.

    Returns:
        dict: Detected sentiment shift events
    """
    messages = parsed_data['messages']

    if len(messages) < 10:
        return {'shifts': [], 'error': 'Not enough messages for shift detection'}

    # Compute per-message scores
    message_scores = []
    for msg in messages:
        if msg['is_media']:
            continue
        score = _compute_simple_mood_score(
            msg['message'].lower(),
            msg.get('emojis', [])
        )
        message_scores.append({
            'index': len(message_scores),
            'sender': msg['sender'],
            'date': msg['date'],
            'time': msg['time'],
            'message': msg['message'][:100],
            'score': score,
        })

    if len(message_scores) < 10:
        return {'shifts': [], 'error': 'Not enough text messages'}

    # Detect shifts using sliding window comparison
    window_size = max(5, len(message_scores) // 20)
    shifts = []

    for i in range(window_size, len(message_scores) - window_size):
        before = message_scores[i - window_size:i]
        after = message_scores[i:i + window_size]

        avg_before = sum(m['score'] for m in before) / window_size
        avg_after = sum(m['score'] for m in after) / window_size
        magnitude = avg_after - avg_before

        if abs(magnitude) >= 0.3:
            shift_type = 'positive_shift' if magnitude > 0 else 'negative_shift'
            shifts.append({
                'position': i,
                'date': message_scores[i]['date'],
                'time': message_scores[i]['time'],
                'sender': message_scores[i]['sender'],
                'message_preview': message_scores[i]['message'],
                'shift_type': shift_type,
                'magnitude': round(magnitude, 3),
                'before_avg': round(avg_before, 3),
                'after_avg': round(avg_after, 3),
                'icon': '🔺' if magnitude > 0 else '🔻',
                'label': f"Mood {'improved' if magnitude > 0 else 'dropped'} by {abs(round(magnitude * 100))}%",
            })

    # Remove overlapping shifts (keep most significant)
    filtered_shifts = _filter_overlapping(shifts, window_size)

    # Compute per-user shift patterns
    user_shifts = defaultdict(lambda: {'positive': 0, 'negative': 0})
    for shift in filtered_shifts:
        if shift['shift_type'] == 'positive_shift':
            user_shifts[shift['sender']]['positive'] += 1
        else:
            user_shifts[shift['sender']]['negative'] += 1

    # Emotional volatility score
    scores = [m['score'] for m in message_scores]
    if len(scores) > 1:
        volatility = sum(abs(scores[i] - scores[i - 1]) for i in range(1, len(scores))) / (len(scores) - 1)
    else:
        volatility = 0

    if volatility > 0.5:
        volatility_label = 'Highly Volatile ⚡'
    elif volatility > 0.25:
        volatility_label = 'Moderately Volatile 🌊'
    else:
        volatility_label = 'Emotionally Stable 🏔️'

    return {
        'shifts': filtered_shifts[:30],  # Top 30 shifts
        'total_shifts': len(filtered_shifts),
        'positive_shifts': sum(1 for s in filtered_shifts if s['shift_type'] == 'positive_shift'),
        'negative_shifts': sum(1 for s in filtered_shifts if s['shift_type'] == 'negative_shift'),
        'user_shifts': dict(user_shifts),
        'volatility': {
            'score': round(volatility, 3),
            'label': volatility_label,
        },
        'biggest_positive': max(filtered_shifts, key=lambda x: x['magnitude']) if filtered_shifts else None,
        'biggest_negative': min(filtered_shifts, key=lambda x: x['magnitude']) if filtered_shifts else None,
    }


def _filter_overlapping(shifts, min_distance):
    """Remove overlapping shift detections, keeping the most significant."""
    if not shifts:
        return []

    shifts.sort(key=lambda x: abs(x['magnitude']), reverse=True)
    filtered = []
    used_positions = set()

    for shift in shifts:
        pos = shift['position']
        is_overlapping = any(
            abs(pos - p) < min_distance
            for p in used_positions
        )
        if not is_overlapping:
            filtered.append(shift)
            used_positions.add(pos)

    filtered.sort(key=lambda x: x['position'])
    return filtered


# ============== Group Chat Dominance Analysis ==============

def compute_group_dominance(parsed_data):
    """
    Analyze group chat dynamics: who dominates conversations,
    who responds to whom, influence mapping, and interaction patterns.

    Returns:
        dict: Group dominance analytics
    """
    messages = parsed_data['messages']
    metadata = parsed_data['metadata']
    participants = metadata['participants']

    if metadata['participant_count'] < 2:
        return {'error': 'Need at least 2 participants for dominance analysis'}

    # Message count per user
    msg_counts = Counter(msg['sender'] for msg in messages)
    total_msgs = len(messages)

    # Dominance scores
    dominance_scores = {}
    for sender, count in msg_counts.items():
        percentage = round(count / total_msgs * 100, 1)
        dominance_scores[sender] = {
            'message_count': count,
            'percentage': percentage,
            'dominance_level': (
                'Dominant' if percentage > 40 else
                'Active' if percentage > 25 else
                'Moderate' if percentage > 15 else
                'Reserved'
            ),
        }

    # Interaction matrix: who responds to whom
    interaction_matrix = defaultdict(lambda: defaultdict(int))
    for i in range(1, len(messages)):
        prev_sender = messages[i - 1]['sender']
        curr_sender = messages[i]['sender']
        if prev_sender != curr_sender:
            interaction_matrix[curr_sender][prev_sender] += 1

    # Convert to serializable format
    interactions = {}
    for sender, targets in interaction_matrix.items():
        interactions[sender] = dict(targets)

    # Conversation initiation analysis
    conversation_initiators = Counter()
    CONVERSATION_GAP = 4 * 3600  # 4 hours

    prev_time = None
    for msg in messages:
        try:
            curr_time = datetime.fromisoformat(msg['datetime'])
            if prev_time is None or (curr_time - prev_time).total_seconds() > CONVERSATION_GAP:
                conversation_initiators[msg['sender']] += 1
            prev_time = curr_time
        except (ValueError, KeyError):
            continue

    # Word contribution analysis
    word_contributions = Counter()
    for msg in messages:
        if not msg['is_media']:
            word_contributions[msg['sender']] += msg['word_count']

    total_words = sum(word_contributions.values())

    # Emoji contribution
    emoji_contributions = Counter()
    for msg in messages:
        emoji_contributions[msg['sender']] += len(msg['emojis'])

    # Influence score (composite)
    influence_scores = {}
    for sender in participants:
        msg_ratio = msg_counts.get(sender, 0) / max(total_msgs, 1)
        word_ratio = word_contributions.get(sender, 0) / max(total_words, 1)
        init_ratio = conversation_initiators.get(sender, 0) / max(sum(conversation_initiators.values()), 1)

        # Responses received from others
        responses_received = sum(
            interaction_matrix[other].get(sender, 0)
            for other in participants if other != sender
        )
        total_responses = sum(
            sum(targets.values())
            for targets in interaction_matrix.values()
        )
        response_ratio = responses_received / max(total_responses, 1)

        influence = round(
            (msg_ratio * 30 + word_ratio * 25 + init_ratio * 25 + response_ratio * 20) * 100,
            1
        )

        influence_scores[sender] = {
            'score': min(influence, 100),
            'message_contribution': round(msg_ratio * 100, 1),
            'word_contribution': round(word_ratio * 100, 1),
            'conversation_starts': conversation_initiators.get(sender, 0),
            'initiation_rate': round(init_ratio * 100, 1),
            'responses_received': responses_received,
            'response_attraction': round(response_ratio * 100, 1),
        }

    # Rank users by influence
    ranked = sorted(
        influence_scores.items(),
        key=lambda x: x[1]['score'],
        reverse=True
    )

    # Activity distribution by time
    user_hourly = defaultdict(lambda: Counter())
    for msg in messages:
        user_hourly[msg['sender']][msg['hour']] += 1

    activity_patterns = {}
    for sender in participants:
        hourly = user_hourly[sender]
        peak = hourly.most_common(3)
        activity_patterns[sender] = {
            'peak_hours': [{'hour': h, 'count': c} for h, c in peak],
            'active_hours': len(hourly),
        }

    return {
        'dominance_scores': dominance_scores,
        'influence_ranking': [
            {'rank': i + 1, 'sender': name, 'metrics': data}
            for i, (name, data) in enumerate(ranked)
        ],
        'interaction_matrix': interactions,
        'conversation_initiators': dict(conversation_initiators),
        'word_contributions': {
            sender: {
                'total_words': count,
                'percentage': round(count / max(total_words, 1) * 100, 1),
            }
            for sender, count in word_contributions.items()
        },
        'emoji_contributions': {
            sender: count
            for sender, count in emoji_contributions.items()
        },
        'activity_patterns': activity_patterns,
        'participants': participants,
        'total_messages': total_msgs,
    }
