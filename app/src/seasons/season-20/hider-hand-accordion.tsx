import { Ban, Copy, Dices, Layers, Shuffle, Skull, Timer } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { hiderCards, type HiderHand } from "./hider-hand";

function cardIcon(id: keyof typeof hiderCards) {
  if (id === "random-time-bonus") return Dices;
  if (id.endsWith("-bonus")) return Timer;
  if (id.startsWith("curse-")) return Skull;
  if (id === "veto-question") return Ban;
  if (id === "duplicate-another-card") return Copy;
  if (id === "randomize-question") return Shuffle;
  return Layers;
}

const slotClass = "flex min-h-11 items-center gap-3 rounded-md border px-2 py-1.5";

export function HiderHandAccordion({ hand }: { hand: HiderHand }) {
  const heldCards = [...hand.cards].flatMap(([id, count]) => Array.from({ length: count }, () => id));
  // A hand can briefly exceed its limit while the Hider plays cards to make room.
  const slotCount = Math.max(hand.limit, heldCards.length);

  return (
    <Accordion
      type="single"
      collapsible
      className="border-challenge-card-ink/15 dark:border-paper/15 border-t"
    >
      <AccordionItem value="hand" className="border-none">
        <AccordionTrigger className="items-center gap-3 rounded-none px-4 focus-visible:ring-inset hover:no-underline sm:px-5">
          <span className="font-heading flex-1 text-base leading-none font-bold tracking-wide uppercase">
            Hider’s Hand
          </span>
          <span className="text-challenge-card-ink/60 dark:text-card-meta font-display text-base leading-none font-bold tabular-nums group-aria-expanded/accordion-trigger:hidden">
            {hand.size === 0 ? "No cards shown" : `${hand.size} ${hand.size === 1 ? "card" : "cards"}`}
          </span>
        </AccordionTrigger>
        {/* Automatic height lets the open hand grow and shrink with playback. */}
        <AccordionContent className="h-auto px-4 pt-1 pb-4 sm:px-5">
          <ul className="space-y-1.5">
            {Array.from({ length: slotCount }, (_, index) => {
              const id = heldCards[index];
              if (!id) {
                return (
                  <li
                    key={index}
                    className={cn(
                      slotClass,
                      "border-challenge-card-ink/25 text-challenge-card-ink/60 dark:border-paper/25 dark:text-card-meta border-dashed",
                    )}
                  >
                    <span className="h-8 w-6 shrink-0 rounded-sm border border-dashed border-current opacity-50" aria-hidden="true" />
                    Empty slot
                  </li>
                );
              }
              const Icon = cardIcon(id);
              return (
                <li
                  key={index}
                  className={cn(slotClass, "border-challenge-card-ink/15 bg-panel dark:border-paper/15 font-medium")}
                >
                  <span className="bg-challenge-card-paper text-challenge-card-ink flex h-8 w-6 shrink-0 items-center justify-center rounded-sm shadow-sm">
                    <Icon className="size-4" aria-hidden="true" />
                  </span>
                  {hiderCards[id]}
                </li>
              );
            })}
          </ul>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
