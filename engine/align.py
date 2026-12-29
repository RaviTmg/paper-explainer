"""Finds when each written word starts, from the phoneme times the voice model reports."""

MARKS = "ˈˌ"  # stress marks sit in front of the sound they belong to


def _sounds(phonemes):
    """[(sound, opens a word, index of its first character)], without spaces and punctuation."""
    out, first, opens = [], None, True
    for i, c in enumerate(phonemes):
        if c in MARKS:
            first = i if first is None else first
        elif c.isalpha():
            out.append((c, opens, i if first is None else first))
            first, opens = None, False
        elif c.isspace():
            first, opens = None, True
    return out


def word_starts(words, spoken, phonemize):
    """Start time of every word, or None if the times are missing or do not fit the text.

    spoken is [(phoneme, start)] for the whole line. The voice can run words together
    ("of a") or say one as several ("2024"), so counting spaces is not enough. Instead,
    each word is turned into phonemes on its own and lined up with what was spoken.
    """
    heard = _sounds("".join(p for p, _ in spoken))
    want, first = [], []
    for w in words:
        first.append(len(want))
        want += [(c, i == 0) for i, (c, _, _) in enumerate(_sounds(phonemize(w)))]
    if not heard or not want:
        return None

    # Edit distance, with a small extra cost when a word start meets the middle of a spoken word
    n, m = len(want), len(heard)
    cost = [[i + j if not i or not j else 0 for j in range(m + 1)] for i in range(n + 1)]

    def pair(i, j):
        (c, a), (d, b, _) = want[i - 1], heard[j - 1]
        return cost[i - 1][j - 1] + (c != d) + 0.5 * (a != b)

    for i in range(1, n + 1):
        for j in range(1, m + 1):
            cost[i][j] = min(pair(i, j), cost[i - 1][j] + 1, cost[i][j - 1] + 1)
    if cost[n][m] > 0.6 * max(n, m):
        return None

    at, i, j = [m - 1] * (n + 1), n, m  # at[i]: the heard sound that wanted sound i lines up with
    while i:
        if j and cost[i][j] == pair(i, j):
            i, j = i - 1, j - 1
            at[i] = j
        elif j and cost[i][j] == cost[i][j - 1] + 1:
            j -= 1
        else:
            i -= 1
            at[i] = min(j, m - 1)
    return [spoken[heard[at[k]][2]][1] for k in first]
