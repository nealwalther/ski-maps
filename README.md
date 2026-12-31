# Ski Maps

Unofficial 3D maps and conditions for five ski areas: Nub's Nob, Boyne Mountain, The Highlands and Crystal Mountain in Michigan, and Perfect North in Indiana. Each page shows open runs and lifts, open miles, snowfall and a daily trend.

Always go by the resort's own report and trail map when you ski.

## Files

- `index.html`: the whole site
- `data.json`: the latest reports and daily counts, which the page reads
- `three.min.js`: the three.js library (MIT license) that draws the 3D maps
- `tools/build_data.py`: writes `data.json`

## Sources

- Open runs and lifts: each resort's own report
- Snowfall: OnTheSnow
- Terrain and aerial photos: U.S. Geological Survey
- Run and lift paths: © OpenStreetMap contributors, viewed on OpenSnowMap.org

## Resort overview

`overview/index.html` is a separate page: a two-state map of 17 resorts with current weather, natural snow on the ground and a 7-day snowfall forecast. It loads live from [Open-Meteo](https://open-meteo.com/) in the browser and doesn't use `data.json`. Its numbers are weather-model estimates, not resort reports.

To change its list of resorts, edit `overview/resorts.js`. The state outlines in `overview/map-data.js` come from [us-atlas](https://github.com/topojson/us-atlas), through `overview/tools/build-map.js`.
