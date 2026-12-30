function analyzeMedia(userMessages, activeSenders) {
  console.log('\n=== STAGE 6: Media & links analysis ===');

  const domainCounts = {};
  const domainByMember = {};
  for (const name of activeSenders) domainByMember[name] = {};

  for (const m of userMessages) {
    if (m.share && m.share.link) {
      try {
        const url = new URL(m.share.link);
        let domain = url.hostname.replace(/^www\./, '').replace(/^m\./, '').replace(/^l\./, '');
        if (domain.includes('youtube') || domain.includes('youtu.be')) domain = 'youtube.com';
        if (domain.includes('instagram')) domain = 'instagram.com';
        if (domain.includes('tiktok')) domain = 'tiktok.com';
        if (domain.includes('twitter') || domain === 'x.com') domain = 'x.com';
        if (domain.includes('transfermarkt')) domain = 'transfermarkt.com';
        if (domain.includes('facebook')) domain = 'facebook.com';
        if (domain.includes('reddit')) domain = 'reddit.com';

        domainCounts[domain] = (domainCounts[domain] || 0) + 1;
        domainByMember[m.sender][domain] = (domainByMember[m.sender][domain] || 0) + 1;
      } catch {}
    }
  }

  return { domainCounts, domainByMember };
}

module.exports = { analyzeMedia };
