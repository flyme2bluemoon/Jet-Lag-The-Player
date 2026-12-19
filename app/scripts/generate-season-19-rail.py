"""Run from app with Python 3.10+ and Node 24:
python3 scripts/generate-season-19-rail.py /path/to/N02-24_GML.zip

MLIT National Land Numerical Information, Railway 2024, CC BY 4.0.
https://nlftp.mlit.go.jp/ksj/gml/datalist/KsjTmplt-N02-2024.html
Select railway sections by N02_003, stitch, clip and simplify for the Game Board.
"""
import json
import math
import subprocess
import sys
from collections import defaultdict
from heapq import heappop, heappush
from pathlib import Path
from zipfile import ZipFile

# Directed timeline legs and permitted lines. Keep conventional and high-speed
# services separate even when both serve the same stations.
SERVICES = """
nishi-oyama-station kagoshima-chuo-station 指宿枕崎線
sengan-en-station kagoshima-chuo-station 日豊線 鹿児島線
kagoshima-chuo-station shin-yatsushiro-station 九州新幹線
shin-yatsushiro-station kumamoto-station 鹿児島線
kumamoto-station omuta-station 鹿児島線
omuta-station hakata-station 天神大牟田線 1号線(空港線)
hakata-station kokura-station 鹿児島線
kokura-station mojiko-station 鹿児島線
shimonoseki-station tsuzu-station 山陽線
tsuzu-station hiroshima-station 山陽線
hiroshima-station saijo-station 山陽線
saijo-station kasaoka-station 山陽線
kasaoka-station fukuyama-station 山陽線
fukuyama-station shin-kobe-station 山陽新幹線
sannomiya-station shin-osaka-station 東海道線
minoh-kayano-station shin-osaka-station 南北線 1号線(御堂筋線)
shin-osaka-station kyoto-station 東海道線
kyoto-station gifu-hashima-station 東海道新幹線
gifu-hashima-station shin-yokohama-station 東海道新幹線
shin-yokohama-station kannai-station 横浜線 東海道線 根岸線
kannai-station tokyo-station 根岸線 東海道線
tokyo-station takebashi-station 4号線丸ノ内線 5号線東西線
takebashi-station takadanobaba-station 5号線東西線
takadanobaba-station ikebukuro-station 山手線
ikebukuro-station utsunomiya-station 赤羽線 東北線
utsunomiya-station fukushima-station 東北新幹線
fukushima-station sendai-station 東北線
sendai-station ichinoseki-station 東北線
ichinoseki-station morioka-station 東北線
morioka-station hachinohe-station いわて銀河鉄道線 青い森鉄道線
hachinohe-station shin-hakodate-hokuto-station 東北新幹線 北海道新幹線
shin-hakodate-hokuto-station asahikawa-station 函館線 室蘭線 千歳線
asahikawa-station wakkanai-station 宗谷線
taniyama-station kagoshima-station 指宿枕崎線 鹿児島線
kagoshima-station sengan-en-station 日豊線
sengan-en-station miyazaki-station-area 日豊線
miyazaki-station-area usuki-station 日豊線
yawatahama-station matsuyama-station 予讃線 内子線
matsuyama-city-station-area matsuyama-station 花園線 城南線 大手町線
matsuyama-station okayama-station 予讃線 本四備讃線 宇野線
okayama-station shin-osaka-station 山陽新幹線
shin-osaka-station uzumasa-station 東海道線 山陰線
uzumasa-station saga-arashiyama-station 山陰線
saga-arashiyama-station kyoto-station 山陰線
kyoto-station hieizan-sakamoto-station 東海道線 湖西線
cable-sakamoto-station cable-enryakuji-station 比叡山鉄道線
cable-enryakuji-station cable-sakamoto-station 比叡山鉄道線
hieizan-sakamoto-station tsuruga-station 湖西線 北陸線
tsuruga-station kanazawa-station 北陸新幹線
kanazawa-station toyama-station IRいしかわ鉄道線 あいの風とやま鉄道線
toyama-station tomari-station あいの風とやま鉄道線
tomari-station ichiburi-station あいの風とやま鉄道線
ichiburi-station naoetsu-station 日本海ひすいライン
naoetsu-station niigata-station 信越線
niigata-station amarume-station 白新線 羽越線
kiyokawa-station sakata-station 陸羽西線 羽越線
sakata-station kisakata-station 羽越線
kisakata-station akita-station 羽越線
akita-station shin-aomori-station 奥羽線
shin-aomori-station shin-hakodate-hokuto-station 北海道新幹線
shin-hakodate-hokuto-station sapporo-station 函館線 室蘭線 千歳線
sapporo-station asahikawa-station 函館線
"""

# The Hokuto runs via Tomakomai. The through leg includes a change in Sapporo.
VIA = {
    "shin-hakodate-hokuto-station:sapporo-station": [(141.59679, 42.63963)],
    "shin-hakodate-hokuto-station:asahikawa-station": [
        (141.59679, 42.63963), (141.350801, 43.068569)
    ],
}


def distance(a, b):
    # Approximate metres for ranking nearby vertices and simplifying the line.
    return math.hypot((a[0] - b[0]) * 89000, (a[1] - b[1]) * 111000)


def network(sections, names):
    graph = defaultdict(dict)
    for name in names:
        for points in sections[name]:
            for a, b in zip(points, points[1:]):
                graph[a][b] = graph[b][a] = distance(a, b)

    # Some section ends do not share a vertex across station platforms or
    # operator boundaries. Penalize gaps so continuous track always wins locally.
    ends = [p for p in graph if len(graph[p]) == 1]
    for a in ends:
        for b in graph:
            if a != b and b not in graph[a] and distance(a, b) < 250:
                graph[a][b] = graph[b][a] = distance(a, b) + 1000
    return graph


def snap(graph, anchor):
    # Stations often span one long segment. Start at the closest point on
    # that segment to avoid doubling back from the far end of a platform.
    best = math.inf
    for a in graph:
        for b in graph[a]:
            if a >= b or graph[a][b] >= distance(a, b) + 999:
                continue
            dx, dy = b[0] - a[0], b[1] - a[1]
            t = ((anchor[0] - a[0]) * dx * 89000**2 +
                 (anchor[1] - a[1]) * dy * 111000**2) / distance(a, b)**2
            point = a if t <= 0 else b if t >= 1 else (a[0] + t * dx, a[1] + t * dy)
            gap = distance(point, anchor)
            if gap < best:
                best, vertex, segment = gap, point, (a, b)
    if best > 350:
        raise ValueError(f"Check station location for {anchor}")
    if vertex not in graph:
        for endpoint in segment:
            graph[vertex][endpoint] = graph[endpoint][vertex] = distance(vertex, endpoint)
    return vertex


def trace(graph, start, end):
    queue = [(0, start, None)]
    previous = {}
    while queue:
        cost, point, parent = heappop(queue)
        if point in previous:
            continue
        previous[point] = parent
        if point == end:
            path = []
            while point:
                path.append(point)
                point = previous[point]
            return path[::-1]
        for neighbor, weight in graph[point].items():
            if neighbor not in previous:
                heappush(queue, (cost + weight, neighbor, point))
    raise ValueError(f"Disconnected railway between {start} and {end}")


def simplify(points):
    """Douglas-Peucker with a 15 metre tolerance."""
    a, b = points[0], points[-1]
    dx, dy = (b[0] - a[0]) * 89000, (b[1] - a[1]) * 111000
    length = math.hypot(dx, dy)
    if len(points) <= 2 or not length:
        return points
    error, index = max(
        (abs((p[0] - a[0]) * 89000 * dy - (p[1] - a[1]) * 111000 * dx) / length, i)
        for i, p in enumerate(points)
    )
    if error <= 15:
        return [a, b]
    return simplify(points[:index + 1])[:-1] + simplify(points[index:])


def main():
    with ZipFile(sys.argv[1]) as archive:
        data = json.loads(archive.read("UTF-8/N02-24_RailroadSection.geojson"))
    sections = defaultdict(list)
    for feature in data["features"]:
        sections[feature["properties"]["N02_003"]].append(
            list(map(tuple, feature["geometry"]["coordinates"]))
        )

    places = json.loads(subprocess.check_output([
        "node", "--input-type=module", "-e",
        'import {seasonNineteenPlaces} from "./src/seasons/season-19/timeline-data.ts";'
        'console.log(JSON.stringify(seasonNineteenPlaces));',
    ]))
    routes = {}
    for service in SERVICES.strip().splitlines():
        origin, destination, *names = service.split()
        key = f"{origin}:{destination}"
        graph = network(sections, names)
        start_pin = places[origin]["coordinate"]
        end_pin = places[destination]["coordinate"]
        waypoints = [snap(graph, start_pin), *VIA.get(key, []), snap(graph, end_pin)]
        path = [waypoints[0]]
        for start, end in zip(waypoints, waypoints[1:]):
            path.extend(trace(graph, start, end)[1:])
        shape = [(round(x, 6), round(y, 6)) for x, y in simplify(path)]
        routes[key] = [start_pin, *shape, end_pin]

    output = Path("src/seasons/season-19/rail-routes.json")
    rows = [f'  "{key}": ' + json.dumps(points, separators=(",", ":"))
            for key, points in routes.items()]
    output.write_text("{\n" + ",\n".join(rows) + "\n}\n")


if __name__ == "__main__":
    main()
