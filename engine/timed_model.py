"""Makes the voice model report how long each sound lasts, without changing its voice.

The model works these times out but keeps them to itself. A model file is a protobuf
message, where a repeated "graph" is merged into the first one, so adding a few bytes at
the end is enough to give it one more output. kokoro-onnx looks for the name "duration".
"""

import hashlib
import shutil

# The kokoro-v1.0.onnx that setup downloads. Another export may use other names inside.
SHA256 = "7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5"
SOURCE = b"/encoder/Gather_output_0"  # whole frames per sound
INT64 = 7


def _field(number, data):
    def varint(x):
        out = bytearray()
        while x > 127:
            out.append(x & 127 | 128)
            x >>= 7
        return bytes([*out, x])

    return varint(number << 3 | 2) + varint(len(data)) + data


def patch():
    node = _field(1, SOURCE) + _field(2, b"duration") + _field(3, b"word_times") + _field(4, b"Identity")
    shape = _field(2, _field(1, _field(2, b"tokens")))
    output = _field(1, b"duration") + _field(2, _field(1, bytes([8, INT64]) + shape))
    return _field(7, _field(1, node) + _field(12, output))


def timed_model(models):
    """Path of the model to use: a copy that reports times, or the original if it is not the known file."""
    original, timed = models / "kokoro.onnx", models / "kokoro-timed.onnx"
    if timed.exists():
        return timed
    sha = hashlib.sha256()
    with open(original, "rb") as f:
        while block := f.read(1 << 20):
            sha.update(block)
    if sha.hexdigest() != SHA256:
        return original
    part = models / "kokoro-timed.onnx.part"
    shutil.copyfile(original, part)
    with open(part, "ab") as f:
        f.write(patch())
    part.rename(timed)
    return timed
