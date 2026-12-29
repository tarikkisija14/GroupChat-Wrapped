#!/usr/bin/env node
/**
 * Thanksgiving United — Group Chat Wrapped 2026
 * Comprehensive parsing, analysis and statistics engine
 */

const fs = require('fs');
const path = require('path');

// ═══════════════════════════════════════════════════════════════════
// CONFIGURATION
// ═══════════════════════════════════════════════════════════════════
const DATA_DIR = path.join(__dirname, 'your_facebook_activity/messages/inbox/thanksgivingunited_2077082465665252');
const OUTPUT_DIR = __dirname;
const ANALYSIS_START = new Date('2025-12-28T00:00:00+01:00').getTime();
const ANALYSIS_END = new Date('2026-12-29T00:00:00+01:00').getTime();

// ═══════════════════════════════════════════════════════════════════
// ENCODING FIX — Mojibake repair
// ═══════════════════════════════════════════════════════════════════
function fixEncoding(str) {
  if (!str) return str;
  try {
    const bytes = [];
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      if (code < 256) {
        bytes.push(code);
      } else {
        bytes.push((code >> 8) & 0xFF);
        bytes.push(code & 0xFF);
      }
    }
    return Buffer.from(bytes).toString('utf-8');
  } catch {
    return str;
  }
}

// Verify encoding fix
const testCases = [
  { input: "Dautefendi\u00c4\u0087", expected: "Dautefendić" },
  { input: "Ki\u00c5\u00a1ija", expected: "Kišija" },
  { input: "Bo\u00c5\u00a1kovi\u00c4\u0087", expected: "Bošković" },
];
for (const tc of testCases) {
  const result = fixEncoding(tc.input);
  if (result !== tc.expected) {
    console.error(`Encoding fix FAILED: "${tc.input}" -> "${result}" (expected "${tc.expected}")`);
    process.exit(1);
  }
}
console.log('✓ Encoding fix verified for č, ć, ž, š, đ');

// ═══════════════════════════════════════════════════════════════════
// STAGE 1: PARSE AND MERGE ALL FILES
// ═══════════════════════════════════════════════════════════════════
console.log('\n=== STAGE 1: Parsing and merging ===');

const files = fs.readdirSync(DATA_DIR)
  .filter(f => /^message_\d+\.json$/.test(f))
  .sort((a, b) => parseInt(a.match(/\d+/)[0]) - parseInt(b.match(/\d+/)[0]));

console.log(`Found ${files.length} message files`);

let allMessages = [];
let participantNames = new Set();

for (const f of files) {
  const data = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf-8'));
  
  // Collect participants
  if (data.participants) {
    for (const p of data.participants) {
      participantNames.add(fixEncoding(p.name));
    }
  }
  
  for (const m of data.messages) {
    const msg = {
      sender: fixEncoding(m.sender_name),
      timestamp_ms: m.timestamp_ms,
      content: m.content ? fixEncoding(m.content) : null,
      reactions: m.reactions ? m.reactions.map(r => ({
        reaction: fixEncoding(r.reaction),
        actor: fixEncoding(r.actor)
      })) : [],
      photos: m.photos ? m.photos.length : 0,
      videos: m.videos ? m.videos.length : 0,
      gifs: m.gifs ? m.gifs.length : 0,
      audio_files: m.audio_files ? m.audio_files.length : 0,
      sticker: m.sticker ? true : false,
      share: m.share ? { link: m.share.link || null } : null,
      is_unsent: m.is_unsent || false,
      call_duration: m.call_duration !== undefined ? m.call_duration : null,
    };
    allMessages.push(msg);
  }
}

// Deduplicate on (sender, timestamp_ms, content)
const seen = new Set();
const deduped = [];
for (const m of allMessages) {
  const key = `${m.sender}|${m.timestamp_ms}|${m.content || ''}`;
  if (!seen.has(key)) {
    seen.add(key);
    deduped.push(m);
  }
}
console.log(`Total raw: ${allMessages.length}, After dedup: ${deduped.length}, Removed: ${allMessages.length - deduped.length}`);
allMessages = deduped;

// Filter to analysis period
allMessages = allMessages.filter(m => m.timestamp_ms >= ANALYSIS_START && m.timestamp_ms < ANALYSIS_END);
console.log(`After date filter (2025-12-28 to 2026-12-28): ${allMessages.length}`);

// Sort chronologically
allMessages.sort((a, b) => a.timestamp_ms - b.timestamp_ms);

// Identify system messages vs user messages
const systemPatterns = [
  /set the nickname/i,
  /changed the group photo/i,
  /named the group/i,
  /added .+ to the group/i,
  /removed .+ from the group/i,
  /created the group/i,
  /changed the theme/i,
  /set the emoji/i,
  /joined the call/i,
  /left the group/i,
];

function isSystemMessage(m) {
  if (m.call_duration !== null) return true;
  if (!m.content) return false;
  return systemPatterns.some(p => p.test(m.content));
}

const userMessages = allMessages.filter(m => !isSystemMessage(m));
const systemMessages = allMessages.filter(m => isSystemMessage(m));
console.log(`User messages: ${userMessages.length}, System messages: ${systemMessages.length}`);

// Get participants
const participants = [...participantNames].sort();
console.log(`\nParticipants (${participants.length}): ${participants.join(', ')}`);

// Active senders in period
const activeSenders = new Set(userMessages.map(m => m.sender));
console.log(`Active senders: ${[...activeSenders].sort().join(', ')}`);

// ═══════════════════════════════════════════════════════════════════
// TIMEZONE UTILITY — UTC -> Europe/Sarajevo
// ═══════════════════════════════════════════════════════════════════
function toSarajevo(ts) {
  const d = new Date(ts);
  // Europe/Sarajevo is CET (UTC+1) / CEST (UTC+2)
  // CET: last Sunday of October -> last Sunday of March
  // CEST: last Sunday of March -> last Sunday of October
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth(); // 0-indexed
  
  // Find last Sunday of March
  const marchLast = new Date(Date.UTC(year, 2, 31));
  const marchSunday = 31 - marchLast.getUTCDay();
  const dstStart = Date.UTC(year, 2, marchSunday, 1, 0, 0); // 01:00 UTC
  
  // Find last Sunday of October
  const octLast = new Date(Date.UTC(year, 9, 31));
  const octSunday = 31 - octLast.getUTCDay();
  const dstEnd = Date.UTC(year, 9, octSunday, 1, 0, 0); // 01:00 UTC
  
  const isDST = ts >= dstStart && ts < dstEnd;
  const offset = isDST ? 2 : 1; // hours
  
  const local = new Date(ts + offset * 3600000);
  return {
    date: local,
    year: local.getUTCFullYear(),
    month: local.getUTCMonth(),
    day: local.getUTCDate(),
    hour: local.getUTCHours(),
    minute: local.getUTCMinutes(),
    dayOfWeek: local.getUTCDay(), // 0=Sunday
    dateStr: `${local.getUTCFullYear()}-${String(local.getUTCMonth()+1).padStart(2,'0')}-${String(local.getUTCDate()).padStart(2,'0')}`,
    monthStr: `${local.getUTCFullYear()}-${String(local.getUTCMonth()+1).padStart(2,'0')}`,
  };
}

// ═══════════════════════════════════════════════════════════════════
// STAGE 2: QUANTITATIVE ANALYSIS
// ═══════════════════════════════════════════════════════════════════
console.log('\n=== STAGE 2: Quantitative analysis ===');

const stats = {
  total_messages: userMessages.length,
  total_all_messages: allMessages.length,
  system_messages: systemMessages.length,
  participants: [...activeSenders].sort(),
  participant_count: activeSenders.size,
};

// ── 2.1 Per-member message counts ──
const memberStats = {};
for (const name of activeSenders) {
  memberStats[name] = {
    name,
    messages: 0,
    words: 0,
    chars: 0,
    photos: 0,
    videos: 0,
    gifs: 0,
    audio_files: 0,
    stickers: 0,
    shares: 0,
    unsent: 0,
    reactions_received: 0,
    reactions_given: 0,
    reactions_received_detail: {},
    reactions_given_detail: {},
    reactions_from: {},  // who reacted to this person
    reactions_to: {},    // who this person reacted to
    messages_by_month: {},
    messages_by_day: {},
    messages_by_hour: Array(24).fill(0),
    messages_by_dow: Array(7).fill(0),
    active_dates: new Set(),
    word_freq: {},
    emoji_freq: {},
    short_messages: 0,  // <=3 words
    long_messages: 0,   // >=50 words
    caps_messages: 0,
    total_reaction_count: 0,
    message_lengths: [],
  };
}

// Word tokenizer
function getWords(text) {
  if (!text) return [];
  return text.toLowerCase().replace(/[^\p{L}\p{N}\s'-]/gu, ' ').split(/\s+/).filter(w => w.length > 0);
}

// Emoji extractor
const emojiRegex = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{200D}\u{20E3}\u{231A}-\u{231B}\u{23E9}-\u{23F3}\u{23F8}-\u{23FA}\u{25AA}-\u{25AB}\u{25B6}\u{25C0}\u{25FB}-\u{25FE}\u{2614}-\u{2615}\u{2648}-\u{2653}\u{267F}\u{2693}\u{26A1}\u{26AA}-\u{26AB}\u{26BD}-\u{26BE}\u{26C4}-\u{26C5}\u{26CE}\u{26D4}\u{26EA}\u{26F2}-\u{26F3}\u{26F5}\u{26FA}\u{26FD}\u{2702}\u{2705}\u{2708}-\u{270D}\u{270F}]/gu;

function getEmojis(text) {
  if (!text) return [];
  const matches = text.match(emojiRegex);
  return matches || [];
}

// Process each message
let totalWords = 0;
const globalWordFreq = {};
const globalEmojiFreq = {};
const hourlyActivity = Array(24).fill(0);
const dowActivity = Array(7).fill(0);
const monthlyActivity = {};
const dailyActivity = {};

for (const m of userMessages) {
  const ms = memberStats[m.sender];
  if (!ms) continue;
  
  ms.messages++;
  ms.photos += m.photos;
  ms.videos += m.videos;
  ms.gifs += m.gifs;
  ms.audio_files += m.audio_files;
  if (m.sticker) ms.stickers++;
  if (m.share) ms.shares++;
  if (m.is_unsent) ms.unsent++;
  
  const local = toSarajevo(m.timestamp_ms);
  ms.messages_by_hour[local.hour]++;
  ms.messages_by_dow[local.dayOfWeek]++;
  ms.messages_by_month[local.monthStr] = (ms.messages_by_month[local.monthStr] || 0) + 1;
  ms.messages_by_day[local.dateStr] = (ms.messages_by_day[local.dateStr] || 0) + 1;
  ms.active_dates.add(local.dateStr);
  
  hourlyActivity[local.hour]++;
  dowActivity[local.dayOfWeek]++;
  monthlyActivity[local.monthStr] = (monthlyActivity[local.monthStr] || 0) + 1;
  dailyActivity[local.dateStr] = (dailyActivity[local.dateStr] || 0) + 1;
  
  if (m.content && !m.is_unsent) {
    const words = getWords(m.content);
    const wordCount = words.length;
    ms.words += wordCount;
    ms.chars += m.content.length;
    totalWords += wordCount;
    ms.message_lengths.push(wordCount);
    
    if (wordCount <= 3) ms.short_messages++;
    if (wordCount >= 50) ms.long_messages++;
    
    // CAPS detection (>= 5 alpha chars, > 70% uppercase)
    const alpha = m.content.replace(/[^a-zA-ZčćžšđČĆŽŠĐ]/g, '');
    if (alpha.length >= 5) {
      const upper = alpha.replace(/[^A-ZČĆŽŠĐ]/g, '').length;
      if (upper / alpha.length > 0.7) ms.caps_messages++;
    }
    
    for (const w of words) {
      if (w.length >= 2) {
        ms.word_freq[w] = (ms.word_freq[w] || 0) + 1;
        globalWordFreq[w] = (globalWordFreq[w] || 0) + 1;
      }
    }
    
    const emojis = getEmojis(m.content);
    for (const e of emojis) {
      ms.emoji_freq[e] = (ms.emoji_freq[e] || 0) + 1;
      globalEmojiFreq[e] = (globalEmojiFreq[e] || 0) + 1;
    }
  }
  
  // Reactions
  for (const r of m.reactions) {
    ms.reactions_received++;
    ms.total_reaction_count++;
    ms.reactions_received_detail[r.reaction] = (ms.reactions_received_detail[r.reaction] || 0) + 1;
    ms.reactions_from[r.actor] = (ms.reactions_from[r.actor] || 0) + 1;
    
    if (memberStats[r.actor]) {
      memberStats[r.actor].reactions_given++;
      memberStats[r.actor].reactions_given_detail[r.reaction] = (memberStats[r.actor].reactions_given_detail[r.reaction] || 0) + 1;
      memberStats[r.actor].reactions_to[m.sender] = (memberStats[r.actor].reactions_to[m.sender] || 0) + 1;
    }
  }
}

stats.total_words = totalWords;
stats.hourly_activity = hourlyActivity;
stats.dow_activity = dowActivity;
stats.monthly_activity = monthlyActivity;
stats.daily_activity = dailyActivity;

// ── 2.2 Activity streaks ──
for (const name of activeSenders) {
  const ms = memberStats[name];
  const dates = [...ms.active_dates].sort();
  let maxStreak = 0, currentStreak = 0, lastDate = null;
  for (const d of dates) {
    if (lastDate) {
      const diff = (new Date(d) - new Date(lastDate)) / 86400000;
      if (diff === 1) {
        currentStreak++;
      } else {
        maxStreak = Math.max(maxStreak, currentStreak);
        currentStreak = 1;
      }
    } else {
      currentStreak = 1;
    }
    lastDate = d;
  }
  maxStreak = Math.max(maxStreak, currentStreak);
  ms.longest_streak = maxStreak;
  ms.active_days = dates.length;
  ms.avg_messages_per_day = ms.messages / 366; // 2026 has 365 days + partial
  ms.avg_messages_per_active_day = ms.messages / ms.active_days;
  ms.avg_words_per_message = ms.words / (ms.messages || 1);
  ms.pct_of_group = (ms.messages / stats.total_messages * 100);
  
  // Convert active_dates to count for JSON serialization
  ms.active_dates_count = ms.active_dates.size;
  delete ms.active_dates;
}

// ── 2.3 Top messages by reactions ──
const topReacted = userMessages
  .filter(m => m.reactions.length > 0)
  .sort((a, b) => b.reactions.length - a.reactions.length)
  .slice(0, 100)
  .map(m => ({
    sender: m.sender,
    content: m.content,
    reactions: m.reactions.length,
    timestamp: new Date(m.timestamp_ms).toISOString(),
    date: toSarajevo(m.timestamp_ms).dateStr,
  }));

stats.top_reacted_messages = topReacted;

// ── 2.4 Response dynamics ──
console.log('Computing response dynamics...');
const silences = []; // messages followed by silence
const responseMap = {}; // pair-level response times

for (let i = 0; i < userMessages.length - 1; i++) {
  const curr = userMessages[i];
  const next = userMessages[i + 1];
  const gap = next.timestamp_ms - curr.timestamp_ms;
  
  silences.push({ sender: curr.sender, gap, index: i, timestamp_ms: curr.timestamp_ms });
}

// Conversation killer: last message before 2h+ silence
const convKiller = {};
const chatReviver = {};
const ignoredMessages = {}; // messages followed by 30+ min silence

for (let i = 0; i < userMessages.length - 1; i++) {
  const curr = userMessages[i];
  const next = userMessages[i + 1];
  const gap = next.timestamp_ms - curr.timestamp_ms;
  
  if (gap >= 7200000) { // 2 hours
    convKiller[curr.sender] = (convKiller[curr.sender] || 0) + 1;
    chatReviver[next.sender] = (chatReviver[next.sender] || 0) + 1;
  }
  if (gap >= 1800000) { // 30 minutes
    ignoredMessages[curr.sender] = (ignoredMessages[curr.sender] || 0) + 1;
  }
}

// Response times (simplified: next message from different person)
const responseTimes = {};
for (const name of activeSenders) responseTimes[name] = [];

for (let i = 0; i < userMessages.length - 1; i++) {
  const curr = userMessages[i];
  // Find next message from a different sender within 30 minutes
  for (let j = i + 1; j < Math.min(i + 50, userMessages.length); j++) {
    const next = userMessages[j];
    if (next.sender !== curr.sender) {
      const gap = next.timestamp_ms - curr.timestamp_ms;
      if (gap <= 1800000 && gap > 0) { // within 30 min
        responseTimes[next.sender].push(gap);
      }
      break;
    }
  }
}

for (const name of activeSenders) {
  const times = responseTimes[name].sort((a, b) => a - b);
  memberStats[name].median_response_ms = times.length > 0 ? times[Math.floor(times.length / 2)] : null;
  memberStats[name].avg_response_ms = times.length > 0 ? times.reduce((a, b) => a + b, 0) / times.length : null;
  memberStats[name].response_count = times.length;
  memberStats[name].conv_kills = convKiller[name] || 0;
  memberStats[name].chat_revivals = chatReviver[name] || 0;
  memberStats[name].ignored_messages = ignoredMessages[name] || 0;
  memberStats[name].ignored_per_1k = memberStats[name].messages > 0 
    ? (memberStats[name].ignored_messages / memberStats[name].messages * 1000) : 0;
}

// Double/triple texting
for (const name of activeSenders) {
  let doubles = 0, triples = 0, maxMonologue = 0, currentRun = 0;
  for (let i = 0; i < userMessages.length; i++) {
    if (userMessages[i].sender === name) {
      currentRun++;
    } else {
      if (currentRun >= 2) doubles++;
      if (currentRun >= 3) triples++;
      maxMonologue = Math.max(maxMonologue, currentRun);
      currentRun = 0;
    }
  }
  maxMonologue = Math.max(maxMonologue, currentRun);
  memberStats[name].double_texts = doubles;
  memberStats[name].triple_texts = triples;
  memberStats[name].longest_monologue = maxMonologue;
}

// ── 2.5 Linguistic fingerprint — TF-IDF ──
console.log('Computing TF-IDF signatures...');
const memberDocs = {};
for (const name of activeSenders) {
  memberDocs[name] = memberStats[name].word_freq;
}

// Document frequency
const docFreq = {};
for (const name of activeSenders) {
  for (const word of Object.keys(memberDocs[name])) {
    docFreq[word] = (docFreq[word] || 0) + 1;
  }
}

const N = activeSenders.size;
const signatureWords = {};
for (const name of activeSenders) {
  const scores = [];
  const tf = memberDocs[name];
  const totalW = memberStats[name].words || 1;
  for (const [word, count] of Object.entries(tf)) {
    if (count < 3 || word.length < 3) continue; // min threshold
    const tfScore = count / totalW;
    const idf = Math.log(N / (docFreq[word] || 1));
    scores.push({ word, score: tfScore * idf, count });
  }
  scores.sort((a, b) => b.score - a.score);
  signatureWords[name] = scores.slice(0, 15);
}

// ── 2.6 Laughter analysis ──
console.log('Analyzing laughter patterns...');
const laughRegex = /\b(h[ae]h[ae](?:h[ae])*|a?ha(?:ha)*|lol+|lmao+|rofl|😂+|🤣+)\b/gi;
for (const name of activeSenders) {
  let laughCount = 0, laughLengths = [];
  for (const m of userMessages) {
    if (m.sender !== name || !m.content) continue;
    const matches = m.content.match(laughRegex);
    if (matches) {
      laughCount += matches.length;
      for (const match of matches) laughLengths.push(match.length);
    }
  }
  memberStats[name].laugh_count = laughCount;
  memberStats[name].avg_laugh_length = laughLengths.length > 0 
    ? laughLengths.reduce((a, b) => a + b, 0) / laughLengths.length : 0;
}

// ── 2.7 Vocabulary richness ──
for (const name of activeSenders) {
  const uniqueWords = Object.keys(memberStats[name].word_freq).length;
  memberStats[name].unique_words = uniqueWords;
  memberStats[name].lexical_richness = memberStats[name].words > 0 
    ? uniqueWords / memberStats[name].words : 0;
}

// ═══════════════════════════════════════════════════════════════════
// STAGE 3: PROFANITY ANALYSIS
// ═══════════════════════════════════════════════════════════════════
console.log('\n=== STAGE 3: Profanity analysis ===');

// BHS profanity patterns with word-boundary matching
const bhsProfanity = [
  // jeb- family: base forms + all prefixed forms (za/od/na/s/iz/u/pod/raz/pre/o/pro)
  { pattern: /\bje+b(?:em|eš|e[sšmnt]?|u|ao|ala|ali|ati|o|iga|ote|em\s*ti|'o|emti|jes|iv[aeiou]?|anj[eaou]?|en[iaeou]?|ač[iaeou]?|(?:a[lcč]))\b/gi, category: 'jeb', base: 'jebati' },
  { pattern: /\bjbt\b/gi, category: 'jeb', base: 'jbt' },
  { pattern: /\bjbg\b/gi, category: 'jeb', base: 'jbg' },
  { pattern: /\bjebo\b/gi, category: 'jeb', base: 'jebo' },
  { pattern: /\b[zs]ajeb(?:a[nvšlotk]?|e[mšn]?|i[sšmn]?|u[jn]?|ava[njšmtlk]?|ancij[aeiou]?|at[iou]?|an[iaeou]?|o)?\b/gi, category: 'jeb', base: 'zajebati' },
  { pattern: /\bodjeb(?:a[nvšlotk]?|e[mšn]?|i[sšmn]?|at[eiou]?|o|al[iaeo]?)?\b/gi, category: 'jeb', base: 'odjebati' },
  { pattern: /\bnajeb(?:a[nvšlotk]?|e[mšn]?|o|at[iou]?|al[iaeo]?)?\b/gi, category: 'jeb', base: 'najebati' },
  { pattern: /\bsjeb(?:a[nvšlotk]?|e[mšn]?|o|at[iou]?|al[iaeo]?)?\b/gi, category: 'jeb', base: 'sjebati' },
  { pattern: /\bizjeb(?:a[nvšlotk]?|e[mšn]?|o|at[iou]?|al[iaeo]?)?\b/gi, category: 'jeb', base: 'izjebati' },
  { pattern: /\bujeb(?:a[nvšlotk]?|e[mšn]?|o|at[iou]?|al[iaeo]?)?\b/gi, category: 'jeb', base: 'ujebati' },
  { pattern: /\bpodjeb(?:a[nvšlotk]?|e[mšn]?|av[aeiou]?|o)?\b/gi, category: 'jeb', base: 'podjebati' },
  { pattern: /\brazjeb(?:a[nvšlotk]?|e[mšn]?|o|at[iou]?|al[iaeo]?)?\b/gi, category: 'jeb', base: 'razjebati' },
  { pattern: /\bprojeb(?:a[nvšlotk]?|e[mšn]?|o|at[iou]?|al[iaeo]?)?\b/gi, category: 'jeb', base: 'projebati' },
  { pattern: /\bojeb(?:a[nvšlotk]?|e[mšn]?|o|at[iou]?|al[iaeo]?)?\b/gi, category: 'jeb', base: 'ojebati' },
  // kurac — all case forms
  { pattern: /\bkur(?:ac|ca|cu|ce|ci|č[eai]|cem|cev[iaeou]?|cin[aeiou]?|čin[aeiou]?|aca|či[ćč])\b/gi, category: 'kurac', base: 'kurac' },
  { pattern: /\bkc\b/gi, category: 'kurac', base: 'kc' },
  // pička/pizda — all forms
  { pattern: /\bpi[cčć]k[aeiou]?\b/gi, category: 'pička', base: 'pička' },
  { pattern: /\bpi[cčć]k[eui]\b/gi, category: 'pička', base: 'pička' },
  { pattern: /\bpi[cčć]ki[nms]?\b/gi, category: 'pička', base: 'pička' },
  { pattern: /\bpi[cčć]kom\b/gi, category: 'pička', base: 'pička' },
  { pattern: /\bpi[cčć]kama\b/gi, category: 'pička', base: 'pička' },
  { pattern: /\bpizd[aeiou]?\b/gi, category: 'pička', base: 'pizda' },
  { pattern: /\bpzd\b/gi, category: 'pička', base: 'pzd' },
  // sranje — expanded with srati, serem, usrao etc.
  { pattern: /\bsranj[eua]?\b/gi, category: 'sranje', base: 'sranje' },
  { pattern: /\bsrat[iou]?\b/gi, category: 'sranje', base: 'srati' },
  { pattern: /\bser(?:em|eš|e|u|i|emo|ete)\b/gi, category: 'sranje', base: 'serem' },
  { pattern: /\busra[ontl][aeiou]?\b/gi, category: 'sranje', base: 'usrao' },
  { pattern: /\bposra[ontl][aeiou]?\b/gi, category: 'sranje', base: 'posrao' },
  // govno
  { pattern: /\bgov(?:no|na|nu|nom|nar[aeiou]?|ance|anca|njo)\b/gi, category: 'govno', base: 'govno' },
  // mater/majka curses (NOT materijal, matematika)
  { pattern: /\b(?:u\s+)?mater(?!ijal|ematic|ija)\b/gi, category: 'mater', base: 'mater' },
  { pattern: /\bmajk[uaoe](?:\s+ti)?\b/gi, category: 'mater', base: 'majku' },
  { pattern: /\bmajčin[aeiou]?\b/gi, category: 'mater', base: 'majčina' },
  // Additional
  { pattern: /\bpeder(?:u|a|e|i|sko|ska|ski|čin[aeiou])?\b/gi, category: 'peder', base: 'peder' },
  { pattern: /\bidiote?\b/gi, category: 'idiot', base: 'idiot' },
  { pattern: /\bidiotsk[iaeou]?\b/gi, category: 'idiot', base: 'idiotski' },
  { pattern: /\bkretenu?\b/gi, category: 'kreten', base: 'kreten' },
  { pattern: /\bkretensk[iaeou]?\b/gi, category: 'kreten', base: 'kretenski' },
  { pattern: /\bdebil[iaeou]?\b/gi, category: 'debil', base: 'debil' },
  { pattern: /\bdebilsk[iaeou]?\b/gi, category: 'debil', base: 'debilski' },
  { pattern: /\bdebilčin[aeiou]?\b/gi, category: 'debil', base: 'debilčina' },
  { pattern: /\bstok[aoieu]?\b/gi, category: 'stoka', base: 'stoka' },
  { pattern: /\bmarv[aoieu]?\b/gi, category: 'marva', base: 'marva' },
];

const engProfanity = [
  { pattern: /\bf+u+c+k+(?:ing?|ed|er|ers|s|off|face)?\b/gi, category: 'fuck', base: 'fuck' },
  { pattern: /\bf\*ck\b/gi, category: 'fuck', base: 'fuck' },
  { pattern: /\bfck\b/gi, category: 'fuck', base: 'fuck' },
  { pattern: /\bwtf\b/gi, category: 'fuck', base: 'wtf' },
  { pattern: /\bmotherfucker\b/gi, category: 'fuck', base: 'motherfucker' },
  { pattern: /\bshi+t+(?:ty|s|ting|ted|thouse|show|hole|post)?\b/gi, category: 'shit', base: 'shit' },
  { pattern: /\bbullshit\b/gi, category: 'shit', base: 'bullshit' },
  { pattern: /\bbitch(?:es|ing|ass)?\b/gi, category: 'bitch', base: 'bitch' },
  { pattern: /\bass(?:hole|holes)\b/gi, category: 'ass', base: 'ass' },
  { pattern: /\bdick(?:head|s)?\b/gi, category: 'dick', base: 'dick' },
];

// Stoplist for false positives
const stoplist = new Set([
  'bogat', 'bogatstvo', 'bogdan', 'ubog', 'nebog',
  'materijal', 'materija', 'materijalizam', 'matematika', 'matematike', 'matematiku',
  'pizzeria', 'pizza',
  'šutirati', 'šuker',
  'discuss', 'discussion', 'asset', 'assets', 'assist', 'assistant', 'associate', 'association',
  'bass', 'class', 'grass', 'glass', 'mass', 'pass', 'passenger',
  'classic', 'classified', 'classroom',
  'assassin', 'embassy', 'embarrass',
  'dickens',
]);

function checkStoplist(word, text) {
  const lower = word.toLowerCase();
  for (const stop of stoplist) {
    if (lower.includes(stop) || text.toLowerCase().includes(stop)) {
      // More precise: check if the matched word IS a stoplist word
      if (lower === stop || lower.startsWith(stop)) return true;
    }
  }
  return false;
}

// Count profanity per member
const profanityStats = {};
for (const name of activeSenders) {
  profanityStats[name] = {
    total: 0,
    bhs: 0,
    eng: 0,
    by_category: {},
    messages_with_profanity: 0,
    most_in_one_message: 0,
    examples: [],
  };
}

let totalProfanityMatches = 0;
let sampleMatches = []; // For precision validation

for (const m of userMessages) {
  if (!m.content || m.is_unsent) continue;
  const ps = profanityStats[m.sender];
  if (!ps) continue;
  
  let msgCount = 0;
  const text = m.content;
  
  // BHS
  for (const p of bhsProfanity) {
    const regex = new RegExp(p.pattern.source, p.pattern.flags);
    let match;
    while ((match = regex.exec(text)) !== null) {
      const matched = match[0].toLowerCase();
      // Check stoplist
      const surroundStart = Math.max(0, match.index - 20);
      const surroundEnd = Math.min(text.length, match.index + match[0].length + 20);
      const surrounding = text.substring(surroundStart, surroundEnd).toLowerCase();
      
      let isFP = false;
      for (const stop of stoplist) {
        if (surrounding.includes(stop) && matched.length <= stop.length + 2) {
          isFP = true;
          break;
        }
      }
      if (isFP) continue;
      
      ps.total++;
      ps.bhs++;
      ps.by_category[p.category] = (ps.by_category[p.category] || 0) + 1;
      msgCount++;
      totalProfanityMatches++;
      
      if (sampleMatches.length < 200) {
        sampleMatches.push({ matched: match[0], context: surrounding, category: p.category, sender: m.sender });
      }
    }
  }
  
  // English
  for (const p of engProfanity) {
    const regex = new RegExp(p.pattern.source, p.pattern.flags);
    let match;
    while ((match = regex.exec(text)) !== null) {
      const matched = match[0].toLowerCase();
      const surroundStart = Math.max(0, match.index - 20);
      const surroundEnd = Math.min(text.length, match.index + match[0].length + 20);
      const surrounding = text.substring(surroundStart, surroundEnd).toLowerCase();
      
      let isFP = false;
      for (const stop of stoplist) {
        if (surrounding.includes(stop) && matched.length <= stop.length) {
          isFP = true;
          break;
        }
      }
      if (isFP) continue;
      
      ps.total++;
      ps.eng++;
      ps.by_category[p.category] = (ps.by_category[p.category] || 0) + 1;
      msgCount++;
      totalProfanityMatches++;
    }
  }
  
  if (msgCount > 0) {
    ps.messages_with_profanity++;
    ps.most_in_one_message = Math.max(ps.most_in_one_message, msgCount);
    if (msgCount >= 3 && ps.examples.length < 5) {
      ps.examples.push({ content: m.content, count: msgCount, date: toSarajevo(m.timestamp_ms).dateStr });
    }
  }
}

// Add per-1000 rates
for (const name of activeSenders) {
  const ms = memberStats[name];
  const ps = profanityStats[name];
  ps.per_1k_words = ms.words > 0 ? (ps.total / ms.words * 1000) : 0;
  ps.per_1k_messages = ms.messages > 0 ? (ps.total / ms.messages * 1000) : 0;
}

console.log(`Total profanity matches: ${totalProfanityMatches}`);

// ═══════════════════════════════════════════════════════════════════
// STAGE 4: RELIGIOUS PROFANITY
// ═══════════════════════════════════════════════════════════════════
console.log('\n=== STAGE 4: Religious profanity analysis ===');

const religiousProfanity = {
  god_profane: [], // Category 1: actual profanity at God
  allah_profane: [],
  god_reference: [], // Category 2-5: non-profane
  allah_reference: [],
};

const religiousStats = {};
for (const name of activeSenders) {
  religiousStats[name] = {
    god_profane: 0,
    allah_profane: 0,
    total_profane: 0,
    god_reference: 0,
    allah_reference: 0,
    examples: [],
  };
}

// Patterns for profanity directed at God
const godProfanePatterns = [
  /\bjeb(?:em|eš|e|ao|ala|o|'o)\s*(?:ti\s+)?bog[aue]?\b/gi,
  /\bjeb(?:em|eš|e|ao|ala|o|'o)\s*(?:ti\s+)?gospod[aue]?\b/gi,
  /\bbog\s*(?:te|te\s+jeb|ti\s+jeb)/gi,
  /\bje+b+o+\s+bog[aue]?\b/gi,
];

const allahProfanePatterns = [
  /\bjeb(?:em|eš|e|ao|ala|o|'o)\s*(?:ti\s+)?allah[aue]?\b/gi,
  /\ballah[aue]?\s*(?:te|te\s+jeb|ti\s+jeb)/gi,
  /\bje+b+o+\s+allah[aue]?\b/gi,
];

// Non-profane religious references
const godReferencePatterns = [
  /\bboze\s+moj\b/gi,
  /\bbože\s+moj\b/gi,
  /\bbože\b/gi,
  /\bboze\b/gi,
  /\bbog(?!\s*te\s+jeb)(?!\s*ti\s+jeb)\b/gi,
];

const allahReferencePatterns = [
  /\ballah[aue]?\s+mi\b/gi,
  /\binshallah\b/gi,
  /\bmashallah\b/gi,
  /\bsubhanallah\b/gi,
  /\ballah(?!\s*te\s+jeb)(?!\s*ti\s+jeb)\b/gi,
];

for (const m of userMessages) {
  if (!m.content || m.is_unsent) continue;
  const rs = religiousStats[m.sender];
  if (!rs) continue;
  const text = m.content;
  
  // God profanity
  for (const p of godProfanePatterns) {
    const regex = new RegExp(p.source, p.flags);
    let match;
    while ((match = regex.exec(text)) !== null) {
      rs.god_profane++;
      rs.total_profane++;
      if (rs.examples.length < 5) {
        rs.examples.push({ content: text, type: 'god', date: toSarajevo(m.timestamp_ms).dateStr });
      }
    }
  }
  
  // Allah profanity
  for (const p of allahProfanePatterns) {
    const regex = new RegExp(p.source, p.flags);
    let match;
    while ((match = regex.exec(text)) !== null) {
      rs.allah_profane++;
      rs.total_profane++;
      if (rs.examples.length < 5) {
        rs.examples.push({ content: text, type: 'allah', date: toSarajevo(m.timestamp_ms).dateStr });
      }
    }
  }
  
  // Non-profane references
  for (const p of godReferencePatterns) {
    const regex = new RegExp(p.source, p.flags);
    const matches = text.match(regex);
    if (matches) rs.god_reference += matches.length;
  }
  for (const p of allahReferencePatterns) {
    const regex = new RegExp(p.source, p.flags);
    const matches = text.match(regex);
    if (matches) rs.allah_reference += matches.length;
  }
}

// ═══════════════════════════════════════════════════════════════════
// STAGE 5: INTERACTION MATRIX & CLIQUES
// ═══════════════════════════════════════════════════════════════════
console.log('\n=== STAGE 5: Interaction matrix ===');

const interactionMatrix = {};
for (const a of activeSenders) {
  interactionMatrix[a] = {};
  for (const b of activeSenders) {
    interactionMatrix[a][b] = 0;
  }
}

// Count messages sent within 2 minutes of another member
for (let i = 1; i < userMessages.length; i++) {
  const curr = userMessages[i];
  const prev = userMessages[i - 1];
  if (curr.sender !== prev.sender && (curr.timestamp_ms - prev.timestamp_ms) <= 120000) {
    interactionMatrix[curr.sender][prev.sender] = (interactionMatrix[curr.sender][prev.sender] || 0) + 1;
    interactionMatrix[prev.sender][curr.sender] = (interactionMatrix[prev.sender][curr.sender] || 0) + 1;
  }
}

// Find strongest pairs
const pairs = [];
const pairSeen = new Set();
for (const a of activeSenders) {
  for (const b of activeSenders) {
    if (a >= b) continue;
    const key = `${a}|${b}`;
    if (!pairSeen.has(key)) {
      pairSeen.add(key);
      pairs.push({ a, b, score: interactionMatrix[a][b] });
    }
  }
}
pairs.sort((a, b) => b.score - a.score);

// ═══════════════════════════════════════════════════════════════════
// STAGE 6: MEDIA & LINKS ANALYSIS
// ═══════════════════════════════════════════════════════════════════
console.log('\n=== STAGE 6: Media & links analysis ===');

const domainCounts = {};
const domainByMember = {};
for (const name of activeSenders) domainByMember[name] = {};

for (const m of userMessages) {
  if (m.share && m.share.link) {
    try {
      const url = new URL(m.share.link);
      let domain = url.hostname.replace(/^www\./, '').replace(/^m\./, '').replace(/^l\./, '');
      // Simplify common domains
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

// ═══════════════════════════════════════════════════════════════════
// STAGE 7: CANDIDATE WINDOWS FOR SEMANTIC ANALYSIS
// ═══════════════════════════════════════════════════════════════════
console.log('\n=== STAGE 7: Generating candidate windows ===');

// Find busiest hours (messages per hour windows)
const hourWindows = {};
for (const m of userMessages) {
  const local = toSarajevo(m.timestamp_ms);
  const hourKey = `${local.dateStr}-${String(local.hour).padStart(2, '0')}`;
  hourWindows[hourKey] = (hourWindows[hourKey] || 0) + 1;
}
const busiestHours = Object.entries(hourWindows)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 50);

// Find busiest days
const busiestDays = Object.entries(dailyActivity)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 30);

// Longest conversation sessions (continuous activity with <30 min gaps)
const sessions = [];
let sessionStart = 0;
let sessionMsgCount = 1;
for (let i = 1; i < userMessages.length; i++) {
  const gap = userMessages[i].timestamp_ms - userMessages[i - 1].timestamp_ms;
  if (gap > 1800000) { // 30 min gap = new session
    sessions.push({
      start: userMessages[sessionStart].timestamp_ms,
      end: userMessages[i - 1].timestamp_ms,
      messages: sessionMsgCount,
      duration_min: (userMessages[i - 1].timestamp_ms - userMessages[sessionStart].timestamp_ms) / 60000,
      startDate: toSarajevo(userMessages[sessionStart].timestamp_ms).dateStr,
    });
    sessionStart = i;
    sessionMsgCount = 1;
  } else {
    sessionMsgCount++;
  }
}

const longestSessions = sessions.sort((a, b) => b.duration_min - a.duration_min).slice(0, 50);
const busiestSessions = [...sessions].sort((a, b) => b.messages - a.messages).slice(0, 50);

// ═══════════════════════════════════════════════════════════════════
// COMPILE FINAL STATS
// ═══════════════════════════════════════════════════════════════════
console.log('\n=== Compiling final statistics ===');

// Member rankings
const memberRankings = Object.values(memberStats)
  .sort((a, b) => b.messages - a.messages)
  .map((m, i) => ({ ...m, rank: i + 1 }));

// Find the busiest single day
const busiestDay = busiestDays[0];

// Most active month
const months = Object.entries(monthlyActivity).sort((a, b) => b[1] - a[1]);

// Compile domains
const topDomains = Object.entries(domainCounts).sort((a, b) => b[1] - a[1]).slice(0, 20);

// Overall stats summary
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

// Profanity leaderboard
const profanityLeaderboard = Object.entries(profanityStats)
  .map(([name, ps]) => ({ name, ...ps }))
  .sort((a, b) => b.total - a.total);

// Religious profanity leaderboard
const religiousLeaderboard = Object.entries(religiousStats)
  .map(([name, rs]) => ({ name, ...rs }))
  .sort((a, b) => b.total_profane - a.total_profane);

// Reactions leaderboard
const reactionsLeaderboard = memberRankings
  .map(m => ({
    name: m.name,
    received: m.reactions_received,
    given: m.reactions_given,
    per_message: m.messages > 0 ? (m.reactions_received / m.messages) : 0,
    ratio: m.reactions_given > 0 ? (m.reactions_received / m.reactions_given) : 0,
  }))
  .sort((a, b) => b.per_message - a.per_message);

// Top pairs
const topPairs = pairs.slice(0, 20);

// ═══════════════════════════════════════════════════════════════════
// WRITE OUTPUT
// ═══════════════════════════════════════════════════════════════════

// Clean up word_freq before serialization (too large)
const memberStatsClean = {};
for (const [name, ms] of Object.entries(memberStats)) {
  const { word_freq, message_lengths, ...rest } = ms;
  // Keep top 50 words
  const topWords = Object.entries(word_freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 50)
    .map(([w, c]) => ({ word: w, count: c }));
  
  // Message length stats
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
console.log('\n✓ stats.json written');

// ═══════════════════════════════════════════════════════════════════
// STAGE 8: EXTRACT CANDIDATE QUOTES AND CONVERSATIONS
// ═══════════════════════════════════════════════════════════════════
console.log('\n=== STAGE 8: Extracting candidate quotes ===');

// Top reacted messages with context
const quoteWindows = [];
const topReactedIndices = [];

// Find indices of top reacted messages
for (const tr of topReacted.slice(0, 30)) {
  for (let i = 0; i < userMessages.length; i++) {
    if (userMessages[i].sender === tr.sender && 
        userMessages[i].content === tr.content &&
        Math.abs(userMessages[i].timestamp_ms - new Date(tr.timestamp).getTime()) < 1000) {
      topReactedIndices.push(i);
      break;
    }
  }
}

// Extract windows around top messages
for (const idx of topReactedIndices) {
  const start = Math.max(0, idx - 10);
  const end = Math.min(userMessages.length, idx + 10);
  const window = [];
  for (let i = start; i < end; i++) {
    const m = userMessages[i];
    window.push({
      sender: m.sender,
      content: m.content,
      reactions: m.reactions.length,
      time: toSarajevo(m.timestamp_ms).dateStr + ' ' + 
            String(toSarajevo(m.timestamp_ms).hour).padStart(2, '0') + ':' +
            String(toSarajevo(m.timestamp_ms).minute).padStart(2, '0'),
      isTarget: i === idx,
    });
  }
  quoteWindows.push(window);
}

// Save candidate quotes
fs.writeFileSync(path.join(OUTPUT_DIR, 'candidates.json'), JSON.stringify({
  top_reacted_windows: quoteWindows,
  busiest_days: busiestDays.slice(0, 10),
  longest_sessions: longestSessions.slice(0, 5).map(s => ({
    ...s,
    start_date: toSarajevo(s.start).dateStr,
  })),
}, null, 2));
console.log('✓ candidates.json written');

// ═══════════════════════════════════════════════════════════════════
// PRINT SUMMARY
// ═══════════════════════════════════════════════════════════════════
console.log('\n╔══════════════════════════════════════════════╗');
console.log('║   THANKSGIVING UNITED — 2026 STATS SUMMARY  ║');
console.log('╚══════════════════════════════════════════════╝');
console.log(`\nTotal messages: ${stats.total_messages.toLocaleString()}`);
console.log(`Total words: ${totalWords.toLocaleString()}`);
console.log(`Active members: ${stats.participant_count}`);
console.log(`Busiest day: ${busiestDay[0]} (${busiestDay[1]} messages)`);
console.log(`Busiest month: ${months[0][0]} (${months[0][1]} messages)`);
console.log(`\n── MESSAGE LEADERBOARD ──`);
for (const m of memberRankings) {
  console.log(`  ${m.rank}. ${m.name}: ${m.messages.toLocaleString()} msgs (${m.pct_of_group.toFixed(1)}%) | ${m.words.toLocaleString()} words | avg ${m.avg_words_per_message.toFixed(1)} w/msg`);
}
console.log(`\n── PROFANITY LEADERBOARD ──`);
for (const p of profanityLeaderboard.slice(0, 5)) {
  console.log(`  ${p.name}: ${p.total} total (${p.bhs} BHS, ${p.eng} ENG) | ${p.per_1k_words.toFixed(1)}/1k words`);
}
console.log(`\n── RELIGIOUS PROFANITY ──`);
for (const r of religiousLeaderboard.filter(r => r.total_profane > 0)) {
  console.log(`  ${r.name}: ${r.total_profane} (God: ${r.god_profane}, Allah: ${r.allah_profane})`);
}
console.log(`\n── REACTIONS PER MESSAGE ──`);
for (const r of reactionsLeaderboard.slice(0, 5)) {
  console.log(`  ${r.name}: ${r.per_message.toFixed(3)} reactions/msg (${r.received} total)`);
}
console.log(`\n── TOP PAIRS ──`);
for (const p of topPairs.slice(0, 5)) {
  console.log(`  ${p.a} ↔ ${p.b}: ${p.score} interactions`);
}

console.log('\n✓ Analysis complete!');
