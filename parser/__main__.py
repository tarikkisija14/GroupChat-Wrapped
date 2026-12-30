#!/usr/bin/env python3
import sys
import os
import json

from config import DATA_DIR, OUTPUT_DIR, ANALYSIS_START, ANALYSIS_END
from encoding import fix_encoding, verify_encoding
from tz import to_sarajevo
from loader import load_messages
from statistics import compute_statistics
from profanity import analyze_profanity
from interactions import analyze_interactions
from media import analyze_media
from candidates import extract_candidates

try:
    verify_encoding()
except RuntimeError as e:
    print(str(e), file=sys.stderr)
    sys.exit(1)
print('\u2713 Encoding fix verified for č, ć, ž, š, đ')

result = load_messages(DATA_DIR, ANALYSIS_START, ANALYSIS_END, fix_encoding)
all_messages = result['all_messages']
user_messages = result['user_messages']
system_messages = result['system_messages']
participants = result['participants']
active_senders = result['active_senders']

stat_result = compute_statistics(user_messages, active_senders, to_sarajevo)
stats = stat_result['stats']
member_stats = stat_result['member_stats']
total_words = stat_result['total_words']
global_word_freq = stat_result['global_word_freq']
global_emoji_freq = stat_result['global_emoji_freq']
hourly_activity = stat_result['hourly_activity']
dow_activity = stat_result['dow_activity']
monthly_activity = stat_result['monthly_activity']
daily_activity = stat_result['daily_activity']
conv_killer = stat_result['conv_killer']
chat_reviver = stat_result['chat_reviver']
top_reacted = stat_result['top_reacted']
signature_words = stat_result['signature_words']

stats['total_all_messages'] = len(all_messages)
stats['system_messages'] = len(system_messages)

prof_result = analyze_profanity(user_messages, active_senders, member_stats, to_sarajevo)
profanity_stats = prof_result['profanity_stats']
total_profanity_matches = prof_result['total_profanity_matches']
sample_matches = prof_result['sample_matches']
religious_stats = prof_result['religious_stats']

inter_result = analyze_interactions(user_messages, active_senders)
interaction_matrix = inter_result['interaction_matrix']
pairs = inter_result['pairs']

media_result = analyze_media(user_messages, active_senders)
domain_counts = media_result['domain_counts']
domain_by_member = media_result['domain_by_member']

cand_result = extract_candidates(user_messages, daily_activity, to_sarajevo, top_reacted)
busiest_hours = cand_result['busiest_hours']
busiest_days = cand_result['busiest_days']
longest_sessions = cand_result['longest_sessions']
busiest_sessions = cand_result['busiest_sessions']
quote_windows = cand_result['quote_windows']

print('\n=== Compiling final statistics ===')

member_rankings = sorted(member_stats.values(), key=lambda m: m['messages'], reverse=True)
for i, m in enumerate(member_rankings):
    m['rank'] = i + 1

busiest_day = busiest_days[0] if busiest_days else None
months = sorted(monthly_activity.items(), key=lambda x: x[1], reverse=True)
top_domains = sorted(domain_counts.items(), key=lambda x: x[1], reverse=True)[:20]

overall_stats = {
    'total_messages': stats['total_messages'],
    'total_words': total_words,
    'total_all_incl_system': stats['total_all_messages'],
    'participant_count': stats['participant_count'],
    'participants': stats['participants'],
    'busiest_day': list(busiest_day) if busiest_day else None,
    'busiest_month': list(months[0]) if months else None,
    'busiest_hour': hourly_activity.index(max(hourly_activity)),
    'peak_hourly_activity': max(hourly_activity),
    'avg_messages_per_day': f"{stats['total_messages'] / 366:.1f}",
    'longest_session': longest_sessions[0] if longest_sessions else None,
    'busiest_session': busiest_sessions[0] if busiest_sessions else None,
}

profanity_leaderboard = sorted(
    [{'name': name, **ps} for name, ps in profanity_stats.items()],
    key=lambda x: x['total'],
    reverse=True
)

religious_leaderboard = sorted(
    [{'name': name, **rs} for name, rs in religious_stats.items()],
    key=lambda x: x['total_profane'],
    reverse=True
)

reactions_leaderboard = sorted(
    [
        {
            'name': m['name'],
            'received': m['reactions_received'],
            'given': m['reactions_given'],
            'per_message': m['reactions_received'] / m['messages'] if m['messages'] > 0 else 0,
            'ratio': m['reactions_received'] / m['reactions_given'] if m['reactions_given'] > 0 else 0,
        }
        for m in member_rankings
    ],
    key=lambda x: x['per_message'],
    reverse=True
)

top_pairs = pairs[:20]

member_stats_clean = {}
for name, ms in member_stats.items():
    ms_copy = {k: v for k, v in ms.items() if k not in ('word_freq', 'message_lengths')}
    top_words = sorted(ms['word_freq'].items(), key=lambda x: x[1], reverse=True)[:50]
    top_words = [{'word': w, 'count': c} for w, c in top_words]

    lengths = sorted(ms['message_lengths'])
    ms_copy['median_message_length'] = lengths[len(lengths) // 2] if lengths else 0
    ms_copy['top_words'] = top_words
    member_stats_clean[name] = ms_copy

member_rankings_clean = []
for m in member_rankings:
    m_copy = {k: v for k, v in m.items() if k not in ('word_freq', 'message_lengths')}
    member_rankings_clean.append(m_copy)

output = {
    'overview': overall_stats,
    'member_rankings': member_rankings_clean,
    'member_stats': member_stats_clean,
    'profanity': {
        'leaderboard': profanity_leaderboard,
        'total_matches': total_profanity_matches,
        'sample_matches': sample_matches[:50],
    },
    'religious': {
        'leaderboard': religious_leaderboard,
    },
    'reactions': {
        'leaderboard': reactions_leaderboard,
        'top_messages': top_reacted[:20],
    },
    'signature_words': signature_words,
    'interactions': {
        'top_pairs': top_pairs,
        'matrix': interaction_matrix,
    },
    'media': {
        'top_domains': top_domains,
        'domain_by_member': domain_by_member,
    },
    'activity': {
        'hourly': hourly_activity,
        'dow': dow_activity,
        'monthly': monthly_activity,
        'daily': daily_activity,
        'busiest_days': [list(x) for x in busiest_days[:10]],
        'busiest_hours': [list(x) for x in busiest_hours[:20]],
        'longest_sessions': longest_sessions[:10],
        'busiest_sessions': busiest_sessions[:10],
    },
    'response_dynamics': {
        'conv_killers': sorted(conv_killer.items(), key=lambda x: x[1], reverse=True),
        'chat_revivers': sorted(chat_reviver.items(), key=lambda x: x[1], reverse=True),
    },
}

with open(os.path.join(OUTPUT_DIR, 'stats.json'), 'w', encoding='utf-8') as f:
    json.dump(output, f, indent=2, ensure_ascii=False)
print('\n\u2713 stats.json written')

candidates_output = {
    'top_reacted_windows': quote_windows,
    'busiest_days': [list(x) for x in busiest_days[:10]],
    'longest_sessions': [
        {**s, 'start_date': to_sarajevo(s['start'])['dateStr']}
        for s in longest_sessions[:5]
    ],
}
with open(os.path.join(OUTPUT_DIR, 'candidates.json'), 'w', encoding='utf-8') as f:
    json.dump(candidates_output, f, indent=2, ensure_ascii=False)
print('\u2713 candidates.json written')

print('\n\u2554' + '\u2550' * 46 + '\u2557')
print('\u2551   THANKSGIVING UNITED \u2014 2026 STATS SUMMARY  \u2551')
print('\u255a' + '\u2550' * 46 + '\u255d')
print(f'\nTotal messages: {stats["total_messages"]:,}')
print(f'Total words: {total_words:,}')
print(f'Active members: {stats["participant_count"]}')
if busiest_day:
    print(f'Busiest day: {busiest_day[0]} ({busiest_day[1]} messages)')
if months:
    print(f'Busiest month: {months[0][0]} ({months[0][1]} messages)')
print(f'\n\u2500\u2500 MESSAGE LEADERBOARD \u2500\u2500')
for m in member_rankings:
    print(f'  {m["rank"]}. {m["name"]}: {m["messages"]:,} msgs ({m["pct_of_group"]:.1f}%) | {m["words"]:,} words | avg {m["avg_words_per_message"]:.1f} w/msg')
print(f'\n\u2500\u2500 PROFANITY LEADERBOARD \u2500\u2500')
for p in profanity_leaderboard[:5]:
    print(f'  {p["name"]}: {p["total"]} total ({p["bhs"]} BHS, {p["eng"]} ENG) | {p["per_1k_words"]:.1f}/1k words')
print(f'\n\u2500\u2500 RELIGIOUS PROFANITY \u2500\u2500')
for r in [r for r in religious_leaderboard if r['total_profane'] > 0]:
    print(f'  {r["name"]}: {r["total_profane"]} (God: {r["god_profane"]}, Allah: {r["allah_profane"]})')
print(f'\n\u2500\u2500 REACTIONS PER MESSAGE \u2500\u2500')
for r in reactions_leaderboard[:5]:
    print(f'  {r["name"]}: {r["per_message"]:.3f} reactions/msg ({r["received"]} total)')
print(f'\n\u2500\u2500 TOP PAIRS \u2500\u2500')
for p in top_pairs[:5]:
    print(f'  {p["a"]} \u2194 {p["b"]}: {p["score"]} interactions')
print('\n\u2713 Analysis complete!')
