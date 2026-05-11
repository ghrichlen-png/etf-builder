from typing import List


def normalize_weights(holdings: list) -> List[float]:
    """Return normalized weights that sum to 100, preserving relative proportions."""
    total = sum(h.weight for h in holdings)
    if not holdings:
        return []
    if total == 0:
        equal = round(100.0 / len(holdings), 4)
        weights = [equal] * len(holdings)
    else:
        weights = [round(h.weight / total * 100, 4) for h in holdings]
    # Fix floating-point drift so the sum is exactly 100
    diff = round(100.0 - sum(weights), 4)
    weights[0] = round(weights[0] + diff, 4)
    return weights


def equal_weight(n: int) -> List[float]:
    """Return equal weights for n holdings."""
    if n == 0:
        return []
    w = round(100.0 / n, 4)
    weights = [w] * n
    diff = round(100.0 - sum(weights), 4)
    weights[0] = round(weights[0] + diff, 4)
    return weights
