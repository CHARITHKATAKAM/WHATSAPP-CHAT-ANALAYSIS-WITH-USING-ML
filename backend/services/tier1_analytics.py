"""
Tier 1 Analytics Engine
========================
Advanced features for WhatsApp Chat Intelligence Engine.

Modules:
1. AI Chat Summary — Extractive summarization with key events
2. Conversation Heatmap — 7×24 activity density matrix
3. AI Reply Predictor — Bigram Markov chain per user
4. Language Detection — Script-based multilingual detection
5. Chat Simulator — Chronological message replay data
"""

import re
import math
import random
from collections import Counter, defaultdict
from datetime import datetime, timedelta


# ============== 1. AI CHAT SUMMARY ==============

def compute_chat_summary(parsed_data):
    """
    Generate an AI-powered summary of the entire conversation.
    Uses extractive summarization: identifies key events, milestones,
    busiest periods, and conversation highlights.

    Returns:
        dict: Comprehensive chat summary
    """
    messages = parsed_data['messages']
    metadata = parsed_data['metadata']

    if not messages:
        return {'error': 'No messages to summarize'}

    participants = metadata['participants']
    total_msgs = metadata['total_messages']

    # --- Date range ---
    first_date = messages[0]['date']
    last_date = messages[-1]['date']
    try:
        d1 = datetime.strptime(first_date, '%Y-%m-%d')
        d2 = datetime.strptime(last_date, '%Y-%m-%d')
        total_days = max((d2 - d1).days, 1)
    except:
        total_days = 1

    # --- Per-user stats ---
    user_msg_count = Counter()
    user_word_count = Counter()
    user_emoji_count = Counter()
    user_media_count = Counter()
    user_link_count = Counter()

    for msg in messages:
        s = msg['sender']
        user_msg_count[s] += 1
        user_word_count[s] += msg.get('word_count', 0)
        user_emoji_count[s] += len(msg.get('emojis', []))
        if msg.get('is_media'):
            user_media_count[s] += 1
        user_link_count[s] += len(msg.get('urls', []))

    # --- Daily activity ---
    daily_counts = Counter()
    for msg in messages:
        daily_counts[msg['date']] += 1

    busiest_day = max(daily_counts, key=daily_counts.get) if daily_counts else 'N/A'
    busiest_day_count = daily_counts.get(busiest_day, 0)

    quietest_day = min(daily_counts, key=daily_counts.get) if daily_counts else 'N/A'
    quietest_day_count = daily_counts.get(quietest_day, 0)

    avg_msgs_per_day = round(total_msgs / total_days, 1)

    # --- Streaks ---
    sorted_dates = sorted(daily_counts.keys())
    longest_streak = 0
    current_streak = 0
    streak_start = None
    best_streak_start = None

    for i, date_str in enumerate(sorted_dates):
        if i == 0:
            current_streak = 1
            streak_start = date_str
        else:
            prev = datetime.strptime(sorted_dates[i - 1], '%Y-%m-%d')
            curr = datetime.strptime(date_str, '%Y-%m-%d')
            if (curr - prev).days == 1:
                current_streak += 1
            else:
                if current_streak > longest_streak:
                    longest_streak = current_streak
                    best_streak_start = streak_start
                current_streak = 1
                streak_start = date_str

    if current_streak > longest_streak:
        longest_streak = current_streak
        best_streak_start = streak_start

    # --- Longest gap ---
    longest_gap = 0
    gap_after = None
    for i in range(1, len(sorted_dates)):
        prev = datetime.strptime(sorted_dates[i - 1], '%Y-%m-%d')
        curr = datetime.strptime(sorted_dates[i], '%Y-%m-%d')
        gap = (curr - prev).days
        if gap > longest_gap:
            longest_gap = gap
            gap_after = sorted_dates[i - 1]

    # --- Milestones ---
    milestones = []
    milestone_targets = [100, 500, 1000, 2000, 5000, 10000]
    running_count = 0
    for msg in messages:
        running_count += 1
        if running_count in milestone_targets:
            milestones.append({
                'count': running_count,
                'date': msg['date'],
                'sender': msg['sender'],
            })

    # --- Key conversation facts ---
    most_active_user = max(user_msg_count, key=user_msg_count.get) if user_msg_count else 'N/A'
    most_active_pct = round(user_msg_count.get(most_active_user, 0) / max(total_msgs, 1) * 100, 1)

    avg_words = round(metadata.get('total_words', 0) / max(total_msgs, 1), 1)

    # --- Generate text summary ---
    summary_lines = []
    summary_lines.append(
        f"This conversation between {', '.join(participants)} spans {total_days} days "
        f"with {total_msgs:,} messages exchanged."
    )
    summary_lines.append(
        f"{most_active_user} is the most active participant, contributing "
        f"{most_active_pct}% of all messages."
    )
    summary_lines.append(
        f"On average, {avg_msgs_per_day} messages are sent per day, "
        f"with an average message length of {avg_words} words."
    )
    if busiest_day != 'N/A':
        summary_lines.append(
            f"The busiest day was {busiest_day} with {busiest_day_count} messages."
        )
    if longest_streak > 1 and best_streak_start:
        summary_lines.append(
            f"The longest consecutive chatting streak was {longest_streak} days, "
            f"starting on {best_streak_start}."
        )
    if longest_gap > 1 and gap_after:
        summary_lines.append(
            f"The longest silence was {longest_gap} days after {gap_after}."
        )

    return {
        'text_summary': ' '.join(summary_lines),
        'key_facts': {
            'total_messages': total_msgs,
            'total_days': total_days,
            'participants': participants,
            'avg_messages_per_day': avg_msgs_per_day,
            'avg_words_per_message': avg_words,
            'total_words': metadata.get('total_words', 0),
            'total_emojis': metadata.get('total_emojis', 0),
            'total_media': metadata.get('total_media', 0),
            'total_links': metadata.get('total_urls', 0),
        },
        'activity': {
            'busiest_day': {'date': busiest_day, 'count': busiest_day_count},
            'quietest_day': {'date': quietest_day, 'count': quietest_day_count},
            'longest_streak': {'days': longest_streak, 'start': best_streak_start},
            'longest_gap': {'days': longest_gap, 'after': gap_after},
        },
        'user_breakdown': [
            {
                'name': user,
                'messages': user_msg_count[user],
                'percentage': round(user_msg_count[user] / max(total_msgs, 1) * 100, 1),
                'words': user_word_count[user],
                'emojis': user_emoji_count[user],
                'media': user_media_count[user],
                'links': user_link_count[user],
            }
            for user in sorted(participants, key=lambda u: user_msg_count[u], reverse=True)
        ],
        'milestones': milestones,
        'date_range': {'start': first_date, 'end': last_date},
    }


# ============== 2. CONVERSATION HEATMAP ==============

def compute_heatmap(parsed_data):
    """
    Build a 7×24 activity heatmap (day-of-week × hour-of-day).
    Also generates monthly heatmap data.

    Returns:
        dict: Heatmap grid data for visualization
    """
    messages = parsed_data['messages']

    # 7 days × 24 hours grid
    grid = [[0] * 24 for _ in range(7)]

    # Monthly × day-of-month grid
    monthly = defaultdict(lambda: Counter())

    for msg in messages:
        try:
            dt = datetime.fromisoformat(msg['datetime'])
            day_of_week = dt.weekday()  # 0=Monday, 6=Sunday
            hour = dt.hour
            grid[day_of_week][hour] += 1

            month_key = dt.strftime('%Y-%m')
            day_of_month = dt.day
            monthly[month_key][day_of_month] += 1
        except:
            continue

    # Find max for normalization
    max_val = max(max(row) for row in grid) if any(any(row) for row in grid) else 1

    day_names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

    # Format grid data for frontend
    heatmap_data = []
    for day_idx in range(7):
        for hour in range(24):
            count = grid[day_idx][hour]
            heatmap_data.append({
                'day': day_idx,
                'day_name': day_names[day_idx],
                'hour': hour,
                'count': count,
                'intensity': round(count / max_val, 3) if max_val > 0 else 0,
            })

    # Day totals
    day_totals = [
        {'day': day_names[i], 'count': sum(grid[i])}
        for i in range(7)
    ]

    # Hour totals
    hour_totals = [
        {'hour': h, 'count': sum(grid[d][h] for d in range(7))}
        for h in range(24)
    ]

    # Peak periods
    peak_hour = max(range(24), key=lambda h: sum(grid[d][h] for d in range(7)))
    peak_day = max(range(7), key=lambda d: sum(grid[d]))

    # GitHub-style calendar data (date → count)
    daily_counts = Counter()
    for msg in messages:
        daily_counts[msg['date']] += 1

    calendar_data = [
        {'date': date, 'count': count}
        for date, count in sorted(daily_counts.items())
    ]

    return {
        'grid': heatmap_data,
        'day_totals': day_totals,
        'hour_totals': hour_totals,
        'peak': {
            'hour': peak_hour,
            'hour_label': f"{peak_hour}:00",
            'day': day_names[peak_day],
        },
        'max_value': max_val,
        'calendar': calendar_data,
    }


# ============== 3. AI REPLY PREDICTOR ==============

def compute_reply_predictor(parsed_data):
    """
    Build a bigram Markov chain model per user to predict likely replies.
    Also identifies each user's most characteristic phrases.

    Returns:
        dict: Reply predictions and characteristic phrases per user
    """
    messages = parsed_data['messages']
    participants = parsed_data['metadata']['participants']

    # Build word sequences per user
    user_words = defaultdict(list)
    user_messages_text = defaultdict(list)

    for msg in messages:
        text = msg.get('cleaned_message', '').lower().strip()
        if not text or msg.get('is_media'):
            continue
        user_words[msg['sender']].extend(text.split())
        user_messages_text[msg['sender']].append(text)

    predictions = {}

    for user in participants:
        words = user_words.get(user, [])
        msgs = user_messages_text.get(user, [])

        if len(words) < 10:
            predictions[user] = {
                'top_phrases': [],
                'predicted_replies': [],
                'vocabulary_size': len(set(words)),
                'avg_message_length': 0,
                'favorite_starter': 'N/A',
            }
            continue

        # Build bigram model
        bigrams = defaultdict(Counter)
        for i in range(len(words) - 1):
            bigrams[words[i]][words[i + 1]] += 1

        # Generate predicted sentences using Markov chain
        predicted_replies = []
        common_starters = Counter()

        for msg_text in msgs:
            first_word = msg_text.split()[0] if msg_text.split() else ''
            if first_word:
                common_starters[first_word] += 1

        top_starters = [w for w, _ in common_starters.most_common(5)]

        for starter in top_starters[:3]:
            sentence = [starter]
            current = starter
            for _ in range(12):
                if current not in bigrams or not bigrams[current]:
                    break
                # Weighted random choice
                next_words = bigrams[current]
                total = sum(next_words.values())
                candidates = [(w, c / total) for w, c in next_words.most_common(5)]
                if not candidates:
                    break
                # Pick top candidate for more coherent output
                current = candidates[0][0]
                sentence.append(current)
                if current.endswith(('.', '!', '?')):
                    break

            generated = ' '.join(sentence)
            if len(generated) > 5:
                predicted_replies.append(generated)

        # Find characteristic phrases (2-3 word ngrams)
        phrase_counter = Counter()
        for msg_text in msgs:
            words_in_msg = msg_text.split()
            for n in [2, 3]:
                for i in range(len(words_in_msg) - n + 1):
                    phrase = ' '.join(words_in_msg[i:i + n])
                    if len(phrase) > 4:
                        phrase_counter[phrase] += 1

        # Filter phrases that appear at least twice
        top_phrases = [
            {'phrase': phrase, 'count': count}
            for phrase, count in phrase_counter.most_common(10)
            if count >= 2
        ]

        # Favorite starter word
        fav_starter = common_starters.most_common(1)[0][0] if common_starters else 'N/A'

        predictions[user] = {
            'top_phrases': top_phrases,
            'predicted_replies': predicted_replies[:5],
            'vocabulary_size': len(set(words)),
            'avg_message_length': round(len(words) / max(len(msgs), 1), 1),
            'favorite_starter': fav_starter,
            'total_messages': len(msgs),
        }

    return {
        'predictions': predictions,
        'participants': participants,
    }


# ============== 4. LANGUAGE DETECTION ==============

# Unicode script ranges for common Indian languages
DEVANAGARI_RANGE = (0x0900, 0x097F)  # Hindi
TELUGU_RANGE = (0x0C00, 0x0C7F)
BENGALI_RANGE = (0x0980, 0x09FF)
TAMIL_RANGE = (0x0B80, 0x0BFF)
KANNADA_RANGE = (0x0C80, 0x0CFF)
MALAYALAM_RANGE = (0x0D00, 0x0D7F)
GUJARATI_RANGE = (0x0A80, 0x0AFF)
ARABIC_RANGE = (0x0600, 0x06FF)

SCRIPT_MAP = {
    'Hindi': DEVANAGARI_RANGE,
    'Telugu': TELUGU_RANGE,
    'Bengali': BENGALI_RANGE,
    'Tamil': TAMIL_RANGE,
    'Kannada': KANNADA_RANGE,
    'Malayalam': MALAYALAM_RANGE,
    'Gujarati': GUJARATI_RANGE,
    'Arabic/Urdu': ARABIC_RANGE,
}


def _detect_scripts(text):
    """Detect which Unicode scripts appear in text."""
    script_counts = Counter()
    latin_count = 0
    total_alpha = 0

    for ch in text:
        if not ch.isalpha():
            continue
        total_alpha += 1
        code = ord(ch)

        matched = False
        for script_name, (start, end) in SCRIPT_MAP.items():
            if start <= code <= end:
                script_counts[script_name] += 1
                matched = True
                break

        if not matched and ch.isascii():
            latin_count += 1

    return script_counts, latin_count, total_alpha


def compute_language_detection(parsed_data):
    """
    Detect languages used in the chat based on Unicode script analysis.
    Works without external APIs — uses character script ranges.

    Returns:
        dict: Language breakdown per user and overall
    """
    messages = parsed_data['messages']
    participants = parsed_data['metadata']['participants']

    overall_scripts = Counter()
    overall_latin = 0
    overall_total = 0
    user_scripts = defaultdict(Counter)
    user_latin = defaultdict(int)
    user_total = defaultdict(int)

    # Per-message language tagging
    language_timeline = []
    daily_languages = defaultdict(Counter)

    for msg in messages:
        text = msg.get('cleaned_message', '')
        if not text or msg.get('is_media'):
            continue

        sender = msg['sender']
        scripts, latin, total = _detect_scripts(text)

        overall_scripts += scripts
        overall_latin += latin
        overall_total += total
        user_scripts[sender] += scripts
        user_latin[sender] += latin
        user_total[sender] += total

        # Tag this message's primary language
        primary = 'English'
        if scripts:
            primary = scripts.most_common(1)[0][0]
        elif latin > 0:
            primary = 'English'

        # Check for mixed/transliteration (Latin script but with Hindi/etc words)
        daily_languages[msg['date']][primary] += 1

    # Build overall language distribution
    def build_distribution(scripts, latin, total):
        if total == 0:
            return [{'language': 'Unknown', 'percentage': 100, 'count': 0}]

        dist = []
        for lang, count in scripts.most_common():
            pct = round(count / total * 100, 1)
            if pct >= 0.5:
                dist.append({'language': lang, 'percentage': pct, 'count': count})

        if latin > 0:
            pct = round(latin / total * 100, 1)
            if pct >= 0.5:
                dist.append({'language': 'English', 'percentage': pct, 'count': latin})

        # Sort by percentage
        dist.sort(key=lambda x: x['percentage'], reverse=True)

        # Handle "Mixed" if both English and another language are significant
        has_english = any(d['language'] == 'English' for d in dist)
        has_other = any(d['language'] != 'English' for d in dist)

        return dist if dist else [{'language': 'English', 'percentage': 100, 'count': total}]

    overall_dist = build_distribution(overall_scripts, overall_latin, overall_total)

    # Per-user breakdown
    user_breakdown = {}
    for user in participants:
        user_breakdown[user] = build_distribution(
            user_scripts[user], user_latin[user], user_total[user]
        )

    # Primary language
    primary_language = overall_dist[0]['language'] if overall_dist else 'English'

    # Is multilingual?
    significant_languages = [d for d in overall_dist if d['percentage'] >= 5]
    is_multilingual = len(significant_languages) > 1

    # Language timeline (for chart)
    lang_timeline = []
    for date in sorted(daily_languages.keys()):
        entry = {'date': date}
        for lang, count in daily_languages[date].items():
            entry[lang] = count
        lang_timeline.append(entry)

    return {
        'overall': overall_dist,
        'primary_language': primary_language,
        'is_multilingual': is_multilingual,
        'user_breakdown': user_breakdown,
        'language_count': len(significant_languages),
        'timeline': lang_timeline[-60:],  # Last 60 days
    }


# ============== 5. CHAT SIMULATOR ==============

def compute_chat_simulator(parsed_data, limit=200):
    """
    Prepare chronological message data for interactive chat replay.
    Returns the most recent messages formatted for a WhatsApp-like display.

    Args:
        parsed_data: Parsed chat data
        limit: Maximum number of messages to return

    Returns:
        dict: Chat simulator data
    """
    messages = parsed_data['messages']
    participants = parsed_data['metadata']['participants']

    # Assign colors to participants
    COLORS = [
        '#00f0ff', '#a855f7', '#ec4899', '#22c55e',
        '#f59e0b', '#3b82f6', '#ef4444', '#14b8a6',
    ]
    user_colors = {}
    for i, user in enumerate(participants):
        user_colors[user] = COLORS[i % len(COLORS)]

    # Take last N messages for replay
    recent = messages[-limit:] if len(messages) > limit else messages

    # Format for frontend
    simulator_messages = []
    prev_date = None

    for i, msg in enumerate(recent):
        # Add date separator if day changes
        if msg['date'] != prev_date:
            simulator_messages.append({
                'type': 'date_separator',
                'date': msg['date'],
                'id': f'sep-{i}',
            })
            prev_date = msg['date']

        simulator_messages.append({
            'type': 'message',
            'id': f'msg-{i}',
            'sender': msg['sender'],
            'message': msg['message'],
            'time': msg['time'],
            'date': msg['date'],
            'is_media': msg.get('is_media', False),
            'color': user_colors.get(msg['sender'], '#ffffff'),
            'delay': min(i * 80, 500),  # Stagger animation delay
        })

    # Conversation stats for simulator header
    day_counts = Counter(msg['date'] for msg in recent)

    return {
        'messages': simulator_messages,
        'participants': [
            {'name': user, 'color': user_colors[user]}
            for user in participants
        ],
        'total_in_replay': len(recent),
        'total_in_chat': len(messages),
    }
