function extractCandidates(userMessages, dailyActivity, toSarajevo, topReacted) {
  console.log('\n=== STAGE 7: Generating candidate windows ===');

  const hourWindows = {};
  for (const m of userMessages) {
    const local = toSarajevo(m.timestamp_ms);
    const hourKey = `${local.dateStr}-${String(local.hour).padStart(2, '0')}`;
    hourWindows[hourKey] = (hourWindows[hourKey] || 0) + 1;
  }
  const busiestHours = Object.entries(hourWindows)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 50);

  const busiestDays = Object.entries(dailyActivity)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30);

  const sessions = [];
  let sessionStart = 0;
  let sessionMsgCount = 1;
  for (let i = 1; i < userMessages.length; i++) {
    const gap = userMessages[i].timestamp_ms - userMessages[i - 1].timestamp_ms;
    if (gap > 1800000) {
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

  console.log('\n=== STAGE 8: Extracting candidate quotes ===');

  const quoteWindows = [];
  const topReactedIndices = [];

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

  return { busiestHours, busiestDays, longestSessions, busiestSessions, quoteWindows };
}

module.exports = { extractCandidates };
