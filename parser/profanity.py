import re

BHS_PROFANITY = [
    {'pattern': re.compile(r'\bje+b(?:em|eš|e[sšmnt]?|u|ao|ala|ali|ati|o|iga|ote|em\s*ti|\'o|emti|jes|iv[aeiou]?|anj[eaou]?|en[iaeou]?|ač[iaeou]?|(?:a[lcč]))\b', re.IGNORECASE), 'category': 'jeb', 'base': 'jebati'},
    {'pattern': re.compile(r'\bjbt\b', re.IGNORECASE), 'category': 'jeb', 'base': 'jbt'},
    {'pattern': re.compile(r'\bjbg\b', re.IGNORECASE), 'category': 'jeb', 'base': 'jbg'},
    {'pattern': re.compile(r'\bjebo\b', re.IGNORECASE), 'category': 'jeb', 'base': 'jebo'},
    {'pattern': re.compile(r'\b[zs]ajeb(?:a[nvšlotk]?|e[mšn]?|i[sšmn]?|u[jn]?|ava[njšmtlk]?|ancij[aeiou]?|at[iou]?|an[iaeou]?|o)?\b', re.IGNORECASE), 'category': 'jeb', 'base': 'zajebati'},
    {'pattern': re.compile(r'\bodjeb(?:a[nvšlotk]?|e[mšn]?|i[sšmn]?|at[eiou]?|o|al[iaeo]?)?\b', re.IGNORECASE), 'category': 'jeb', 'base': 'odjebati'},
    {'pattern': re.compile(r'\bnajeb(?:a[nvšlotk]?|e[mšn]?|o|at[iou]?|al[iaeo]?)?\b', re.IGNORECASE), 'category': 'jeb', 'base': 'najebati'},
    {'pattern': re.compile(r'\bsjeb(?:a[nvšlotk]?|e[mšn]?|o|at[iou]?|al[iaeo]?)?\b', re.IGNORECASE), 'category': 'jeb', 'base': 'sjebati'},
    {'pattern': re.compile(r'\bizjeb(?:a[nvšlotk]?|e[mšn]?|o|at[iou]?|al[iaeo]?)?\b', re.IGNORECASE), 'category': 'jeb', 'base': 'izjebati'},
    {'pattern': re.compile(r'\bujeb(?:a[nvšlotk]?|e[mšn]?|o|at[iou]?|al[iaeo]?)?\b', re.IGNORECASE), 'category': 'jeb', 'base': 'ujebati'},
    {'pattern': re.compile(r'\bpodjeb(?:a[nvšlotk]?|e[mšn]?|av[aeiou]?|o)?\b', re.IGNORECASE), 'category': 'jeb', 'base': 'podjebati'},
    {'pattern': re.compile(r'\brazjeb(?:a[nvšlotk]?|e[mšn]?|o|at[iou]?|al[iaeo]?)?\b', re.IGNORECASE), 'category': 'jeb', 'base': 'razjebati'},
    {'pattern': re.compile(r'\bprojeb(?:a[nvšlotk]?|e[mšn]?|o|at[iou]?|al[iaeo]?)?\b', re.IGNORECASE), 'category': 'jeb', 'base': 'projebati'},
    {'pattern': re.compile(r'\bojeb(?:a[nvšlotk]?|e[mšn]?|o|at[iou]?|al[iaeo]?)?\b', re.IGNORECASE), 'category': 'jeb', 'base': 'ojebati'},
    {'pattern': re.compile(r'\bkur(?:ac|ca|cu|ce|ci|č[eai]|cem|cev[iaeou]?|cin[aeiou]?|čin[aeiou]?|aca|čič)\b', re.IGNORECASE), 'category': 'kurac', 'base': 'kurac'},
    {'pattern': re.compile(r'\bkc\b', re.IGNORECASE), 'category': 'kurac', 'base': 'kc'},
    {'pattern': re.compile(r'\bpi[cčć]k[aeiou]?\b', re.IGNORECASE), 'category': 'pička', 'base': 'pička'},
    {'pattern': re.compile(r'\bpi[cčć]k[eui]\b', re.IGNORECASE), 'category': 'pička', 'base': 'pička'},
    {'pattern': re.compile(r'\bpi[cčć]ki[nms]?\b', re.IGNORECASE), 'category': 'pička', 'base': 'pička'},
    {'pattern': re.compile(r'\bpi[cčć]kom\b', re.IGNORECASE), 'category': 'pička', 'base': 'pička'},
    {'pattern': re.compile(r'\bpi[cčć]kama\b', re.IGNORECASE), 'category': 'pička', 'base': 'pička'},
    {'pattern': re.compile(r'\bpizd[aeiou]?\b', re.IGNORECASE), 'category': 'pička', 'base': 'pizda'},
    {'pattern': re.compile(r'\bpzd\b', re.IGNORECASE), 'category': 'pička', 'base': 'pzd'},
    {'pattern': re.compile(r'\bsranj[eua]?\b', re.IGNORECASE), 'category': 'sranje', 'base': 'sranje'},
    {'pattern': re.compile(r'\bsrat[iou]?\b', re.IGNORECASE), 'category': 'sranje', 'base': 'srati'},
    {'pattern': re.compile(r'\bser(?:em|eš|e|u|i|emo|ete)\b', re.IGNORECASE), 'category': 'sranje', 'base': 'serem'},
    {'pattern': re.compile(r'\busra[ontl][aeiou]?\b', re.IGNORECASE), 'category': 'sranje', 'base': 'usrao'},
    {'pattern': re.compile(r'\bposra[ontl][aeiou]?\b', re.IGNORECASE), 'category': 'sranje', 'base': 'posrao'},
    {'pattern': re.compile(r'\bgov(?:no|na|nu|nom|nar[aeiou]?|ance|anca|njo)\b', re.IGNORECASE), 'category': 'govno', 'base': 'govno'},
    {'pattern': re.compile(r'\b(?:u\s+)?mater(?!ijal|ematic|ija)\b', re.IGNORECASE), 'category': 'mater', 'base': 'mater'},
    {'pattern': re.compile(r'\bmajk[uaoe](?:\s+ti)?\b', re.IGNORECASE), 'category': 'mater', 'base': 'majku'},
    {'pattern': re.compile(r'\bmajčin[aeiou]?\b', re.IGNORECASE), 'category': 'mater', 'base': 'majčina'},
    {'pattern': re.compile(r'\bpeder(?:u|a|e|i|sko|ska|ski|čin[aeiou])?\b', re.IGNORECASE), 'category': 'peder', 'base': 'peder'},
    {'pattern': re.compile(r'\bidiote?\b', re.IGNORECASE), 'category': 'idiot', 'base': 'idiot'},
    {'pattern': re.compile(r'\bidiotsk[iaeou]?\b', re.IGNORECASE), 'category': 'idiot', 'base': 'idiotski'},
    {'pattern': re.compile(r'\bkretenu?\b', re.IGNORECASE), 'category': 'kreten', 'base': 'kreten'},
    {'pattern': re.compile(r'\bkretensk[iaeou]?\b', re.IGNORECASE), 'category': 'kreten', 'base': 'kretenski'},
    {'pattern': re.compile(r'\bdebil[iaeou]?\b', re.IGNORECASE), 'category': 'debil', 'base': 'debil'},
    {'pattern': re.compile(r'\bdebilsk[iaeou]?\b', re.IGNORECASE), 'category': 'debil', 'base': 'debilski'},
    {'pattern': re.compile(r'\bdebilčin[aeiou]?\b', re.IGNORECASE), 'category': 'debil', 'base': 'debilčina'},
    {'pattern': re.compile(r'\bstok[aoieu]?\b', re.IGNORECASE), 'category': 'stoka', 'base': 'stoka'},
    {'pattern': re.compile(r'\bmarv[aoieu]?\b', re.IGNORECASE), 'category': 'marva', 'base': 'marva'},
]

ENG_PROFANITY = [
    {'pattern': re.compile(r'\bf+u+c+k+(?:ing?|ed|er|ers|s|off|face)?\b', re.IGNORECASE), 'category': 'fuck', 'base': 'fuck'},
    {'pattern': re.compile(r'\bf\*ck\b', re.IGNORECASE), 'category': 'fuck', 'base': 'fuck'},
    {'pattern': re.compile(r'\bfck\b', re.IGNORECASE), 'category': 'fuck', 'base': 'fuck'},
    {'pattern': re.compile(r'\bwtf\b', re.IGNORECASE), 'category': 'fuck', 'base': 'wtf'},
    {'pattern': re.compile(r'\bmotherfucker\b', re.IGNORECASE), 'category': 'fuck', 'base': 'motherfucker'},
    {'pattern': re.compile(r'\bshi+t+(?:ty|s|ting|ted|thouse|show|hole|post)?\b', re.IGNORECASE), 'category': 'shit', 'base': 'shit'},
    {'pattern': re.compile(r'\bbullshit\b', re.IGNORECASE), 'category': 'shit', 'base': 'bullshit'},
    {'pattern': re.compile(r'\bbitch(?:es|ing|ass)?\b', re.IGNORECASE), 'category': 'bitch', 'base': 'bitch'},
    {'pattern': re.compile(r'\bass(?:hole|holes)\b', re.IGNORECASE), 'category': 'ass', 'base': 'ass'},
    {'pattern': re.compile(r'\bdick(?:head|s)?\b', re.IGNORECASE), 'category': 'dick', 'base': 'dick'},
]

STOPLIST = {
    'bogat', 'bogatstvo', 'bogdan', 'ubog', 'nebog',
    'materijal', 'materija', 'materijalizam', 'matematika', 'matematike', 'matematiku',
    'pizzeria', 'pizza',
    'šutirati', 'šuker',
    'discuss', 'discussion', 'asset', 'assets', 'assist', 'assistant', 'associate', 'association',
    'bass', 'class', 'grass', 'glass', 'mass', 'pass', 'passenger',
    'classic', 'classified', 'classroom',
    'assassin', 'embassy', 'embarrass',
    'dickens',
}

GOD_PROFANE_PATTERNS = [
    re.compile(r'\bjeb(?:em|eš|e|ao|ala|o|\'o)\s*(?:ti\s+)?bog[aue]?\b', re.IGNORECASE),
    re.compile(r'\bjeb(?:em|eš|e|ao|ala|o|\'o)\s*(?:ti\s+)?gospod[aue]?\b', re.IGNORECASE),
    re.compile(r'\bbog\s*(?:te|te\s+jeb|ti\s+jeb)', re.IGNORECASE),
    re.compile(r'\bje+b+o+\s+bog[aue]?\b', re.IGNORECASE),
]

ALLAH_PROFANE_PATTERNS = [
    re.compile(r'\bjeb(?:em|eš|e|ao|ala|o|\'o)\s*(?:ti\s+)?allah[aue]?\b', re.IGNORECASE),
    re.compile(r'\ballah[aue]?\s*(?:te|te\s+jeb|ti\s+jeb)', re.IGNORECASE),
    re.compile(r'\bje+b+o+\s+allah[aue]?\b', re.IGNORECASE),
]

GOD_REFERENCE_PATTERNS = [
    re.compile(r'\bboze\s+moj\b', re.IGNORECASE),
    re.compile(r'\bbože\s+moj\b', re.IGNORECASE),
    re.compile(r'\bbože\b', re.IGNORECASE),
    re.compile(r'\bboze\b', re.IGNORECASE),
    re.compile(r'\bbog(?!\s*te\s+jeb)(?!\s*ti\s+jeb)\b', re.IGNORECASE),
]

ALLAH_REFERENCE_PATTERNS = [
    re.compile(r'\ballah[aue]?\s+mi\b', re.IGNORECASE),
    re.compile(r'\binshallah\b', re.IGNORECASE),
    re.compile(r'\bmashallah\b', re.IGNORECASE),
    re.compile(r'\bsubhanallah\b', re.IGNORECASE),
    re.compile(r'\ballah(?!\s*te\s+jeb)(?!\s*ti\s+jeb)\b', re.IGNORECASE),
]


def analyze_profanity(user_messages, active_senders, member_stats, to_sarajevo):
    print('\n=== STAGE 3: Profanity analysis ===')

    profanity_stats = {}
    for name in active_senders:
        profanity_stats[name] = {
            'total': 0,
            'bhs': 0,
            'eng': 0,
            'by_category': {},
            'messages_with_profanity': 0,
            'most_in_one_message': 0,
            'examples': [],
        }

    total_profanity_matches = 0
    sample_matches = []

    for m in user_messages:
        if not m['content'] or m['is_unsent']:
            continue
        ps = profanity_stats.get(m['sender'])
        if not ps:
            continue

        msg_count = 0
        text = m['content']

        for p in BHS_PROFANITY:
            for match in p['pattern'].finditer(text):
                matched = match.group(0).lower()
                surround_start = max(0, match.start() - 20)
                surround_end = min(len(text), match.end() + 20)
                surrounding = text[surround_start:surround_end].lower()

                is_fp = False
                for stop in STOPLIST:
                    if stop in surrounding and len(matched) <= len(stop) + 2:
                        is_fp = True
                        break
                if is_fp:
                    continue

                ps['total'] += 1
                ps['bhs'] += 1
                ps['by_category'][p['category']] = ps['by_category'].get(p['category'], 0) + 1
                msg_count += 1
                total_profanity_matches += 1

                if len(sample_matches) < 200:
                    sample_matches.append({'matched': match.group(0), 'context': surrounding, 'category': p['category'], 'sender': m['sender']})

        for p in ENG_PROFANITY:
            for match in p['pattern'].finditer(text):
                matched = match.group(0).lower()
                surround_start = max(0, match.start() - 20)
                surround_end = min(len(text), match.end() + 20)
                surrounding = text[surround_start:surround_end].lower()

                is_fp = False
                for stop in STOPLIST:
                    if stop in surrounding and len(matched) <= len(stop):
                        is_fp = True
                        break
                if is_fp:
                    continue

                ps['total'] += 1
                ps['eng'] += 1
                ps['by_category'][p['category']] = ps['by_category'].get(p['category'], 0) + 1
                msg_count += 1
                total_profanity_matches += 1

        if msg_count > 0:
            ps['messages_with_profanity'] += 1
            ps['most_in_one_message'] = max(ps['most_in_one_message'], msg_count)
            if msg_count >= 3 and len(ps['examples']) < 5:
                ps['examples'].append({'content': m['content'], 'count': msg_count, 'date': to_sarajevo(m['timestamp_ms'])['dateStr']})

    for name in active_senders:
        ms = member_stats[name]
        ps = profanity_stats[name]
        ps['per_1k_words'] = (ps['total'] / ms['words'] * 1000) if ms['words'] > 0 else 0
        ps['per_1k_messages'] = (ps['total'] / ms['messages'] * 1000) if ms['messages'] > 0 else 0

    print(f'Total profanity matches: {total_profanity_matches}')

    print('\n=== STAGE 4: Religious profanity analysis ===')

    religious_stats = {}
    for name in active_senders:
        religious_stats[name] = {
            'god_profane': 0,
            'allah_profane': 0,
            'total_profane': 0,
            'god_reference': 0,
            'allah_reference': 0,
            'examples': [],
        }

    for m in user_messages:
        if not m['content'] or m['is_unsent']:
            continue
        rs = religious_stats.get(m['sender'])
        if not rs:
            continue
        text = m['content']

        for p in GOD_PROFANE_PATTERNS:
            for match in p.finditer(text):
                rs['god_profane'] += 1
                rs['total_profane'] += 1
                if len(rs['examples']) < 5:
                    rs['examples'].append({'content': text, 'type': 'god', 'date': to_sarajevo(m['timestamp_ms'])['dateStr']})

        for p in ALLAH_PROFANE_PATTERNS:
            for match in p.finditer(text):
                rs['allah_profane'] += 1
                rs['total_profane'] += 1
                if len(rs['examples']) < 5:
                    rs['examples'].append({'content': text, 'type': 'allah', 'date': to_sarajevo(m['timestamp_ms'])['dateStr']})

        for p in GOD_REFERENCE_PATTERNS:
            matches = p.findall(text)
            if matches:
                rs['god_reference'] += len(matches)
        for p in ALLAH_REFERENCE_PATTERNS:
            matches = p.findall(text)
            if matches:
                rs['allah_reference'] += len(matches)

    return {
        'profanity_stats': profanity_stats,
        'total_profanity_matches': total_profanity_matches,
        'sample_matches': sample_matches,
        'religious_stats': religious_stats,
    }
