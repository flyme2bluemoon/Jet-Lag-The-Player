# GeoJSON provenance

These source notes travel with the stored geometry in addition to the credits
shown in each relevant dashboard footer.

- `canada.geojson`: Canada national boundary from [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/). Natural Earth data is public domain; credit is optional but retained in the UI in good faith.
- `us-states.geojson`: U.S. state boundary geometry shared by Mike Bostock through the [Leaflet choropleth example](https://leafletjs.com/examples/choropleth/). The file also retains the example's unused population-density property; the application does not display or analyze that field.
- `switzerland.geojson`: Switzerland ADM0 boundary from [geoBoundaries](https://www.geoboundaries.org/), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The geometry was converted to compact application GeoJSON and simplified after download.
- `centre-party-cantons.json` and `zurich-canton.json`: canton boundaries derived from © swisstopo, swissBOUNDARIES3D 2020. The files record the source URL and simplification tolerance in their top-level metadata.
- `non-mittelland-regions.json`: Biogeographical regions of Switzerland from the Federal Office for the Environment (FOEN). The file records the exact geo.admin.ch API layer and query in its top-level metadata.
- `italy.geojson`: Italy ADM0 boundary (`ITA-ADM0-42024856`, 2023) from [geoBoundaries](https://www.geoboundaries.org/), sourced from ISTAT and licensed under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Modified after download: enclaves and small islands were removed, and the coastline was simplified to 0.004°, or 0.0004° between 13.85–15.05°E and 40.45–40.95°N, where Episodes 1 and 2 reach street scale. A hiding zone elsewhere on the coast needs the same finer treatment.
- `italy-non-tyrrhenian.json`: derived from `italy.geojson`. It covers the points whose nearest Italian coast is certainly not on the Tyrrhenian Sea, using the International Hydrographic Organization's sea limits. The Strait of Messina is treated as Tyrrhenian because its classification is disputed, so nothing nearest to it is eliminated.
