import { describe, expect, it } from "vitest";
import { getSupportedSeason } from "./seasons";

describe("Season 19 configuration", () => {
  it("releases every episode through the finale", () => {
    const season = getSupportedSeason("season-19");

    expect(season?.liveDashboard.episodes).toMatchObject([
      { slug: "episode-1", video: "Lhx1j6FShA8" },
      { slug: "episode-2", video: "CSksN3XLepQ" },
      { slug: "episode-3", video: "uzr_gkc81SQ" },
      { slug: "episode-4", video: "u_lWztXd9jw" },
      { slug: "episode-5", video: "UTigBRy4EWA" },
      { slug: "episode-6", video: "xBJ3EvFzHRk" },
      { slug: "episode-7", video: "31b669NGSbU" },
      { slug: "finale", video: "gy662sV58fY" },
    ]);
  });
});
