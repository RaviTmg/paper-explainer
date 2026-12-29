import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "engine"))
from timed_model import patch, timed_model


class TimedModel(unittest.TestCase):
    def test_patch_is_the_one_tried_on_the_real_model(self):
        self.assertEqual(len(patch()), 92)

    def test_unknown_model_is_left_alone(self):
        with tempfile.TemporaryDirectory() as d:
            model = Path(d) / "kokoro.onnx"
            model.write_bytes(b"another export")
            self.assertEqual(timed_model(Path(d)), model)
            self.assertEqual(model.read_bytes(), b"another export")
            self.assertEqual(len(list(Path(d).iterdir())), 1)


if __name__ == "__main__":
    unittest.main()
