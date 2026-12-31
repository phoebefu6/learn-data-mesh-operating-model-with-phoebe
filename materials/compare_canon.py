"""Compare the Python and the node numbers by value.

    python3 materials/compare_canon.py python.json node.json [--plant]

Text, true/false and whole numbers must match exactly, other numbers to one part in a billion.
--plant raises one answer time by 0.1 percent: the script must then fail.
"""
import json
import sys


def walk(a, b, path, bad, n):
    if isinstance(a, dict) and isinstance(b, dict):
        for k in sorted(set(a) | set(b)):
            if k in a and k in b:
                walk(a[k], b[k], f"{path}.{k}", bad, n)
            else:
                bad.append(f"{path}.{k}: only on one side")
    elif isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b):
            bad.append(f"{path}: lengths {len(a)} and {len(b)}")
        for i, (x, y) in enumerate(zip(a, b)):
            walk(x, y, f"{path}[{i}]", bad, n)
    else:
        n[0] += 1
        numbers = all(isinstance(x, (int, float)) and not isinstance(x, bool) for x in (a, b))
        if (abs(a - b) > 1e-9 * max(1, abs(a), abs(b))) if numbers else a != b:
            bad.append(f"{path}: {a} and {b}")


py, js = (json.load(open(p)) for p in sys.argv[1:3])
if "--plant" in sys.argv:
    py["presets"]["central"]["total"] *= 1.001
bad, n = [], [0]
walk(py, js, "", bad, n)
print(f"compared {n[0]} values, {len(bad)} mismatches")
print("\n".join("  " + x for x in bad[:20]))
sys.exit(1 if bad else 0)
