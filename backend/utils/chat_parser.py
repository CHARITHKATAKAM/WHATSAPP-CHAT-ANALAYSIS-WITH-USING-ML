"""
WhatsApp Chat Parser
====================
Parses exported WhatsApp .txt chat files and extracts structured data.
Handles multiple WhatsApp export formats (12h/24h, different date formats).
"""

import re
import emoji
from datetime import datetime
from collections import Counter


# Invisible Unicode characters that WhatsApp embeds in exports
UNICODE_JUNK = re.compile(
    '[\u200e\u200f\u200b\u200c\u200d\u202a\u202b\u202c\u202d\u202e'
    '\u2066\u2067\u2068\u2069\ufeff\u00a0\u2003]'
)


def clean_line(line):
    """Remove invisible Unicode characters that WhatsApp injects into exports."""
    return UNICODE_JUNK.sub('', line).strip()


# Multiple regex patterns to handle different WhatsApp export formats
CHAT_PATTERNS = [
    # Format: DD/MM/YYYY, HH:MM - Sender: Message (24h)
    r'(\d{1,2}/\d{1,2}/\d{2,4}),?\s+(\d{1,2}[:\.]\d{2}(?:[:\.]\d{2})?)\s*[-\u2013\u2014]\s+(.*?):\s+(.*)',
    # Format: DD/MM/YYYY, HH:MM am/pm - Sender: Message (12h)
    r'(\d{1,2}/\d{1,2}/\d{2,4}),?\s+(\d{1,2}[:\.]\d{2}(?:[:\.]\d{2})?\s*[AaPp]\.?\s*[Mm]\.?)\s*[-\u2013\u2014]\s+(.*?):\s+(.*)',
    # Format: [DD/MM/YYYY, HH:MM:SS] Sender: Message (bracketed)
    r'\[(\d{1,2}/\d{1,2}/\d{2,4}),?\s+(\d{1,2}[:\.]\d{2}(?:[:\.]\d{2})?(?:\s*[AaPp]\.?\s*[Mm]\.?)?)\]\s+(.*?):\s+(.*)',
    # Format: MM/DD/YY, HH:MM - Sender: Message (US format)
    r'(\d{1,2}/\d{1,2}/\d{2,4}),?\s+(\d{1,2}[:\.]\d{2}(?:[:\.]\d{2})?\s*[AaPp]\.?\s*[Mm]\.?)\s*[-\u2013\u2014]\s+(.*?):\s+(.*)',
    # Format: DD-MM-YYYY, HH:MM - Sender: Message (dash date separator)
    r'(\d{1,2}-\d{1,2}-\d{2,4}),?\s+(\d{1,2}[:\.]\d{2}(?:[:\.]\d{2})?(?:\s*[AaPp]\.?\s*[Mm]\.?)?)\s*[-\u2013\u2014]\s+(.*?):\s+(.*)',
    # Format: YYYY-MM-DD, HH:MM - Sender: Message (ISO date)
    r'(\d{4}-\d{1,2}-\d{1,2}),?\s+(\d{1,2}[:\.]\d{2}(?:[:\.]\d{2})?(?:\s*[AaPp]\.?\s*[Mm]\.?)?)\s*[-\u2013\u2014]\s+(.*?):\s+(.*)',
]

# System messages that should be filtered out
SYSTEM_MESSAGE_PATTERNS = [
    r'messages and calls are end-to-end encrypted',
    r'created group',
    r'added\s+',
    r'removed\s+',
    r'left$',
    r'changed the subject',
    r'changed this group',
    r'changed the group',
    r'deleted this message',
    r'message was deleted',
    r'you were added',
    r'security code changed',
    r'joined using this group',
    r'changed their phone number',
    r'Your security code with',
]

# Media message patterns
MEDIA_PATTERNS = [
    r'<media omitted>',
    r'image omitted',
    r'video omitted',
    r'audio omitted',
    r'sticker omitted',
    r'document omitted',
    r'gif omitted',
    r'contact card omitted',
    r'location:',
    r'\.jpg\s*\(file attached\)',
    r'\.mp4\s*\(file attached\)',
    r'\.opus\s*\(file attached\)',
    r'\.pdf\s*\(file attached\)',
    r'\.webp\s*\(file attached\)',
]

URL_PATTERN = re.compile(
    r'http[s]?://(?:[a-zA-Z]|[0-9]|[$-_@.&+]|[!*\\(\\),]|(?:%[0-9a-fA-F][0-9a-fA-F]))+'
)


def detect_date_order(lines):
    """
    Analyze sample lines to determine if dates use DD/MM or MM/DD order.
    Returns 'dmy' or 'mdy'.
    Logic: If any first-number > 12, it MUST be a day (DD/MM format).
           If any second-number > 12, it MUST be a day (MM/DD format).
           Default to DD/MM (most common worldwide and in Indian exports).
    """
    first_nums = []
    second_nums = []

    for line in lines[:100]:
        cleaned = clean_line(line)
        m = re.match(r'[\["]?(\d{1,2})[/\-](\d{1,2})[/\-]\d{2,4}', cleaned)
        if m:
            first_nums.append(int(m.group(1)))
            second_nums.append(int(m.group(2)))

    if not first_nums:
        return 'dmy'  # default

    # If any first number > 12, it must be a day → DD/MM
    if any(n > 12 for n in first_nums):
        return 'dmy'
    # If any second number > 12, it must be a day → MM/DD
    if any(n > 12 for n in second_nums):
        return 'mdy'
    # Ambiguous — default to DD/MM (Indian / most-of-world format)
    return 'dmy'


def parse_datetime(date_str, time_str, date_order='dmy'):
    """
    Parse date and time strings into a datetime object.
    Uses the detected date_order ('dmy' or 'mdy') to avoid ambiguity.
    Returns None if parsing fails or if the date is in the future.
    """
    date_str = date_str.strip()
    time_str = time_str.strip()

    # Normalize dots to colons in time (some locales use HH.MM)
    time_str = re.sub(r'(\d)\.(\d)', r'\1:\2', time_str)
    # Normalize a.m./p.m. to AM/PM
    time_str = re.sub(r'[aA]\.?\s*[mM]\.?', 'AM', time_str)
    time_str = re.sub(r'[pP]\.?\s*[mM]\.?', 'PM', time_str)
    # Normalize dash date separators to slashes
    date_str = date_str.replace('-', '/')

    datetime_str = f"{date_str} {time_str}"

    if date_order == 'dmy':
        formats = [
            '%d/%m/%Y %H:%M',
            '%d/%m/%Y %H:%M:%S',
            '%d/%m/%y %H:%M',
            '%d/%m/%y %H:%M:%S',
            '%d/%m/%Y %I:%M %p',
            '%d/%m/%y %I:%M %p',
            '%d/%m/%Y %I:%M:%S %p',
            '%d/%m/%Y %I:%M%p',
            '%d/%m/%y %I:%M%p',
        ]
    else:
        formats = [
            '%m/%d/%Y %H:%M',
            '%m/%d/%y %H:%M',
            '%m/%d/%Y %H:%M:%S',
            '%m/%d/%y %H:%M:%S',
            '%m/%d/%Y %I:%M %p',
            '%m/%d/%y %I:%M %p',
            '%m/%d/%Y %I:%M:%S %p',
            '%m/%d/%Y %I:%M%p',
            '%m/%d/%y %I:%M%p',
        ]

    now = datetime.now()

    for fmt in formats:
        try:
            dt = datetime.strptime(datetime_str, fmt)
            # Reject future dates -- chat can't have messages from the future
            if dt > now:
                return None
            return dt
        except ValueError:
            continue

    return None


def is_system_message(message):
    """Check if a message is a system-generated message."""
    for pattern in SYSTEM_MESSAGE_PATTERNS:
        if re.search(pattern, message, re.IGNORECASE):
            return True
    return False


def is_media_message(message):
    """Check if a message is a media placeholder."""
    for pattern in MEDIA_PATTERNS:
        if re.search(pattern, message, re.IGNORECASE):
            return True
    return False


def extract_emojis(text):
    """Extract all emojis from text."""
    return [c for c in text if c in emoji.EMOJI_DATA]


def extract_urls(text):
    """Extract all URLs from text."""
    return URL_PATTERN.findall(text)


def clean_message(text):
    """
    Clean and normalize a message for NLP processing.
    - Remove URLs
    - Remove excessive whitespace
    - Normalize unicode
    """
    # Remove URLs
    text = URL_PATTERN.sub('', text)
    # Remove excessive whitespace
    text = re.sub(r'\s+', ' ', text).strip()
    return text


def parse_chat(file_content):
    """
    Parse a WhatsApp exported chat file into structured data.

    Args:
        file_content (str): Raw text content of the chat file

    Returns:
        dict: Parsed chat data including messages, metadata, and basic stats
    """
    lines = file_content.split('\n')

    # Step 0: Strip invisible Unicode characters from all lines
    lines = [clean_line(line) for line in lines]

    # Step 1: Detect which regex pattern matches (bracketed, 12h, 24h, etc.)
    pattern_scores = [0] * len(CHAT_PATTERNS)
    sample = lines[:min(50, len(lines))]
    for line in sample:
        for i, pat in enumerate(CHAT_PATTERNS):
            if re.match(pat, line.strip()):
                pattern_scores[i] += 1

    best_score = max(pattern_scores)
    best_idx = max(range(len(pattern_scores)), key=lambda i: pattern_scores[i])
    pattern = CHAT_PATTERNS[best_idx if best_score > 0 else 0]

    # Debug logging
    print(f"[PARSER] Pattern scores: {pattern_scores}")
    print(f"[PARSER] Best pattern index: {best_idx} (score={best_score})")
    if best_score == 0 and sample:
        print(f"[PARSER] WARNING: No pattern matched. First 5 lines:")
        for i, line in enumerate(sample[:5]):
            print(f"[PARSER]   Line {i}: {repr(line[:120])}")

    # Step 2: Detect DD/MM vs MM/DD date order
    date_order = detect_date_order(lines)
    print(f"[PARSER] Detected date order: {date_order}")

    messages = []
    current_message = None

    for line in lines:
        line = line.strip()
        if not line:
            continue

        match = re.match(pattern, line)
        if match:
            # Save previous multi-line message
            if current_message:
                messages.append(current_message)

            date_str, time_str, sender, message = match.groups()
            dt = parse_datetime(date_str, time_str, date_order)

            if dt is None:
                continue

            # Skip system messages
            if is_system_message(message):
                continue

            # Extract metadata
            emojis_found = extract_emojis(message)
            urls_found = extract_urls(message)
            is_media = is_media_message(message)
            cleaned = clean_message(message) if not is_media else ''

            current_message = {
                'datetime': dt.isoformat(),
                'date': dt.strftime('%Y-%m-%d'),
                'time': dt.strftime('%H:%M'),
                'hour': dt.hour,
                'day_name': dt.strftime('%A'),
                'month': dt.strftime('%Y-%m'),
                'sender': sender.strip(),
                'message': message,
                'cleaned_message': cleaned,
                'is_media': is_media,
                'emojis': emojis_found,
                'urls': urls_found,
                'word_count': len(cleaned.split()) if cleaned else 0,
            }
        else:
            # Multi-line message continuation
            if current_message:
                current_message['message'] += ' ' + line
                if not current_message['is_media']:
                    cleaned_line = clean_message(line)
                    current_message['cleaned_message'] += ' ' + cleaned_line
                    current_message['word_count'] += len(cleaned_line.split())
                current_message['emojis'].extend(extract_emojis(line))
                current_message['urls'].extend(extract_urls(line))

    # Don't forget the last message
    if current_message:
        messages.append(current_message)

    print(f"[PARSER] Total messages parsed: {len(messages)}")

    if not messages:
        return None

    # Build metadata
    senders = list(set(m['sender'] for m in messages))
    total_emojis = sum(len(m['emojis']) for m in messages)
    total_words = sum(m['word_count'] for m in messages)
    total_media = sum(1 for m in messages if m['is_media'])
    total_urls = sum(len(m['urls']) for m in messages)

    return {
        'messages': messages,
        'metadata': {
            'total_messages': len(messages),
            'total_words': total_words,
            'total_emojis': total_emojis,
            'total_media': total_media,
            'total_urls': total_urls,
            'participants': senders,
            'participant_count': len(senders),
            'date_range': {
                'start': messages[0]['date'],
                'end': messages[-1]['date'],
            },
        }
    }
