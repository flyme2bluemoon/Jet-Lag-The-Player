# Season 19 travel routes

[OpenStreetMap contributors](https://www.openstreetmap.org/copyright) © 2026,
[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Directions retrieved
18 December 2026 from [OSRM on openstreetmap.de](https://routing.openstreetmap.de/).
The routing service did not specify a map snapshot version.

The static JSON uses directed keys of the form `mode:from:to`. Each value is
a longitude/latitude line, with the timeline place coordinates appended at
either end where routing snapped to a nearby street. Consecutive duplicates
are removed. These are estimated paths between on-screen locations. The show
doesn't establish every turn, and bus shapes use road directions.

To refresh a leg, request `/routed-{profile}/route/v1/driving/{coordinates}?overview=full&geometries=geojson`
with semicolon-separated longitude,latitude pairs. Use the foot profile for
walking and car for taxis and buses. Store the first route's geometry with
the pin adjustments above. Check these exceptions before replacing a path.

- Episode 2 uses the Usuki–Yawatahama ferry. Route via the bay at
  131.96,33.20 with `snapping=any&steps=true` and keep only ferry steps.
  An unconstrained car route uses Saganoseki. The Usuki pin is the berth.
- Episode 3's outbound Koraku-en trip includes the walk from the bus stop
  into the garden. Join the bus approach to the reverse of the garden walk.
- Episode 6's Suganuma taxi and bus follow the highway corridor shown on
  the map around 17:46 and 40:19. Use the Hokuriku and Tokai-Hokuriku
  expressways via Oyabe-Tonami Junction and Gokayama IC.
- Episode 7's walk from Samidare Weir to Kiyokawa uses the nearby road
  alignment as an approximation. The foot profile took a 33 km detour.
  Pedestrian access along the entire road is unconfirmed.
