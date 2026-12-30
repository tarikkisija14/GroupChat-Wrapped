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

function verifyEncoding() {
  const testCases = [
    { input: "Dautefendi\u00c4\u0087", expected: "Dautefendi\u0107" },
    { input: "Ki\u00c5\u00a1ija", expected: "Ki\u0161ija" },
    { input: "Bo\u00c5\u00a1kovi\u00c4\u0087", expected: "Bo\u0161kovi\u0107" },
  ];
  for (const tc of testCases) {
    const result = fixEncoding(tc.input);
    if (result !== tc.expected) {
      throw new Error(`Encoding fix FAILED: "${tc.input}" -> "${result}" (expected "${tc.expected}")`);
    }
  }
}

module.exports = { fixEncoding, verifyEncoding };
