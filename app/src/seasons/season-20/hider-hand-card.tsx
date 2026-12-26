import { Ban, Copy, Dices, Layers, Shuffle, Skull, Timer } from "lucide-react";
import type { HideAndSeekPlayerId } from "@/components/episode/hide-and-seek/types";
import { hiderCards, type HiderHand } from "./hider-hand";
import { seasonTwentyPlayers } from "./player-data";

function cardIcon(id: keyof typeof hiderCards) {
  if (id === "random-time-bonus") return Dices;
  if (id.endsWith("-bonus")) return Timer;
  if (id.startsWith("curse-")) return Skull;
  if (id === "veto-question") return Ban;
  if (id === "duplicate-another-card") return Copy;
  if (id === "randomize-question") return Shuffle;
  return Layers;
}

export function HiderHandCard({ hand, hider }: { hand: HiderHand; hider: HideAndSeekPlayerId }) {
  const { color, name } = seasonTwentyPlayers[hider];

  return (
    <section
      className="border-paper/25 bg-panel w-full overflow-hidden rounded-lg border"
      aria-labelledby="season-twenty-hand-title"
    >
      <header className="border-paper/20 flex flex-wrap items-center justify-between gap-3 border-b p-6">
        <h2 id="season-twenty-hand-title" className="font-heading text-3xl leading-none font-bold tracking-tight uppercase">
          Hider’s Hand
        </h2>
        {hand.size > 0 && (
          <span className="font-display flex items-center gap-2 text-lg font-bold tabular-nums">
            <span className="size-3 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
            {name} · {hand.size}/{hand.limit}
          </span>
        )}
      </header>
      {hand.size === 0 ? (
        <p className="text-card-meta p-6 text-sm">{name}’s hand hasn’t been shown yet.</p>
      ) : (
        <ul className="space-y-2 p-5 sm:p-6">
          {[...hand.cards].map(([id, count]) => {
            const Icon = cardIcon(id);
            return (
              <li
                key={id}
                className="border-paper/15 bg-paper/3.5 flex items-center gap-3 rounded-lg border px-3 py-2 text-sm font-medium"
              >
                <span className="bg-challenge-card-paper text-challenge-card-ink flex h-9 w-7 shrink-0 items-center justify-center rounded-sm shadow-sm">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                {hiderCards[id]}
                {count > 1 && (
                  <span className="font-display bg-paper/10 ml-auto rounded px-2 text-lg font-bold">
                    ×{count}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
