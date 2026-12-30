import os
import json
import re

SYSTEM_PATTERNS = [
    re.compile(r'set the nickname', re.IGNORECASE),
    re.compile(r'changed the group photo', re.IGNORECASE),
    re.compile(r'named the group', re.IGNORECASE),
    re.compile(r'added .+ to the group', re.IGNORECASE),
    re.compile(r'removed .+ from the group', re.IGNORECASE),
    re.compile(r'created the group', re.IGNORECASE),
    re.compile(r'changed the theme', re.IGNORECASE),
    re.compile(r'set the emoji', re.IGNORECASE),
    re.compile(r'joined the call', re.IGNORECASE),
    re.compile(r'left the group', re.IGNORECASE),
]


def is_system_message(m):
    if m['call_duration'] is not None:
        return True
    if not m['content']:
        return False
    return any(p.search(m['content']) for p in SYSTEM_PATTERNS)


def load_messages(data_dir, analysis_start, analysis_end, fix_encoding):
    print('\n=== STAGE 1: Parsing and merging ===')

    files = sorted(
        [f for f in os.listdir(data_dir) if re.match(r'^message_\d+\.json$', f)],
        key=lambda f: int(re.search(r'\d+', f).group())
    )
    print(f'Found {len(files)} message files')

    all_messages = []
    participant_names = set()

    for f in files:
        with open(os.path.join(data_dir, f), 'r', encoding='utf-8') as fh:
            data = json.load(fh)

        if 'participants' in data and data['participants']:
            for p in data['participants']:
                participant_names.add(fix_encoding(p['name']))

        for m in data['messages']:
            msg = {
                'sender': fix_encoding(m['sender_name']),
                'timestamp_ms': m['timestamp_ms'],
                'content': fix_encoding(m['content']) if m.get('content') else None,
                'reactions': [{'reaction': fix_encoding(r['reaction']), 'actor': fix_encoding(r['actor'])} for r in m.get('reactions', [])],
                'photos': len(m['photos']) if m.get('photos') else 0,
                'videos': len(m['videos']) if m.get('videos') else 0,
                'gifs': len(m['gifs']) if m.get('gifs') else 0,
                'audio_files': len(m['audio_files']) if m.get('audio_files') else 0,
                'sticker': True if m.get('sticker') else False,
                'share': {'link': m['share'].get('link', None)} if m.get('share') else None,
                'is_unsent': m.get('is_unsent', False),
                'call_duration': m.get('call_duration', None),
            }
            all_messages.append(msg)

    seen = set()
    deduped = []
    for m in all_messages:
        key = f"{m['sender']}|{m['timestamp_ms']}|{m['content'] or ''}"
        if key not in seen:
            seen.add(key)
            deduped.append(m)
    print(f'Total raw: {len(all_messages)}, After dedup: {len(deduped)}, Removed: {len(all_messages) - len(deduped)}')
    all_messages = deduped

    all_messages = [m for m in all_messages if analysis_start <= m['timestamp_ms'] < analysis_end]
    print(f'After date filter (2025-12-28 to 2026-12-28): {len(all_messages)}')

    all_messages.sort(key=lambda m: m['timestamp_ms'])

    user_messages = [m for m in all_messages if not is_system_message(m)]
    system_messages = [m for m in all_messages if is_system_message(m)]
    print(f'User messages: {len(user_messages)}, System messages: {len(system_messages)}')

    participants = sorted(participant_names)
    print(f'\nParticipants ({len(participants)}): {", ".join(participants)}')

    active_senders = set(m['sender'] for m in user_messages)
    print(f'Active senders: {", ".join(sorted(active_senders))}')

    return {
        'all_messages': all_messages,
        'user_messages': user_messages,
        'system_messages': system_messages,
        'participants': participants,
        'active_senders': active_senders,
    }
