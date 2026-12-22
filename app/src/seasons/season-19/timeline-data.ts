import type { seasonNineteen } from "@/data/season-19";
import type { EpisodeTimestamp } from "@/lib/timestamps";

type ReleasedSeasonNineteenEpisode = Extract<
  (typeof seasonNineteen.episodes)[number],
  { slug: string }
>;

export type SeasonNineteenEpisodeSlug = ReleasedSeasonNineteenEpisode["slug"];
export type SeasonNineteenTimestamp = EpisodeTimestamp<SeasonNineteenEpisodeSlug>;
export type SeasonNineteenTeamId = "sam-ben" | "adam-tom";

export type SeasonNineteenCoordinate = readonly [longitude: number, latitude: number];

export type SeasonNineteenPlace = {
  id: string;
  name: string;
  /** Compact map label; defaults to `name` when omitted. */
  label?: string;
  prefecture: string;
  /** MapLibre `[longitude, latitude]` used by the Game Board tracker. */
  coordinate: SeasonNineteenCoordinate;
};

export type SeasonNineteenPlaceId = keyof typeof seasonNineteenPlaces;

export type TransitMode = "train" | "shinkansen" | "bus" | "taxi" | "walking" | "ferry";

export type SeasonNineteenTeamLocationEvent = SeasonNineteenTimestamp &
  (
    | {
        kind: "stationary";
        place: SeasonNineteenPlaceId;
      }
    | {
        kind: "in-transit";
        mode: TransitMode;
        from: SeasonNineteenPlaceId;
        to: SeasonNineteenPlaceId;
        onward?: { mode: TransitMode; to: SeasonNineteenPlaceId; showTransfer: boolean };
        /** On-screen border crossings, including intermediate prefectures, in order. */
        prefectureEntries?: readonly (SeasonNineteenTimestamp & { prefecture: string })[];
      }
  );

export type SeasonNineteenChallengeId = keyof typeof seasonNineteenChallenges;

export type SeasonNineteenChallenge = {
  id: string;
  title: string;
  description: string;
  cardPulls: number;
};

export type SeasonNineteenChallengeEvent = SeasonNineteenTimestamp &
  (
    | {
        kind: "revealed" | "removed";
        challenge: SeasonNineteenChallengeId;
      }
    | {
        kind: "attempt-started";
        attempt: string;
        team: SeasonNineteenTeamId;
        challenge: SeasonNineteenChallengeId;
      }
    | {
        kind: "attempt-ended";
        attempt: string;
        team: SeasonNineteenTeamId;
        challenge: SeasonNineteenChallengeId;
        outcome: "abandoned" | "failed" | "unavailable" | "completed";
      }
    | {
        kind: "completed";
        team: SeasonNineteenTeamId;
        challenge: SeasonNineteenChallengeId;
      }
  );

export type SeasonNineteenPrefectureUnlock = SeasonNineteenTimestamp & {
  team: SeasonNineteenTeamId;
  prefecture: string;
} & (
  | { challenge: SeasonNineteenChallengeId; card?: "curse-magic-mirror" }
  | {
      card: Extract<SeasonNineteenRewardCardId, `unlock-${string}`>;
      challenge?: never;
    }
);

export type SeasonNineteenRewardCardId = keyof typeof seasonNineteenRewardCards;

export type SeasonNineteenRewardCard = {
  id: string;
  title: string;
  description?: string;
};

/** `discarded` removes a card from the hand without playing it. */
export type SeasonNineteenHandEvent = SeasonNineteenTimestamp & {
  kind: "kept" | "used" | "discarded";
  team: SeasonNineteenTeamId;
  card: SeasonNineteenRewardCardId;
};

const timestampIn =
  (episode: SeasonNineteenEpisodeSlug) =>
  (at: number): SeasonNineteenTimestamp => ({ episode, at });

const episodeOne = timestampIn("episode-1");
const episodeTwo = timestampIn("episode-2");
const episodeThree = timestampIn("episode-3");
const episodeFour = timestampIn("episode-4");
const episodeFive = timestampIn("episode-5");
const episodeSix = timestampIn("episode-6");
const episodeSeven = timestampIn("episode-7");
const finale = timestampIn("finale");

/** Places explicitly shown or named in the extracted episodes. */
export const seasonNineteenPlaces = {
  "nishi-oyama-station": {
    id: "nishi-oyama-station",
    name: "Nishi-Ōyama Station",
    label: "Nishi-Ōyama",
    prefecture: "Kagoshima",
    coordinate: [130.57646, 31.1903],
  },
  "kagoshima-chuo-station": {
    id: "kagoshima-chuo-station",
    name: "Kagoshima-Chūō Station",
    label: "Kagoshima-Chūō",
    prefecture: "Kagoshima",
    coordinate: [130.5435, 31.58466],
  },
  "kagoshima-station": {
    id: "kagoshima-station",
    name: "Kagoshima Station",
    label: "Kagoshima",
    prefecture: "Kagoshima",
    coordinate: [130.56451, 31.60232],
  },
  "sengan-en": {
    id: "sengan-en",
    name: "Kagoshima Cultural Experience",
    prefecture: "Kagoshima",
    coordinate: [130.57663, 31.61662],
  },
  "sengan-en-station": {
    id: "sengan-en-station",
    name: "Sengan-en Station",
    label: "Sengan-en",
    prefecture: "Kagoshima",
    // Transit point beside Sengan-en / Iso Beach used between walking and train legs.
    coordinate: [130.5755, 31.6145],
  },
  "shin-yatsushiro-station": {
    id: "shin-yatsushiro-station",
    name: "Shin-Yatsushiro Station",
    label: "Shin-Yatsushiro",
    prefecture: "Kumamoto",
    coordinate: [130.63484, 32.51804],
  },
  "kumamoto-station": {
    id: "kumamoto-station",
    name: "Kumamoto Station",
    label: "Kumamoto",
    prefecture: "Kumamoto",
    coordinate: [130.6897, 32.78968],
  },
  "round-1-stadium": {
    id: "round-1-stadium",
    name: "Round 1 Stadium",
    prefecture: "Kumamoto",
    coordinate: [130.67753, 32.78505],
  },
  "meteo-super-dome": {
    id: "meteo-super-dome",
    name: "Meteo Super Dome",
    prefecture: "Kagoshima",
    coordinate: [130.52805, 31.51681],
  },
  "taniyama-station": {
    id: "taniyama-station",
    name: "Taniyama Station",
    label: "Taniyama",
    prefecture: "Kagoshima",
    coordinate: [130.51908, 31.52673],
  },
  "iso-beach": {
    id: "iso-beach",
    name: "Iso Beach",
    prefecture: "Kagoshima",
    coordinate: [130.57532, 31.6141],
  },
  "omuta-station": {
    id: "omuta-station",
    name: "Ōmuta Station",
    label: "Ōmuta",
    prefecture: "Fukuoka",
    coordinate: [130.4451, 33.02939],
  },
  "hakata-station": {
    id: "hakata-station",
    name: "Hakata Station",
    label: "Hakata",
    prefecture: "Fukuoka",
    coordinate: [130.4199, 33.59004],
  },
  "kokura-station": {
    id: "kokura-station",
    name: "Kokura Station",
    label: "Kokura",
    prefecture: "Fukuoka",
    coordinate: [130.8831, 33.887],
  },
  "miyazaki-station-area": {
    id: "miyazaki-station-area",
    name: "Miyazaki Station",
    label: "Miyazaki",
    prefecture: "Miyazaki",
    coordinate: [131.43195, 31.91575],
  },
  "miyazaki-shrine": {
    id: "miyazaki-shrine",
    name: "Miyazaki Shrine",
    prefecture: "Miyazaki",
    coordinate: [131.43049, 31.93844],
  },
  "mojiko-station": {
    id: "mojiko-station",
    name: "Mojikō Station",
    label: "Mojikō",
    prefecture: "Fukuoka",
    coordinate: [130.9614754, 33.9451155],
  },
  "kanmon-bridge": {
    id: "kanmon-bridge",
    name: "Kanmon Bridge (Moji side)",
    prefecture: "Fukuoka",
    coordinate: [130.9622895, 33.9606598],
  },
  "kanmon-tunnel-shimonoseki-exit": {
    id: "kanmon-tunnel-shimonoseki-exit",
    name: "Kanmon Tunnel / Shimonoseki-side bus stop",
    prefecture: "Yamaguchi",
    coordinate: [130.956144, 33.9655078],
  },
  "shimonoseki-station": {
    id: "shimonoseki-station",
    name: "Shimonoseki Station",
    label: "Shimonoseki",
    prefecture: "Yamaguchi",
    coordinate: [130.9217895, 33.9493851],
  },
  "usuki-station": {
    id: "usuki-station",
    name: "Usuki Station",
    label: "Usuki",
    prefecture: "Oita",
    coordinate: [131.807899, 33.1186021],
  },
  "usuki-port": {
    id: "usuki-port",
    name: "Usuki Port",
    prefecture: "Oita",
    coordinate: [131.816831, 33.123195],
  },
  "yawatahama-port": {
    id: "yawatahama-port",
    name: "Yawatahama Port",
    prefecture: "Ehime",
    coordinate: [132.4163796, 33.4589111],
  },
  "yawatahama-station": {
    id: "yawatahama-station",
    name: "Yawatahama Station",
    label: "Yawatahama",
    prefecture: "Ehime",
    coordinate: [132.4359747, 33.4581242],
  },
  "tsuzu-station": {
    id: "tsuzu-station",
    name: "Tsuzu Station",
    label: "Tsuzu",
    prefecture: "Yamaguchi",
    coordinate: [132.2049813, 34.0681847],
  },
  "tsuzu-fishing-supply-store": {
    id: "tsuzu-fishing-supply-store",
    name: "Kameya fishing-supply store in Tsuzu",
    prefecture: "Yamaguchi",
    coordinate: [132.2084845, 34.072119],
  },
  "tsuzu-beach": {
    id: "tsuzu-beach",
    name: "Tsuzu beach / river mouth",
    prefecture: "Yamaguchi",
    coordinate: [132.2087698, 34.076732],
  },
  "sakura-ido": {
    id: "sakura-ido",
    name: "Sakura Ido",
    prefecture: "Yamaguchi",
    coordinate: [132.2040392, 34.0729586],
  },
  "hiroshima-station": {
    id: "hiroshima-station",
    name: "Hiroshima Station",
    label: "Hiroshima",
    prefecture: "Hiroshima",
    coordinate: [132.4755766, 34.3978256],
  },
  "hiroshima-cat-cafe": {
    id: "hiroshima-cat-cafe",
    name: "Cat café near Hiroshima Station",
    prefecture: "Hiroshima",
    coordinate: [132.4748826, 34.3973182],
  },
  "matsuyama-station": {
    id: "matsuyama-station",
    name: "Matsuyama Station",
    label: "Matsuyama",
    prefecture: "Ehime",
    coordinate: [132.750762, 33.8397822],
  },
  "matsuyama-fishing-harbor": {
    id: "matsuyama-fishing-harbor",
    name: "Matsuyama fishing harbor",
    prefecture: "Ehime",
    coordinate: [132.70459, 33.837799],
  },
  "matsuyama-fishing-supply-store": {
    id: "matsuyama-fishing-supply-store",
    name: "Matsuyama fishing-supply store",
    prefecture: "Ehime",
    coordinate: [132.7424156, 33.815009],
  },
  "matsuyama-fishing-shore": {
    id: "matsuyama-fishing-shore",
    name: "Matsuyama fishing waterfront",
    prefecture: "Ehime",
    coordinate: [132.6965449, 33.850839],
  },
  "saijo-station": {
    id: "saijo-station",
    name: "Saijō Station",
    label: "Saijō",
    prefecture: "Hiroshima",
    coordinate: [132.7436714, 34.4313263],
  },
  "matsuyama-city-station-area": {
    id: "matsuyama-city-station-area",
    name: "Matsuyama City Station area",
    label: "Matsuyama City",
    prefecture: "Ehime",
    coordinate: [132.7636738, 33.8362664],
  },
  "kasaoka-station": {
    id: "kasaoka-station",
    name: "Kasaoka Station",
    label: "Kasaoka",
    prefecture: "Okayama",
    coordinate: [133.5047114, 34.5047232],
  },
  "kasaoka-dinosaur-park-coast": {
    id: "kasaoka-dinosaur-park-coast",
    name: "Kasaoka Dinosaur Park / Horseshoe Crab Museum coastline",
    prefecture: "Okayama",
    coordinate: [133.5213699, 34.4774642],
  },
  "fukuyama-station": {
    id: "fukuyama-station",
    name: "Fukuyama Station",
    label: "Fukuyama",
    prefecture: "Hiroshima",
    coordinate: [133.3618898, 34.4892799],
  },
  "okayama-station": {
    id: "okayama-station",
    name: "Okayama Station",
    label: "Okayama",
    prefecture: "Okayama",
    coordinate: [133.917825, 34.6654089],
  },
  "koraku-en": {
    id: "koraku-en",
    name: "Kōraku-en",
    prefecture: "Okayama",
    coordinate: [133.9373948, 34.66633],
  },
  "koraku-en-bus-stop": {
    id: "koraku-en-bus-stop",
    name: "Kōraku-en bus stop",
    prefecture: "Okayama",
    coordinate: [133.93382, 34.66984],
  },
  "shin-kobe-station": {
    id: "shin-kobe-station",
    name: "Shin-Kōbe Station",
    label: "Shin-Kōbe",
    prefecture: "Hyogo",
    coordinate: [135.1958713, 34.7061386],
  },
  "kobe-nunobiki-ropeway": {
    id: "kobe-nunobiki-ropeway",
    name: "Kōbe Nunobiki Herb Gardens & Ropeway",
    prefecture: "Hyogo",
    coordinate: [135.1948851, 34.7038416],
  },
  "sannomiya-station": {
    id: "sannomiya-station",
    name: "Sannomiya Station",
    label: "Sannomiya",
    prefecture: "Hyogo",
    coordinate: [135.1954173, 34.6933747],
  },
  "shin-osaka-station": {
    id: "shin-osaka-station",
    name: "Shin-Ōsaka Station",
    label: "Shin-Ōsaka",
    prefecture: "Osaka",
    coordinate: [135.5018726, 34.7340782],
  },
  "japanese-farmhouses-museum-parking": {
    id: "japanese-farmhouses-museum-parking",
    name: "Open Air Museum of Old Japanese Farm Houses / parking area",
    prefecture: "Osaka",
    coordinate: [135.4878429, 34.7803793],
  },
  "japanese-farmhouses-museum-house": {
    id: "japanese-farmhouses-museum-house",
    name: "Gassho-zukuri house at the Open Air Museum of Old Japanese Farm Houses",
    prefecture: "Osaka",
    coordinate: [135.4885791, 34.7787771],
  },
  "minoh-qs-mall": {
    id: "minoh-qs-mall",
    name: "Minoh Q's Mall",
    label: "Minoh Q's Mall",
    prefecture: "Osaka",
    coordinate: [135.48965, 34.83269],
  },
  "minoh-kaiten-sushi": {
    id: "minoh-kaiten-sushi",
    name: "Daiki-Suisan Kaitenzushi Minoh",
    label: "Daiki-Suisan Minoh",
    prefecture: "Osaka",
    coordinate: [135.48821, 34.82857],
  },
  "minoh-kayano-station": {
    id: "minoh-kayano-station",
    name: "Minoh-kayano Station",
    label: "Minoh-kayano",
    prefecture: "Osaka",
    coordinate: [135.48907, 34.83105],
  },
  "uzumasa-station": {
    id: "uzumasa-station",
    name: "Uzumasa Station",
    label: "Uzumasa",
    prefecture: "Kyoto",
    coordinate: [135.700625, 35.016955],
  },
  "saga-arashiyama-station": {
    id: "saga-arashiyama-station",
    name: "Saga-Arashiyama Station",
    label: "Saga-Arashiyama",
    prefecture: "Kyoto",
    coordinate: [135.68099, 35.02066],
  },
  "arashiyama-bamboo-grove": {
    id: "arashiyama-bamboo-grove",
    name: "Arashiyama Bamboo Grove",
    label: "Bamboo Grove",
    prefecture: "Kyoto",
    // Approximate: west end of the bamboo path.
    coordinate: [135.67053, 35.01704],
  },
  "shugakuin-imperial-villa-fields": {
    id: "shugakuin-imperial-villa-fields",
    name: "Rice fields at Shugakuin Imperial Villa",
    label: "Shugakuin Fields",
    prefecture: "Kyoto",
    // Approximate: the villa grounds containing the fields.
    coordinate: [135.80153, 35.05369],
  },
  "kyoto-station": {
    id: "kyoto-station",
    name: "Kyoto Station",
    label: "Kyoto",
    prefecture: "Kyoto",
    coordinate: [135.76006, 34.98619],
  },
  "hieizan-sakamoto-station": {
    id: "hieizan-sakamoto-station",
    name: "Hieizan-Sakamoto Station",
    label: "Hieizan-Sakamoto",
    prefecture: "Shiga",
    coordinate: [135.8782, 35.0704],
  },
  "gifu-hashima-station": {
    id: "gifu-hashima-station",
    name: "Gifu-Hashima Station",
    label: "Gifu-Hashima",
    prefecture: "Gifu",
    coordinate: [136.68556, 35.31583],
  },
  "cable-sakamoto-station": {
    id: "cable-sakamoto-station",
    name: "Cable Sakamoto Station",
    label: "Cable Sakamoto",
    prefecture: "Shiga",
    coordinate: [135.863953, 35.06966],
  },
  "cable-enryakuji-station": {
    id: "cable-enryakuji-station",
    name: "Cable Enryakuji Station",
    label: "Cable Enryakuji",
    prefecture: "Shiga",
    coordinate: [135.843887, 35.066536],
  },
  "enryaku-ji-temple": {
    id: "enryaku-ji-temple",
    name: "Enryaku-ji Temple",
    label: "Enryaku-ji",
    prefecture: "Shiga",
    coordinate: [135.8409, 35.07049],
  },
  "kiso-river-shinkansen-bridge": {
    id: "kiso-river-shinkansen-bridge",
    name: "Kiso River Shinkansen Bridge",
    label: "Kiso River bridge",
    prefecture: "Gifu",
    // Approximate photo location at the mapped Gifu-side end of the bridge.
    coordinate: [136.7197, 35.2973],
  },
  "inuyama-castle": {
    id: "inuyama-castle",
    name: "Inuyama Castle",
    label: "Inuyama Castle",
    prefecture: "Aichi",
    // The keep's coordinate also represents the nearby visitor drop-off.
    coordinate: [136.9393, 35.38832],
  },
  "tsuruga-station": {
    id: "tsuruga-station",
    name: "Tsuruga Station",
    label: "Tsuruga",
    prefecture: "Fukui",
    coordinate: [136.0763, 35.64512],
  },
  "kanazawa-station": {
    id: "kanazawa-station",
    name: "Kanazawa Station",
    label: "Kanazawa",
    prefecture: "Ishikawa",
    coordinate: [136.647762, 36.578269],
  },
  "shin-yokohama-station": {
    id: "shin-yokohama-station",
    name: "Shin-Yokohama Station",
    label: "Shin-Yokohama",
    prefecture: "Kanagawa",
    coordinate: [139.617195, 35.506983],
  },
  "kannai-station": {
    id: "kannai-station",
    name: "Kannai Station",
    label: "Kannai",
    prefecture: "Kanagawa",
    coordinate: [139.63722, 35.44333],
  },
  "yokohama-stadium": {
    id: "yokohama-stadium",
    name: "Yokohama Stadium",
    label: "Yokohama Stadium",
    prefecture: "Kanagawa",
    coordinate: [139.6401, 35.4434278],
  },
  "tokyo-station": {
    id: "tokyo-station",
    name: "Tokyo Station",
    label: "Tokyo",
    prefecture: "Tokyo",
    coordinate: [139.76694, 35.68083],
  },
  "takebashi-station": {
    id: "takebashi-station",
    name: "Takebashi Station",
    label: "Takebashi",
    prefecture: "Tokyo",
    coordinate: [139.756823, 35.690707],
  },
  "imperial-palace-east-gardens": {
    id: "imperial-palace-east-gardens",
    name: "Imperial Palace East Gardens",
    label: "East Gardens",
    prefecture: "Tokyo",
    // Approximate gardens point. The exact bamboo grove is uncertain.
    coordinate: [139.75688, 35.68717],
  },
  "takadanobaba-station": {
    id: "takadanobaba-station",
    name: "Takadanobaba Station",
    label: "Takadanobaba",
    prefecture: "Tokyo",
    coordinate: [139.70389, 35.71278],
  },
  "ikebukuro-station": {
    id: "ikebukuro-station",
    name: "Ikebukuro Station",
    label: "Ikebukuro",
    prefecture: "Tokyo",
    coordinate: [139.71139, 35.73028],
  },
  "kenroku-en-garden": {
    id: "kenroku-en-garden",
    name: "Kenroku-en Garden",
    label: "Kenroku-en",
    prefecture: "Ishikawa",
    coordinate: [136.6625, 36.561944],
  },
  "suganuma-gassho-zukuri-village": {
    id: "suganuma-gassho-zukuri-village",
    name: "Suganuma Gassho-zukuri Village",
    label: "Suganuma",
    prefecture: "Toyama",
    // Approximate village center within the UNESCO property boundary.
    coordinate: [136.8866, 36.4044],
  },
  "gokayama-suganuma-bus-stop": {
    id: "gokayama-suganuma-bus-stop",
    name: "Gokayama Suganuma Bus Stop",
    label: "Gokayama Suganuma",
    prefecture: "Toyama",
    // Approximate roadside stop from the operator's stop map.
    coordinate: [136.88219, 36.40103],
  },
  "toyama-station": {
    id: "toyama-station",
    name: "Toyama Station",
    label: "Toyama",
    prefecture: "Toyama",
    coordinate: [137.213209, 36.701217],
  },
  "tomari-station": {
    id: "tomari-station",
    name: "Tomari Station",
    label: "Tomari",
    prefecture: "Toyama",
    coordinate: [137.55583, 36.95194],
  },
  "ichiburi-station": {
    id: "ichiburi-station",
    name: "Ichiburi Station",
    label: "Ichiburi",
    prefecture: "Niigata",
    coordinate: [137.6506, 36.9804],
  },
  "utsunomiya-station": {
    id: "utsunomiya-station",
    name: "Utsunomiya Station",
    label: "Utsunomiya",
    prefecture: "Tochigi",
    coordinate: [139.898529, 36.559532],
  },
  "tagawa-riverbank": {
    id: "tagawa-riverbank",
    name: "Tagawa Riverbank",
    label: "Tagawa River",
    prefecture: "Tochigi",
    // Approximate riverside challenge location near Miyanohashi Bridge.
    coordinate: [139.89591, 36.55949],
  },
  "naoetsu-station": {
    id: "naoetsu-station",
    name: "Naoetsu Station",
    label: "Naoetsu",
    prefecture: "Niigata",
    coordinate: [138.2436278, 37.1706562],
  },
  "fukushima-station": {
    id: "fukushima-station",
    name: "Fukushima Station",
    label: "Fukushima",
    prefecture: "Fukushima",
    coordinate: [140.4592144, 37.75454],
  },
  "niigata-station": {
    id: "niigata-station",
    name: "Niigata Station",
    label: "Niigata",
    prefecture: "Niigata",
    coordinate: [139.0614003, 37.9119681],
  },
  "kokora-azuma-farmers-market": {
    id: "kokora-azuma-farmers-market",
    name: "Kokora Azuma Farmers' Market",
    label: "Kokora Azuma Market",
    prefecture: "Fukushima",
    coordinate: [140.3784589, 37.7583869],
  },
  "sendai-station": {
    id: "sendai-station",
    name: "Sendai Station",
    label: "Sendai",
    prefecture: "Miyagi",
    coordinate: [140.88222, 38.26028],
  },
  "amarume-station": {
    id: "amarume-station",
    name: "Amarume Station",
    label: "Amarume",
    prefecture: "Yamagata",
    coordinate: [139.91139, 38.84401],
  },
  "morioka-station": {
    id: "morioka-station",
    name: "Morioka Station",
    label: "Morioka",
    prefecture: "Iwate",
    coordinate: [141.13655, 39.7015],
  },
  "ichinoseki-station": {
    id: "ichinoseki-station",
    name: "Ichinoseki Station",
    label: "Ichinoseki",
    prefecture: "Iwate",
    coordinate: [141.13765, 38.92628],
  },
  "samidare-weir": {
    id: "samidare-weir",
    name: "Samidare Weir",
    label: "Samidare Weir",
    prefecture: "Yamagata",
    // Approximate point for the visitor facility where dam cards are distributed.
    coordinate: [140.03287, 38.77997],
  },
  "kiyokawa-station": {
    id: "kiyokawa-station",
    name: "Kiyokawa Station",
    label: "Kiyokawa",
    prefecture: "Yamagata",
    coordinate: [140.020722, 38.790169],
  },
  "sakata-station": {
    id: "sakata-station",
    name: "Sakata Station",
    label: "Sakata",
    prefecture: "Yamagata",
    coordinate: [139.84609, 38.922],
  },
  "kisakata-station": {
    id: "kisakata-station",
    name: "Kisakata Station",
    label: "Kisakata",
    prefecture: "Akita",
    coordinate: [139.90216, 39.20723],
  },
  "hachinohe-station": {
    id: "hachinohe-station",
    name: "Hachinohe Station",
    label: "Hachinohe",
    prefecture: "Aomori",
    coordinate: [141.430736, 40.509394],
  },
  "kisakata-coast": {
    id: "kisakata-coast",
    name: "Kisakata Coast",
    label: "Kisakata Coast",
    prefecture: "Akita",
    // Approximate point at the mapped Kisakata Beach viewpoint.
    coordinate: [139.894721, 39.2064141],
  },
  "hachinohe-ramen-shop": {
    id: "hachinohe-ramen-shop",
    name: "Hachinohe Ramen Shop",
    label: "Ramen shop",
    prefecture: "Aomori",
    // Ichibancho 1-2-17 (Nagahama Ramen Komatsu Shouten, opposite SUN KUDO at 1-1-8); signage is not legible on camera.
    coordinate: [141.432983, 40.508672],
  },
  "akita-station": {
    id: "akita-station",
    name: "Akita Station",
    label: "Akita",
    prefecture: "Akita",
    coordinate: [140.12972, 39.71694],
  },
  "shin-aomori-station": {
    id: "shin-aomori-station",
    name: "Shin-Aomori Station",
    label: "Shin-Aomori",
    prefecture: "Aomori",
    coordinate: [140.693472, 40.8275],
  },
  "shin-hakodate-hokuto-station": {
    id: "shin-hakodate-hokuto-station",
    name: "Shin-Hakodate-Hokuto Station",
    label: "Shin-Hakodate-Hokuto",
    prefecture: "Hokkaido",
    // Approximate point at the station-side entrance to the annex.
    coordinate: [140.6465, 41.9053],
  },
  "hokkuru": {
    id: "hokkuru",
    name: "Hokkuru",
    label: "Hokkuru",
    prefecture: "Hokkaido",
    coordinate: [140.647559, 41.904355],
  },
  "sapporo-station": {
    id: "sapporo-station",
    name: "Sapporo Station",
    label: "Sapporo",
    prefecture: "Hokkaido",
    coordinate: [141.350778, 43.06861],
  },
  "asahikawa-station": {
    id: "asahikawa-station",
    name: "Asahikawa Station",
    label: "Asahikawa",
    prefecture: "Hokkaido",
    coordinate: [142.358995, 43.763005],
  },
  "wakkanai-station": {
    id: "wakkanai-station",
    name: "Wakkanai Station",
    label: "Wakkanai",
    prefecture: "Hokkaido",
    coordinate: [141.677, 45.417028],
  },
} as const satisfies Record<string, SeasonNineteenPlace>;

/**
 * Team location state changes at the first frame where the new state is clear.
 * Prefecture entries follow the outline flash or first map reveal after a cut.
 * Transit destinations follow the route stated in the episode; short transfers
 * hidden by the edit are represented by the named interchange that is shown.
 */
export const seasonNineteenTeamLocations = {
  "sam-ben": [
    { ...episodeOne(0), kind: "stationary", place: "nishi-oyama-station" },
    {
      ...episodeOne(185),
      kind: "in-transit",
      mode: "train",
      from: "nishi-oyama-station",
      to: "kagoshima-chuo-station",
    },
    { ...episodeOne(458), kind: "stationary", place: "kagoshima-chuo-station" },
    {
      ...episodeOne(589),
      kind: "in-transit",
      mode: "taxi",
      from: "kagoshima-chuo-station",
      to: "sengan-en",
    },
    { ...episodeOne(914), kind: "stationary", place: "sengan-en" },
    // The episode cuts directly to the platform after the cultural experience.
    { ...episodeOne(1436), kind: "stationary", place: "sengan-en-station" },
    {
      ...episodeOne(1504),
      kind: "in-transit",
      mode: "train",
      from: "sengan-en-station",
      to: "kagoshima-chuo-station",
    },
    { ...episodeOne(1582), kind: "stationary", place: "kagoshima-chuo-station" },
    {
      ...episodeOne(1699),
      kind: "in-transit",
      mode: "shinkansen",
      from: "kagoshima-chuo-station",
      to: "shin-yatsushiro-station",
      prefectureEntries: [{ ...episodeOne(2049.1), prefecture: "Kumamoto" }],
    },
    { ...episodeOne(2221), kind: "stationary", place: "shin-yatsushiro-station" },
    {
      ...episodeOne(2300),
      kind: "in-transit",
      mode: "train",
      from: "shin-yatsushiro-station",
      to: "kumamoto-station",
    },
    { ...episodeOne(2375), kind: "stationary", place: "kumamoto-station" },
    {
      ...episodeOne(2575),
      kind: "in-transit",
      mode: "bus",
      from: "kumamoto-station",
      to: "round-1-stadium",
    },
    { ...episodeOne(2737), kind: "stationary", place: "round-1-stadium" },
    {
      ...episodeOne(3235),
      kind: "in-transit",
      mode: "walking",
      from: "round-1-stadium",
      to: "kumamoto-station",
    },
    { ...episodeOne(3456), kind: "stationary", place: "kumamoto-station" },
    {
      ...episodeOne(3496),
      kind: "in-transit",
      mode: "train",
      from: "kumamoto-station",
      to: "omuta-station",
      prefectureEntries: [{ ...episodeOne(3778.2), prefecture: "Fukuoka" }],
    },
    { ...episodeOne(3828), kind: "stationary", place: "omuta-station" },
    {
      ...episodeOne(3843),
      kind: "in-transit",
      mode: "train",
      from: "omuta-station",
      to: "hakata-station",
      onward: { mode: "train", to: "kokura-station", showTransfer: true },
    },
    { ...episodeOne(4041), kind: "stationary", place: "hakata-station" },
    {
      ...episodeOne(4055),
      kind: "in-transit",
      mode: "train",
      from: "hakata-station",
      to: "kokura-station",
    },
    { ...episodeOne(4306), kind: "stationary", place: "kokura-station" },
    {
      ...episodeOne(4579),
      kind: "in-transit",
      mode: "train",
      from: "kokura-station",
      to: "mojiko-station",
    },
    {
      ...episodeTwo(287),
      kind: "stationary",
      place: "mojiko-station",
    },
    {
      ...episodeTwo(320),
      kind: "in-transit",
      mode: "walking",
      from: "mojiko-station",
      to: "kanmon-bridge",
    },
    {
      ...episodeTwo(438),
      kind: "stationary",
      place: "kanmon-bridge",
    },
    {
      ...episodeTwo(685),
      kind: "in-transit",
      mode: "walking",
      from: "kanmon-bridge",
      to: "kanmon-tunnel-shimonoseki-exit",
      prefectureEntries: [{ ...episodeTwo(715), prefecture: "Yamaguchi" }],
    },
    {
      ...episodeTwo(807),
      kind: "stationary",
      place: "kanmon-tunnel-shimonoseki-exit",
    },
    {
      ...episodeTwo(810),
      kind: "in-transit",
      mode: "bus",
      from: "kanmon-tunnel-shimonoseki-exit",
      to: "shimonoseki-station",
    },
    {
      ...episodeTwo(815),
      kind: "stationary",
      place: "shimonoseki-station",
    },
    {
      ...episodeTwo(822),
      kind: "in-transit",
      mode: "train",
      from: "shimonoseki-station",
      to: "tsuzu-station",
    },
    {
      ...episodeTwo(1541),
      kind: "stationary",
      place: "tsuzu-station",
    },
    {
      ...episodeTwo(1543),
      kind: "in-transit",
      mode: "walking",
      from: "tsuzu-station",
      to: "tsuzu-fishing-supply-store",
    },
    {
      ...episodeTwo(1561),
      kind: "stationary",
      place: "tsuzu-fishing-supply-store",
    },
    {
      ...episodeTwo(1594),
      kind: "in-transit",
      mode: "walking",
      from: "tsuzu-fishing-supply-store",
      to: "tsuzu-beach",
    },
    {
      ...episodeTwo(1680),
      kind: "stationary",
      place: "tsuzu-beach",
    },
    {
      ...episodeTwo(2128),
      kind: "in-transit",
      mode: "walking",
      from: "tsuzu-beach",
      to: "sakura-ido",
    },
    {
      ...episodeTwo(2199),
      kind: "stationary",
      place: "sakura-ido",
    },
    {
      ...episodeTwo(2478),
      kind: "in-transit",
      mode: "walking",
      from: "sakura-ido",
      to: "tsuzu-station",
    },
    {
      ...episodeTwo(2729),
      kind: "stationary",
      place: "tsuzu-station",
    },
    {
      ...episodeTwo(2734),
      kind: "in-transit",
      mode: "train",
      from: "tsuzu-station",
      to: "hiroshima-station",
      prefectureEntries: [{ ...episodeTwo(2914.7), prefecture: "Hiroshima" }],
    },
    {
      ...episodeTwo(2939),
      kind: "stationary",
      place: "hiroshima-station",
    },
    {
      ...episodeTwo(2945),
      kind: "in-transit",
      mode: "walking",
      from: "hiroshima-station",
      to: "hiroshima-cat-cafe",
    },
    {
      ...episodeTwo(2990),
      kind: "stationary",
      place: "hiroshima-cat-cafe",
    },
    {
      ...episodeTwo(3313),
      kind: "in-transit",
      mode: "walking",
      from: "hiroshima-cat-cafe",
      to: "hiroshima-station",
    },
    {
      ...episodeTwo(3330),
      kind: "stationary",
      place: "hiroshima-station",
    },
    {
      ...episodeTwo(3420),
      kind: "in-transit",
      mode: "train",
      from: "hiroshima-station",
      to: "saijo-station",
    },
    {
      ...episodeTwo(3729),
      kind: "stationary",
      place: "saijo-station",
    },
    {
      ...episodeThree(128),
      kind: "in-transit",
      mode: "train",
      from: "saijo-station",
      to: "kasaoka-station",
      prefectureEntries: [{ ...episodeThree(467.6), prefecture: "Okayama" }],
    },
    {
      ...episodeThree(489),
      kind: "stationary",
      place: "kasaoka-station"
    },
    {
      ...episodeThree(497),
      kind: "in-transit",
      mode: "taxi",
      from: "kasaoka-station",
      to: "kasaoka-dinosaur-park-coast"
    },
    {
      ...episodeThree(527),
      kind: "stationary",
      place: "kasaoka-dinosaur-park-coast"
    },
    {
      ...episodeThree(1044),
      kind: "in-transit",
      mode: "walking",
      from: "kasaoka-dinosaur-park-coast",
      to: "kasaoka-station"
    },
    {
      ...episodeThree(1419),
      kind: "stationary",
      place: "kasaoka-station"
    },
    {
      ...episodeThree(1435),
      kind: "in-transit",
      mode: "train",
      from: "kasaoka-station",
      to: "fukuyama-station"
    },
    {
      ...episodeThree(1474),
      kind: "stationary",
      place: "fukuyama-station"
    },
    {
      ...episodeThree(1511),
      kind: "in-transit",
      mode: "shinkansen",
      from: "fukuyama-station",
      to: "shin-kobe-station",
      prefectureEntries: [
        { ...episodeThree(1582.1), prefecture: "Okayama" },
        { ...episodeThree(1963.4), prefecture: "Hyogo" },
      ],
    },
    {
      ...episodeThree(2042),
      kind: "stationary",
      place: "shin-kobe-station"
    },
    {
      ...episodeThree(2060),
      kind: "in-transit",
      mode: "walking",
      from: "shin-kobe-station",
      to: "kobe-nunobiki-ropeway"
    },
    {
      ...episodeThree(2181),
      kind: "stationary",
      place: "kobe-nunobiki-ropeway"
    },
    {
      ...episodeThree(2722),
      kind: "in-transit",
      mode: "walking",
      from: "kobe-nunobiki-ropeway",
      to: "shin-kobe-station"
    },
    {
      ...episodeThree(2728),
      kind: "stationary",
      place: "shin-kobe-station"
    },
    {
      ...episodeThree(2913),
      kind: "in-transit",
      mode: "walking",
      from: "shin-kobe-station",
      to: "sannomiya-station"
    },
    {
      ...episodeThree(2976),
      kind: "stationary",
      place: "sannomiya-station"
    },
    {
      ...episodeThree(2987),
      kind: "in-transit",
      mode: "train",
      from: "sannomiya-station",
      to: "shin-osaka-station",
      prefectureEntries: [{ ...episodeThree(3129.9), prefecture: "Osaka" }],
    },
    {
      ...episodeThree(3140),
      kind: "stationary",
      place: "shin-osaka-station"
    },
    {
      ...episodeThree(3322),
      kind: "in-transit",
      mode: "taxi",
      from: "shin-osaka-station",
      to: "japanese-farmhouses-museum-parking"
    },
    {
      ...episodeThree(3537),
      kind: "stationary",
      place: "japanese-farmhouses-museum-parking"
    },
    {
      ...episodeThree(3539),
      kind: "in-transit",
      mode: "walking",
      from: "japanese-farmhouses-museum-parking",
      to: "japanese-farmhouses-museum-house"
    },
    {
      ...episodeThree(3603),
      kind: "stationary",
      place: "japanese-farmhouses-museum-house"
    },
    {
      ...episodeFour(337),
      kind: "in-transit",
      mode: "walking",
      from: "japanese-farmhouses-museum-house",
      to: "japanese-farmhouses-museum-parking",
    },
    {
      ...episodeFour(373),
      kind: "stationary",
      place: "japanese-farmhouses-museum-parking",
    },
    {
      ...episodeFour(374),
      kind: "in-transit",
      mode: "taxi",
      from: "japanese-farmhouses-museum-parking",
      to: "minoh-qs-mall",
    },
    { ...episodeFour(667), kind: "stationary", place: "minoh-qs-mall" },
    {
      ...episodeFour(937),
      kind: "in-transit",
      mode: "walking",
      from: "minoh-qs-mall",
      to: "minoh-kaiten-sushi",
    },
    { ...episodeFour(1120), kind: "stationary", place: "minoh-kaiten-sushi" },
    {
      ...episodeFour(1506),
      kind: "in-transit",
      mode: "walking",
      from: "minoh-kaiten-sushi",
      to: "minoh-kayano-station",
    },
    { ...episodeFour(1522), kind: "stationary", place: "minoh-kayano-station" },
    {
      ...episodeFour(1528),
      kind: "in-transit",
      mode: "train",
      from: "minoh-kayano-station",
      to: "shin-osaka-station",
    },
    { ...episodeFour(1560), kind: "stationary", place: "shin-osaka-station" },
    {
      ...episodeFour(1572),
      kind: "in-transit",
      mode: "train",
      from: "shin-osaka-station",
      to: "kyoto-station",
      prefectureEntries: [{ ...episodeFour(1619), prefecture: "Kyoto" }],
    },
    { ...episodeFour(1687), kind: "stationary", place: "kyoto-station" },
    {
      ...episodeFour(1717),
      kind: "in-transit",
      mode: "taxi",
      from: "kyoto-station",
      to: "shugakuin-imperial-villa-fields",
    },
    {
      ...episodeFour(2069),
      kind: "stationary",
      place: "shugakuin-imperial-villa-fields",
    },
    {
      ...episodeFour(2429),
      kind: "in-transit",
      mode: "taxi",
      from: "shugakuin-imperial-villa-fields",
      to: "kyoto-station",
    },
    { ...episodeFour(2771), kind: "stationary", place: "kyoto-station" },
    {
      ...episodeFive(403),
      kind: "in-transit",
      mode: "shinkansen",
      from: "kyoto-station",
      to: "gifu-hashima-station",
      prefectureEntries: [
        { ...episodeFive(436), prefecture: "Shiga" },
        { ...episodeFive(568.4), prefecture: "Gifu" },
      ],
    },
    { ...episodeFive(637), kind: "stationary", place: "gifu-hashima-station" },
    {
      ...episodeFive(669),
      kind: "in-transit",
      mode: "taxi",
      from: "gifu-hashima-station",
      to: "kiso-river-shinkansen-bridge",
    },
    {
      ...episodeFive(872),
      kind: "stationary",
      place: "kiso-river-shinkansen-bridge",
    },
    {
      ...episodeFive(1497),
      kind: "in-transit",
      mode: "taxi",
      from: "kiso-river-shinkansen-bridge",
      to: "inuyama-castle",
      prefectureEntries: [{ ...episodeFive(1708.7), prefecture: "Aichi" }],
    },
    { ...episodeFive(1738), kind: "stationary", place: "inuyama-castle" },
    {
      ...episodeFive(2392),
      kind: "in-transit",
      mode: "taxi",
      from: "inuyama-castle",
      to: "gifu-hashima-station",
      prefectureEntries: [{ ...episodeFive(2754), prefecture: "Gifu" }],
    },
    { ...episodeFive(2762), kind: "stationary", place: "gifu-hashima-station" },
    {
      ...episodeFive(3050),
      kind: "in-transit",
      mode: "shinkansen",
      from: "gifu-hashima-station",
      to: "shin-yokohama-station",
      prefectureEntries: [
        { ...episodeSix(178.6), prefecture: "Aichi" },
        { ...episodeSix(271.3), prefecture: "Shizuoka" },
        { ...episodeSix(798.2), prefecture: "Kanagawa" },
      ],
    },
    { ...episodeSix(846), kind: "stationary", place: "shin-yokohama-station" },
    {
      ...episodeSix(883),
      kind: "in-transit",
      mode: "train",
      from: "shin-yokohama-station",
      to: "kannai-station",
    },
    { ...episodeSix(935), kind: "stationary", place: "kannai-station" },
    {
      ...episodeSix(956),
      kind: "in-transit",
      mode: "walking",
      from: "kannai-station",
      to: "yokohama-stadium",
    },
    { ...episodeSix(976), kind: "stationary", place: "yokohama-stadium" },
    {
      ...episodeSix(1452),
      kind: "in-transit",
      mode: "walking",
      from: "yokohama-stadium",
      to: "kannai-station",
    },
    { ...episodeSix(1471), kind: "stationary", place: "kannai-station" },
    {
      ...episodeSix(1479),
      kind: "in-transit",
      mode: "train",
      from: "kannai-station",
      to: "tokyo-station",
      prefectureEntries: [{ ...episodeSix(1922), prefecture: "Tokyo" }],
    },
    { ...episodeSix(1950), kind: "stationary", place: "tokyo-station" },
    {
      ...episodeSix(1976),
      kind: "in-transit",
      mode: "train",
      from: "tokyo-station",
      to: "takebashi-station",
    },
    { ...episodeSix(2098), kind: "stationary", place: "takebashi-station" },
    {
      ...episodeSix(2103),
      kind: "in-transit",
      mode: "walking",
      from: "takebashi-station",
      to: "imperial-palace-east-gardens",
    },
    {
      ...episodeSix(2141),
      kind: "stationary",
      place: "imperial-palace-east-gardens",
    },
    {
      ...episodeSix(2489),
      kind: "in-transit",
      mode: "walking",
      from: "imperial-palace-east-gardens",
      to: "takebashi-station",
    },
    { ...episodeSix(2494), kind: "stationary", place: "takebashi-station" },
    {
      ...episodeSix(2497),
      kind: "in-transit",
      mode: "train",
      from: "takebashi-station",
      to: "takadanobaba-station",
    },
    { ...episodeSix(2502), kind: "stationary", place: "takadanobaba-station" },
    {
      ...episodeSix(2506),
      kind: "in-transit",
      mode: "train",
      from: "takadanobaba-station",
      to: "ikebukuro-station",
    },
    { ...episodeSix(2509), kind: "stationary", place: "ikebukuro-station" },
    {
      ...episodeSix(2531),
      kind: "in-transit",
      mode: "train",
      from: "ikebukuro-station",
      to: "utsunomiya-station",
      prefectureEntries: [
        { ...episodeSix(2611.9), prefecture: "Saitama" },
        { ...episodeSix(2739.9), prefecture: "Ibaraki" },
        { ...episodeSix(2882.2), prefecture: "Tochigi" },
      ],
    },
    { ...episodeSix(2977), kind: "stationary", place: "utsunomiya-station" },
    {
      ...episodeSix(3394),
      kind: "in-transit",
      mode: "walking",
      from: "utsunomiya-station",
      to: "tagawa-riverbank",
    },
    { ...episodeSix(3525), kind: "stationary", place: "tagawa-riverbank" },
    {
      ...episodeSeven(172),
      kind: "in-transit",
      mode: "walking",
      from: "tagawa-riverbank",
      to: "utsunomiya-station",
    },
    { ...episodeSeven(366), kind: "stationary", place: "utsunomiya-station" },
    {
      ...episodeSeven(386),
      kind: "in-transit",
      mode: "shinkansen",
      from: "utsunomiya-station",
      to: "fukushima-station",
      prefectureEntries: [{ ...episodeSeven(699.1), prefecture: "Fukushima" }],
    },
    { ...episodeSeven(872), kind: "stationary", place: "fukushima-station" },
    {
      ...episodeSeven(914),
      kind: "in-transit",
      mode: "taxi",
      from: "fukushima-station",
      to: "kokora-azuma-farmers-market",
    },
    {
      ...episodeSeven(1012),
      kind: "stationary",
      place: "kokora-azuma-farmers-market",
    },
    {
      ...episodeSeven(1275),
      kind: "in-transit",
      mode: "taxi",
      from: "kokora-azuma-farmers-market",
      to: "fukushima-station",
    },
    { ...episodeSeven(1370), kind: "stationary", place: "fukushima-station" },
    {
      ...episodeSeven(1492),
      kind: "in-transit",
      mode: "train",
      from: "fukushima-station",
      to: "sendai-station",
      prefectureEntries: [{ ...episodeSeven(1619.1), prefecture: "Miyagi" }],
    },
    { ...episodeSeven(1866), kind: "stationary", place: "sendai-station" },
    {
      ...episodeSeven(2051),
      kind: "in-transit",
      mode: "train",
      from: "sendai-station",
      to: "ichinoseki-station",
      prefectureEntries: [{ ...episodeSeven(2302.7), prefecture: "Iwate" }],
    },
    { ...episodeSeven(2625), kind: "stationary", place: "ichinoseki-station" },
    {
      ...episodeSeven(2840),
      kind: "in-transit",
      mode: "train",
      from: "ichinoseki-station",
      to: "morioka-station",
    },
    { ...episodeSeven(3073), kind: "stationary", place: "morioka-station" },
    {
      ...episodeSeven(3543),
      kind: "in-transit",
      mode: "train",
      from: "morioka-station",
      to: "hachinohe-station",
      prefectureEntries: [{ ...finale(152.7), prefecture: "Aomori" }],
    },
    { ...finale(165), kind: "stationary", place: "hachinohe-station" },
    {
      ...finale(657),
      kind: "in-transit",
      mode: "walking",
      from: "hachinohe-station",
      to: "hachinohe-ramen-shop",
    },
    { ...finale(700), kind: "stationary", place: "hachinohe-ramen-shop" },
    {
      ...finale(1016),
      kind: "in-transit",
      mode: "walking",
      from: "hachinohe-ramen-shop",
      to: "hachinohe-station",
    },
    { ...finale(1029), kind: "stationary", place: "hachinohe-station" },
    {
      ...finale(1230),
      kind: "in-transit",
      mode: "shinkansen",
      from: "hachinohe-station",
      to: "shin-hakodate-hokuto-station",
      prefectureEntries: [{ ...finale(1534.2), prefecture: "Hokkaido" }],
    },
    {
      ...finale(1647),
      kind: "stationary",
      place: "shin-hakodate-hokuto-station",
    },
    // The edit shows the route via Sapporo without a separate stop for Sam & Ben.
    {
      ...finale(1675),
      kind: "in-transit",
      mode: "train",
      from: "shin-hakodate-hokuto-station",
      to: "asahikawa-station",
    },
    { ...finale(2512), kind: "stationary", place: "asahikawa-station" },
    {
      ...finale(2768),
      kind: "in-transit",
      mode: "train",
      from: "asahikawa-station",
      to: "wakkanai-station",
    },
    { ...finale(2800), kind: "stationary", place: "wakkanai-station" },
  ],
  "adam-tom": [
    { ...episodeOne(0), kind: "stationary", place: "nishi-oyama-station" },
    {
      ...episodeOne(185),
      kind: "in-transit",
      mode: "train",
      from: "nishi-oyama-station",
      to: "kagoshima-chuo-station",
    },
    { ...episodeOne(458), kind: "stationary", place: "kagoshima-chuo-station" },
    {
      ...episodeOne(1663),
      kind: "in-transit",
      mode: "taxi",
      from: "kagoshima-chuo-station",
      to: "meteo-super-dome",
    },
    { ...episodeOne(1756), kind: "stationary", place: "meteo-super-dome" },
    {
      ...episodeOne(1793),
      kind: "in-transit",
      mode: "walking",
      from: "meteo-super-dome",
      to: "taniyama-station",
    },
    { ...episodeOne(1870), kind: "stationary", place: "taniyama-station" },
    {
      ...episodeOne(1892),
      kind: "in-transit",
      mode: "train",
      from: "taniyama-station",
      to: "kagoshima-station",
    },
    { ...episodeOne(2149), kind: "stationary", place: "kagoshima-station" },
    {
      ...episodeOne(2713),
      kind: "in-transit",
      mode: "train",
      from: "kagoshima-station",
      to: "sengan-en-station",
    },
    { ...episodeOne(2927), kind: "stationary", place: "sengan-en-station" },
    {
      ...episodeOne(2930),
      kind: "in-transit",
      mode: "walking",
      from: "sengan-en-station",
      to: "iso-beach",
    },
    { ...episodeOne(2984), kind: "stationary", place: "iso-beach" },
    {
      ...episodeOne(3403),
      kind: "in-transit",
      mode: "walking",
      from: "iso-beach",
      to: "sengan-en-station",
    },
    { ...episodeOne(3511), kind: "stationary", place: "sengan-en-station" },
    {
      ...episodeOne(3606),
      kind: "in-transit",
      mode: "train",
      from: "sengan-en-station",
      to: "miyazaki-station-area",
      prefectureEntries: [{ ...episodeOne(3759.5), prefecture: "Miyazaki" }],
    },
    { ...episodeOne(3953), kind: "stationary", place: "miyazaki-station-area" },
    {
      ...episodeOne(4686),
      kind: "in-transit",
      mode: "taxi",
      from: "miyazaki-station-area",
      to: "miyazaki-shrine",
    },
    { ...episodeOne(4763), kind: "stationary", place: "miyazaki-shrine" },
    {
      ...episodeTwo(105),
      kind: "in-transit",
      mode: "taxi",
      from: "miyazaki-shrine",
      to: "miyazaki-station-area",
    },
    {
      ...episodeTwo(242),
      kind: "stationary",
      place: "miyazaki-station-area",
    },
    {
      ...episodeTwo(559),
      kind: "in-transit",
      mode: "train",
      from: "miyazaki-station-area",
      to: "usuki-station",
      prefectureEntries: [{ ...episodeTwo(907.7), prefecture: "Oita" }],
    },
    {
      ...episodeTwo(945),
      kind: "stationary",
      place: "usuki-station",
    },
    {
      ...episodeTwo(951),
      kind: "in-transit",
      mode: "walking",
      from: "usuki-station",
      to: "usuki-port",
    },
    {
      ...episodeTwo(987),
      kind: "stationary",
      place: "usuki-port",
    },
    {
      ...episodeTwo(1003),
      kind: "in-transit",
      mode: "ferry",
      from: "usuki-port",
      to: "yawatahama-port",
      prefectureEntries: [{ ...episodeTwo(1899.9), prefecture: "Ehime" }],
    },
    {
      ...episodeTwo(1950),
      kind: "stationary",
      place: "yawatahama-port",
    },
    {
      ...episodeTwo(1966),
      kind: "in-transit",
      mode: "walking",
      from: "yawatahama-port",
      to: "yawatahama-station",
    },
    {
      ...episodeTwo(1991),
      kind: "stationary",
      place: "yawatahama-station",
    },
    {
      ...episodeTwo(1999),
      kind: "in-transit",
      mode: "train",
      from: "yawatahama-station",
      to: "matsuyama-station",
    },
    {
      ...episodeTwo(2616),
      kind: "stationary",
      place: "matsuyama-station",
    },
    {
      ...episodeTwo(2620),
      kind: "in-transit",
      mode: "walking",
      from: "matsuyama-station",
      to: "matsuyama-fishing-harbor",
    },
    {
      ...episodeTwo(2632),
      kind: "stationary",
      place: "matsuyama-fishing-harbor",
    },
    {
      ...episodeTwo(2661),
      kind: "in-transit",
      mode: "walking",
      from: "matsuyama-fishing-harbor",
      to: "matsuyama-fishing-supply-store",
    },
    {
      ...episodeTwo(2664),
      kind: "stationary",
      place: "matsuyama-fishing-supply-store",
    },
    {
      ...episodeTwo(2718),
      kind: "in-transit",
      mode: "walking",
      from: "matsuyama-fishing-supply-store",
      to: "matsuyama-fishing-shore",
    },
    {
      ...episodeTwo(2786),
      kind: "stationary",
      place: "matsuyama-fishing-shore",
    },
    {
      ...episodeTwo(3568),
      kind: "in-transit",
      mode: "taxi",
      from: "matsuyama-fishing-shore",
      to: "matsuyama-station",
    },
    {
      ...episodeTwo(3669),
      kind: "stationary",
      place: "matsuyama-station",
    },
    {
      ...episodeTwo(3680),
      kind: "in-transit",
      mode: "walking",
      from: "matsuyama-station",
      to: "matsuyama-city-station-area",
    },
    {
      ...episodeTwo(3770),
      kind: "stationary",
      place: "matsuyama-city-station-area",
    },
    {
      ...episodeThree(102),
      kind: "in-transit",
      mode: "train",
      from: "matsuyama-city-station-area",
      to: "matsuyama-station"
    },
    {
      ...episodeThree(251),
      kind: "stationary",
      place: "matsuyama-station"
    },
    {
      ...episodeThree(443),
      kind: "in-transit",
      mode: "train",
      from: "matsuyama-station",
      to: "okayama-station",
      prefectureEntries: [
        { ...episodeThree(887.6), prefecture: "Kagawa" },
        { ...episodeThree(1458.4), prefecture: "Okayama" },
      ],
    },
    {
      ...episodeThree(1566),
      kind: "stationary",
      place: "okayama-station"
    },
    {
      ...episodeThree(1614),
      kind: "in-transit",
      mode: "bus",
      from: "okayama-station",
      to: "koraku-en"
    },
    {
      ...episodeThree(1683),
      kind: "stationary",
      place: "koraku-en"
    },
    {
      ...episodeThree(1971),
      kind: "in-transit",
      mode: "walking",
      from: "koraku-en",
      to: "koraku-en-bus-stop"
    },
    {
      ...episodeThree(2069),
      kind: "stationary",
      place: "koraku-en-bus-stop"
    },
    {
      ...episodeThree(2190),
      kind: "in-transit",
      mode: "bus",
      from: "koraku-en-bus-stop",
      to: "okayama-station"
    },
    {
      ...episodeThree(2246),
      kind: "stationary",
      place: "okayama-station"
    },
    {
      ...episodeThree(2759),
      kind: "in-transit",
      mode: "shinkansen",
      from: "okayama-station",
      to: "shin-osaka-station",
      prefectureEntries: [
        { ...episodeThree(2994), prefecture: "Hyogo" },
        { ...episodeThree(3132.7), prefecture: "Osaka" },
      ],
    },
    {
      ...episodeThree(3206),
      kind: "stationary",
      place: "shin-osaka-station"
    },
    {
      ...episodeThree(3284),
      kind: "in-transit",
      mode: "taxi",
      from: "shin-osaka-station",
      to: "japanese-farmhouses-museum-parking"
    },
    {
      ...episodeThree(3368),
      kind: "stationary",
      place: "japanese-farmhouses-museum-parking"
    },
    {
      ...episodeThree(3369),
      kind: "in-transit",
      mode: "walking",
      from: "japanese-farmhouses-museum-parking",
      to: "japanese-farmhouses-museum-house"
    },
    {
      ...episodeThree(3392),
      kind: "stationary",
      place: "japanese-farmhouses-museum-house"
    },
    {
      ...episodeFour(862),
      kind: "in-transit",
      mode: "walking",
      from: "japanese-farmhouses-museum-house",
      to: "japanese-farmhouses-museum-parking",
    },
    {
      ...episodeFour(942),
      kind: "stationary",
      place: "japanese-farmhouses-museum-parking",
    },
    {
      ...episodeFour(1055),
      kind: "in-transit",
      mode: "taxi",
      from: "japanese-farmhouses-museum-parking",
      to: "shin-osaka-station",
    },
    { ...episodeFour(1357), kind: "stationary", place: "shin-osaka-station" },
    {
      ...episodeFour(1390),
      kind: "in-transit",
      mode: "train",
      from: "shin-osaka-station",
      to: "uzumasa-station",
      prefectureEntries: [{ ...episodeFour(1555.8), prefecture: "Kyoto" }],
    },
    { ...episodeFour(1625), kind: "stationary", place: "uzumasa-station" },
    {
      ...episodeFour(1634),
      kind: "in-transit",
      mode: "train",
      from: "uzumasa-station",
      to: "saga-arashiyama-station",
    },
    {
      ...episodeFour(1746),
      kind: "stationary",
      place: "saga-arashiyama-station",
    },
    {
      ...episodeFour(1749),
      kind: "in-transit",
      mode: "walking",
      from: "saga-arashiyama-station",
      to: "arashiyama-bamboo-grove",
    },
    {
      ...episodeFour(1789),
      kind: "stationary",
      place: "arashiyama-bamboo-grove",
    },
    {
      ...episodeFour(1976),
      kind: "in-transit",
      mode: "walking",
      from: "arashiyama-bamboo-grove",
      to: "saga-arashiyama-station",
    },
    {
      ...episodeFour(2158),
      kind: "stationary",
      place: "saga-arashiyama-station",
    },
    {
      ...episodeFour(2168),
      kind: "in-transit",
      mode: "train",
      from: "saga-arashiyama-station",
      to: "kyoto-station",
    },
    { ...episodeFour(2477), kind: "stationary", place: "kyoto-station" },
    {
      ...episodeFive(411),
      kind: "in-transit",
      mode: "train",
      from: "kyoto-station",
      to: "hieizan-sakamoto-station",
      prefectureEntries: [{ ...episodeFive(490.4), prefecture: "Shiga" }],
    },
    {
      ...episodeFive(508),
      kind: "stationary",
      place: "hieizan-sakamoto-station",
    },
    {
      ...episodeFive(532),
      kind: "in-transit",
      mode: "walking",
      from: "hieizan-sakamoto-station",
      to: "cable-sakamoto-station",
    },
    {
      ...episodeFive(731),
      kind: "stationary",
      place: "cable-sakamoto-station",
    },
    {
      ...episodeFive(795),
      kind: "in-transit",
      mode: "train",
      from: "cable-sakamoto-station",
      to: "cable-enryakuji-station",
    },
    {
      ...episodeFive(1007),
      kind: "stationary",
      place: "cable-enryakuji-station",
    },
    {
      ...episodeFive(1008),
      kind: "in-transit",
      mode: "walking",
      from: "cable-enryakuji-station",
      to: "enryaku-ji-temple",
    },
    { ...episodeFive(1024), kind: "stationary", place: "enryaku-ji-temple" },
    {
      ...episodeFive(1345),
      kind: "in-transit",
      mode: "walking",
      from: "enryaku-ji-temple",
      to: "cable-enryakuji-station",
    },
    {
      ...episodeFive(1521),
      kind: "stationary",
      place: "cable-enryakuji-station",
    },
    {
      ...episodeFive(1591),
      kind: "in-transit",
      mode: "train",
      from: "cable-enryakuji-station",
      to: "cable-sakamoto-station",
    },
    {
      ...episodeFive(1660),
      kind: "stationary",
      place: "cable-sakamoto-station",
    },
    {
      ...episodeFive(1668),
      kind: "in-transit",
      mode: "walking",
      from: "cable-sakamoto-station",
      to: "hieizan-sakamoto-station",
    },
    {
      ...episodeFive(1705),
      kind: "stationary",
      place: "hieizan-sakamoto-station",
    },
    {
      ...episodeFive(1825),
      kind: "in-transit",
      mode: "train",
      from: "hieizan-sakamoto-station",
      to: "tsuruga-station",
      prefectureEntries: [{ ...episodeFive(2398.2), prefecture: "Fukui" }],
    },
    { ...episodeFive(2429), kind: "stationary", place: "tsuruga-station" },
    {
      ...episodeFive(3029),
      kind: "in-transit",
      mode: "shinkansen",
      from: "tsuruga-station",
      to: "kanazawa-station",
      prefectureEntries: [{ ...episodeSix(110.2), prefecture: "Ishikawa" }],
    },
    { ...episodeSix(209), kind: "stationary", place: "kanazawa-station" },
    {
      ...episodeSix(258),
      kind: "in-transit",
      mode: "taxi",
      from: "kanazawa-station",
      to: "kenroku-en-garden",
    },
    { ...episodeSix(372), kind: "stationary", place: "kenroku-en-garden" },
    {
      ...episodeSix(679),
      kind: "in-transit",
      mode: "taxi",
      from: "kenroku-en-garden",
      to: "kanazawa-station",
    },
    { ...episodeSix(738), kind: "stationary", place: "kanazawa-station" },
    {
      ...episodeSix(791),
      kind: "in-transit",
      mode: "taxi",
      from: "kanazawa-station",
      to: "suganuma-gassho-zukuri-village",
      prefectureEntries: [{ ...episodeSix(924.7), prefecture: "Toyama" }],
    },
    {
      ...episodeSix(1128),
      kind: "stationary",
      place: "suganuma-gassho-zukuri-village",
    },
    {
      ...episodeSix(1574),
      kind: "in-transit",
      mode: "walking",
      from: "suganuma-gassho-zukuri-village",
      to: "gokayama-suganuma-bus-stop",
    },
    {
      ...episodeSix(1689),
      kind: "stationary",
      place: "gokayama-suganuma-bus-stop",
    },
    {
      ...episodeSix(2408),
      kind: "in-transit",
      mode: "bus",
      from: "gokayama-suganuma-bus-stop",
      to: "kanazawa-station",
      prefectureEntries: [{ ...episodeSix(2545.5), prefecture: "Ishikawa" }],
    },
    { ...episodeSix(2560), kind: "stationary", place: "kanazawa-station" },
    {
      ...episodeSix(2602),
      kind: "in-transit",
      mode: "train",
      from: "kanazawa-station",
      to: "toyama-station",
      prefectureEntries: [{ ...episodeSix(2886.8), prefecture: "Toyama" }],
    },
    { ...episodeSix(2916), kind: "stationary", place: "toyama-station" },
    {
      ...episodeSix(3208),
      kind: "in-transit",
      mode: "train",
      from: "toyama-station",
      to: "tomari-station",
    },
    { ...episodeSix(3825), kind: "stationary", place: "tomari-station" },
    {
      ...episodeSix(3863),
      kind: "in-transit",
      mode: "train",
      from: "tomari-station",
      to: "ichiburi-station",
      prefectureEntries: [{ ...episodeSix(4010.5), prefecture: "Niigata" }],
    },
    { ...episodeSix(4030), kind: "stationary", place: "ichiburi-station" },
    {
      ...episodeSeven(641),
      kind: "in-transit",
      mode: "train",
      from: "ichiburi-station",
      to: "naoetsu-station",
    },
    { ...episodeSeven(1085), kind: "stationary", place: "naoetsu-station" },
    {
      ...episodeSeven(1112),
      kind: "in-transit",
      mode: "train",
      from: "naoetsu-station",
      to: "niigata-station",
    },
    { ...episodeSeven(1741), kind: "stationary", place: "niigata-station" },
    {
      ...episodeSeven(1769),
      kind: "in-transit",
      mode: "train",
      from: "niigata-station",
      to: "amarume-station",
      prefectureEntries: [{ ...episodeSeven(2154.2), prefecture: "Yamagata" }],
    },
    { ...episodeSeven(2162), kind: "stationary", place: "amarume-station" },
    {
      ...episodeSeven(2288),
      kind: "in-transit",
      mode: "taxi",
      from: "amarume-station",
      to: "samidare-weir",
    },
    { ...episodeSeven(2460), kind: "stationary", place: "samidare-weir" },
    {
      ...episodeSeven(2825),
      kind: "in-transit",
      mode: "walking",
      from: "samidare-weir",
      to: "kiyokawa-station",
    },
    { ...episodeSeven(2945), kind: "stationary", place: "kiyokawa-station" },
    {
      ...episodeSeven(2970),
      kind: "in-transit",
      mode: "train",
      from: "kiyokawa-station",
      to: "sakata-station",
    },
    { ...episodeSeven(3183), kind: "stationary", place: "sakata-station" },
    {
      ...episodeSeven(3305),
      kind: "in-transit",
      mode: "train",
      from: "sakata-station",
      to: "kisakata-station",
      prefectureEntries: [{ ...episodeSeven(3587.7), prefecture: "Akita" }],
    },
    { ...episodeSeven(3640), kind: "stationary", place: "kisakata-station" },
    {
      ...episodeSeven(3651),
      kind: "in-transit",
      mode: "walking",
      from: "kisakata-station",
      to: "kisakata-coast",
    },
    { ...episodeSeven(3730), kind: "stationary", place: "kisakata-coast" },
    {
      ...finale(102),
      kind: "in-transit",
      mode: "walking",
      from: "kisakata-coast",
      to: "kisakata-station",
    },
    { ...finale(115), kind: "stationary", place: "kisakata-station" },
    {
      ...finale(149),
      kind: "in-transit",
      mode: "train",
      from: "kisakata-station",
      to: "akita-station",
    },
    { ...finale(157), kind: "stationary", place: "akita-station" },
    {
      ...finale(574),
      kind: "in-transit",
      mode: "train",
      from: "akita-station",
      to: "shin-aomori-station",
      prefectureEntries: [{ ...finale(1447.2), prefecture: "Aomori" }],
    },
    { ...finale(1583), kind: "stationary", place: "shin-aomori-station" },
    {
      ...finale(1770),
      kind: "in-transit",
      mode: "shinkansen",
      from: "shin-aomori-station",
      to: "shin-hakodate-hokuto-station",
      prefectureEntries: [{ ...finale(2172.2), prefecture: "Hokkaido" }],
    },
    {
      ...finale(2189),
      kind: "stationary",
      place: "shin-hakodate-hokuto-station",
    },
    {
      ...finale(2204),
      kind: "in-transit",
      mode: "walking",
      from: "shin-hakodate-hokuto-station",
      to: "hokkuru",
    },
    { ...finale(2207), kind: "stationary", place: "hokkuru" },
    {
      ...finale(2313),
      kind: "in-transit",
      mode: "walking",
      from: "hokkuru",
      to: "shin-hakodate-hokuto-station",
    },
    {
      ...finale(2327),
      kind: "stationary",
      place: "shin-hakodate-hokuto-station",
    },
    // Boarding is off-camera. This is the first clear frame of both players aboard.
    {
      ...finale(2468),
      kind: "in-transit",
      mode: "train",
      from: "shin-hakodate-hokuto-station",
      to: "sapporo-station",
    },
    { ...finale(2512), kind: "stationary", place: "sapporo-station" },
    {
      ...finale(2552),
      kind: "in-transit",
      mode: "train",
      from: "sapporo-station",
      to: "asahikawa-station",
    },
    { ...finale(2559), kind: "stationary", place: "asahikawa-station" },
    // Their boarding is off-camera. This is the first clear frame aboard the Wakkanai train.
    {
      ...finale(2854),
      kind: "in-transit",
      mode: "train",
      from: "asahikawa-station",
      to: "wakkanai-station",
    },
    { ...finale(2855), kind: "stationary", place: "wakkanai-station" },
  ],
} as const satisfies Record<
  SeasonNineteenTeamId,
  readonly SeasonNineteenTeamLocationEvent[]
>;

export const seasonNineteenChallenges = {
  "catch-a-fish": {
    id: "catch-a-fish",
    title: "Catch a Fish",
    description:
      "Pull any live, wild fish out of the water for at least one second. This must be done in saltwater to ensure you do not violate local fishing permissions.",
    cardPulls: 5,
  },
  "leave-prefecture-by-boat": {
    id: "leave-prefecture-by-boat",
    title: "Leave Your Prefecture by Boat",
    description:
      "The boat ride must take at least one hour. This must be an actual captained boat; you cannot, for example, hop in a canoe and cross a river.",
    cardPulls: 3,
  },
  "shoot-a-bullseye": {
    id: "shoot-a-bullseye",
    title: "Shoot a Bullseye with a Bow and Arrow",
    description:
      "From a distance of at least 20 feet, shoot an arrow into any point within the three innermost rings of a target. You may not buy or create a bow, arrow, or target to complete this challenge.",
    cardPulls: 2,
  },
  "survive-the-batting-cage": {
    id: "survive-the-batting-cage",
    title: "Survive the Batting Cage",
    description:
      "Visit a batting cage and hit at least three out of five pitches.",
    cardPulls: 2,
  },
  "japan-scavenger-hunt": {
    id: "japan-scavenger-hunt",
    title: "Complete the Japan Scavenger Hunt",
    description:
      "After disembarking at any station, and without using your phone, find eight of the following: a convenience store, a torii gate, any depiction of Totoro, plastic food, a photo booth, anything high-vis, a koi fish, a boat, a manhole cover, bamboo. You have one hour. If you fail, you may retry at a new station.",
    cardPulls: 2,
  },
  "play-suikawari": {
    id: "play-suikawari",
    title: "Play Suikawari at the Beach",
    description:
      "Suikawari is a Japanese game, typically played at the beach, wherein a person is blindfolded, spun around, and then must destroy a watermelon with a stick, being guided by instructions from someone else. Go to any beach. Starting 30 feet away from your watermelon, your partner must spin of their own accord, stopping after 20 seconds. They then must hit the watermelon within 40 seconds of ceasing spinning. Your partner may say three words, but may not move or touch you. If you fail, you must wait 10 minutes before trying again.",
    cardPulls: 2,
  },
  "show-one-monkey": {
    id: "show-one-monkey",
    title: "Show the Audience One Monkey",
    description:
      "The Japanese macaque, or snow monkey, can be found across most parts of Japan. Find and photograph any monkey not in captivity.",
    cardPulls: 3,
  },
  "find-prefectural-bird": {
    id: "find-prefectural-bird",
    title: "Find Your Prefectural Bird",
    description:
      "Each prefecture of Japan has an official prefectural bird. Find and photograph your prefecture’s bird, and verify its identity with a birdwatching app.",
    cardPulls: 2,
  },
  "flip-remarkable-water": {
    id: "flip-remarkable-water",
    title: "Flip One of Japan's 100 Remarkable Waters",
    description:
      "Visit any of the 100 Remarkable Waters of Japan with a water bottle. Fill the bottle up with any amount of the remarkable water. Flip the bottle and have it land upright. If you fail, you must wait 5 minutes before trying again.",
    cardPulls: 2,
  },
  "answer-riddle-under-bridge": {
    id: "answer-riddle-under-bridge",
    title: "Answer a Riddle Under a Big Bridge",
    description:
      "Correctly answer Tristan’s riddle while standing under a bridge longer than 400 meters. If you fail, this challenge cannot be reattempted by your team.",
    cardPulls: 2,
  },
  "find-a-clam": {
    id: "find-a-clam",
    title: "Find a Clam",
    description:
      "It’s peak clam season in Japan! Clam-digging, or shiohigari, is a springtime tradition in Japan. Go to a beach and dig up a clam!",
    cardPulls: 4,
  },
  "catvenger-hunt-part-deux": {
    id: "catvenger-hunt-part-deux",
    title: "Catvenger Hunt Part Deux",
    description:
      "Before leaving the prefecture, find four of these five cats. They must be different cats:\n• A meowing cat\n• A cat that is licking itself\n• A cat that is touching you\n• A cat that is all one color\n• A cat that is being pet by someone who is not you or your partner",
    cardPulls: 1,
  },
  "hide-at-japan-landscape": {
    id: "hide-at-japan-landscape",
    title: "Hide at One of the 100 Landscapes of Japan",
    description:
      "At one of the 100 Landscapes of Japan, one partner must generate a number 2-10. They must then hide in a place where they believe it will take their partner that amount of time to find them. You get a one minute margin of error on each side, and may make an attempt every 10 minutes.",
    cardPulls: 2,
  },
  "taste-rice-at-rice-field": {
    id: "taste-rice-at-rice-field",
    title: "Taste Rice at a Rice Field",
    description:
      "Visit a field of rice terraces. One team member will randomly generate a number of grains and feed them to their teammate, who is blindfolded. They must correctly determine the number of grains in their mouth. If they fail, you must wait 10 minutes before trying again.",
    cardPulls: 3,
  },
  "get-recognized": {
    id: "get-recognized",
    title: "Get Recognized",
    description:
      "A person you do not know personally must come up to you and make it clear they recognize you from the internet. You may try to situate yourself in noticeable places, and act recognizable, but you may not directly solicit recognition, either verbally or in writing. You may not post on social media about your location. In order to be eligible to complete this challenge, you must select which member of your team must be recognized. You must successfully gather footage in which the person is recognizing you; you may not ask them to recreate the moment.",
    cardPulls: 5,
  },
  "taste-test-strawberries": {
    id: "taste-test-strawberries",
    title: "Taste Test Strawberries",
    description:
      "It’s strawberry season! At a strawberry farm, pick three strawberries based on appearance and predict how your blindfolded partner will rank them based on taste. If you do not match, you must wait 30 minutes before trying again.",
    cardPulls: 2,
  },
  "spot-partner-from-ropeway": {
    id: "spot-partner-from-ropeway",
    title: "Spot Your Partner from a Ropeway",
    description: "Japan is renowned for its expansive network of ropeways and gondolas. One player must position themselves somewhere on the ground visible from a ropeway. With no collusion, their partner must then ride the ropeway and spot them.",
    cardPulls: 3
  },
  "find-secret-spot-great-garden": {
    id: "find-secret-spot-great-garden",
    title: "Find the Secret Spot at One of Japan's Great Gardens",
    description: "Kenroku-en, Kōraku-en, and Kairaku-en are considered Japan’s “Three Great Gardens.” You must find Amy’s secret location at one of these gardens within 10 minutes, without using your phone. For every one minute past the timer, you must wait at the garden an additional 5 minutes before leaving.",
    cardPulls: 3
  },
  "build-house-of-cards": {
    id: "build-house-of-cards",
    title: "Build a House of Cards at a Gassho-zukuri House",
    description: "Gassho-zukuri is a rare Japanese architectural style of farmhouse, featuring steeply slanted thatched roofs. Go to any gassho-zukuri house and construct a two story house of cards. If your house falls, you must wait 30 minutes before trying again.",
    cardPulls: 3
  },
  "record-iconic-sound": {
    id: "record-iconic-sound",
    title: "Record an Iconic Sound",
    description:
      "In 1996, the Japanese government compiled a list of the “100 Soundscapes of Japan.” Record one of these sounds.",
    cardPulls: 2,
  },
  "taste-test-conveyor-belt-sushi": {
    id: "taste-test-conveyor-belt-sushi",
    title: "Taste Test Conveyor Belt Sushi",
    description:
      "Go to any conveyor belt sushi restaurant and order three pieces of sushi at varying price points. Your partner, blindfolded, must try all of them and rank them on how expensive they believe them to be. If they are incorrect, you must try again at a different sushi place.",
    cardPulls: 2,
  },
  "find-a-sika-deer": {
    id: "find-a-sika-deer",
    title: "Find a Sika Deer",
    description:
      "The Sika Deer, or Japanese Deer, are relatively common across the country. In some contexts, these deer are considered messengers of the gods. Find any deer in the wild. This can include managed areas, just not zoos or deers in obvious captivity.",
    cardPulls: 3,
  },
  "bamboozle-in-bamboo": {
    id: "bamboozle-in-bamboo",
    title: "Bamboozle in Bamboo",
    description:
      "Find a bamboo forest dense enough that one team member can be completely hidden by nothing other than bamboo. Take a photo, and the audience must fail to correctly guess which part of the photo your team member is in.",
    cardPulls: 2,
  },
  "mind-meld-tokubetsu-meisho": {
    id: "mind-meld-tokubetsu-meisho",
    title: "Mind Meld at a Tokubetsu Meishō",
    description:
      "Japan has designated 36 places as tokubetsu meishō, Special Places of Scenic Beauty. Visit one and select a view for both team members to look at. They must each note the five most beautiful things (in one word) that they saw. At least three of the five words listed must match. If you fail, wait 30 minutes before trying again.",
    cardPulls: 3,
  },
  "have-an-amazing-time-at-a-baseball-game": {
    id: "have-an-amazing-time-at-a-baseball-game",
    title: "Have an Amazing Time at a Baseball Game",
    description:
      "Baseball is Japan’s most popular sport, and there are six NPB games happening across the country each day we are playing. Get into the stadium for any game and spend at least half an hour having an amazing time there. You must witness some of the game.",
    cardPulls: 5,
  },
  "evoke-cinema-at-a-ghibli-site": {
    id: "evoke-cinema-at-a-ghibli-site",
    title: "Evoke Cinema at a Ghibli Site",
    description:
      "At any of the 10 locations confirmed to have inspired a Studio Ghibli film, take a photo and make a poll asking What Ghibli Movie Is This. The correct answer must be the top answer.",
    cardPulls: 3,
  },
  "photograph-a-moving-shinkansen": {
    id: "photograph-a-moving-shinkansen",
    title: "Photograph a Moving Shinkansen",
    description:
      "Pointing your camera perpendicular to the track, take a picture of a moving shinkansen where the nose of the shinkansen is visible.",
    cardPulls: 2,
  },
  "smell-an-amazing-smell": {
    id: "smell-an-amazing-smell",
    title: "Smell an Amazing Smell",
    description:
      "At one of the 100 Sites of Good Fragrance, each team member must write down three adjectives to describe the smell and match on at least one word.",
    cardPulls: 2,
  },
  "evaluate-a-unesco-world-heritage-site": {
    id: "evaluate-a-unesco-world-heritage-site",
    title: "Evaluate a UNESCO World Heritage Site",
    description:
      "Go to any UNESCO World Heritage Site and, with no prior research, correctly determine under which of the 12 criteria it qualifies under.",
    cardPulls: 4,
  },
  "draw-one-of-japans-12-original-castles": {
    id: "draw-one-of-japans-12-original-castles",
    title: "Draw One of Japan's 12 Original Castles",
    description:
      "Visit one of Japan’s 12 Original Castles and draw it, posting your drawing online with a poll asking the audience which of the 12 you drew. Your castle’s name must be the most common answer.",
    cardPulls: 3,
  },
  "buy-the-same-item-at-a-konbini": {
    id: "buy-the-same-item-at-a-konbini",
    title: "Buy the Same Item at a Konbini",
    description:
      "With no prior collusion, you and your partner must go to two separate convenience stores and purchase identical items. Neither team member may repeat either their or their teammate’s items. You may try every 10 minutes.",
    cardPulls: 1,
  },
  "stand-where-tom-stood": {
    id: "stand-where-tom-stood",
    title: "Stand Where Tom Stood",
    description:
      "Memorize and word-for-word recreate the introduction of any Tom Scott video in the place where it was filmed. If you fail, you must wait 45 minutes before trying again.",
    cardPulls: 4,
  },
  "go-to-an-abandoned-station": {
    id: "go-to-an-abandoned-station",
    title: "Go to an Abandoned Station",
    description:
      "Get off a train at a station where nobody else is getting off the train. Then get on the train when nobody else is getting on the train. These things must be done at the same station.",
    cardPulls: 2,
  },
  "skip-a-stone": {
    id: "skip-a-stone",
    title: "Skip a Stone",
    description:
      "Your rock must skip at least three times. You may practice, but may only make one official attempt every five minutes. You may switch who is attempting at any time.",
    cardPulls: 1,
  },
  "recreate-a-scene-at-a-hide-and-seek-hiding-spot": {
    id: "recreate-a-scene-at-a-hide-and-seek-hiding-spot",
    title: "Recreate a Scene at a Hide and Seek Hiding Spot",
    description:
      "At any hiding spot from Season 12, word-for-word recreate any 45 second segment in the place where it was filmed. If you fail, you must wait 45 minutes before trying again.",
    cardPulls: 3,
  },
  "see-the-sunset-at-one-of-the-100-most-beautiful-sunset-spots": {
    id: "see-the-sunset-at-one-of-the-100-most-beautiful-sunset-spots",
    title: "See the Sunset at One of the 100 Most Beautiful Sunset Spots",
    description:
      "You must be there at the moment of sunset. If both teams are at the same spot at sunset, they both get the reward.",
    cardPulls: 6,
  },
  "get-on-island-time": {
    id: "get-on-island-time",
    title: "Get on Island Time",
    description:
      "Get legally intoxicated on any island apart from Japan’s main four.",
    cardPulls: 2,
  },
  "predict-your-partners-taste-at-a-market": {
    id: "predict-your-partners-taste-at-a-market",
    title: "Predict Your Partner's Taste at a Market",
    description:
      "At a market, one teammate must purchase three items and correctly guess how their partner will rank them in a blindfolded taste test.",
    cardPulls: 2,
  },
  "collect-a-dam-trading-card": {
    id: "collect-a-dam-trading-card",
    title: "Collect a Dam Trading Card",
    description:
      "In 2007, the Japanese Government began handing out trading cards to visitors of Japan’s dams. Go to a dam and get one!",
    cardPulls: 2,
  },
  "eat-one-of-your-cards": {
    id: "eat-one-of-your-cards",
    title: "Eat One of Your Cards",
    description:
      "Eat any card you currently have in your hand. It cannot be played from your stomach.",
    cardPulls: 0,
  },
  "find-someone-else-filming": {
    id: "find-someone-else-filming",
    title: "Find Someone Else Filming",
    description:
      "Find anyone using a camera on a stationary tripod.",
    cardPulls: 2,
  },
  "find-amys-mystery-item": {
    id: "find-amys-mystery-item",
    title: "Find Amy's Mystery Item",
    description:
      "Read Amy’s Clue, then situate yourself anywhere to start this challenge. When ready, reveal Amy’s Mystery Item. You have 1 minute to find that item.",
    cardPulls: 3,
  },
  "see-three-viewers-at-the-three-views": {
    id: "see-three-viewers-at-the-three-views",
    title: "See Three Viewers at the Three Views",
    description:
      "The Three Views of Japan is the historic list of Japan’s three most iconic sites. Visit one of these places and set up a shot where you believe exactly 3 people will enter the shot in a period of 60 seconds. You have unlimited attempts.",
    cardPulls: 4,
  },
  "eat-your-prefectures-signature-dish": {
    id: "eat-your-prefectures-signature-dish",
    title: "Eat Your Prefecture's Signature Dish",
    description:
      "Within one hour of disembarking a train, find your prefecture’s signature dish and eat at least one bite. You may not use your phone.",
    cardPulls: 2,
  },
  "go-to-a-dentoteki-kenzobutsu-gun": {
    id: "go-to-a-dentoteki-kenzobutsu-gun",
    title: "Go to a Dentōteki Kenzōbutsu-gun",
    description:
      "Go to one of Japan’s 129 Dentōteki Kenzōbutsu-gun, protected groups of traditional buildings. After 15 minutes of exploration, you must correctly guess which of three formal designations it holds.",
    cardPulls: 2,
  },
  "be-alone-at-a-restaurant": {
    id: "be-alone-at-a-restaurant",
    title: "Be Alone at a Restaurant",
    description:
      "Order, be served, and consume an entire menu item at a sit-down restaurant that has no other customers during the entirety of your visit.",
    cardPulls: 1,
  },
  "complete-the-japan-food-hunt": {
    id: "complete-the-japan-food-hunt",
    title: "Complete the Japan Food Hunt",
    description:
      "After disembarking at any station, and without using your phone, one team member must consume six of the eight following items within one hour: Sushi, mochi, Coolish, Pocari Sweat, yakitori, takoyaki, taiyaki, and matcha. You may not buy anything from the same store.",
    cardPulls: 1,
  },
} as const satisfies Record<string, SeasonNineteenChallenge>;

// Later graphics sometimes expand or revise the original reveal. Keep the
// wording printed on screen, including typos, in playback order.
export const challengeDescriptionChanges = [
  {
    ...episodeOne(2798),
    challenge: "survive-the-batting-cage",
    description:
      "Japan’s love affair with baseball extends to its arcades, where batting cages remain highly popular. In this challenge, you have to hit at least three out five pitches at a batting cage. If you fail, you must wait 10 minutes before trying again. You may not practice",
  },
  {
    ...episodeTwo(2948),
    challenge: "catvenger-hunt-part-deux",
    description:
      "Before leaving the prefecture, find four of these five cats. They must be different cats:\n• A meowing cat\n• A cat that is licking itself\n• A cat that is touching you (You may not get closer than 1 foot from the cat to begin this; the cat must cover the remaining 1 foot)\n• A cat that is all one color\n• A cat that is being pet by someone who is not you or your partner",
  },
  {
    ...episodeThree(531),
    challenge: "hide-at-japan-landscape",
    description:
      "At one of the 100 Landscapes of Japan, one partner must secretly generate a number 2-10 and then hide in a place where they believe it will take their partner that numbers of minutes to find them. Without knowing the intended hide time, their partner must then find the hider within one minute of that time. You may make an attempt every 10 minutes.",
  },
  {
    ...episodeThree(1659),
    challenge: "find-secret-spot-great-garden",
    description:
      "Kenroku-en, Kōraku-en, and Kairaku-en are considered Japan’s “three great gardens,” the most beautiful in the country. Just outside one of these gardens, reveal Amy’s Secret Location for that garden. You must now find Amy’s secret location in the next 10 minutes. You may not use your phone. For every one minute past the timer, you must wait at the garden an additional 5 minutes before leaving.",
  },
  {
    ...episodeThree(1994),
    challenge: "spot-partner-from-ropeway",
    description:
      "Japan is renowned for its expansive network of ropeways and gondolas. To begin this challenge, one player must secretly generate a random number 250-500, then situation themselves at least that many feet from the ropeway station. Their partner must then ride the ropeway and attempt to spot them. The moment the ropeway begins its journey, your partner may send a top-down photo of themselves. You may not collude beforehand. If you fail, you may try again on your descent. If you fail again, you must switch roles before reattempting.",
  },
  {
    ...episodeThree(3400),
    challenge: "build-house-of-cards",
    description:
      "Gassho-zukuri is a rare Japanese architectural style of farmhouse, featuring steeply slanted thatched roofs. Coincidentally, you can build a house of cards in a very similar shape to them. Go to any gassho-zukuri house and construct a two story house of cards. If your house falls, you must wait 30 minutes before trying again. Falling is defined as any cards tipping over and hitting their flat parts on the ground. You must use your Jet Lag cards. You may practice.",
  },
  {
    ...episodeFour(1764),
    challenge: "record-iconic-sound",
    description:
      "In 1996, the Japanese government compiled a list of the “100 Soundscapes of Japan,” 100 sounds most representative of the country. Record one of these sounds. Your recording must have a clearly audible sound made by whatever the source in question is, which you did not help create.",
  },
  {
    ...episodeFour(2074),
    challenge: "taste-rice-at-rice-field",
    description:
      "It is peak rice-growing season in Japan. Visit a field of rice terraces with some rice. One team member will randomly generate a number of grains from 3 to 20 and feed them to their teammate, who is blindfolded. They must correctly determine the number of grains in their mouth. If they fail, you must wait 10 minutes before trying again.",
  },
  {
    ...episodeFive(876),
    challenge: "photograph-a-moving-shinkansen",
    description:
      "Go at least two miles away from where a Shinkansen stops. This location may not be a train platform. Pointing your camera perpendicular to the track, take a picture of a moving shinkansen. The nose of the shinkansen must be in frame, and the height of the shinkansen must take up at least 1/4 of the frame. You may take one picture per train.",
  },
  {
    ...episodeFive(988),
    challenge: "smell-an-amazing-smell",
    description:
      "Go to one of the 100 Sites of Good Fragrance.\nAt the site, each team member must write down three adjectives to describe the smell. They must match on at least one word. If you fail, wait 30 minutes and try again. You may not repeat words.",
  },
  {
    ...episodeFive(1851),
    challenge: "draw-one-of-japans-12-original-castles",
    description:
      "Most of Japan’s original castles have been destroyed; only 12 Genzon Tenshu, or castles with their original keeps intact, remain, scattered across the country. Visit one of these castles and draw it, posting your drawing online with a poll asking the audience which of the 12 you drew. You may not link the audience to any specific list of the castles. Your castle’s name must be the most common answer. If you fail, you must wait 30 minutes and try again.",
  },
  {
    ...episodeSix(214),
    challenge: "mind-meld-tokubetsu-meisho",
    description:
      "Japan has designated 36 places as tokubetsu meishō, Special Places of Scenic Beauty. Once within 15 miles of the site and with the site in view, select a view for both team members to look at. They must each note the five most beautiful things (in one word) that they saw. Without communicating these lists to their partner ahead of time, at least three of the five words listed must match. If you fail, wait 30 minutes before trying again.",
  },
  {
    ...episodeSix(1089),
    challenge: "evaluate-a-unesco-world-heritage-site",
    description:
      "Japan has many UNESCO World Heritage Sites. Each UNESCO World Heritage Site qualifies under at least one of ten selection criteria. After taking in the site for at least 20 minutes, guess which criteria it qualifies under. If you are wrong, study for another 20 minutes and guess again. If it qualifies under multiple criteria, you must correctly guess all of them. Right answers will be confirmed. Your partner will tell you how many categories it qualifies under before beginning.",
  },
  {
    ...episodeSix(2115),
    challenge: "bamboozle-in-bamboo",
    description:
      "Bamboo grows in dense forests all over the country. Find a bamboo forest dense enough that one team member can be completely hidden by nothing other than bamboo. To verify, you must take a photo from fewer than 20 meters away. Divide this photo into four equal sections and post it online asking the audience which section they think your teammate is in. If the correct answer gets more than 50% of the vote, you fail and must wait 30 minutes before trying again.",
  },
  {
    ...episodeSeven(123),
    challenge: "go-to-an-abandoned-station",
    description:
      "Get off a train at a station where nobody else is getting off the train. Then get on the train when nobody else is getting on the train. These things must be done at the same station.\nMetro stops don’t count.",
  },
  {
    ...episodeSeven(974),
    challenge: "predict-your-partners-taste-at-a-market",
    description:
      "Go to any market with over 1,000 reviews on Google Maps. One teammate must purchase three items, stating which they believe their partner will rank as their favorite, second favorite, and least favorite. Their teammate will then do a blind taste test, and rank the items. If the rankings match, this challenge is complete. If they do not, you must wait 30 minutes, switch roles, and try again with different foods.",
  },
  {
    ...episodeSeven(2166),
    challenge: "collect-a-dam-trading-card",
    description:
      "In 2007, the Ministry of Land, Infrastructure, Transport, and Tourism and Water Resources Organization began handing out dam trading cards to visitors of Japan’s dams. They have since grown in popularity, with over 500 dams now providing cards. Go to a dam and get one!\n\nThe dam card IS a playable card and can be used to block the opposing team from attempting a water-based challenge when that challenge enters the board.",
  },
  {
    ...episodeSeven(3613),
    challenge: "see-the-sunset-at-one-of-the-100-most-beautiful-sunset-spots",
    description:
      "You must be there at the exact moment of sunset.",
  },
  {
    ...finale(2109),
    challenge: "eat-your-prefectures-signature-dish",
    description:
      "Each prefecture of Japan has its own signature dish. Within one hour of disembarking a train, find your prefecture’s dish and eat at least one bite.\nYou may not use your phone to navigate. You may use it to confirm you found the correct dish.\nIf you fail you may reattempt starting at a different station.",
  },
] as const satisfies readonly (SeasonNineteenTimestamp & {
  challenge: SeasonNineteenChallengeId;
  description: string;
})[];

/**
 * First clear appearance of each Challenge Completed animation, in seconds
 * to the next tenth. The same cue closes the attempt, removes the challenge
 * and unlocks the prefecture for the team and any Magic Mirror recipient.
 */
const completionGraphics = {
  "shoot-a-bullseye": episodeOne(1290.6),
  "survive-the-batting-cage": episodeOne(3129.8),
  "play-suikawari": episodeOne(3385.2),
  "japan-scavenger-hunt": episodeOne(4772.6),
  "answer-riddle-under-bridge": episodeTwo(534.5),
  "leave-prefecture-by-boat": episodeTwo(1054.4),
  "flip-remarkable-water": episodeTwo(2462),
  "catvenger-hunt-part-deux": episodeTwo(3197.5),
  "get-recognized": episodeTwo(3992.9),
  "hide-at-japan-landscape": episodeThree(960.3),
  "find-secret-spot-great-garden": episodeThree(1956.6),
  "spot-partner-from-ropeway": episodeThree(2628.7),
  "build-house-of-cards": episodeFour(839.9),
  "taste-test-conveyor-belt-sushi": episodeFour(1280.2),
  "record-iconic-sound": episodeFour(1846.4),
  "taste-rice-at-rice-field": episodeFour(2256.4),
  "photograph-a-moving-shinkansen": episodeFive(1291.8),
  "smell-an-amazing-smell": episodeFive(1332.9),
  "draw-one-of-japans-12-original-castles": episodeFive(2126.4),
  "buy-the-same-item-at-a-konbini": episodeFive(2900.6),
  "mind-meld-tokubetsu-meisho": episodeSix(550.9),
  "have-an-amazing-time-at-a-baseball-game": episodeSix(1386.4),
  "evaluate-a-unesco-world-heritage-site": episodeSix(1539.8),
  "bamboozle-in-bamboo": episodeSix(2356.7),
  "skip-a-stone": episodeSix(4072),
  "go-to-an-abandoned-station": episodeSeven(677.6),
  "predict-your-partners-taste-at-a-market": episodeSeven(1216.6),
  "eat-one-of-your-cards": episodeSeven(1951.9),
  "collect-a-dam-trading-card": episodeSeven(2584.1),
  "find-amys-mystery-item": episodeSeven(3234.9),
  "see-the-sunset-at-one-of-the-100-most-beautiful-sunset-spots": episodeSeven(3805.9),
  "be-alone-at-a-restaurant": finale(916.8),
  "eat-your-prefectures-signature-dish": finale(2380.2),
} satisfies Partial<Record<SeasonNineteenChallengeId, SeasonNineteenTimestamp>>;

function completeChallenge<Attempt extends string>(
  challenge: keyof typeof completionGraphics,
  team: SeasonNineteenTeamId,
  attempt: Attempt,
) {
  const result = { ...completionGraphics[challenge], challenge, team };
  return [
    { ...result, kind: "attempt-ended", attempt, outcome: "completed" },
    { ...result, kind: "completed" },
  ] as const;
}

/** Challenge-board changes and attempt lifecycles in editorial order. */
export const seasonNineteenChallengeEvents = [
  { ...episodeOne(205), kind: "revealed", challenge: "catch-a-fish" },
  { ...episodeOne(211), kind: "revealed", challenge: "leave-prefecture-by-boat" },
  { ...episodeOne(218), kind: "revealed", challenge: "shoot-a-bullseye" },
  { ...episodeOne(227), kind: "revealed", challenge: "survive-the-batting-cage" },
  { ...episodeOne(232), kind: "revealed", challenge: "japan-scavenger-hunt" },
  {
    ...episodeOne(458),
    kind: "attempt-started",
    attempt: "adam-tom-scavenger-1",
    team: "adam-tom",
    challenge: "japan-scavenger-hunt",
  },
  {
    ...episodeOne(464),
    kind: "attempt-started",
    attempt: "sam-ben-scavenger-1",
    team: "sam-ben",
    challenge: "japan-scavenger-hunt",
  },
  {
    ...episodeOne(584),
    kind: "attempt-ended",
    attempt: "sam-ben-scavenger-1",
    team: "sam-ben",
    challenge: "japan-scavenger-hunt",
    outcome: "abandoned",
  },
  {
    ...episodeOne(589),
    kind: "attempt-started",
    attempt: "sam-ben-bullseye-1",
    team: "sam-ben",
    challenge: "shoot-a-bullseye",
  },
  ...completeChallenge(
    "shoot-a-bullseye",
    "sam-ben",
    "sam-ben-bullseye-1",
  ),
  { ...episodeOne(1379), kind: "revealed", challenge: "play-suikawari" },
  {
    ...episodeOne(1539),
    kind: "attempt-ended",
    attempt: "adam-tom-scavenger-1",
    team: "adam-tom",
    challenge: "japan-scavenger-hunt",
    outcome: "failed",
  },
  {
    ...episodeOne(1654),
    kind: "attempt-started",
    attempt: "adam-tom-batting-1",
    team: "adam-tom",
    challenge: "survive-the-batting-cage",
  },
  {
    ...episodeOne(1787),
    kind: "attempt-ended",
    attempt: "adam-tom-batting-1",
    team: "adam-tom",
    challenge: "survive-the-batting-cage",
    outcome: "unavailable",
  },
  {
    ...episodeOne(2149),
    kind: "attempt-started",
    attempt: "adam-tom-scavenger-2",
    team: "adam-tom",
    challenge: "japan-scavenger-hunt",
  },
  {
    ...episodeOne(2527),
    kind: "attempt-ended",
    attempt: "adam-tom-scavenger-2",
    team: "adam-tom",
    challenge: "japan-scavenger-hunt",
    outcome: "abandoned",
  },
  {
    ...episodeOne(2528),
    kind: "attempt-started",
    attempt: "adam-tom-suikawari-1",
    team: "adam-tom",
    challenge: "play-suikawari",
  },
  {
    ...episodeOne(2561),
    kind: "attempt-started",
    attempt: "sam-ben-batting-1",
    team: "sam-ben",
    challenge: "survive-the-batting-cage",
  },
  {
    ...episodeOne(2850),
    kind: "attempt-ended",
    attempt: "sam-ben-batting-1",
    team: "sam-ben",
    challenge: "survive-the-batting-cage",
    outcome: "failed",
  },
  {
    ...episodeOne(3044),
    kind: "attempt-ended",
    attempt: "adam-tom-suikawari-1",
    team: "adam-tom",
    challenge: "play-suikawari",
    outcome: "failed",
  },
  {
    ...episodeOne(3082),
    kind: "attempt-started",
    attempt: "sam-ben-batting-2",
    team: "sam-ben",
    challenge: "survive-the-batting-cage",
  },
  ...completeChallenge(
    "survive-the-batting-cage",
    "sam-ben",
    "sam-ben-batting-2",
  ),
  { ...episodeOne(3284), kind: "revealed", challenge: "show-one-monkey" },
  {
    ...episodeOne(3339),
    kind: "attempt-started",
    attempt: "adam-tom-suikawari-2",
    team: "adam-tom",
    challenge: "play-suikawari",
  },
  ...completeChallenge(
    "play-suikawari",
    "adam-tom",
    "adam-tom-suikawari-2",
  ),
  { ...episodeOne(3613), kind: "revealed", challenge: "find-prefectural-bird" },
  {
    ...episodeOne(3958),
    kind: "attempt-started",
    attempt: "adam-tom-scavenger-3",
    team: "adam-tom",
    challenge: "japan-scavenger-hunt",
  },
  { ...episodeOne(4416), kind: "removed", challenge: "show-one-monkey" },
  { ...episodeOne(4416), kind: "removed", challenge: "find-prefectural-bird" },
  { ...episodeOne(4496), kind: "revealed", challenge: "flip-remarkable-water" },
  {
    ...episodeOne(4529),
    kind: "revealed",
    challenge: "answer-riddle-under-bridge",
  },
  {
    ...episodeOne(4561),
    kind: "attempt-started",
    attempt: "sam-ben-riddle-1",
    team: "sam-ben",
    challenge: "answer-riddle-under-bridge",
  },
  ...completeChallenge(
    "japan-scavenger-hunt",
    "adam-tom",
    "adam-tom-scavenger-3",
  ),
  {
    ...episodeTwo(188),
    kind: "revealed",
    challenge: "find-a-clam",
  },
  ...completeChallenge(
    "answer-riddle-under-bridge",
    "sam-ben",
    "sam-ben-riddle-1",
  ),
  {
    ...episodeTwo(652),
    kind: "revealed",
    challenge: "catvenger-hunt-part-deux",
  },
  {
    ...episodeTwo(938),
    kind: "attempt-started",
    attempt: "adam-tom-boat-1",
    team: "adam-tom",
    challenge: "leave-prefecture-by-boat",
  },
  ...completeChallenge(
    "leave-prefecture-by-boat",
    "adam-tom",
    "adam-tom-boat-1",
  ),
  {
    ...episodeTwo(1175),
    kind: "revealed",
    challenge: "hide-at-japan-landscape",
  },
  {
    ...episodeTwo(1525),
    kind: "attempt-started",
    attempt: "sam-ben-fish-1",
    team: "sam-ben",
    challenge: "catch-a-fish",
  },
  {
    ...episodeTwo(1720),
    kind: "attempt-started",
    attempt: "sam-ben-clam-1",
    team: "sam-ben",
    challenge: "find-a-clam",
  },
  {
    ...episodeTwo(2120),
    kind: "attempt-ended",
    attempt: "sam-ben-fish-1",
    team: "sam-ben",
    challenge: "catch-a-fish",
    outcome: "abandoned",
  },
  {
    ...episodeTwo(2120),
    kind: "attempt-ended",
    attempt: "sam-ben-clam-1",
    team: "sam-ben",
    challenge: "find-a-clam",
    outcome: "abandoned",
  },
  {
    ...episodeTwo(2159),
    kind: "attempt-started",
    attempt: "sam-ben-water-1",
    team: "sam-ben",
    challenge: "flip-remarkable-water",
  },
  ...completeChallenge(
    "flip-remarkable-water",
    "sam-ben",
    "sam-ben-water-1",
  ),
  {
    ...episodeTwo(2555),
    kind: "revealed",
    challenge: "taste-rice-at-rice-field",
  },
  {
    ...episodeTwo(2613),
    kind: "attempt-started",
    attempt: "adam-tom-fish-1",
    team: "adam-tom",
    challenge: "catch-a-fish",
  },
  {
    ...episodeTwo(2945),
    kind: "attempt-started",
    attempt: "sam-ben-catvenger-1",
    team: "sam-ben",
    challenge: "catvenger-hunt-part-deux",
  },
  ...completeChallenge(
    "catvenger-hunt-part-deux",
    "sam-ben",
    "sam-ben-catvenger-1",
  ),
  {
    ...episodeTwo(3367),
    kind: "revealed",
    challenge: "find-prefectural-bird",
  },
  {
    ...episodeTwo(3542),
    kind: "attempt-ended",
    attempt: "adam-tom-fish-1",
    team: "adam-tom",
    challenge: "catch-a-fish",
    outcome: "abandoned",
  },
  {
    ...episodeTwo(3793),
    kind: "removed",
    challenge: "find-prefectural-bird",
  },
  {
    ...episodeTwo(3793),
    kind: "removed",
    challenge: "find-a-clam",
  },
  {
    ...episodeTwo(3827),
    kind: "revealed",
    challenge: "get-recognized",
  },
  {
    ...episodeTwo(3875),
    kind: "attempt-started",
    attempt: "adam-tom-recognized-1",
    team: "adam-tom",
    challenge: "get-recognized",
  },
  {
    ...episodeTwo(3885),
    kind: "revealed",
    challenge: "taste-test-strawberries",
  },
  {
    ...episodeTwo(3941),
    kind: "attempt-started",
    attempt: "adam-tom-rice-1",
    team: "adam-tom",
    challenge: "taste-rice-at-rice-field",
  },
  ...completeChallenge(
    "get-recognized",
    "adam-tom",
    "adam-tom-recognized-1",
  ),
  {
    ...episodeTwo(4009),
    kind: "attempt-ended",
    attempt: "adam-tom-rice-1",
    team: "adam-tom",
    challenge: "taste-rice-at-rice-field",
    outcome: "abandoned",
  },
  {
    ...episodeThree(264),
    kind: "revealed",
    challenge: "spot-partner-from-ropeway"
  },
  {
    ...episodeThree(551),
    kind: "attempt-started",
    attempt: "sam-ben-landscape-1",
    team: "sam-ben",
    challenge: "hide-at-japan-landscape",
  },
  {
    ...episodeThree(740),
    kind: "attempt-ended",
    attempt: "sam-ben-landscape-1",
    team: "sam-ben",
    challenge: "hide-at-japan-landscape",
    outcome: "failed",
  },
  {
    ...episodeThree(784),
    kind: "attempt-started",
    attempt: "sam-ben-landscape-2",
    team: "sam-ben",
    challenge: "hide-at-japan-landscape",
  },
  {
    ...episodeThree(835),
    kind: "attempt-ended",
    attempt: "sam-ben-landscape-2",
    team: "sam-ben",
    challenge: "hide-at-japan-landscape",
    outcome: "failed",
  },
  {
    ...episodeThree(871),
    kind: "attempt-started",
    attempt: "sam-ben-landscape-3",
    team: "sam-ben",
    challenge: "hide-at-japan-landscape",
  },
  ...completeChallenge(
    "hide-at-japan-landscape",
    "sam-ben",
    "sam-ben-landscape-3",
  ),
  {
    ...episodeThree(1050),
    kind: "revealed",
    challenge: "find-secret-spot-great-garden"
  },
  {
    ...episodeThree(1683),
    kind: "attempt-started",
    challenge: "find-secret-spot-great-garden",
    attempt: "adam-tom-garden-1",
    team: "adam-tom"
  },
  ...completeChallenge(
    "find-secret-spot-great-garden",
    "adam-tom",
    "adam-tom-garden-1",
  ),
  {
    ...episodeThree(2025),
    kind: "attempt-started",
    challenge: "spot-partner-from-ropeway",
    attempt: "sam-ben-ropeway-1",
    team: "sam-ben"
  },
  {
    ...episodeThree(2147),
    kind: "revealed",
    challenge: "build-house-of-cards"
  },
  {
    ...episodeThree(2400),
    kind: "attempt-ended",
    attempt: "sam-ben-ropeway-1",
    team: "sam-ben",
    challenge: "spot-partner-from-ropeway",
    outcome: "failed",
  },
  {
    ...episodeThree(2518),
    kind: "attempt-started",
    attempt: "sam-ben-ropeway-2",
    team: "sam-ben",
    challenge: "spot-partner-from-ropeway",
  },
  ...completeChallenge(
    "spot-partner-from-ropeway",
    "sam-ben",
    "sam-ben-ropeway-2",
  ),
  {
    ...episodeThree(2919),
    kind: "revealed",
    challenge: "record-iconic-sound"
  },
  {
    ...episodeThree(3428),
    kind: "attempt-started",
    challenge: "build-house-of-cards",
    attempt: "adam-tom-house-of-cards-1",
    team: "adam-tom"
  },
  {
    ...episodeThree(3446),
    kind: "attempt-started",
    challenge: "build-house-of-cards",
    attempt: "sam-ben-house-of-cards-1",
    team: "sam-ben"
  },
  {
    ...episodeThree(3582),
    kind: "attempt-ended",
    challenge: "build-house-of-cards",
    attempt: "adam-tom-house-of-cards-1",
    team: "adam-tom",
    outcome: "failed"
  },
  {
    ...episodeFour(302),
    kind: "attempt-ended",
    challenge: "build-house-of-cards",
    attempt: "sam-ben-house-of-cards-1",
    team: "sam-ben",
    outcome: "failed",
  },
  {
    ...episodeFour(574),
    kind: "attempt-started",
    challenge: "build-house-of-cards",
    attempt: "adam-tom-house-of-cards-2",
    team: "adam-tom",
  },
  {
    ...episodeFour(603),
    kind: "attempt-ended",
    challenge: "build-house-of-cards",
    attempt: "adam-tom-house-of-cards-2",
    team: "adam-tom",
    outcome: "failed",
  },
  {
    ...episodeFour(790),
    kind: "attempt-started",
    challenge: "build-house-of-cards",
    attempt: "adam-tom-house-of-cards-3",
    team: "adam-tom",
  },
  ...completeChallenge(
    "build-house-of-cards",
    "adam-tom",
    "adam-tom-house-of-cards-3",
  ),
  {
    ...episodeFour(897),
    kind: "revealed",
    challenge: "taste-test-conveyor-belt-sushi",
  },
  {
    ...episodeFour(1121),
    kind: "attempt-started",
    challenge: "taste-test-conveyor-belt-sushi",
    attempt: "sam-ben-sushi-1",
    team: "sam-ben",
  },
  ...completeChallenge(
    "taste-test-conveyor-belt-sushi",
    "sam-ben",
    "sam-ben-sushi-1",
  ),
  {
    ...episodeFour(1451),
    kind: "revealed",
    challenge: "find-a-sika-deer",
  },
  {
    ...episodeFour(1765),
    kind: "attempt-started",
    challenge: "record-iconic-sound",
    attempt: "adam-tom-iconic-sound-1",
    team: "adam-tom",
  },
  ...completeChallenge(
    "record-iconic-sound",
    "adam-tom",
    "adam-tom-iconic-sound-1",
  ),
  {
    ...episodeFour(1921),
    kind: "revealed",
    challenge: "bamboozle-in-bamboo",
  },
  {
    ...episodeFour(2075),
    kind: "attempt-started",
    challenge: "taste-rice-at-rice-field",
    attempt: "sam-ben-rice-1",
    team: "sam-ben",
  },
  ...completeChallenge(
    "taste-rice-at-rice-field",
    "sam-ben",
    "sam-ben-rice-1",
  ),
  {
    ...episodeFour(2435),
    kind: "revealed",
    challenge: "mind-meld-tokubetsu-meisho",
  },
  { ...episodeFive(113), kind: "removed", challenge: "catch-a-fish" },
  { ...episodeFive(116), kind: "removed", challenge: "find-a-sika-deer" },
  {
    ...episodeFive(129),
    kind: "revealed",
    challenge: "have-an-amazing-time-at-a-baseball-game",
  },
  {
    ...episodeFive(133),
    kind: "revealed",
    challenge: "evoke-cinema-at-a-ghibli-site",
  },
  {
    ...episodeFive(248),
    kind: "removed",
    challenge: "evoke-cinema-at-a-ghibli-site",
  },
  {
    ...episodeFive(248),
    kind: "removed",
    challenge: "taste-test-strawberries",
  },
  { ...episodeFive(248), kind: "removed", challenge: "bamboozle-in-bamboo" },
  { ...episodeFive(252), kind: "revealed", challenge: "find-a-clam" },
  {
    ...episodeFive(258),
    kind: "revealed",
    challenge: "photograph-a-moving-shinkansen",
  },
  {
    ...episodeFive(272),
    kind: "revealed",
    challenge: "smell-an-amazing-smell",
  },
  {
    ...episodeFive(876),
    kind: "attempt-started",
    challenge: "photograph-a-moving-shinkansen",
    attempt: "sam-ben-photograph-a-moving-shinkansen-episode-5-1",
    team: "sam-ben",
  },
  {
    ...episodeFive(988),
    kind: "attempt-started",
    challenge: "smell-an-amazing-smell",
    attempt: "adam-tom-smell-an-amazing-smell-episode-5-1",
    team: "adam-tom",
  },
  ...completeChallenge(
    "photograph-a-moving-shinkansen",
    "sam-ben",
    "sam-ben-photograph-a-moving-shinkansen-episode-5-1",
  ),
  ...completeChallenge(
    "smell-an-amazing-smell",
    "adam-tom",
    "adam-tom-smell-an-amazing-smell-episode-5-1",
  ),
  {
    ...episodeFive(1412),
    kind: "revealed",
    challenge: "evaluate-a-unesco-world-heritage-site",
  },
  {
    ...episodeFive(1438),
    kind: "revealed",
    challenge: "draw-one-of-japans-12-original-castles",
  },
  {
    ...episodeFive(1851),
    kind: "attempt-started",
    challenge: "draw-one-of-japans-12-original-castles",
    attempt: "sam-ben-draw-one-of-japans-12-original-castles-episode-5-1",
    team: "sam-ben",
  },
  ...completeChallenge(
    "draw-one-of-japans-12-original-castles",
    "sam-ben",
    "sam-ben-draw-one-of-japans-12-original-castles-episode-5-1",
  ),
  {
    ...episodeFive(2240),
    kind: "revealed",
    challenge: "buy-the-same-item-at-a-konbini",
  },
  {
    ...episodeFive(2419),
    kind: "attempt-started",
    challenge: "buy-the-same-item-at-a-konbini",
    attempt: "adam-tom-buy-the-same-item-at-a-konbini-episode-5-1",
    team: "adam-tom",
  },
  {
    ...episodeFive(2572),
    kind: "attempt-ended",
    challenge: "buy-the-same-item-at-a-konbini",
    attempt: "adam-tom-buy-the-same-item-at-a-konbini-episode-5-1",
    team: "adam-tom",
    outcome: "failed",
  },
  {
    ...episodeFive(2639),
    kind: "attempt-started",
    challenge: "buy-the-same-item-at-a-konbini",
    attempt: "adam-tom-buy-the-same-item-at-a-konbini-episode-5-2",
    team: "adam-tom",
  },
  {
    ...episodeFive(2730),
    kind: "attempt-ended",
    challenge: "buy-the-same-item-at-a-konbini",
    attempt: "adam-tom-buy-the-same-item-at-a-konbini-episode-5-2",
    team: "adam-tom",
    outcome: "failed",
  },
  {
    ...episodeFive(2818),
    kind: "attempt-started",
    challenge: "buy-the-same-item-at-a-konbini",
    attempt: "adam-tom-buy-the-same-item-at-a-konbini-episode-5-3",
    team: "adam-tom",
  },
  ...completeChallenge(
    "buy-the-same-item-at-a-konbini",
    "adam-tom",
    "adam-tom-buy-the-same-item-at-a-konbini-episode-5-3",
  ),
  {
    ...episodeFive(2988),
    kind: "revealed",
    challenge: "evoke-cinema-at-a-ghibli-site",
  },
  {
    ...episodeSix(242),
    kind: "attempt-started",
    challenge: "mind-meld-tokubetsu-meisho",
    attempt: "adam-tom-mind-meld-tokubetsu-meisho-episode-6-1",
    team: "adam-tom",
  },
  ...completeChallenge(
    "mind-meld-tokubetsu-meisho",
    "adam-tom",
    "adam-tom-mind-meld-tokubetsu-meisho-episode-6-1",
  ),
  { ...episodeSix(655), kind: "revealed", challenge: "stand-where-tom-stood" },
  {
    ...episodeSix(956),
    kind: "attempt-started",
    challenge: "have-an-amazing-time-at-a-baseball-game",
    attempt: "sam-ben-have-an-amazing-time-at-a-baseball-game-episode-6-1",
    team: "sam-ben",
  },
  {
    ...episodeSix(1118),
    kind: "attempt-started",
    challenge: "evaluate-a-unesco-world-heritage-site",
    attempt: "adam-tom-evaluate-a-unesco-world-heritage-site-episode-6-1",
    team: "adam-tom",
  },
  ...completeChallenge(
    "have-an-amazing-time-at-a-baseball-game",
    "sam-ben",
    "sam-ben-have-an-amazing-time-at-a-baseball-game-episode-6-1",
  ),
  { ...episodeSix(1482), kind: "revealed", challenge: "bamboozle-in-bamboo" },
  ...completeChallenge(
    "evaluate-a-unesco-world-heritage-site",
    "adam-tom",
    "adam-tom-evaluate-a-unesco-world-heritage-site-episode-6-1",
  ),
  {
    ...episodeSix(1636),
    kind: "revealed",
    challenge: "go-to-an-abandoned-station",
  },
  {
    ...episodeSix(2142),
    kind: "attempt-started",
    challenge: "bamboozle-in-bamboo",
    attempt: "sam-ben-bamboozle-in-bamboo-episode-6-1",
    team: "sam-ben",
  },
  ...completeChallenge(
    "bamboozle-in-bamboo",
    "sam-ben",
    "sam-ben-bamboozle-in-bamboo-episode-6-1",
  ),
  {
    ...episodeSix(2460),
    kind: "revealed",
    challenge: "taste-test-strawberries",
  },
  {
    ...episodeSix(3131),
    kind: "removed",
    challenge: "taste-test-strawberries",
  },
  { ...episodeSix(3131), kind: "removed", challenge: "find-a-clam" },
  {
    ...episodeSix(3131),
    kind: "removed",
    challenge: "evoke-cinema-at-a-ghibli-site",
  },
  { ...episodeSix(3220), kind: "revealed", challenge: "skip-a-stone" },
  {
    ...episodeSix(3241),
    kind: "revealed",
    challenge: "recreate-a-scene-at-a-hide-and-seek-hiding-spot",
  },
  {
    ...episodeSix(3271),
    kind: "revealed",
    challenge: "see-the-sunset-at-one-of-the-100-most-beautiful-sunset-spots",
  },
  {
    ...episodeSix(3369),
    kind: "attempt-started",
    challenge: "skip-a-stone",
    attempt: "sam-ben-skip-a-stone-episode-6-1",
    team: "sam-ben",
  },
  {
    ...episodeSix(4027),
    kind: "attempt-started",
    challenge: "skip-a-stone",
    attempt: "adam-tom-skip-a-stone-episode-6-1",
    team: "adam-tom",
  },
  ...completeChallenge(
    "skip-a-stone",
    "sam-ben",
    "sam-ben-skip-a-stone-episode-6-1",
  ),
  {
    ...episodeSix(4090),
    kind: "attempt-ended",
    challenge: "skip-a-stone",
    attempt: "adam-tom-skip-a-stone-episode-6-1",
    team: "adam-tom",
    outcome: "unavailable",
  },
  {
    ...episodeSeven(138),
    kind: "attempt-started",
    challenge: "go-to-an-abandoned-station",
    attempt: "adam-tom-go-to-an-abandoned-station-episode-7-1",
    team: "adam-tom",
  },
  { ...episodeSeven(177), kind: "revealed", challenge: "get-on-island-time" },
  { ...episodeSeven(223), kind: "removed", challenge: "get-on-island-time" },
  {
    ...episodeSeven(417),
    kind: "revealed",
    challenge: "predict-your-partners-taste-at-a-market",
  },
  ...completeChallenge(
    "go-to-an-abandoned-station",
    "adam-tom",
    "adam-tom-go-to-an-abandoned-station-episode-7-1",
  ),
  {
    ...episodeSeven(763),
    kind: "revealed",
    challenge: "collect-a-dam-trading-card",
  },
  {
    ...episodeSeven(974),
    kind: "attempt-started",
    challenge: "predict-your-partners-taste-at-a-market",
    attempt: "sam-ben-predict-your-partners-taste-at-a-market-episode-7-1",
    team: "sam-ben",
  },
  ...completeChallenge(
    "predict-your-partners-taste-at-a-market",
    "sam-ben",
    "sam-ben-predict-your-partners-taste-at-a-market-episode-7-1",
  ),
  {
    ...episodeSeven(1300),
    kind: "revealed",
    challenge: "eat-one-of-your-cards",
  },
  {
    ...episodeSeven(1925),
    kind: "attempt-started",
    challenge: "eat-one-of-your-cards",
    attempt: "sam-ben-eat-one-of-your-cards-episode-7-1",
    team: "sam-ben",
  },
  ...completeChallenge(
    "eat-one-of-your-cards",
    "sam-ben",
    "sam-ben-eat-one-of-your-cards-episode-7-1",
  ),
  {
    ...episodeSeven(1997),
    kind: "revealed",
    challenge: "find-someone-else-filming",
  },
  {
    ...episodeSeven(2079),
    kind: "attempt-started",
    challenge: "find-someone-else-filming",
    attempt: "adam-tom-find-someone-else-filming-episode-7-1",
    team: "adam-tom",
  },
  {
    ...episodeSeven(2119),
    kind: "attempt-ended",
    challenge: "find-someone-else-filming",
    attempt: "adam-tom-find-someone-else-filming-episode-7-1",
    team: "adam-tom",
    outcome: "abandoned",
  },
  {
    ...episodeSeven(2167),
    kind: "attempt-started",
    challenge: "collect-a-dam-trading-card",
    attempt: "adam-tom-collect-a-dam-trading-card-episode-7-1",
    team: "adam-tom",
  },
  {
    ...episodeSeven(2360),
    kind: "attempt-started",
    challenge: "find-someone-else-filming",
    attempt: "sam-ben-find-someone-else-filming-episode-7-1",
    team: "sam-ben",
  },
  ...completeChallenge(
    "collect-a-dam-trading-card",
    "adam-tom",
    "adam-tom-collect-a-dam-trading-card-episode-7-1",
  ),
  {
    ...episodeSeven(2760),
    kind: "revealed",
    challenge: "find-amys-mystery-item",
  },
  {
    ...episodeSeven(3069),
    kind: "attempt-ended",
    challenge: "find-someone-else-filming",
    attempt: "sam-ben-find-someone-else-filming-episode-7-1",
    team: "sam-ben",
    outcome: "abandoned",
  },
  {
    ...episodeSeven(3073),
    kind: "attempt-started",
    challenge: "find-amys-mystery-item",
    attempt: "sam-ben-find-amys-mystery-item-episode-7-1",
    team: "sam-ben",
  },
  ...completeChallenge(
    "find-amys-mystery-item",
    "sam-ben",
    "sam-ben-find-amys-mystery-item-episode-7-1",
  ),
  {
    ...episodeSeven(3457),
    kind: "revealed",
    challenge: "see-three-viewers-at-the-three-views",
  },
  {
    ...episodeSeven(3621),
    kind: "attempt-started",
    challenge: "see-the-sunset-at-one-of-the-100-most-beautiful-sunset-spots",
    attempt: "adam-tom-see-the-sunset-at-one-of-the-100-most-beautiful-sunset-spots-episode-7-1",
    team: "adam-tom",
  },
  ...completeChallenge(
    "see-the-sunset-at-one-of-the-100-most-beautiful-sunset-spots",
    "adam-tom",
    "adam-tom-see-the-sunset-at-one-of-the-100-most-beautiful-sunset-spots-episode-7-1",
  ),
  {
    ...finale(124),
    kind: "revealed",
    challenge: "eat-your-prefectures-signature-dish",
  },
  { ...finale(505), kind: "removed", challenge: "stand-where-tom-stood" },
  { ...finale(505), kind: "removed", challenge: "find-someone-else-filming" },
  {
    ...finale(505),
    kind: "removed",
    challenge: "recreate-a-scene-at-a-hide-and-seek-hiding-spot",
  },
  { ...finale(508), kind: "revealed", challenge: "get-on-island-time" },
  {
    ...finale(517),
    kind: "revealed",
    challenge: "go-to-a-dentoteki-kenzobutsu-gun",
  },
  { ...finale(537), kind: "revealed", challenge: "be-alone-at-a-restaurant" },
  {
    ...finale(617),
    kind: "attempt-started",
    challenge: "be-alone-at-a-restaurant",
    attempt: "sam-ben-be-alone-at-a-restaurant-finale-1",
    team: "sam-ben",
  },
  ...completeChallenge(
    "be-alone-at-a-restaurant",
    "sam-ben",
    "sam-ben-be-alone-at-a-restaurant-finale-1",
  ),
  {
    ...finale(1108),
    kind: "revealed",
    challenge: "complete-the-japan-food-hunt",
  },
  {
    ...finale(2128),
    kind: "attempt-started",
    challenge: "eat-your-prefectures-signature-dish",
    attempt: "adam-tom-eat-your-prefectures-signature-dish-finale-1",
    team: "adam-tom",
  },
  ...completeChallenge(
    "eat-your-prefectures-signature-dish",
    "adam-tom",
    "adam-tom-eat-your-prefectures-signature-dish-finale-1",
  ),
] as const satisfies readonly SeasonNineteenChallengeEvent[];

/** Challenge unlocks use the completion graphic; direct card unlocks use card play. */
export const seasonNineteenPrefectureUnlocks = [
  {
    ...completionGraphics["shoot-a-bullseye"],
    team: "sam-ben",
    prefecture: "Kagoshima",
    challenge: "shoot-a-bullseye",
  },
  {
    ...completionGraphics["survive-the-batting-cage"],
    team: "sam-ben",
    prefecture: "Kumamoto",
    challenge: "survive-the-batting-cage",
  },
  {
    ...completionGraphics["play-suikawari"],
    team: "adam-tom",
    prefecture: "Kagoshima",
    challenge: "play-suikawari",
  },
  {
    ...completionGraphics["japan-scavenger-hunt"],
    team: "adam-tom",
    prefecture: "Miyazaki",
    challenge: "japan-scavenger-hunt",
  },
  {
    ...completionGraphics["answer-riddle-under-bridge"],
    team: "sam-ben",
    prefecture: "Fukuoka",
    challenge: "answer-riddle-under-bridge",
  },
  {
    ...completionGraphics["leave-prefecture-by-boat"],
    team: "adam-tom",
    prefecture: "Oita",
    challenge: "leave-prefecture-by-boat",
  },
  {
    ...completionGraphics["flip-remarkable-water"],
    team: "sam-ben",
    prefecture: "Yamaguchi",
    challenge: "flip-remarkable-water",
  },
  {
    ...completionGraphics["catvenger-hunt-part-deux"],
    team: "sam-ben",
    prefecture: "Hiroshima",
    challenge: "catvenger-hunt-part-deux",
  },
  {
    ...completionGraphics["get-recognized"],
    team: "adam-tom",
    prefecture: "Ehime",
    challenge: "get-recognized",
  },
  {
    ...completionGraphics["hide-at-japan-landscape"],
    team: "sam-ben",
    prefecture: "Okayama",
    challenge: "hide-at-japan-landscape"
  },
  {
    ...episodeThree(1259),
    team: "adam-tom",
    prefecture: "Kagawa",
    card: "unlock-any-prefecture"
  },
  {
    ...completionGraphics["find-secret-spot-great-garden"],
    team: "adam-tom",
    prefecture: "Okayama",
    challenge: "find-secret-spot-great-garden"
  },
  {
    ...completionGraphics["spot-partner-from-ropeway"],
    team: "sam-ben",
    prefecture: "Hyogo",
    challenge: "spot-partner-from-ropeway"
  },
  {
    ...completionGraphics["spot-partner-from-ropeway"],
    team: "adam-tom",
    prefecture: "Hyogo",
    challenge: "spot-partner-from-ropeway",
    card: "curse-magic-mirror"
  },
  {
    ...completionGraphics["build-house-of-cards"],
    team: "adam-tom",
    prefecture: "Osaka",
    challenge: "build-house-of-cards",
  },
  {
    ...completionGraphics["taste-test-conveyor-belt-sushi"],
    team: "sam-ben",
    prefecture: "Osaka",
    challenge: "taste-test-conveyor-belt-sushi",
  },
  {
    ...completionGraphics["record-iconic-sound"],
    team: "adam-tom",
    prefecture: "Kyoto",
    challenge: "record-iconic-sound",
  },
  {
    ...completionGraphics["taste-rice-at-rice-field"],
    team: "sam-ben",
    prefecture: "Kyoto",
    challenge: "taste-rice-at-rice-field",
  },
  {
    ...episodeFive(558),
    team: "sam-ben",
    prefecture: "Shiga",
    card: "unlock-any-prefecture-2",
  },
  {
    ...completionGraphics["photograph-a-moving-shinkansen"],
    team: "sam-ben",
    prefecture: "Gifu",
    challenge: "photograph-a-moving-shinkansen",
  },
  {
    ...completionGraphics["smell-an-amazing-smell"],
    team: "adam-tom",
    prefecture: "Shiga",
    challenge: "smell-an-amazing-smell",
  },
  {
    ...completionGraphics["draw-one-of-japans-12-original-castles"],
    team: "sam-ben",
    prefecture: "Aichi",
    challenge: "draw-one-of-japans-12-original-castles",
  },
  {
    ...completionGraphics["buy-the-same-item-at-a-konbini"],
    team: "adam-tom",
    prefecture: "Fukui",
    challenge: "buy-the-same-item-at-a-konbini",
  },
  {
    ...episodeSix(400),
    team: "sam-ben",
    prefecture: "Shizuoka",
    card: "unlock-any-prefecture",
  },
  {
    ...completionGraphics["mind-meld-tokubetsu-meisho"],
    team: "adam-tom",
    prefecture: "Ishikawa",
    challenge: "mind-meld-tokubetsu-meisho",
  },
  {
    ...completionGraphics["have-an-amazing-time-at-a-baseball-game"],
    team: "sam-ben",
    prefecture: "Kanagawa",
    challenge: "have-an-amazing-time-at-a-baseball-game",
  },
  {
    ...completionGraphics["evaluate-a-unesco-world-heritage-site"],
    team: "adam-tom",
    prefecture: "Toyama",
    challenge: "evaluate-a-unesco-world-heritage-site",
  },
  {
    ...completionGraphics["bamboozle-in-bamboo"],
    team: "sam-ben",
    prefecture: "Tokyo",
    challenge: "bamboozle-in-bamboo",
  },
  {
    ...episodeSix(2709),
    team: "sam-ben",
    prefecture: "Saitama",
    card: "unlock-landlocked-prefecture",
  },
  {
    ...episodeSix(2784),
    team: "sam-ben",
    prefecture: "Ibaraki",
    card: "unlock-kanto-prefecture",
  },
  {
    ...completionGraphics["skip-a-stone"],
    team: "sam-ben",
    prefecture: "Tochigi",
    challenge: "skip-a-stone",
  },
  {
    ...completionGraphics["go-to-an-abandoned-station"],
    team: "adam-tom",
    prefecture: "Niigata",
    challenge: "go-to-an-abandoned-station",
  },
  {
    ...completionGraphics["predict-your-partners-taste-at-a-market"],
    team: "sam-ben",
    prefecture: "Fukushima",
    challenge: "predict-your-partners-taste-at-a-market",
  },
  {
    ...completionGraphics["eat-one-of-your-cards"],
    team: "sam-ben",
    prefecture: "Miyagi",
    challenge: "eat-one-of-your-cards",
  },
  {
    ...completionGraphics["collect-a-dam-trading-card"],
    team: "adam-tom",
    prefecture: "Yamagata",
    challenge: "collect-a-dam-trading-card",
  },
  {
    ...completionGraphics["find-amys-mystery-item"],
    team: "sam-ben",
    prefecture: "Iwate",
    challenge: "find-amys-mystery-item",
  },
  {
    ...completionGraphics["see-the-sunset-at-one-of-the-100-most-beautiful-sunset-spots"],
    team: "adam-tom",
    prefecture: "Akita",
    challenge: "see-the-sunset-at-one-of-the-100-most-beautiful-sunset-spots",
  },
  {
    ...completionGraphics["be-alone-at-a-restaurant"],
    team: "sam-ben",
    prefecture: "Aomori",
    challenge: "be-alone-at-a-restaurant",
  },
  {
    ...finale(1490),
    team: "adam-tom",
    prefecture: "Aomori",
    card: "unlock-opponent-prefecture-2",
  },
  {
    ...completionGraphics["eat-your-prefectures-signature-dish"],
    team: "adam-tom",
    prefecture: "Hokkaido",
    challenge: "eat-your-prefectures-signature-dish",
  },
  {
    ...completionGraphics["eat-your-prefectures-signature-dish"],
    team: "sam-ben",
    prefecture: "Hokkaido",
    challenge: "eat-your-prefectures-signature-dish",
    card: "curse-magic-mirror",
  },
] as const satisfies readonly SeasonNineteenPrefectureUnlock[];

/** Every reward card whose face is shown in the extracted episodes. */
export const seasonNineteenRewardCards = {
  "unlock-opponent-prefecture": {
    id: "unlock-opponent-prefecture",
    title: "Unlock a Prefecture That Your Opponents Unlocked",
  },
  "shinkansen-45-minutes": {
    id: "shinkansen-45-minutes",
    title: "Shinkansen — 45 Minutes",
  },
  "shinkansen-45-minutes-2": {
    id: "shinkansen-45-minutes-2",
    title: "Shinkansen — 45 Minutes",
  },
  "curse-golden-carriage": {
    id: "curse-golden-carriage",
    title: "Curse of the Golden Carriage",
    description:
      "Choose any train scheduled to depart from the train station you are currently in. You must remain at the station until that train leaves. The other team cannot board that train or play any curse that affects it.",
  },
  "curse-divine-quest": {
    id: "curse-divine-quest",
    title: "Curse of the Divine Quest",
    description:
      "Play this curse in response to a new challenge entering the board. You may look at the next five challenges and choose a different one to replace it.",
  },
  "triple-reward-prefecture-ending-e": {
    id: "triple-reward-prefecture-ending-e",
    title: '3× Reward in a Prefecture That Ends in "E"',
  },
  "curse-forbidden-quest": {
    id: "curse-forbidden-quest",
    title: "Curse of the Forbidden Quest",
    description:
      "Play this curse in response to a new challenge entering the board. That challenge cannot be attempted by the opposing team.",
  },
  "curse-toxic-cloud": {
    id: "curse-toxic-cloud",
    title: "Curse of the Toxic Cloud",
    description:
      "Select a prefecture that the opposing team is not currently in. The opposing team must flip a coin after every hour they spend in that prefecture. If it is tails, they must discard a card at random.",
  },
  "shinkansen-60-minutes": {
    id: "shinkansen-60-minutes",
    title: "Shinkansen — 60 Minutes",
  },
  "unlock-any-prefecture": {
    id: "unlock-any-prefecture",
    title: "Unlock Any Prefecture",
  },
  "unlock-any-prefecture-2": {
    id: "unlock-any-prefecture-2",
    title: "Unlock Any Prefecture",
  },
  "curse-pickpocket": {
    id: "curse-pickpocket",
    title: "Curse of the Pickpocket",
    description: "Steal one card at random from the opposing team.",
  },
  "curse-bounty-hunter": {
    id: "curse-bounty-hunter",
    title: "Curse of the Bounty Hunter",
    description:
      "Take a photo of at least one of your opponents. You steal their entire hand and unlock the current prefecture for your team.",
  },
  "curse-reverse": {
    id: "curse-reverse",
    title: "Curse Reverse",
  },
  "shinkansen-30-minutes": {
    id: "shinkansen-30-minutes",
    title: "Shinkansen — 30 Minutes"
  },
  "unlock-landlocked-prefecture": {
    id: "unlock-landlocked-prefecture",
    title: "Unlock a Prefecture That Is Landlocked"
  },
  "shinkansen-opponent-prefecture": {
    id: "shinkansen-opponent-prefecture",
    title: "Shinkansen from a Prefecture Your Opponents Unlocked"
  },
  "curse-german-engineering": {
    id: "curse-german-engineering",
    title: "Curse of German Engineering",
    description: "Select a prefecture. The opposing team cannot take the Shinkansen in that prefecture. Cannot be played on Aomori or Hokkaido."
  },
  "curse-apprentice": {
    id: "curse-apprentice",
    title: "Curse of the Apprentice",
    description: "The next challenge completed by the opposing team may be reattempted by your team in any prefecture at any time."
  },
  "curse-magic-mirror": {
    id: "curse-magic-mirror",
    title: "Curse of the Magic Mirror",
    description: "The next prefecture the opposing team unlocks is unlocked for both teams, and the reward is earned by both teams."
  },
  "shinkansen-sea-of-japan-prefecture": {
    id: "shinkansen-sea-of-japan-prefecture",
    title: "Shinkansen from a Prefecture Touching the Sea of Japan"
  },
  "curse-hidden-funnel": {
    id: "curse-hidden-funnel",
    title: "Curse of the Hidden Funnel",
    description: "Select a prefecture that the opposing team is not currently in. All rewards earned by them in that prefecture go to you."
  },
  "reshuffle-challenges": {
    id: "reshuffle-challenges",
    title: "Reshuffle Challenges",
    description: "Completely new, different ones."
  },
  "shinkansen-landlocked-prefecture": {
    id: "shinkansen-landlocked-prefecture",
    title: "Shinkansen from a Prefecture That Is Landlocked"
  },
  "unlock-kanto-prefecture": {
    id: "unlock-kanto-prefecture",
    title: "Unlock a Prefecture That Is in the Kantō Region"
  },
  "shinkansen-60-minutes-2": {
    id: "shinkansen-60-minutes-2",
    title: "Shinkansen — 60 Minutes",
  },
  "curse-of-the-cat-burglar": {
    id: "curse-of-the-cat-burglar",
    title: "Curse of the Cat Burglar",
    description: "Steal one card of your choice from the opposing team.",
  },
  "curse-of-the-cat-burglar-2": {
    id: "curse-of-the-cat-burglar-2",
    title: "Curse of the Cat Burglar",
    description: "Steal one card of your choice from the opposing team.",
  },
  "shinkansen-from-a-prefecture-that-ends-in-i": {
    id: "shinkansen-from-a-prefecture-that-ends-in-i",
    title: "Shinkansen from a Prefecture That Ends in \"I\"",
  },
  "dam-card": {
    id: "dam-card",
    title: "Dam Card",
    description:
      "Block the opposing team from attempting a water-based challenge when that challenge enters the board.",
  },
  "unlock-opponent-prefecture-2": {
    id: "unlock-opponent-prefecture-2",
    title: "Unlock a Prefecture That Your Opponents Unlocked",
  },
  "curse-of-the-forgetful": {
    id: "curse-of-the-forgetful",
    title: "Curse of the Forgetful",
    description:
      "The opposing team must immediately discard one card at random.",
  },
  "curse-of-the-forgetful-2": {
    id: "curse-of-the-forgetful-2",
    title: "Curse of the Forgetful",
    description:
      "The opposing team must immediately discard one card at random.",
  },
} as const satisfies Record<string, SeasonNineteenRewardCard>;

/** Only cards actually selected for a hand are kept; rejected pulls are omitted. */
export const seasonNineteenHandEvents = [
  {
    ...episodeOne(1367.5),
    kind: "kept",
    team: "sam-ben",
    card: "shinkansen-45-minutes",
  },
  {
    ...episodeOne(1711),
    kind: "used",
    team: "sam-ben",
    card: "shinkansen-45-minutes",
  },
  {
    ...episodeOne(3276.7),
    kind: "kept",
    team: "sam-ben",
    card: "curse-golden-carriage",
  },
  {
    ...episodeOne(3576.9),
    kind: "kept",
    team: "adam-tom",
    card: "triple-reward-prefecture-ending-e",
  },
  {
    ...episodeTwo(171.5),
    kind: "kept",
    team: "adam-tom",
    card: "shinkansen-45-minutes",
  },
  {
    ...episodeTwo(642.9),
    kind: "kept",
    team: "sam-ben",
    card: "curse-forbidden-quest",
  },
  {
    ...episodeTwo(1149.7),
    kind: "kept",
    team: "adam-tom",
    card: "unlock-any-prefecture",
  },
  {
    ...episodeTwo(2530.3),
    kind: "kept",
    team: "sam-ben",
    card: "curse-reverse",
  },
  {
    ...episodeTwo(3267.5),
    kind: "kept",
    team: "sam-ben",
    card: "unlock-any-prefecture",
  },
  {
    ...episodeThree(146.5),
    kind: "used",
    team: "adam-tom",
    card: "triple-reward-prefecture-ending-e"
  },
  {
    ...episodeThree(170.9),
    kind: "kept",
    team: "adam-tom",
    card: "shinkansen-opponent-prefecture"
  },
  {
    ...episodeThree(213.3),
    kind: "kept",
    team: "adam-tom",
    card: "curse-reverse"
  },
  {
    ...episodeThree(237.9),
    kind: "kept",
    team: "adam-tom",
    card: "shinkansen-60-minutes"
  },
  {
    ...episodeThree(1022.1),
    kind: "kept",
    team: "sam-ben",
    card: "shinkansen-60-minutes"
  },
  {
    ...episodeThree(1258.5),
    kind: "used",
    team: "adam-tom",
    card: "unlock-any-prefecture"
  },
  {
    ...episodeThree(1507.5),
    kind: "used",
    team: "sam-ben",
    card: "shinkansen-60-minutes"
  },
  {
    ...episodeThree(2108.3),
    kind: "kept",
    team: "adam-tom",
    card: "curse-magic-mirror"
  },
  {
    ...episodeThree(2192.5),
    kind: "used",
    team: "adam-tom",
    card: "curse-magic-mirror"
  },
  {
    ...episodeThree(2707.3),
    kind: "kept",
    team: "adam-tom",
    card: "reshuffle-challenges"
  },
  {
    ...episodeThree(2766.9),
    kind: "used",
    team: "adam-tom",
    card: "shinkansen-opponent-prefecture"
  },
  {
    ...episodeThree(2885.7),
    kind: "kept",
    team: "sam-ben",
    card: "shinkansen-landlocked-prefecture"
  },
  {
    ...episodeFour(992),
    kind: "used",
    team: "sam-ben",
    card: "curse-forbidden-quest",
  },
  {
    ...episodeFour(1084),
    kind: "kept",
    team: "adam-tom",
    card: "shinkansen-45-minutes-2",
  },
  {
    ...episodeFour(1431),
    kind: "kept",
    team: "sam-ben",
    card: "shinkansen-opponent-prefecture",
  },
  {
    ...episodeFour(2408),
    kind: "discarded",
    team: "sam-ben",
    card: "curse-golden-carriage",
  },
  {
    ...episodeFour(2414),
    kind: "kept",
    team: "sam-ben",
    card: "unlock-any-prefecture-2",
  },
  {
    ...episodeFive(163),
    kind: "used",
    team: "adam-tom",
    card: "reshuffle-challenges",
  },
  {
    ...episodeFive(397),
    kind: "used",
    team: "sam-ben",
    card: "shinkansen-opponent-prefecture",
  },
  {
    ...episodeFive(550),
    kind: "used",
    team: "sam-ben",
    card: "unlock-any-prefecture-2",
  },
  {
    ...episodeFive(1403),
    kind: "kept",
    team: "sam-ben",
    card: "unlock-landlocked-prefecture",
  },
  {
    ...episodeFive(1819),
    kind: "kept",
    team: "adam-tom",
    card: "shinkansen-60-minutes-2",
  },
  {
    ...episodeFive(2214),
    kind: "kept",
    team: "sam-ben",
    card: "unlock-kanto-prefecture",
  },
  {
    ...episodeFive(3062),
    kind: "used",
    team: "adam-tom",
    card: "shinkansen-45-minutes",
  },
  {
    ...episodeFive(3093),
    kind: "used",
    team: "sam-ben",
    card: "shinkansen-landlocked-prefecture",
  },
  {
    ...episodeSix(395),
    kind: "used",
    team: "sam-ben",
    card: "unlock-any-prefecture",
  },
  {
    ...episodeSix(642),
    kind: "kept",
    team: "adam-tom",
    card: "curse-of-the-cat-burglar",
  },
  {
    ...episodeSix(1442),
    kind: "kept",
    team: "sam-ben",
    card: "curse-of-the-cat-burglar-2",
  },
  {
    ...episodeSix(1602),
    kind: "discarded",
    team: "adam-tom",
    card: "shinkansen-45-minutes-2",
  },
  {
    ...episodeSix(1628),
    kind: "kept",
    team: "adam-tom",
    card: "unlock-opponent-prefecture",
  },
  {
    ...episodeSix(1665),
    kind: "used",
    team: "sam-ben",
    card: "curse-of-the-cat-burglar-2",
  },
  {
    ...episodeSix(1720),
    kind: "used",
    team: "adam-tom",
    card: "curse-reverse",
  },
  { ...episodeSix(1738), kind: "used", team: "sam-ben", card: "curse-reverse" },
  {
    ...episodeSix(1758),
    kind: "discarded",
    team: "adam-tom",
    card: "curse-of-the-cat-burglar",
  },
  {
    ...episodeSix(1758),
    kind: "kept",
    team: "sam-ben",
    card: "curse-of-the-cat-burglar",
  },
  {
    ...episodeSix(1823),
    kind: "used",
    team: "sam-ben",
    card: "curse-of-the-cat-burglar",
  },
  {
    ...episodeSix(1826),
    kind: "discarded",
    team: "adam-tom",
    card: "shinkansen-60-minutes-2",
  },
  {
    ...episodeSix(1826),
    kind: "kept",
    team: "sam-ben",
    card: "shinkansen-60-minutes-2",
  },
  {
    ...episodeSix(2457),
    kind: "kept",
    team: "sam-ben",
    card: "shinkansen-from-a-prefecture-that-ends-in-i",
  },
  {
    ...episodeSix(2706),
    kind: "used",
    team: "sam-ben",
    card: "unlock-landlocked-prefecture",
  },
  {
    ...episodeSix(2781),
    kind: "used",
    team: "sam-ben",
    card: "unlock-kanto-prefecture",
  },
  {
    ...episodeSeven(163.2),
    kind: "kept",
    team: "sam-ben",
    card: "curse-divine-quest",
  },
  {
    ...episodeSeven(223),
    kind: "used",
    team: "sam-ben",
    card: "curse-divine-quest",
  },
  {
    ...episodeSeven(389),
    kind: "used",
    team: "sam-ben",
    card: "shinkansen-60-minutes-2",
  },
  {
    ...episodeSeven(739),
    kind: "kept",
    team: "adam-tom",
    card: "shinkansen-60-minutes-2",
  },
  {
    ...episodeSeven(1288),
    kind: "kept",
    team: "sam-ben",
    card: "curse-reverse",
  },
  {
    ...episodeSeven(1950),
    kind: "discarded",
    team: "sam-ben",
    card: "curse-reverse",
  },
  { ...episodeSeven(2722), kind: "kept", team: "adam-tom", card: "dam-card" },
  {
    ...episodeSeven(2740),
    kind: "kept",
    team: "adam-tom",
    card: "unlock-opponent-prefecture-2",
  },
  {
    ...episodeSeven(3439),
    kind: "kept",
    team: "sam-ben",
    card: "curse-of-the-forgetful",
  },
  {
    ...episodeSeven(4000),
    kind: "kept",
    team: "adam-tom",
    card: "curse-of-the-forgetful-2",
  },
  {
    ...episodeSeven(4000),
    kind: "used",
    team: "adam-tom",
    card: "curse-of-the-forgetful-2",
  },
  // Episode 7 cuts on the selection. The discarded card first leaves the visible hand here.
  {
    ...finale(72),
    kind: "discarded",
    team: "sam-ben",
    card: "curse-of-the-forgetful",
  },
  { ...finale(1013.7), kind: "kept", team: "sam-ben", card: "curse-magic-mirror" },
  {
    ...finale(1231.2),
    kind: "used",
    team: "sam-ben",
    card: "shinkansen-from-a-prefecture-that-ends-in-i",
  },
  {
    ...finale(1479),
    kind: "used",
    team: "adam-tom",
    card: "unlock-opponent-prefecture-2",
  },
  {
    ...finale(1784),
    kind: "used",
    team: "adam-tom",
    card: "shinkansen-60-minutes",
  },
  {
    ...finale(1855),
    kind: "used",
    team: "sam-ben",
    card: "curse-magic-mirror",
  },
  // The earlier draw shows only the back. The replay identifies the selection.
  {
    ...finale(2659),
    kind: "kept",
    team: "sam-ben",
    card: "curse-golden-carriage",
  },
  // The physical play is off-camera. The card visibly animates out of Sam & Ben's hand at 46:07.3.
  {
    ...finale(2767.3),
    kind: "used",
    team: "sam-ben",
    card: "curse-golden-carriage",
  },
] as const satisfies readonly SeasonNineteenHandEvent[];

/** Independent boundary sets for the dashboard's future timestamp projections. */
export const seasonNineteenTimelineBoundaries = {
  teamLocations: Object.values(seasonNineteenTeamLocations).flatMap((events) =>
    events
      .flatMap((event): SeasonNineteenTimestamp[] =>
        "prefectureEntries" in event ? [event, ...event.prefectureEntries] : [event],
      )
      .map(({ episode, at }) => ({ episode, at })),
  ),
  challengeBoard: seasonNineteenChallengeEvents.map(({ episode, at }) => ({
    episode,
    at,
  })),
  prefectureUnlocks: seasonNineteenPrefectureUnlocks.map(({ episode, at }) => ({
    episode,
    at,
  })),
  teamHands: seasonNineteenHandEvents.map(({ episode, at }) => ({ episode, at })),
} as const;
