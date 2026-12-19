import {
  Cat, Dices, LockOpen, Shuffle, Skull, TrainFront, Waves,
} from "lucide-react";
import { useId } from "react";
import { seasonNineteenTeamIds, seasonNineteenTeams } from "./team-data";
import type { TeamHands } from "./team-hands";
import {
  seasonNineteenRewardCards,
  type SeasonNineteenRewardCardId,
} from "./timeline-data";

const handSize = 5;

function ticketText(id: SeasonNineteenRewardCardId): [heading: string, detail: string] {
  switch (id) {
    case "shinkansen-30-minutes":
      return ["Shinkansen", "30 minutes"];
    case "shinkansen-45-minutes":
    case "shinkansen-45-minutes-2":
      return ["Shinkansen", "45 minutes"];
    case "shinkansen-60-minutes":
    case "shinkansen-60-minutes-2":
      return ["Shinkansen", "60 minutes"];
    case "shinkansen-landlocked-prefecture":
      return ["Shinkansen", "From a landlocked prefecture"];
    case "shinkansen-opponent-prefecture":
      return ["Shinkansen", "From a prefecture your opponents unlocked"];
    case "shinkansen-from-a-prefecture-that-ends-in-i":
      return ["Shinkansen", "From a prefecture ending in “I”"];
    case "shinkansen-sea-of-japan-prefecture":
      return ["Shinkansen", "From a prefecture on the Sea of Japan"];
    case "unlock-any-prefecture":
    case "unlock-any-prefecture-2":
      return ["Unlock Prefecture", "Any prefecture"];
    case "unlock-landlocked-prefecture":
      return ["Unlock Prefecture", "Landlocked"];
    case "unlock-kanto-prefecture":
      return ["Unlock Prefecture", "In the Kantō region"];
    case "unlock-opponent-prefecture":
    case "unlock-opponent-prefecture-2":
      return ["Unlock Prefecture", "Previously unlocked by your opponents"];
    case "curse-golden-carriage":
      return ["Golden Carriage", "Reserve a train exclusively for your team"];
    case "curse-forbidden-quest":
      return ["Forbidden Quest", "Block your opponents from a new challenge"];
    case "curse-magic-mirror":
      return ["Magic Mirror", "Copy your opponents’ next unlock and reward"];
    case "curse-of-the-cat-burglar":
    case "curse-of-the-cat-burglar-2":
      return ["Cat Burglar", "Steal a card of your choice"];
    case "curse-divine-quest":
      return ["Divine Quest", "Replace a newly revealed challenge"];
    case "curse-of-the-forgetful":
    case "curse-of-the-forgetful-2":
      return ["Forgetful", "Force your opponents to discard a random card"];
    case "curse-reverse":
      return ["Curse Reverse", "Return a curse to your opponents"];
    case "curse-toxic-cloud":
      return ["Toxic Cloud", "Make opponents risk a discard every hour in a prefecture"];
    case "curse-pickpocket":
      return ["Pickpocket", "Steal a random card"];
    case "curse-bounty-hunter":
      return ["Bounty Hunter", "Photograph an opponent to steal their hand and unlock the prefecture"];
    case "curse-german-engineering":
      return ["German Engineering", "Block opponents’ Shinkansen travel in a prefecture"];
    case "curse-apprentice":
      return ["Apprentice", "Retry the next challenge your opponents complete"];
    case "curse-hidden-funnel":
      return ["Hidden Funnel", "Take your opponents’ rewards in a chosen prefecture"];
    case "triple-reward-prefecture-ending-e":
      return ["Triple Reward", "In a prefecture ending in “E”"];
    case "reshuffle-challenges":
      return ["Reshuffle Challenges", "Replace the entire challenge board"];
    case "dam-card":
      return ["Dam Card", "Block a water-based challenge"];
  }
}

function ticketStub(id: SeasonNineteenRewardCardId) {
  if (id.startsWith("shinkansen-"))
    return { icon: TrainFront, color: "bg-jet-lag-blue" };
  if (id.startsWith("unlock-"))
    return { icon: LockOpen, color: "bg-[color-mix(in_srgb,var(--color-jet-lag-green)_62%,var(--color-jet-lag-navy-blue))]" };
  if (id.startsWith("curse-"))
    return {
      icon: id.startsWith("curse-of-the-cat-burglar") ? Cat : Skull,
      color: "bg-jet-lag-curse-purple",
    };
  return {
    icon: id === "dam-card" ? Waves : id === "reshuffle-challenges" ? Shuffle : Dices,
    color: "bg-[color-mix(in_srgb,var(--color-jet-lag-orange)_62%,var(--color-jet-lag-navy-blue))]",
  };
}

function Ticket({ id, copies }: { id: SeasonNineteenRewardCardId; copies: number }) {
  const [heading, detail] = ticketText(id);
  const { icon: Icon, color } = ticketStub(id);
  return (
    <li className="bg-card dark:bg-secondary text-card-foreground ring-paper/15 ring-1 ring-inset flex min-h-16 items-center overflow-hidden rounded-lg shadow-sm [mask-image:radial-gradient(circle_at_3.625rem_0,transparent_6px,currentColor_7px),radial-gradient(circle_at_3.625rem_100%,transparent_6px,currentColor_7px)] [mask-composite:intersect]">
      <div
        aria-hidden="true"
        className={`text-challenge-card-paper border-challenge-card-paper flex w-14.5 shrink-0 items-center justify-center self-stretch border-r-2 border-dotted ${color}`}
      >
        <Icon className="size-7" />
      </div>
      <div className="min-w-0 flex-1 px-3 py-2">
        <p className="font-heading text-xl leading-tight font-bold text-balance uppercase">
          {heading}
        </p>
        <p className="text-card-meta mt-0.5 font-sans text-xs leading-snug">
          {detail}
        </p>
      </div>
      {copies > 1 && (
        <span className="text-budget-debit font-display mr-3 -rotate-8 rounded-md border-2 px-1.5 py-0.5 text-xl leading-none font-bold">
          ×{copies}
        </span>
      )}
    </li>
  );
}

export function TeamHandsCard({ hands }: { hands: TeamHands }) {
  const titleId = useId();
  return (
    <section
      className="border-paper/25 bg-panel text-paper @container overflow-hidden rounded-lg border"
      aria-labelledby={titleId}
    >
      <h2
        id={titleId}
        className="font-heading border-paper/20 border-b px-6 py-4 text-3xl leading-none font-bold tracking-tight uppercase"
      >
        Team Hands
      </h2>
      <div className="grid gap-3 p-3 @min-[38rem]:grid-cols-2">
        {seasonNineteenTeamIds.map((teamId) => {
          const team = seasonNineteenTeams[teamId];
          const hand = hands[teamId];
          const labelId = `${titleId}-${teamId}`;
          // Group identical tickets for display while counting each copy toward capacity.
          const groups = Object.groupBy(hand, (id) => seasonNineteenRewardCards[id].title);
          return (
            <div
              key={teamId}
              className="min-w-0 rounded-lg p-3"
              style={{
                backgroundColor: `color-mix(in srgb, ${team.color} 10%, transparent)`,
              }}
            >
              <div className="mb-2.5 flex items-center gap-2">
                <h3
                  id={labelId}
                  className="font-heading mr-auto flex items-center gap-2 text-2xl leading-none font-bold uppercase"
                >
                  <span
                    aria-hidden="true"
                    className="ring-paper/10 size-3 shrink-0 rounded-full ring-1"
                    style={{ backgroundColor: team.color }}
                  />
                  {team.name}
                </h3>
                <div className="flex gap-0.75" aria-hidden="true">
                  {Array.from({ length: handSize }, (_, slot) => (
                    <span
                      key={slot}
                      className="bg-paper/15 h-2.5 w-3 rounded-xs"
                      style={{ backgroundColor: slot < hand.length ? team.color : undefined }}
                    />
                  ))}
                </div>
                <span className="font-display text-lg leading-none font-bold tabular-nums">
                  {hand.length}<span className="opacity-60">/{handSize}</span>
                </span>
              </div>
              <ul aria-labelledby={labelId} aria-live="polite" aria-atomic="true" className="grid gap-2">
                {Object.entries(groups).map(([title, cards]) =>
                  cards && <Ticket key={title} id={cards[0]} copies={cards.length} />,
                )}
                {Array.from({ length: handSize - hand.length }, (_, slot) => (
                  <li
                    key={slot}
                    aria-hidden="true"
                    className="border-paper/30 min-h-16 rounded-lg border-2 border-dotted"
                  />
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
