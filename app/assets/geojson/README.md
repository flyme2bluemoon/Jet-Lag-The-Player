# GeoJSON provenance

These source notes travel with the stored geometry in addition to the credits
shown in each relevant dashboard footer.

- `canada.geojson`: Canada national boundary from [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/). Natural Earth data is public domain; credit is optional but retained in the UI in good faith.
- `us-states.geojson`: U.S. state boundary geometry shared by Mike Bostock through the [Leaflet choropleth example](https://leafletjs.com/examples/choropleth/). The file also retains the example's unused population-density property; the application does not display or analyze that field.
- `switzerland.geojson`: Switzerland ADM0 boundary from [geoBoundaries](https://www.geoboundaries.org/), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The geometry was converted to compact application GeoJSON and simplified after download.
- `centre-party-cantons.json` and `zurich-canton.json`: canton boundaries derived from © swisstopo, swissBOUNDARIES3D 2020. The files record the source URL and simplification tolerance in their top-level metadata.
- `non-mittelland-regions.json`: Biogeographical regions of Switzerland from the Federal Office for the Environment (FOEN). The file records the exact geo.admin.ch API layer and query in its top-level metadata.
- `italy.geojson`: Italy ADM0 boundary (`ITA-ADM0-42024856`, 2023) from [geoBoundaries](https://www.geoboundaries.org/), sourced from ISTAT and licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Modified after download: enclaves and small islands were removed, and the coastline was simplified to 0.004°, or 0.0004° between 13.85–15.05°E and 40.45–40.95°N, where Episodes 1 and 2 reach street scale. A hiding zone elsewhere on the coast needs the same finer treatment.
- `italy-non-tyrrhenian.json`: approximate exclusion area traced from the [Episode 1 investigation board at 10:06](https://www.youtube.com/watch?v=PKdZJl1kkuY&t=606s). The trace follows the edge of the dark hatching, independent of weather shading. The [close-up at 13:45](https://www.youtube.com/watch?v=PKdZJl1kkuY&t=825s) helps place the curve hidden by the Seekers marker. The curves were aligned to the mainland, Sardinia and Sicily in Web Mercator and sampled as longitude and latitude. The dashboard clips the polygon to `italy.geojson`.

## Season 20 weather

The dashboard sketches broad areas from [Episode 1 at 8:27](https://www.youtube.com/watch?v=PKdZJl1kkuY&t=507s) (humidity), [Episode 1 at 34:07](https://www.youtube.com/watch?v=PKdZJl1kkuY&t=2047s) (wind) and [Episode 2 at 15:22](https://www.youtube.com/watch?v=DAflPPshUA8&t=922s) (temperature). The sketches use overlapping translucent polygons to soften the edges. They never narrow the playable area.

For validation only, we checked [weather data by Open-Meteo](https://open-meteo.com/) from the [Historical Weather API](https://open-meteo.com/en/docs/historical-weather-api) (v1 archive, default best match, [CC BY 4.0](https://open-meteo.com/en/license)). We compared hourly relative humidity at 2 m, wind at 10 m and temperature at 2 m on September 15–16, 2026 with the show. For example, near Vietri sul Mare the September 15 wind estimates at 10:00 and 11:00 UTC were 4.6 and 3.2 mph. Sam reported at least 7 mph around 10:38 UTC. The application contains no Open-Meteo data or derived contours.

## Vietri sul Mare handoff

The Season 20 tracker uses one approximate point for Sam’s catch and the next search start. The curved wall, steps and gate visible at 1:18:49 in Episode 1 and 0:52 in Episode 2 match [steps 318995483](https://www.openstreetmap.org/way/318995483) beside [ramp 93471518](https://www.openstreetmap.org/way/93471518). The point is estimated along the steps uphill of the bollards. The footage supplies no GPS fix. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0, retrieved via OpenStreetMap API v0.6 on 2026-12-26. The walking route joins and rounds mapped segments along Via Madonna degli Angeli and Corso Umberto I, past Ceramica Falcone and through the station lift. Connections between filmed landmarks and the final approach to the platform are approximate.

The Episode 1 search also follows [the junction approach](https://www.openstreetmap.org/way/101546599) and [the road toward Molina](https://www.openstreetmap.org/way/710429322) from the same OpenStreetMap extract. The tracker retraces this detour to the lift and joins the shared walk through town. The turnaround and the extent of the elevated road search are estimates from the footage.
