from datetime import datetime, timezone


def extract_candidates(user_messages, daily_activity, to_sarajevo, top_reacted):
    print('\n=== STAGE 7: Generating candidate windows ===')

    hour_windows = {}
    for m in user_messages:
        local = to_sarajevo(m['timestamp_ms'])
        hour_key = f"{local['dateStr']}-{local['hour']:02d}"
        hour_windows[hour_key] = hour_windows.get(hour_key, 0) + 1

    busiest_hours = sorted(hour_windows.items(), key=lambda x: x[1], reverse=True)[:50]

    busiest_days = sorted(daily_activity.items(), key=lambda x: x[1], reverse=True)[:30]

    sessions = []
    session_start = 0
    session_msg_count = 1
    for i in range(1, len(user_messages)):
        gap = user_messages[i]['timestamp_ms'] - user_messages[i - 1]['timestamp_ms']
        if gap > 1800000:
            sessions.append({
                'start': user_messages[session_start]['timestamp_ms'],
                'end': user_messages[i - 1]['timestamp_ms'],
                'messages': session_msg_count,
                'duration_min': (user_messages[i - 1]['timestamp_ms'] - user_messages[session_start]['timestamp_ms']) / 60000,
                'startDate': to_sarajevo(user_messages[session_start]['timestamp_ms'])['dateStr'],
            })
            session_start = i
            session_msg_count = 1
        else:
            session_msg_count += 1

    longest_sessions = sorted(sessions, key=lambda x: x['duration_min'], reverse=True)[:50]
    busiest_sessions = sorted(sessions, key=lambda x: x['messages'], reverse=True)[:50]

    print('\n=== STAGE 8: Extracting candidate quotes ===')

    quote_windows = []
    top_reacted_indices = []

    for tr in top_reacted[:30]:
        tr_ts = datetime.strptime(tr['timestamp'].rstrip('Z'), '%Y-%m-%dT%H:%M:%S.%f').replace(tzinfo=timezone.utc)
        tr_ts_ms = int(tr_ts.timestamp() * 1000)
        for i, m in enumerate(user_messages):
            if (m['sender'] == tr['sender'] and
                    m['content'] == tr['content'] and
                    abs(m['timestamp_ms'] - tr_ts_ms) < 1000):
                top_reacted_indices.append(i)
                break

    for idx in top_reacted_indices:
        start = max(0, idx - 10)
        end = min(len(user_messages), idx + 10)
        window = []
        for i in range(start, end):
            m = user_messages[i]
            local = to_sarajevo(m['timestamp_ms'])
            window.append({
                'sender': m['sender'],
                'content': m['content'],
                'reactions': len(m['reactions']),
                'time': f"{local['dateStr']} {local['hour']:02d}:{local['minute']:02d}",
                'isTarget': i == idx,
            })
        quote_windows.append(window)

    return {
        'busiest_hours': busiest_hours,
        'busiest_days': busiest_days,
        'longest_sessions': longest_sessions,
        'busiest_sessions': busiest_sessions,
        'quote_windows': quote_windows,
    }
