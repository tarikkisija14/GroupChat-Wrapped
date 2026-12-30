import re
import math
from datetime import datetime, timezone

EMOJI_PATTERN = re.compile(
    '[\U0001F600-\U0001F64F\U0001F300-\U0001F5FF\U0001F680-\U0001F6FF\U0001F1E0-\U0001F1FF'
    '\U00002600-\U000026FF\U00002700-\U000027BF\U0000FE00-\U0000FE0F'
    '\U0001F900-\U0001F9FF\U0001FA00-\U0001FA6F\U0001FA70-\U0001FAFF'
    '\U0000200D\U000020E3\U0000231A-\U0000231B\U000023E9-\U000023F3\U000023F8-\U000023FA'
    '\U000025AA-\U000025AB\U000025B6\U000025C0\U000025FB-\U000025FE'
    '\U00002614-\U00002615\U00002648-\U00002653\U0000267F\U00002693'
    '\U000026A1\U000026AA-\U000026AB\U000026BD-\U000026BE\U000026C4-\U000026C5'
    '\U000026CE\U000026D4\U000026EA\U000026F2-\U000026F3\U000026F5\U000026FA\U000026FD'
    '\U00002702\U00002705\U00002708-\U0000270D\U0000270F]'
)

try:
    import regex as re_unicode
    def get_words(text):
        if not text:
            return []
        cleaned = re_unicode.sub(r'[^\p{L}\p{N}\s\'-]', ' ', text.lower())
        return [w for w in cleaned.split() if len(w) > 0]
except ImportError:
    def get_words(text):
        if not text:
            return []
        cleaned = re.sub(r'[^\w\s\'-]', ' ', text.lower())
        return [w for w in cleaned.split() if len(w) > 0]


def get_emojis(text):
    if not text:
        return []
    return EMOJI_PATTERN.findall(text)


def compute_statistics(user_messages, active_senders, to_sarajevo):
    print('\n=== STAGE 2: Quantitative analysis ===')

    stats = {
        'total_messages': len(user_messages),
        'total_all_messages': 0,
        'system_messages': 0,
        'participants': sorted(active_senders),
        'participant_count': len(active_senders),
    }

    member_stats = {}
    for name in active_senders:
        member_stats[name] = {
            'name': name,
            'messages': 0,
            'words': 0,
            'chars': 0,
            'photos': 0,
            'videos': 0,
            'gifs': 0,
            'audio_files': 0,
            'stickers': 0,
            'shares': 0,
            'unsent': 0,
            'reactions_received': 0,
            'reactions_given': 0,
            'reactions_received_detail': {},
            'reactions_given_detail': {},
            'reactions_from': {},
            'reactions_to': {},
            'messages_by_month': {},
            'messages_by_day': {},
            'messages_by_hour': [0] * 24,
            'messages_by_dow': [0] * 7,
            'active_dates': set(),
            'word_freq': {},
            'emoji_freq': {},
            'short_messages': 0,
            'long_messages': 0,
            'caps_messages': 0,
            'total_reaction_count': 0,
            'message_lengths': [],
        }

    total_words = 0
    global_word_freq = {}
    global_emoji_freq = {}
    hourly_activity = [0] * 24
    dow_activity = [0] * 7
    monthly_activity = {}
    daily_activity = {}

    bhs_alpha_re = re.compile(r'[^a-zA-Z\u010d\u0107\u017e\u0161\u0111\u010c\u0106\u017d\u0160\u0110]')
    bhs_upper_re = re.compile(r'[^A-Z\u010c\u0106\u017d\u0160\u0110]')

    for m in user_messages:
        ms = member_stats.get(m['sender'])
        if not ms:
            continue

        ms['messages'] += 1
        ms['photos'] += m['photos']
        ms['videos'] += m['videos']
        ms['gifs'] += m['gifs']
        ms['audio_files'] += m['audio_files']
        if m['sticker']:
            ms['stickers'] += 1
        if m['share']:
            ms['shares'] += 1
        if m['is_unsent']:
            ms['unsent'] += 1

        local = to_sarajevo(m['timestamp_ms'])
        ms['messages_by_hour'][local['hour']] += 1
        ms['messages_by_dow'][local['dayOfWeek']] += 1
        ms['messages_by_month'][local['monthStr']] = ms['messages_by_month'].get(local['monthStr'], 0) + 1
        ms['messages_by_day'][local['dateStr']] = ms['messages_by_day'].get(local['dateStr'], 0) + 1
        ms['active_dates'].add(local['dateStr'])

        hourly_activity[local['hour']] += 1
        dow_activity[local['dayOfWeek']] += 1
        monthly_activity[local['monthStr']] = monthly_activity.get(local['monthStr'], 0) + 1
        daily_activity[local['dateStr']] = daily_activity.get(local['dateStr'], 0) + 1

        if m['content'] and not m['is_unsent']:
            words = get_words(m['content'])
            word_count = len(words)
            ms['words'] += word_count
            ms['chars'] += len(m['content'])
            total_words += word_count
            ms['message_lengths'].append(word_count)

            if word_count <= 3:
                ms['short_messages'] += 1
            if word_count >= 50:
                ms['long_messages'] += 1

            alpha = bhs_alpha_re.sub('', m['content'])
            if len(alpha) >= 5:
                upper = len(bhs_upper_re.sub('', alpha))
                if upper / len(alpha) > 0.7:
                    ms['caps_messages'] += 1

            for w in words:
                if len(w) >= 2:
                    ms['word_freq'][w] = ms['word_freq'].get(w, 0) + 1
                    global_word_freq[w] = global_word_freq.get(w, 0) + 1

            emojis = get_emojis(m['content'])
            for e in emojis:
                ms['emoji_freq'][e] = ms['emoji_freq'].get(e, 0) + 1
                global_emoji_freq[e] = global_emoji_freq.get(e, 0) + 1

        for r in m['reactions']:
            ms['reactions_received'] += 1
            ms['total_reaction_count'] += 1
            ms['reactions_received_detail'][r['reaction']] = ms['reactions_received_detail'].get(r['reaction'], 0) + 1
            ms['reactions_from'][r['actor']] = ms['reactions_from'].get(r['actor'], 0) + 1

            if r['actor'] in member_stats:
                actor_ms = member_stats[r['actor']]
                actor_ms['reactions_given'] += 1
                actor_ms['reactions_given_detail'][r['reaction']] = actor_ms['reactions_given_detail'].get(r['reaction'], 0) + 1
                actor_ms['reactions_to'][m['sender']] = actor_ms['reactions_to'].get(m['sender'], 0) + 1

    stats['total_words'] = total_words
    stats['hourly_activity'] = hourly_activity
    stats['dow_activity'] = dow_activity
    stats['monthly_activity'] = monthly_activity
    stats['daily_activity'] = daily_activity

    for name in active_senders:
        ms = member_stats[name]
        dates = sorted(ms['active_dates'])
        max_streak = 0
        current_streak = 0
        last_date = None
        for d in dates:
            if last_date:
                d1 = datetime.strptime(d, '%Y-%m-%d')
                d2 = datetime.strptime(last_date, '%Y-%m-%d')
                diff = (d1 - d2).days
                if diff == 1:
                    current_streak += 1
                else:
                    max_streak = max(max_streak, current_streak)
                    current_streak = 1
            else:
                current_streak = 1
            last_date = d
        max_streak = max(max_streak, current_streak)
        ms['longest_streak'] = max_streak
        ms['active_days'] = len(dates)
        ms['avg_messages_per_day'] = ms['messages'] / 366
        ms['avg_messages_per_active_day'] = ms['messages'] / ms['active_days'] if ms['active_days'] > 0 else 0
        ms['avg_words_per_message'] = ms['words'] / (ms['messages'] or 1)
        ms['pct_of_group'] = ms['messages'] / stats['total_messages'] * 100

        ms['active_dates_count'] = len(ms['active_dates'])
        del ms['active_dates']

    top_reacted = sorted(
        [m for m in user_messages if len(m['reactions']) > 0],
        key=lambda m: len(m['reactions']),
        reverse=True
    )[:100]
    top_reacted = [
        {
            'sender': m['sender'],
            'content': m['content'],
            'reactions': len(m['reactions']),
            'timestamp': datetime.fromtimestamp(m['timestamp_ms'] / 1000, tz=timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.') + f"{m['timestamp_ms'] % 1000:03d}Z",
            'date': to_sarajevo(m['timestamp_ms'])['dateStr'],
        }
        for m in top_reacted
    ]

    stats['top_reacted_messages'] = top_reacted

    print('Computing response dynamics...')
    conv_killer = {}
    chat_reviver = {}
    ignored_messages = {}

    for i in range(len(user_messages) - 1):
        curr = user_messages[i]
        nxt = user_messages[i + 1]
        gap = nxt['timestamp_ms'] - curr['timestamp_ms']

        if gap >= 7200000:
            conv_killer[curr['sender']] = conv_killer.get(curr['sender'], 0) + 1
            chat_reviver[nxt['sender']] = chat_reviver.get(nxt['sender'], 0) + 1
        if gap >= 1800000:
            ignored_messages[curr['sender']] = ignored_messages.get(curr['sender'], 0) + 1

    response_times = {name: [] for name in active_senders}

    for i in range(len(user_messages) - 1):
        curr = user_messages[i]
        limit = min(i + 50, len(user_messages))
        for j in range(i + 1, limit):
            nxt = user_messages[j]
            if nxt['sender'] != curr['sender']:
                gap = nxt['timestamp_ms'] - curr['timestamp_ms']
                if 0 < gap <= 1800000:
                    response_times[nxt['sender']].append(gap)
                break

    for name in active_senders:
        times = sorted(response_times[name])
        ms = member_stats[name]
        ms['median_response_ms'] = times[len(times) // 2] if times else None
        ms['avg_response_ms'] = sum(times) / len(times) if times else None
        ms['response_count'] = len(times)
        ms['conv_kills'] = conv_killer.get(name, 0)
        ms['chat_revivals'] = chat_reviver.get(name, 0)
        ms['ignored_messages'] = ignored_messages.get(name, 0)
        ms['ignored_per_1k'] = (ms['ignored_messages'] / ms['messages'] * 1000) if ms['messages'] > 0 else 0

    for name in active_senders:
        doubles = 0
        triples = 0
        max_monologue = 0
        current_run = 0
        for i in range(len(user_messages)):
            if user_messages[i]['sender'] == name:
                current_run += 1
            else:
                if current_run >= 2:
                    doubles += 1
                if current_run >= 3:
                    triples += 1
                max_monologue = max(max_monologue, current_run)
                current_run = 0
        max_monologue = max(max_monologue, current_run)
        member_stats[name]['double_texts'] = doubles
        member_stats[name]['triple_texts'] = triples
        member_stats[name]['longest_monologue'] = max_monologue

    print('Computing TF-IDF signatures...')
    member_docs = {name: member_stats[name]['word_freq'] for name in active_senders}

    doc_freq = {}
    for name in active_senders:
        for word in member_docs[name]:
            doc_freq[word] = doc_freq.get(word, 0) + 1

    N = len(active_senders)
    signature_words = {}
    for name in active_senders:
        scores = []
        tf = member_docs[name]
        total_w = member_stats[name]['words'] or 1
        for word, count in tf.items():
            if count < 3 or len(word) < 3:
                continue
            tf_score = count / total_w
            idf = math.log(N / (doc_freq.get(word, 1)))
            scores.append({'word': word, 'score': tf_score * idf, 'count': count})
        scores.sort(key=lambda x: x['score'], reverse=True)
        signature_words[name] = scores[:15]

    print('Analyzing laughter patterns...')
    laugh_regex = re.compile(r'\b(h[ae]h[ae](?:h[ae])*|a?ha(?:ha)*|lol+|lmao+|rofl|\U0001F602+|\U0001F923+)\b', re.IGNORECASE)
    for name in active_senders:
        laugh_count = 0
        laugh_lengths = []
        for m in user_messages:
            if m['sender'] != name or not m['content']:
                continue
            matches = laugh_regex.findall(m['content'])
            if matches:
                laugh_count += len(matches)
                for match in matches:
                    laugh_lengths.append(len(match))
        member_stats[name]['laugh_count'] = laugh_count
        member_stats[name]['avg_laugh_length'] = sum(laugh_lengths) / len(laugh_lengths) if laugh_lengths else 0

    for name in active_senders:
        unique_words = len(member_stats[name]['word_freq'])
        member_stats[name]['unique_words'] = unique_words
        member_stats[name]['lexical_richness'] = unique_words / member_stats[name]['words'] if member_stats[name]['words'] > 0 else 0

    return {
        'stats': stats,
        'member_stats': member_stats,
        'total_words': total_words,
        'global_word_freq': global_word_freq,
        'global_emoji_freq': global_emoji_freq,
        'hourly_activity': hourly_activity,
        'dow_activity': dow_activity,
        'monthly_activity': monthly_activity,
        'daily_activity': daily_activity,
        'conv_killer': conv_killer,
        'chat_reviver': chat_reviver,
        'top_reacted': top_reacted,
        'signature_words': signature_words,
    }
