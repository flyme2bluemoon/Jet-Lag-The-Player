import type { TrackerCoordinate } from "@/components/episode/hide-and-seek/types";

// Approximate paths joined from © OpenStreetMap contributors (ODbL, API v0.6).
// Keep the common streets in walking order from the station to the overpass.
const stationExit: TrackerCoordinate[] = [
  [14.72808, 40.67418],
  [14.7277, 40.67411],
  [14.72764, 40.67406],
  [14.72763, 40.67405],
  [14.72749, 40.67412],
  [14.72745, 40.67408],
];

const toLift: TrackerCoordinate[] = [
  [14.72764, 40.67398],
  [14.72798, 40.67379],
  [14.72808, 40.67375],
  [14.72818, 40.67372],
  [14.72834, 40.67365],
  [14.72836, 40.67361],
];

const toCorsoUmberto: TrackerCoordinate[] = [
  [14.72823, 40.6734],
  [14.72816, 40.67337],
  [14.72813, 40.67337],
  [14.7281, 40.67337],
  [14.72806, 40.67336],
  [14.72803, 40.67336],
  [14.72801, 40.67335],
  [14.72798, 40.67334],
  [14.72795, 40.67332],
  [14.72791, 40.6733],
  [14.72795, 40.67326],
  [14.72798, 40.67323],
  [14.72802, 40.67321],
  [14.72807, 40.67302],
  [14.72817, 40.67268],
  [14.72812, 40.67267],
  [14.72815, 40.67265],
  [14.72817, 40.67263],
  [14.72826, 40.67242],
  [14.72839, 40.67205],
  [14.72847, 40.67189],
  [14.72858, 40.67163],
];

const toViaRoma: TrackerCoordinate[] = [
  [14.72869, 40.67157],
  [14.72894, 40.67148],
  [14.72921, 40.67137],
  [14.72971, 40.67119],
  [14.72977, 40.67117],
  [14.72981, 40.67116],
  [14.73014, 40.67113],
  [14.7305, 40.6711],
  [14.73059, 40.67108],
  [14.73075, 40.67105],
  [14.73091, 40.67102],
  [14.73096, 40.67101],
  [14.73101, 40.67103],
  [14.73105, 40.67105],
  [14.73107, 40.67107],
  [14.73111, 40.67111],
  [14.7311, 40.67112],
  [14.73103, 40.67117],
  [14.73091, 40.67125],
];

const toSteps: TrackerCoordinate[] = [
  [14.73099, 40.67129],
  [14.73112, 40.67122],
  [14.73124, 40.67117],
  [14.73134, 40.67113],
  [14.73145, 40.67112],
  [14.73155, 40.67113],
  [14.73173, 40.67115],
  [14.73181, 40.6712],
  [14.73197, 40.67124],
  [14.73198, 40.67128],
  [14.73196, 40.67131],
  [14.73191, 40.67133],
  [14.73176, 40.67132],
  [14.73068, 40.6715],
  [14.73084, 40.67153],
  [14.73112, 40.6715],
];

const toHighway: TrackerCoordinate[] = [
  [14.73114, 40.67161],
  [14.73114, 40.67176],
  [14.73114, 40.67191],
  [14.73113, 40.67203],
  [14.73113, 40.67207],
];

const toCurve: TrackerCoordinate[] = [
  [14.73137, 40.67209],
  [14.73155, 40.67205],
  [14.73221, 40.67193],
  [14.73232, 40.67191],
  [14.73241, 40.67191],
  [14.7325, 40.67192],
];

const toHidingSpot: TrackerCoordinate[] = [
  [14.73258, 40.67195],
  [14.73265, 40.67199],
  [14.73268, 40.67202],
  [14.73272, 40.67207],
  // Bollards at the foot of the steps, then the first few treads under the ramp.
  [14.7327324, 40.6721081],
  [14.73274, 40.67214],
];

export const VIETRI_RETURN = [
  ...stationExit, ...toLift, ...toCorsoUmberto, ...toViaRoma,
  ...toSteps, ...toHighway, ...toCurve, ...toHidingSpot,
].reverse();

// The Seekers initially turn away from town. The turnaround toward Molina
// is estimated from the map graphic and the cut back to the station.
const toJunction: TrackerCoordinate[] = [
  [14.72732, 40.67414],
  [14.7272, 40.6742],
  [14.72709, 40.67425],
  [14.7269, 40.67431],
  [14.72668, 40.67441],
  [14.72643, 40.67461],
  [14.72626, 40.67475],
  [14.72611, 40.67481],
];

const towardMolina: TrackerCoordinate[] = [
  [14.72585, 40.67505],
  [14.72517, 40.6756],
  [14.72472, 40.67599],
  [14.7243, 40.67638],
  [14.72389, 40.67676],
  [14.72349, 40.67715],
];

const toTurnaround: TrackerCoordinate[] = [
  [14.72325, 40.67736],
  [14.72316, 40.67745],
  [14.7231, 40.67756],
  [14.72302, 40.67783],
  [14.72296, 40.6781],
  [14.72279, 40.67884],
];

const detour = [...toJunction, ...towardMolina, ...toTurnaround];
const searchLegs: Record<string, TrackerCoordinate[]> = {
  "Via Roma junction": [...stationExit, ...toJunction],
  "Toward Molina": towardMolina,
  "Molina road (approx.)": toTurnaround,
  "Station lift": [...detour.slice(0, -1).reverse(), stationExit.at(-1)!, ...toLift],
  "Elevated road": toLift.slice(0, -1).reverse(),
  "Back at the lift": toLift.slice(1),
  "Corso Umberto I": toCorsoUmberto,
  "Via Roma": toViaRoma,
  "Via Madonna degli Angeli": toSteps,
  "Highway path": toHighway,
  "Curved wall": toCurve,
  "Vietri sul Mare": toHidingSpot,
};

// Each location event exposes only the walk completed by that shot.
const trails = new Map<string, TrackerCoordinate[]>();
let walked: TrackerCoordinate[] = [];
for (const [location, leg] of Object.entries(searchLegs)) {
  walked = [...walked, ...leg];
  trails.set(location, walked);
}
export const VIETRI_SEARCH: ReadonlyMap<string, readonly TrackerCoordinate[]> = trails;
