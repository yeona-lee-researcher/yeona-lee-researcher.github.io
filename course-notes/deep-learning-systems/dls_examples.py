"""Three small Deep Learning Systems examples. Run with python3 dls_examples.py.

These examples use synthetic inputs and only the Python standard library.
"""

from math import isclose, sqrt


def convolution():
    """Map two 3 × 3 input channels to four feature maps with stride 1."""
    # A zero border keeps the output width and height unchanged.
    # 가장자리에 0을 한 칸씩 채워 출력의 가로와 세로를 유지합니다.
    image = [
        [[1, 2, 3], [4, 5, 6], [7, 8, 9]],
        [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
    ]
    padded = [
        [[0] * 5] + [[0] + row + [0] for row in channel] + [[0] * 5]
        for channel in image
    ]

    # Each filter spans both channels. Its two kernels select, mix or sum them.
    # 필터 하나가 입력 채널 두 개를 함께 보고 출력 맵 하나를 만듭니다.
    center = [[0, 0, 0], [0, 1, 0], [0, 0, 0]]
    zero = [[0] * 3 for _ in range(3)]
    ones = [[1] * 3 for _ in range(3)]
    filters = [(center, zero), (zero, center), (center, center), (ones, ones)]
    biases = [0, 0, 0, 1]

    def pixel(kernels, bias, row, col):
        return bias + sum(
            channel[row + i][col + j] * kernel[i][j]
            for channel, kernel in zip(padded, kernels)
            for i in range(3)
            for j in range(3)
        )

    maps = [
        [[pixel(kernels, bias, r, c) for c in range(3)] for r in range(3)]
        for kernels, bias in zip(filters, biases)
    ]
    centers = [grid[1][1] for grid in maps]
    assert maps[:2] == image
    assert centers == [5, 1, 6, 55]  # Last filter sums 45 + 9 + 1.
    assert maps[3][0][0] == 17  # Only four positions overlap the image.
    parameters = len(filters) * len(image) * 3 * 3 + len(biases)
    assert parameters == 76
    print(f"Convolution: 2 → 4 channels, {parameters} parameters, centers {centers}")


def graph_convolution():
    """Aggregate three scalar features before any learned transformation."""
    # A—B—C with a self-loop at each node. The row sums are 2, 3 and 2.
    # 각 노드에 자기 연결을 더한 뒤 양쪽 차수의 곱에 제곱근을 씌워 나눕니다.
    neighbors = [[0, 1], [0, 1, 2], [1, 2]]
    degree = [len(row) for row in neighbors]
    values = [1.0, 0.0, 1.0]
    aggregated = [
        sum(values[j] / sqrt(degree[i] * degree[j]) for j in row)
        for i, row in enumerate(neighbors)
    ]
    assert isclose(aggregated[0], 0.5)
    assert isclose(aggregated[1], 2 / sqrt(6))
    assert isclose(aggregated[2], 0.5)
    print(f"Graph convolution: B receives 1/√6 + 0/3 + 1/√6 = {aggregated[1]:.4f}")


def paired_scores():
    """Compare a draft and a revision under the same two judges."""
    # Each pair contains (draft, revision). Hold the judge fixed first.
    # 각 쌍은 초안과 수정본 점수입니다. 같은 채점자 안에서 먼저 비교합니다.
    scores = {"A": (70, 72), "B": (78, 80)}
    mixed = scores["B"][1] - scores["A"][0]
    gains = [revision - draft for draft, revision in scores.values()]
    mean_gain = sum(gains) / len(gains)
    judge_gap = scores["B"][0] - scores["A"][0]
    assert gains == [2, 2]
    assert mixed == judge_gap + mean_gain == 10
    print(f"Scores: mixed comparison {mixed:+d}, paired mean gain {mean_gain:+.1f}")


if __name__ == "__main__":
    convolution()
    graph_convolution()
    paired_scores()
