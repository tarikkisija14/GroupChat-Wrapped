from urllib.parse import urlparse


def analyze_media(user_messages, active_senders):
    print('\n=== STAGE 6: Media & links analysis ===')

    domain_counts = {}
    domain_by_member = {name: {} for name in active_senders}

    for m in user_messages:
        if m['share'] and m['share']['link']:
            try:
                parsed = urlparse(m['share']['link'])
                domain = parsed.hostname
                if not domain:
                    continue
                for prefix in ['www.', 'm.', 'l.']:
                    if domain.startswith(prefix):
                        domain = domain[len(prefix):]

                if 'youtube' in domain or 'youtu.be' in domain:
                    domain = 'youtube.com'
                elif 'instagram' in domain:
                    domain = 'instagram.com'
                elif 'tiktok' in domain:
                    domain = 'tiktok.com'
                elif 'twitter' in domain or domain == 'x.com':
                    domain = 'x.com'
                elif 'transfermarkt' in domain:
                    domain = 'transfermarkt.com'
                elif 'facebook' in domain:
                    domain = 'facebook.com'
                elif 'reddit' in domain:
                    domain = 'reddit.com'

                domain_counts[domain] = domain_counts.get(domain, 0) + 1
                domain_by_member[m['sender']][domain] = domain_by_member[m['sender']].get(domain, 0) + 1
            except Exception:
                pass

    return {'domain_counts': domain_counts, 'domain_by_member': domain_by_member}
