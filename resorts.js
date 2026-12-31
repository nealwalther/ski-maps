// Resorts on the dashboard. Coordinates are approximate base-area locations.
// dx/dy nudge a map dot (in map units) where neighbours would overlap;
// side is where its label sits.
window.RESORTS = [
  { id: "bohemia", name: "Mount Bohemia", town: "Mohawk", state: "MI", region: "up", lat: 47.39, lon: -88.01, url: "https://www.mtbohemia.com/" },
  { id: "powderhorn", name: "Big Powderhorn", town: "Bessemer", state: "MI", region: "up", lat: 46.50, lon: -90.09, url: "https://bigpowderhorn.net/", dy: -7 },
  { id: "snowriver", name: "Snowriver", town: "Wakefield", state: "MI", region: "up", lat: 46.49, lon: -89.97, url: "https://www.snowriver.com/", dx: 3, dy: 8 },
  { id: "brule", name: "Ski Brule", town: "Iron River", state: "MI", region: "up", lat: 46.03, lon: -88.70, url: "https://www.skibrule.com/" },
  { id: "marquette", name: "Marquette Mountain", town: "Marquette", state: "MI", region: "up", lat: 46.51, lon: -87.42, url: "https://www.marquettemountain.com/" },
  { id: "highlands", name: "The Highlands", town: "Harbor Springs", state: "MI", region: "lp", lat: 45.467, lon: -84.92, url: "https://www.highlandsharborsprings.com/", dx: -8, side: "left" },
  { id: "nubs", name: "Nub's Nob", town: "Harbor Springs", state: "MI", region: "lp", lat: 45.47, lon: -84.90, url: "https://www.nubsnob.com/", dx: 8 },
  { id: "boyne", name: "Boyne Mountain", town: "Boyne Falls", state: "MI", region: "lp", lat: 45.165, lon: -84.93, url: "https://www.boynemountain.com/" },
  { id: "shanty", name: "Shanty Creek", town: "Bellaire", state: "MI", region: "lp", lat: 44.94, lon: -85.20, url: "https://www.shantycreek.com/" },
  { id: "crystal", name: "Crystal Mountain", town: "Thompsonville", state: "MI", region: "lp", lat: 44.52, lon: -85.99, url: "https://www.crystalmountain.com/" },
  { id: "caberfae", name: "Caberfae Peaks", town: "Cadillac", state: "MI", region: "lp", lat: 44.246, lon: -85.72, url: "https://www.caberfaepeaks.com/" },
  { id: "cannonsburg", name: "Cannonsburg", town: "Belmont", state: "MI", region: "lp", lat: 43.06, lon: -85.51, url: "https://www.cannonsburg.com/" },
  { id: "holly", name: "Mt. Holly", town: "Holly", state: "MI", region: "lp", lat: 42.82, lon: -83.55, url: "https://www.skimtholly.com/", side: "left" },
  { id: "bittersweet", name: "Bittersweet", town: "Otsego", state: "MI", region: "lp", lat: 42.47, lon: -85.65, url: "https://www.skibittersweet.com/" },
  { id: "swiss", name: "Swiss Valley", town: "Jones", state: "MI", region: "lp", lat: 41.93, lon: -85.83, url: "https://www.skiswissvalley.com/" },
  { id: "perfect", name: "Perfect North", town: "Lawrenceburg", state: "IN", region: "in", lat: 39.15, lon: -84.885, url: "https://www.perfectnorth.com/", side: "left" },
  { id: "paoli", name: "Paoli Peaks", town: "Paoli", state: "IN", region: "in", lat: 38.555, lon: -86.51, url: "https://www.paolipeaks.com/" }
];
