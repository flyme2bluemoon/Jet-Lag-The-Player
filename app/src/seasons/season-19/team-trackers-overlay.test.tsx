import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { resolveTeamLocations } from "./game-board";
import type { SeasonNineteenEpisodeSlug } from "./timeline-data";
import { TeamTrackersOverlay } from "./team-trackers-overlay";

vi.mock("@/components/ui/map", () => ({
  useMap: () => ({ map: null }),
  MapRoute: () => null,
  MapMarker: ({ children }: { children: ReactNode }) => children,
  MarkerContent: ({ children }: { children: ReactNode }) => children,
}));

function renderMarkers(at: number, episode: SeasonNineteenEpisodeSlug = "episode-1") {
  const locations = resolveTeamLocations({ episode, at });
  return renderToStaticMarkup(createElement(TeamTrackersOverlay, { locations }));
}

it("shows one split origin when the teams leave Kagoshima-Chūō separately", () => {
  const html = renderMarkers(1700);
  expect(html.match(/Kagoshima-Chūō/g)).toHaveLength(1);
  expect(html.match(/linear-gradient/g)).toHaveLength(1);
  expect(html).toContain("Shin-Yatsushiro");
  expect(html).toContain("Meteo Super Dome");
});

it("keeps the venue names on arrival and departure", () => {
  for (const at of [1756, 1793]) {
    expect(renderMarkers(at)).toContain("Meteo Super Dome");
  }
  for (const at of [2575, 2737, 3235]) {
    expect(renderMarkers(at)).toContain("Round 1 Stadium");
  }
  expect(renderMarkers(2725)).toContain(">Kagoshima Station<");
});

it("marks Hakata once between Ōmuta and Kokura before the transfer", () => {
  const html = renderMarkers(3898);
  expect(html).toContain("Ōmuta");
  expect(html.match(/Hakata/g)).toHaveLength(1);
  expect(html).toContain("Kokura");
  expect(renderMarkers(4055)).not.toContain("Ōmuta");
});

it("marks only the endpoints of the Kanmon walk and bus ride", () => {
  const html = renderMarkers(810, "episode-2");
  expect(html).toContain("Kanmon Bridge");
  expect(html).toContain("Shimonoseki Station");
  expect(html).not.toContain("Kanmon Tunnel");
});

it("keeps Takadanobaba marked throughout the trip to Ikebukuro", () => {
  for (const at of [2497, 2502, 2506, 2508]) {
    const html = renderMarkers(at, "episode-6");
    expect(html).toContain("Takebashi");
    expect(html.match(/Takadanobaba/g)).toHaveLength(1);
    expect(html).toContain("Ikebukuro");
  }
  expect(renderMarkers(2509, "episode-6")).not.toContain("Takadanobaba");
  expect(renderMarkers(2531, "episode-6")).toContain("Utsunomiya");
});
