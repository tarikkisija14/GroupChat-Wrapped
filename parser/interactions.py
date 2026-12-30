def analyze_interactions(user_messages, active_senders):
    print('\n=== STAGE 5: Interaction matrix ===')

    interaction_matrix = {}
    for a in active_senders:
        interaction_matrix[a] = {}
        for b in active_senders:
            interaction_matrix[a][b] = 0

    for i in range(1, len(user_messages)):
        curr = user_messages[i]
        prev = user_messages[i - 1]
        if curr['sender'] != prev['sender'] and (curr['timestamp_ms'] - prev['timestamp_ms']) <= 120000:
            interaction_matrix[curr['sender']][prev['sender']] = interaction_matrix[curr['sender']].get(prev['sender'], 0) + 1
            interaction_matrix[prev['sender']][curr['sender']] = interaction_matrix[prev['sender']].get(curr['sender'], 0) + 1

    pairs = []
    pair_seen = set()
    for a in sorted(active_senders):
        for b in sorted(active_senders):
            if a >= b:
                continue
            key = f'{a}|{b}'
            if key not in pair_seen:
                pair_seen.add(key)
                pairs.append({'a': a, 'b': b, 'score': interaction_matrix[a][b]})
    pairs.sort(key=lambda x: x['score'], reverse=True)

    return {'interaction_matrix': interaction_matrix, 'pairs': pairs}
