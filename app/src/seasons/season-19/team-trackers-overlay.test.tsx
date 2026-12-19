import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { resolveTeamLocations } from "./game-board";
import { TeamTrackersOverlay } from "./team-trackers-overlay";

vi.mock("@/components/ui/map", () => ({
  useMap: () => ({ map: null }),
  MapRoute: () => null,
  MapMarker: ({ children }: { children: ReactNode }) => children,
  MarkerContent: ({ children }: { children: ReactNode }) => children,
}));

function renderMarkers(at: number) {
  const locations = resolveTeamLocations({ episode: "episode-1", at });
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
  expect(renderMarkers(2725)).toContain(">Kagoshima<");
});

it("marks Hakata once between Ōmuta and Kokura before the transfer", () => {
  const html = renderMarkers(3898);
  expect(html).toContain("Ōmuta");
  expect(html.match(/Hakata/g)).toHaveLength(1);
  expect(html).toContain("Kokura");
  expect(renderMarkers(4055)).not.toContain("Ōmuta");
});
