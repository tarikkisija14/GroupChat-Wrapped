def fix_encoding(s):
    if not s:
        return s
    try:
        raw = []
        for ch in s:
            code = ord(ch)
            if code < 256:
                raw.append(code)
            else:
                raw.append((code >> 8) & 0xFF)
                raw.append(code & 0xFF)
        return bytes(raw).decode('utf-8')
    except Exception:
        return s


def verify_encoding():
    test_cases = [
        {"input": "Dautefendi\u00c4\u0087", "expected": "Dautefendić"},
        {"input": "Ki\u00c5\u00a1ija", "expected": "Kišija"},
        {"input": "Bo\u00c5\u00a1kovi\u00c4\u0087", "expected": "Bošković"},
    ]
    for tc in test_cases:
        result = fix_encoding(tc["input"])
        if result != tc["expected"]:
            raise RuntimeError(f'Encoding fix FAILED: "{tc["input"]}" -> "{result}" (expected "{tc["expected"]}")')
