const bhsProfanity = [
  { pattern: /\bje+b(?:em|e\u0161|e[s\u0161mnt]?|u|ao|ala|ali|ati|o|iga|ote|em\s*ti|'o|emti|jes|iv[aeiou]?|anj[eaou]?|en[iaeou]?|a\u010d[iaeou]?|(?:a[lc\u010d]))\b/gi, category: 'jeb', base: 'jebati' },
  { pattern: /\bjbt\b/gi, category: 'jeb', base: 'jbt' },
  { pattern: /\bjbg\b/gi, category: 'jeb', base: 'jbg' },
  { pattern: /\bjebo\b/gi, category: 'jeb', base: 'jebo' },
  { pattern: /\b[zs]ajeb(?:a[nv\u0161lotk]?|e[m\u0161n]?|i[s\u0161mn]?|u[jn]?|ava[nj\u0161mtlk]?|ancij[aeiou]?|at[iou]?|an[iaeou]?|o)?\b/gi, category: 'jeb', base: 'zajebati' },
  { pattern: /\bodjeb(?:a[nv\u0161lotk]?|e[m\u0161n]?|i[s\u0161mn]?|at[eiou]?|o|al[iaeo]?)?\b/gi, category: 'jeb', base: 'odjebati' },
  { pattern: /\bnajeb(?:a[nv\u0161lotk]?|e[m\u0161n]?|o|at[iou]?|al[iaeo]?)?\b/gi, category: 'jeb', base: 'najebati' },
  { pattern: /\bsjeb(?:a[nv\u0161lotk]?|e[m\u0161n]?|o|at[iou]?|al[iaeo]?)?\b/gi, category: 'jeb', base: 'sjebati' },
  { pattern: /\bizjeb(?:a[nv\u0161lotk]?|e[m\u0161n]?|o|at[iou]?|al[iaeo]?)?\b/gi, category: 'jeb', base: 'izjebati' },
  { pattern: /\bujeb(?:a[nv\u0161lotk]?|e[m\u0161n]?|o|at[iou]?|al[iaeo]?)?\b/gi, category: 'jeb', base: 'ujebati' },
  { pattern: /\bpodjeb(?:a[nv\u0161lotk]?|e[m\u0161n]?|av[aeiou]?|o)?\b/gi, category: 'jeb', base: 'podjebati' },
  { pattern: /\brazjeb(?:a[nv\u0161lotk]?|e[m\u0161n]?|o|at[iou]?|al[iaeo]?)?\b/gi, category: 'jeb', base: 'razjebati' },
  { pattern: /\bprojeb(?:a[nv\u0161lotk]?|e[m\u0161n]?|o|at[iou]?|al[iaeo]?)?\b/gi, category: 'jeb', base: 'projebati' },
  { pattern: /\bojeb(?:a[nv\u0161lotk]?|e[m\u0161n]?|o|at[iou]?|al[iaeo]?)?\b/gi, category: 'jeb', base: 'ojebati' },
  { pattern: /\bkur(?:ac|ca|cu|ce|ci|\u010d[eai]|cem|cev[iaeou]?|cin[aeiou]?|\u010din[aeiou]?|aca|\u010di[\u0107\u010d])\b/gi, category: 'kurac', base: 'kurac' },
  { pattern: /\bkc\b/gi, category: 'kurac', base: 'kc' },
  { pattern: /\bpi[c\u010d\u0107]k[aeiou]?\b/gi, category: 'pi\u010dka', base: 'pi\u010dka' },
  { pattern: /\bpi[c\u010d\u0107]k[eui]\b/gi, category: 'pi\u010dka', base: 'pi\u010dka' },
  { pattern: /\bpi[c\u010d\u0107]ki[nms]?\b/gi, category: 'pi\u010dka', base: 'pi\u010dka' },
  { pattern: /\bpi[c\u010d\u0107]kom\b/gi, category: 'pi\u010dka', base: 'pi\u010dka' },
  { pattern: /\bpi[c\u010d\u0107]kama\b/gi, category: 'pi\u010dka', base: 'pi\u010dka' },
  { pattern: /\bpizd[aeiou]?\b/gi, category: 'pi\u010dka', base: 'pizda' },
  { pattern: /\bpzd\b/gi, category: 'pi\u010dka', base: 'pzd' },
  { pattern: /\bsranj[eua]?\b/gi, category: 'sranje', base: 'sranje' },
  { pattern: /\bsrat[iou]?\b/gi, category: 'sranje', base: 'srati' },
  { pattern: /\bser(?:em|e\u0161|e|u|i|emo|ete)\b/gi, category: 'sranje', base: 'serem' },
  { pattern: /\busra[ontl][aeiou]?\b/gi, category: 'sranje', base: 'usrao' },
  { pattern: /\bposra[ontl][aeiou]?\b/gi, category: 'sranje', base: 'posrao' },
  { pattern: /\bgov(?:no|na|nu|nom|nar[aeiou]?|ance|anca|njo)\b/gi, category: 'govno', base: 'govno' },
  { pattern: /\b(?:u\s+)?mater(?!ijal|ematic|ija)\b/gi, category: 'mater', base: 'mater' },
  { pattern: /\bmajk[uaoe](?:\s+ti)?\b/gi, category: 'mater', base: 'majku' },
  { pattern: /\bmaj\u010din[aeiou]?\b/gi, category: 'mater', base: 'maj\u010dina' },
  { pattern: /\bpeder(?:u|a|e|i|sko|ska|ski|\u010din[aeiou])?\b/gi, category: 'peder', base: 'peder' },
  { pattern: /\bidiote?\b/gi, category: 'idiot', base: 'idiot' },
  { pattern: /\bidiotsk[iaeou]?\b/gi, category: 'idiot', base: 'idiotski' },
  { pattern: /\bkretenu?\b/gi, category: 'kreten', base: 'kreten' },
  { pattern: /\bkretensk[iaeou]?\b/gi, category: 'kreten', base: 'kretenski' },
  { pattern: /\bdebil[iaeou]?\b/gi, category: 'debil', base: 'debil' },
  { pattern: /\bdebilsk[iaeou]?\b/gi, category: 'debil', base: 'debilski' },
  { pattern: /\bdebil\u010din[aeiou]?\b/gi, category: 'debil', base: 'debil\u010dina' },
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

const stoplist = new Set([
  'bogat', 'bogatstvo', 'bogdan', 'ubog', 'nebog',
  'materijal', 'materija', 'materijalizam', 'matematika', 'matematike', 'matematiku',
  'pizzeria', 'pizza',
  '\u0161utirati', '\u0161uker',
  'discuss', 'discussion', 'asset', 'assets', 'assist', 'assistant', 'associate', 'association',
  'bass', 'class', 'grass', 'glass', 'mass', 'pass', 'passenger',
  'classic', 'classified', 'classroom',
  'assassin', 'embassy', 'embarrass',
  'dickens',
]);

const godProfanePatterns = [
  /\bjeb(?:em|e\u0161|e|ao|ala|o|'o)\s*(?:ti\s+)?bog[aue]?\b/gi,
  /\bjeb(?:em|e\u0161|e|ao|ala|o|'o)\s*(?:ti\s+)?gospod[aue]?\b/gi,
  /\bbog\s*(?:te|te\s+jeb|ti\s+jeb)/gi,
  /\bje+b+o+\s+bog[aue]?\b/gi,
];

const allahProfanePatterns = [
  /\bjeb(?:em|e\u0161|e|ao|ala|o|'o)\s*(?:ti\s+)?allah[aue]?\b/gi,
  /\ballah[aue]?\s*(?:te|te\s+jeb|ti\s+jeb)/gi,
  /\bje+b+o+\s+allah[aue]?\b/gi,
];

const godReferencePatterns = [
  /\bboze\s+moj\b/gi,
  /\bbo\u017ee\s+moj\b/gi,
  /\bbo\u017ee\b/gi,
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

function analyzeProfanity(userMessages, activeSenders, memberStats, toSarajevo) {
  console.log('\n=== STAGE 3: Profanity analysis ===');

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
  let sampleMatches = [];

  for (const m of userMessages) {
    if (!m.content || m.is_unsent) continue;
    const ps = profanityStats[m.sender];
    if (!ps) continue;

    let msgCount = 0;
    const text = m.content;

    for (const p of bhsProfanity) {
      const regex = new RegExp(p.pattern.source, p.pattern.flags);
      let match;
      while ((match = regex.exec(text)) !== null) {
        const matched = match[0].toLowerCase();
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

  for (const name of activeSenders) {
    const ms = memberStats[name];
    const ps = profanityStats[name];
    ps.per_1k_words = ms.words > 0 ? (ps.total / ms.words * 1000) : 0;
    ps.per_1k_messages = ms.messages > 0 ? (ps.total / ms.messages * 1000) : 0;
  }

  console.log(`Total profanity matches: ${totalProfanityMatches}`);

  console.log('\n=== STAGE 4: Religious profanity analysis ===');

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

  for (const m of userMessages) {
    if (!m.content || m.is_unsent) continue;
    const rs = religiousStats[m.sender];
    if (!rs) continue;
    const text = m.content;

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

  return { profanityStats, totalProfanityMatches, sampleMatches, religiousStats };
}

module.exports = { analyzeProfanity };
