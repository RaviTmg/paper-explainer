import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "engine"))
from align import word_starts

ALONE = {"Think": "θˈɪŋk", "of": "ʌv", "a": "ɐ", "door.": "dˈoːɹ.", "In": "ɪn", "2024,": "twˈɛnti twˈɛnti fˈoːɹ,",
         "you": "juː", "won.": "wˈʌn.", "-": ""}  # fmt: skip


def starts(text, phonemes):
    """Every phoneme lasts one second, so a start time is a position in the phonemes."""
    return word_starts(text.split(" "), [(p, i) for i, p in enumerate(phonemes)], ALONE.__getitem__)


class WordStarts(unittest.TestCase):
    def test_one_group_per_word(self):
        self.assertEqual(starts("Think of a door.", "θˈɪŋk ʌv ɐ dˈoːɹ."), [0, 6, 9, 11])

    def test_words_run_together(self):
        self.assertEqual(starts("Think of a door.", "θˈɪŋk əvə dˈoːɹ."), [0, 6, 8, 10])

    def test_one_word_said_as_several(self):
        self.assertEqual(starts("In 2024, you won.", "ɪn twˈɛnti twˈɛnti fˈoːɹ, juː wˈʌn."), [0, 3, 26, 30])

    def test_silent_word_takes_the_next_start(self):
        self.assertEqual(starts("you - won.", "juː wˈʌn."), [0, 4, 4])

    def test_starts_on_the_stress_mark(self):
        self.assertEqual(starts("a door.", "ɐ ˈdoːɹ."), [0, 2])

    def test_gives_up(self):
        self.assertIsNone(starts("Think of", ""))
        self.assertIsNone(starts("Think of a door.", "zzzzzzzzzzzzzz"))


if __name__ == "__main__":
    unittest.main()
