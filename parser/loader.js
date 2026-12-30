const fs = require('fs');
const path = require('path');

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

function loadMessages(DATA_DIR, ANALYSIS_START, ANALYSIS_END, fixEncoding) {
  console.log('\n=== STAGE 1: Parsing and merging ===');

  const files = fs.readdirSync(DATA_DIR)
    .filter(f => /^message_\d+\.json$/.test(f))
    .sort((a, b) => parseInt(a.match(/\d+/)[0]) - parseInt(b.match(/\d+/)[0]));

  console.log(`Found ${files.length} message files`);

  let allMessages = [];
  let participantNames = new Set();

  for (const f of files) {
    const data = JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), 'utf-8'));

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

  allMessages = allMessages.filter(m => m.timestamp_ms >= ANALYSIS_START && m.timestamp_ms < ANALYSIS_END);
  console.log(`After date filter (2025-12-28 to 2026-12-28): ${allMessages.length}`);

  allMessages.sort((a, b) => a.timestamp_ms - b.timestamp_ms);

  const userMessages = allMessages.filter(m => !isSystemMessage(m));
  const systemMessages = allMessages.filter(m => isSystemMessage(m));
  console.log(`User messages: ${userMessages.length}, System messages: ${systemMessages.length}`);

  const participants = [...participantNames].sort();
  console.log(`\nParticipants (${participants.length}): ${participants.join(', ')}`);

  const activeSenders = new Set(userMessages.map(m => m.sender));
  console.log(`Active senders: ${[...activeSenders].sort().join(', ')}`);

  return { allMessages, userMessages, systemMessages, participants, activeSenders };
}

module.exports = { loadMessages };
