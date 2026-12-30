#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const { DATA_DIR, OUTPUT_DIR, ANALYSIS_START, ANALYSIS_END } = require('./config');
const { fixEncoding, verifyEncoding } = require('./encoding');
const { toSarajevo } = require('./timezone');
const { loadMessages } = require('./loader');
const { computeStatistics } = require('./statistics');
const { analyzeProfanity } = require('./profanity');
const { analyzeInteractions } = require('./interactions');
const { analyzeMedia } = require('./media');
const { extractCandidates } = require('./candidates');

try {
  verifyEncoding();
} catch (e) {
  console.error(e.message);
  process.exit(1);
}
console.log('\u2713 Encoding fix verified for \u010d, \u0107, \u017e, \u0161, \u0111');

const { allMessages, userMessages, systemMessages, participants, activeSenders } = loadMessages(DATA_DIR, ANALYSIS_START, ANALYSIS_END, fixEncoding);

const {
  stats,
  memberStats,
  totalWords,
  globalWordFreq,
  globalEmojiFreq,
  hourlyActivity,
  dowActivity,
  monthlyActivity,
  dailyActivity,
  convKiller,
  chatReviver,
  topReacted,
  signatureWords,
} = computeStatistics(userMessages, activeSenders, toSarajevo);

stats.total_all_messages = allMessages.length;
stats.system_messages = systemMessages.length;

const { profanityStats, totalProfanityMatches, sampleMatches, religiousStats } = analyzeProfanity(userMessages, activeSenders, memberStats, toSarajevo);

const { interactionMatrix, pairs } = analyzeInteractions(userMessages, activeSenders);

const { domainCounts, domainByMember } = analyzeMedia(userMessages, activeSenders);

const { busiestHours, busiestDays, longestSessions, busiestSessions, quoteWindows } = extractCandidates(userMessages, dailyActivity, toSarajevo, topReacted);

console.log('\n=== Compiling final statistics ===');

const memberRankings = Object.values(memberStats)
  .sort((a, b) => b.messages - a.messages)
  .map((m, i) => ({ ...m, rank: i + 1 }));

const busiestDay = busiestDays[0];
const months = Object.entries(monthlyActivity).sort((a, b) => b[1] - a[1]);
const topDomains = Object.entries(domainCounts).sort((a, b) => b[1] - a[1]).slice(0, 20);

const overallStats = {
  total_messages: stats.total_messages,
  total_words: totalWords,
  total_all_incl_system: stats.total_all_messages,
  participant_count: stats.participant_count,
  participants: stats.participants,
  busiest_day: busiestDay,
  busiest_month: months[0],
  busiest_hour: hourlyActivity.indexOf(Math.max(...hourlyActivity)),
  peak_hourly_activity: Math.max(...hourlyActivity),
  avg_messages_per_day: (stats.total_messages / 366).toFixed(1),
  longest_session: longestSessions[0],
  busiest_session: busiestSessions[0],
};

const profanityLeaderboard = Object.entries(profanityStats)
  .map(([name, ps]) => ({ name, ...ps }))
  .sort((a, b) => b.total - a.total);

const religiousLeaderboard = Object.entries(religiousStats)
  .map(([name, rs]) => ({ name, ...rs }))
  .sort((a, b) => b.total_profane - a.total_profane);

const reactionsLeaderboard = memberRankings
  .map(m => ({
    name: m.name,
    received: m.reactions_received,
    given: m.reactions_given,
    per_message: m.messages > 0 ? (m.reactions_received / m.messages) : 0,
    ratio: m.reactions_given > 0 ? (m.reactions_received / m.reactions_given) : 0,
  }))
  .sort((a, b) => b.per_message - a.per_message);

const topPairs = pairs.slice(0, 20);

const memberStatsClean = {};
for (const [name, ms] of Object.entries(memberStats)) {
  const { word_freq, message_lengths, ...rest } = ms;
  const topWords = Object.entries(word_freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 50)
    .map(([w, c]) => ({ word: w, count: c }));

  const lengths = message_lengths.sort((a, b) => a - b);
  rest.median_message_length = lengths.length > 0 ? lengths[Math.floor(lengths.length / 2)] : 0;
  rest.top_words = topWords;
  memberStatsClean[name] = rest;
}

const output = {
  overview: overallStats,
  member_rankings: memberRankings.map(m => {
    const { word_freq, message_lengths, ...rest } = m;
    return rest;
  }),
  member_stats: memberStatsClean,
  profanity: {
    leaderboard: profanityLeaderboard,
    total_matches: totalProfanityMatches,
    sample_matches: sampleMatches.slice(0, 50),
  },
  religious: {
    leaderboard: religiousLeaderboard,
  },
  reactions: {
    leaderboard: reactionsLeaderboard,
    top_messages: topReacted.slice(0, 20),
  },
  signature_words: signatureWords,
  interactions: {
    top_pairs: topPairs,
    matrix: interactionMatrix,
  },
  media: {
    top_domains: topDomains,
    domain_by_member: domainByMember,
  },
  activity: {
    hourly: hourlyActivity,
    dow: dowActivity,
    monthly: monthlyActivity,
    daily: dailyActivity,
    busiest_days: busiestDays.slice(0, 10),
    busiest_hours: busiestHours.slice(0, 20),
    longest_sessions: longestSessions.slice(0, 10),
    busiest_sessions: busiestSessions.slice(0, 10),
  },
  response_dynamics: {
    conv_killers: Object.entries(convKiller).sort((a, b) => b[1] - a[1]),
    chat_revivers: Object.entries(chatReviver).sort((a, b) => b[1] - a[1]),
  },
};

fs.writeFileSync(path.join(OUTPUT_DIR, 'stats.json'), JSON.stringify(output, null, 2));
console.log('\n\u2713 stats.json written');

fs.writeFileSync(path.join(OUTPUT_DIR, 'candidates.json'), JSON.stringify({
  top_reacted_windows: quoteWindows,
  busiest_days: busiestDays.slice(0, 10),
  longest_sessions: longestSessions.slice(0, 5).map(s => ({
    ...s,
    start_date: toSarajevo(s.start).dateStr,
  })),
}, null, 2));
console.log('\u2713 candidates.json written');

console.log('\n\u2554\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2557');
console.log('\u2551   THANKSGIVING UNITED \u2014 2026 STATS SUMMARY  \u2551');
console.log('\u255a\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u255d');
console.log(`\nTotal messages: ${stats.total_messages.toLocaleString()}`);
console.log(`Total words: ${totalWords.toLocaleString()}`);
console.log(`Active members: ${stats.participant_count}`);
console.log(`Busiest day: ${busiestDay[0]} (${busiestDay[1]} messages)`);
console.log(`Busiest month: ${months[0][0]} (${months[0][1]} messages)`);
console.log(`\n\u2500\u2500 MESSAGE LEADERBOARD \u2500\u2500`);
for (const m of memberRankings) {
  console.log(`  ${m.rank}. ${m.name}: ${m.messages.toLocaleString()} msgs (${m.pct_of_group.toFixed(1)}%) | ${m.words.toLocaleString()} words | avg ${m.avg_words_per_message.toFixed(1)} w/msg`);
}
console.log(`\n\u2500\u2500 PROFANITY LEADERBOARD \u2500\u2500`);
for (const p of profanityLeaderboard.slice(0, 5)) {
  console.log(`  ${p.name}: ${p.total} total (${p.bhs} BHS, ${p.eng} ENG) | ${p.per_1k_words.toFixed(1)}/1k words`);
}
console.log(`\n\u2500\u2500 RELIGIOUS PROFANITY \u2500\u2500`);
for (const r of religiousLeaderboard.filter(r => r.total_profane > 0)) {
  console.log(`  ${r.name}: ${r.total_profane} (God: ${r.god_profane}, Allah: ${r.allah_profane})`);
}
console.log(`\n\u2500\u2500 REACTIONS PER MESSAGE \u2500\u2500`);
for (const r of reactionsLeaderboard.slice(0, 5)) {
  console.log(`  ${r.name}: ${r.per_message.toFixed(3)} reactions/msg (${r.received} total)`);
}
console.log(`\n\u2500\u2500 TOP PAIRS \u2500\u2500`);
for (const p of topPairs.slice(0, 5)) {
  console.log(`  ${p.a} \u2194 ${p.b}: ${p.score} interactions`);
}

console.log('\n\u2713 Analysis complete!');
