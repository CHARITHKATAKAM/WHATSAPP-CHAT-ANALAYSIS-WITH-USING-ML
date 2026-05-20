"""
Analytics Engine
================
Computes comprehensive analytics from parsed WhatsApp chat data.
Generates statistics, timelines, word frequencies, emoji distributions,
and response time intelligence.
"""

from collections import Counter, defaultdict
from datetime import datetime, timedelta
import re


def compute_basic_stats(parsed_data):
    """
    Compute basic conversation statistics.

    Returns:
        dict: Basic stats including per-user breakdowns
    """
    messages = parsed_data['messages']
    metadata = parsed_data['metadata']

    # Per-user stats
    user_stats = defaultdict(lambda: {
        'message_count': 0,
        'word_count': 0,
        'emoji_count': 0,
        'media_count': 0,
        'url_count': 0,
        'avg_message_length': 0,
    })

    for msg in messages:
        sender = msg['sender']
        user_stats[sender]['message_count'] += 1
        user_stats[sender]['word_count'] += msg['word_count']
        user_stats[sender]['emoji_count'] += len(msg['emojis'])
        user_stats[sender]['media_count'] += 1 if msg['is_media'] else 0
        user_stats[sender]['url_count'] += len(msg['urls'])

    # Calculate averages
    for sender in user_stats:
        count = user_stats[sender]['message_count']
        user_stats[sender]['avg_message_length'] = round(
            user_stats[sender]['word_count'] / count, 1
        ) if count > 0 else 0

    # Most active user
    most_active = max(user_stats.items(), key=lambda x: x[1]['message_count'])

    # Day/hour analysis
    day_counts = Counter(msg['day_name'] for msg in messages)
    hour_counts = Counter(msg['hour'] for msg in messages)
    month_counts = Counter(msg['month'] for msg in messages)

    most_active_day = max(day_counts.items(), key=lambda x: x[1])
    most_active_hour = max(hour_counts.items(), key=lambda x: x[1])

    return {
        'overview': {
            'total_messages': metadata['total_messages'],
            'total_words': metadata['total_words'],
            'total_emojis': metadata['total_emojis'],
            'total_media': metadata['total_media'],
            'total_urls': metadata['total_urls'],
            'participants': metadata['participants'],
            'participant_count': metadata['participant_count'],
            'date_range': metadata['date_range'],
            'most_active_user': {
                'name': most_active[0],
                'messages': most_active[1]['message_count'],
            },
            'most_active_day': {
                'day': most_active_day[0],
                'count': most_active_day[1],
            },
            'most_active_hour': {
                'hour': most_active_hour[0],
                'count': most_active_hour[1],
            },
        },
        'user_stats': dict(user_stats),
    }


def compute_timeline(parsed_data):
    """
    Compute timeline data for visualization.

    Returns:
        dict: Daily, monthly, hourly activity data
    """
    messages = parsed_data['messages']

    # Daily message count
    daily = Counter(msg['date'] for msg in messages)
    daily_data = [{'date': k, 'count': v} for k, v in sorted(daily.items())]

    # Monthly message count
    monthly = Counter(msg['month'] for msg in messages)
    monthly_data = [{'month': k, 'count': v} for k, v in sorted(monthly.items())]

    # Hourly distribution
    hourly = Counter(msg['hour'] for msg in messages)
    hourly_data = [{'hour': h, 'count': hourly.get(h, 0)} for h in range(24)]

    # Day of week distribution
    day_order = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    day_counts = Counter(msg['day_name'] for msg in messages)
    weekly_data = [{'day': d, 'count': day_counts.get(d, 0)} for d in day_order]

    # Activity heatmap (hour x day)
    heatmap = defaultdict(lambda: defaultdict(int))
    for msg in messages:
        heatmap[msg['day_name']][msg['hour']] += 1

    heatmap_data = []
    for day in day_order:
        for hour in range(24):
            heatmap_data.append({
                'day': day,
                'hour': hour,
                'count': heatmap[day][hour],
            })

    # Per-user daily activity
    user_daily = defaultdict(lambda: Counter())
    for msg in messages:
        user_daily[msg['sender']][msg['date']] += 1

    user_timeline = {}
    for sender, daily_counts in user_daily.items():
        user_timeline[sender] = [
            {'date': k, 'count': v}
            for k, v in sorted(daily_counts.items())
        ]

    return {
        'daily': daily_data,
        'monthly': monthly_data,
        'hourly': hourly_data,
        'weekly': weekly_data,
        'heatmap': heatmap_data,
        'user_timeline': user_timeline,
    }


def compute_word_frequency(parsed_data, top_n=50):
    """
    Compute word and emoji frequency distributions.

    Returns:
        dict: Top words and emoji distributions
    """
    messages = parsed_data['messages']

    # Custom stopwords (common chat words to filter)
    chat_stopwords = {
        'the', 'is', 'at', 'which', 'on', 'a', 'an', 'and', 'or', 'but',
        'in', 'with', 'to', 'for', 'of', 'not', 'no', 'yes', 'ok', 'okay',
        'it', 'its', 'i', 'me', 'my', 'we', 'our', 'you', 'your', 'he',
        'she', 'they', 'them', 'this', 'that', 'was', 'were', 'be', 'been',
        'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
        'could', 'should', 'may', 'might', 'shall', 'can', 'need', 'dare',
        'if', 'then', 'else', 'when', 'up', 'so', 'than', 'too', 'very',
        'just', 'about', 'also', 'am', 'are', 'as', 'by', 'from', 'how',
        'all', 'each', 'every', 'both', 'few', 'more', 'most', 'other',
        'some', 'such', 'only', 'own', 'same', 'here', 'there', 'what',
        'where', 'why', 'who', 'whom', 'these', 'those', 'into', 'through',
        'during', 'before', 'after', 'above', 'below', 'between', 'out',
        'off', 'over', 'under', 'again', 'further', 'once', 'de', 'se',
        'ka', 'ki', 'ke', 'hai', 'ho', 'na', 'ko', 'kya', 'nhi', 'nahi',
        'toh', 'bhi', 'ye', 'vo', 'hi', 'ab', 'par', 'pe', 'ya', 'ek',
        'haa', 'hmm', 'hm', 'lol', 'haha', 'yeah',
    }

    word_counter = Counter()
    emoji_counter = Counter()
    user_word_counters = defaultdict(Counter)
    user_emoji_counters = defaultdict(Counter)

    for msg in messages:
        if msg['is_media']:
            continue

        # Words
        words = re.findall(r'[a-zA-Z]+', msg['cleaned_message'].lower())
        filtered_words = [
            w for w in words
            if w not in chat_stopwords and len(w) > 2
        ]
        word_counter.update(filtered_words)
        user_word_counters[msg['sender']].update(filtered_words)

        # Emojis
        emoji_counter.update(msg['emojis'])
        user_emoji_counters[msg['sender']].update(msg['emojis'])

    # Top words per user
    user_top_words = {}
    for sender, counter in user_word_counters.items():
        user_top_words[sender] = [
            {'word': w, 'count': c}
            for w, c in counter.most_common(top_n)
        ]

    # Top emojis per user
    user_top_emojis = {}
    for sender, counter in user_emoji_counters.items():
        user_top_emojis[sender] = [
            {'emoji': e, 'count': c}
            for e, c in counter.most_common(20)
        ]

    return {
        'top_words': [
            {'word': w, 'count': c}
            for w, c in word_counter.most_common(top_n)
        ],
        'top_emojis': [
            {'emoji': e, 'count': c}
            for e, c in emoji_counter.most_common(30)
        ],
        'user_top_words': user_top_words,
        'user_top_emojis': user_top_emojis,
        'total_unique_words': len(word_counter),
        'total_unique_emojis': len(emoji_counter),
    }


def compute_response_time(parsed_data):
    """
    Analyze response time patterns between participants.

    Returns:
        dict: Response time analytics per user
    """
    messages = parsed_data['messages']

    if len(messages) < 2:
        return {'error': 'Not enough messages for response time analysis'}

    # Parse datetimes
    parsed_messages = []
    for msg in messages:
        try:
            dt = datetime.fromisoformat(msg['datetime'])
            parsed_messages.append({
                'datetime': dt,
                'sender': msg['sender'],
            })
        except (ValueError, KeyError):
            continue

    # Calculate response times
    response_times = defaultdict(list)
    conversation_starters = Counter()
    conversation_gaps = []

    prev_msg = parsed_messages[0]
    CONVERSATION_GAP_HOURS = 4  # Gap threshold to consider new conversation

    for msg in parsed_messages[1:]:
        time_diff = (msg['datetime'] - prev_msg['datetime']).total_seconds()

        if time_diff > CONVERSATION_GAP_HOURS * 3600:
            # New conversation detected
            conversation_starters[msg['sender']] += 1
            conversation_gaps.append({
                'start': prev_msg['datetime'].isoformat(),
                'end': msg['datetime'].isoformat(),
                'duration_hours': round(time_diff / 3600, 1),
            })
        elif msg['sender'] != prev_msg['sender']:
            # Response detected
            response_times[msg['sender']].append(time_diff)

        prev_msg = msg

    # Calculate averages
    user_response_stats = {}
    for sender, times in response_times.items():
        if times:
            avg_seconds = sum(times) / len(times)
            median_seconds = sorted(times)[len(times) // 2]
            user_response_stats[sender] = {
                'avg_response_seconds': round(avg_seconds, 1),
                'avg_response_minutes': round(avg_seconds / 60, 1),
                'median_response_seconds': round(median_seconds, 1),
                'median_response_minutes': round(median_seconds / 60, 1),
                'fastest_response_seconds': round(min(times), 1),
                'slowest_response_seconds': round(max(times), 1),
                'total_responses': len(times),
            }

    # Conversation dominance
    msg_counts = Counter(msg['sender'] for msg in parsed_messages)
    total = sum(msg_counts.values())
    dominance = {
        sender: round(count / total * 100, 1)
        for sender, count in msg_counts.items()
    }

    # Find longest inactive gap
    longest_gap = max(conversation_gaps, key=lambda x: x['duration_hours']) if conversation_gaps else None

    return {
        'user_response_stats': user_response_stats,
        'conversation_starters': dict(conversation_starters),
        'conversation_dominance': dominance,
        'longest_gap': longest_gap,
        'total_conversations': sum(conversation_starters.values()) + 1,
        'conversation_gaps': conversation_gaps[:20],  # Top 20 gaps
    }


def compute_relationship_score(parsed_data):
    """
    Compute relationship/friendship scores based on messaging patterns.

    Returns:
        dict: Relationship analytics scores
    """
    messages = parsed_data['messages']
    metadata = parsed_data['metadata']

    if metadata['participant_count'] < 2:
        return {'error': 'Need at least 2 participants'}

    scores = {}

    # 1. Message Balance Score (0-100)
    msg_counts = Counter(msg['sender'] for msg in messages)
    if len(msg_counts) >= 2:
        counts = list(msg_counts.values())
        min_count = min(counts)
        max_count = max(counts)
        balance_score = round((min_count / max_count) * 100, 1) if max_count > 0 else 0
        scores['message_balance'] = balance_score

    # 2. Emoji Warmth Score (0-100)
    total_emojis = sum(len(msg['emojis']) for msg in messages)
    total_msgs = len(messages)
    emoji_ratio = total_emojis / total_msgs if total_msgs > 0 else 0
    scores['emoji_warmth'] = min(round(emoji_ratio * 50, 1), 100)

    # 3. Conversation Consistency (0-100)
    dates = set(msg['date'] for msg in messages)
    if len(dates) >= 2:
        all_dates = sorted(dates)
        start = datetime.strptime(all_dates[0], '%Y-%m-%d')
        end = datetime.strptime(all_dates[-1], '%Y-%m-%d')
        total_days = (end - start).days + 1
        active_days = len(dates)
        scores['consistency'] = round((active_days / total_days) * 100, 1) if total_days > 0 else 0

    # 4. Response Engagement (0-100)
    response_data = compute_response_time(parsed_data)
    if 'user_response_stats' in response_data:
        avg_response = []
        for stats in response_data['user_response_stats'].values():
            avg_response.append(stats['avg_response_minutes'])
        if avg_response:
            overall_avg = sum(avg_response) / len(avg_response)
            # Score: 100 for instant, decreasing logarithmically
            engagement = max(0, 100 - (overall_avg * 2))
            scores['response_engagement'] = round(min(engagement, 100), 1)

    # 5. Overall Relationship Strength
    if scores:
        scores['overall_strength'] = round(
            sum(scores.values()) / len(scores), 1
        )

    return {
        'scores': scores,
        'participants': metadata['participants'],
        'analysis_period': metadata['date_range'],
    }
