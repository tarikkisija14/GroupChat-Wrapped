function analyzeInteractions(userMessages, activeSenders) {
  console.log('\n=== STAGE 5: Interaction matrix ===');

  const interactionMatrix = {};
  for (const a of activeSenders) {
    interactionMatrix[a] = {};
    for (const b of activeSenders) {
      interactionMatrix[a][b] = 0;
    }
  }

  for (let i = 1; i < userMessages.length; i++) {
    const curr = userMessages[i];
    const prev = userMessages[i - 1];
    if (curr.sender !== prev.sender && (curr.timestamp_ms - prev.timestamp_ms) <= 120000) {
      interactionMatrix[curr.sender][prev.sender] = (interactionMatrix[curr.sender][prev.sender] || 0) + 1;
      interactionMatrix[prev.sender][curr.sender] = (interactionMatrix[prev.sender][curr.sender] || 0) + 1;
    }
  }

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

  return { interactionMatrix, pairs };
}

module.exports = { analyzeInteractions };
