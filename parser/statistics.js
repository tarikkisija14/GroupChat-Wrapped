const emojiRegex = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE00}-\u{FE0F}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{200D}\u{20E3}\u{231A}-\u{231B}\u{23E9}-\u{23F3}\u{23F8}-\u{23FA}\u{25AA}-\u{25AB}\u{25B6}\u{25C0}\u{25FB}-\u{25FE}\u{2614}-\u{2615}\u{2648}-\u{2653}\u{267F}\u{2693}\u{26A1}\u{26AA}-\u{26AB}\u{26BD}-\u{26BE}\u{26C4}-\u{26C5}\u{26CE}\u{26D4}\u{26EA}\u{26F2}-\u{26F3}\u{26F5}\u{26FA}\u{26FD}\u{2702}\u{2705}\u{2708}-\u{270D}\u{270F}]/gu;

function getWords(text) {
  if (!text) return [];
  return text.toLowerCase().replace(/[^\p{L}\p{N}\s'-]/gu, ' ').split(/\s+/).filter(w => w.length > 0);
}

function getEmojis(text) {
  if (!text) return [];
  const matches = text.match(emojiRegex);
  return matches || [];
}

function computeStatistics(userMessages, activeSenders, toSarajevo) {
  console.log('\n=== STAGE 2: Quantitative analysis ===');

  const stats = {
    total_messages: userMessages.length,
    total_all_messages: 0,
    system_messages: 0,
    participants: [...activeSenders].sort(),
    participant_count: activeSenders.size,
  };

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
      reactions_from: {},
      reactions_to: {},
      messages_by_month: {},
      messages_by_day: {},
      messages_by_hour: Array(24).fill(0),
      messages_by_dow: Array(7).fill(0),
      active_dates: new Set(),
      word_freq: {},
      emoji_freq: {},
      short_messages: 0,
      long_messages: 0,
      caps_messages: 0,
      total_reaction_count: 0,
      message_lengths: [],
    };
  }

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

      const alpha = m.content.replace(/[^a-zA-Z\u010d\u0107\u017e\u0161\u0111\u010c\u0106\u017d\u0160\u0110]/g, '');
      if (alpha.length >= 5) {
        const upper = alpha.replace(/[^A-Z\u010c\u0106\u017d\u0160\u0110]/g, '').length;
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
    ms.avg_messages_per_day = ms.messages / 366;
    ms.avg_messages_per_active_day = ms.messages / ms.active_days;
    ms.avg_words_per_message = ms.words / (ms.messages || 1);
    ms.pct_of_group = (ms.messages / stats.total_messages * 100);

    ms.active_dates_count = ms.active_dates.size;
    delete ms.active_dates;
  }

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

  console.log('Computing response dynamics...');
  const silences = [];
  const responseMap = {};

  for (let i = 0; i < userMessages.length - 1; i++) {
    const curr = userMessages[i];
    const next = userMessages[i + 1];
    const gap = next.timestamp_ms - curr.timestamp_ms;
    silences.push({ sender: curr.sender, gap, index: i, timestamp_ms: curr.timestamp_ms });
  }

  const convKiller = {};
  const chatReviver = {};
  const ignoredMessages = {};

  for (let i = 0; i < userMessages.length - 1; i++) {
    const curr = userMessages[i];
    const next = userMessages[i + 1];
    const gap = next.timestamp_ms - curr.timestamp_ms;

    if (gap >= 7200000) {
      convKiller[curr.sender] = (convKiller[curr.sender] || 0) + 1;
      chatReviver[next.sender] = (chatReviver[next.sender] || 0) + 1;
    }
    if (gap >= 1800000) {
      ignoredMessages[curr.sender] = (ignoredMessages[curr.sender] || 0) + 1;
    }
  }

  const responseTimes = {};
  for (const name of activeSenders) responseTimes[name] = [];

  for (let i = 0; i < userMessages.length - 1; i++) {
    const curr = userMessages[i];
    for (let j = i + 1; j < Math.min(i + 50, userMessages.length); j++) {
      const next = userMessages[j];
      if (next.sender !== curr.sender) {
        const gap = next.timestamp_ms - curr.timestamp_ms;
        if (gap <= 1800000 && gap > 0) {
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

  console.log('Computing TF-IDF signatures...');
  const memberDocs = {};
  for (const name of activeSenders) {
    memberDocs[name] = memberStats[name].word_freq;
  }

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
      if (count < 3 || word.length < 3) continue;
      const tfScore = count / totalW;
      const idf = Math.log(N / (docFreq[word] || 1));
      scores.push({ word, score: tfScore * idf, count });
    }
    scores.sort((a, b) => b.score - a.score);
    signatureWords[name] = scores.slice(0, 15);
  }

  console.log('Analyzing laughter patterns...');
  const laughRegex = /\b(h[ae]h[ae](?:h[ae])*|a?ha(?:ha)*|lol+|lmao+|rofl|\u{1F602}+|\u{1F923}+)\b/giu;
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

  for (const name of activeSenders) {
    const uniqueWords = Object.keys(memberStats[name].word_freq).length;
    memberStats[name].unique_words = uniqueWords;
    memberStats[name].lexical_richness = memberStats[name].words > 0
      ? uniqueWords / memberStats[name].words : 0;
  }

  return {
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
  };
}

module.exports = { computeStatistics, getWords, getEmojis, emojiRegex };
