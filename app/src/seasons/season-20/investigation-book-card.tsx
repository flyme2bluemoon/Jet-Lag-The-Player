"use client";

import Image from "next/image";
import { BookOpen, Check, Clock3, ImageIcon, Layers, Shuffle, X } from "lucide-react";
import type { SeekersTrackerState } from "@/components/episode/hide-and-seek/types";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { formatEpisodeLabel, formatTimestamp, type EpisodeTimestamp } from "@/lib/timestamps";
import { cn } from "@/lib/utils";
import type { QuestionCategory } from "./episode-records";
import { InvestigationMap } from "./investigation-map";
import type { InvestigationConstraints } from "./map-constraints";
import type { InvestigationQuestion, SeasonTwentyState } from "./timeline-data";

const CATEGORY_STYLES: Record<QuestionCategory, string> = {
  Matching: "border-italy-question-matching/60 bg-italy-question-matching/20 dark:bg-italy-question-matching",
  Radar: "border-italy-question-radar/60 bg-italy-question-radar/20",
  Thermometer: "border-italy-question-thermometer/60 bg-italy-question-thermometer/20",
  Weather: "border-italy-question-weather/60 bg-italy-question-weather/20",
  Photo: "border-italy-question-photo/60 bg-italy-question-photo/20",
};

const RESPONSE_STYLES = {
  answered: { icon: Check, iconClass: "text-jet-lag-green", textClass: "text-foreground" },
  vetoed: { icon: X, iconClass: "text-jet-lag-red", textClass: "text-jet-lag-red" },
  randomized: { icon: Shuffle, iconClass: "text-jet-lag-orange", textClass: "text-foreground" },
} as const;

function formatPlayedAt({ episode, at }: EpisodeTimestamp) {
  return `${formatEpisodeLabel(episode)} · ${formatTimestamp(at)}`;
}

function QuestionResponse({ question }: { question: InvestigationQuestion }) {
  if (question.status === "waiting") {
    return (
      <p className="text-card-meta mt-3 flex items-center gap-2 text-sm">
        <Clock3 className="size-4" aria-hidden="true" />
        Waiting for response
      </p>
    );
  }

  const { icon: Icon, iconClass, textClass } = RESPONSE_STYLES[question.status];
  return (
    <div className="mt-3">
      <p className={cn("flex items-start gap-2 text-sm font-medium", textClass)}>
        <Icon className={cn("mt-0.5 size-4 shrink-0", iconClass)} aria-hidden="true" />
        <span>{question.response}</span>
      </p>
      {question.photoPath && (
        <Accordion type="single" collapsible className="mt-2">
          <AccordionItem value="photo" className="border-none">
            <AccordionTrigger className="text-card-meta hover:text-foreground py-1.5 text-xs font-semibold no-underline hover:no-underline">
              <span className="flex items-center gap-2">
                <ImageIcon className="size-3.5" aria-hidden="true" />
                View photo response
              </span>
            </AccordionTrigger>
            <AccordionContent className="pt-2 pb-0">
              <div className="border-paper/20 bg-surface relative mx-auto aspect-video w-full max-w-sm overflow-hidden rounded-lg border">
                <Image
                  src={question.photoPath}
                  alt={question.response ?? question.prompt}
                  fill
                  sizes="(max-width: 640px) calc(100vw - 5rem), 24rem"
                  className="object-cover"
                />
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}
    </div>
  );
}

function SectionHeading({ children }: { children: string }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <h3 className="font-heading text-xl font-bold uppercase">{children}</h3>
      <span className="bg-paper/20 h-px flex-1" />
    </div>
  );
}

export function InvestigationBookCard({
  investigation,
  seekersTrackerState,
  state,
}: {
  investigation: InvestigationConstraints;
  seekersTrackerState: SeekersTrackerState | null;
  state: SeasonTwentyState;
}) {
  return (
    <section
      className="border-paper/25 bg-panel w-full overflow-hidden rounded-lg border"
      aria-labelledby="season-twenty-investigation-book-title"
    >
      <header className="border-paper/20 flex items-center gap-3 border-b p-6">
        <BookOpen className="text-signal size-6 shrink-0" aria-hidden="true" />
        <h2
          id="season-twenty-investigation-book-title"
          className="font-heading text-3xl leading-none font-bold tracking-tight uppercase"
        >
          Investigation Book
        </h2>
      </header>

      <div className="border-paper/20 border-b">
        <InvestigationMap
          investigation={investigation}
          run={state.run}
          seekersTrackerState={seekersTrackerState}
        />
      </div>

      <div className="space-y-7 p-5 sm:p-6">
        <div>
          <SectionHeading>Questions</SectionHeading>
          {state.questions.length === 0 ? (
            <div className="border-paper/15 bg-paper/3.5 rounded-lg border px-5 py-8 text-center">
              <ImageIcon className="text-card-meta mx-auto size-6" aria-hidden="true" />
              <p className="text-card-meta mt-3 text-sm">No questions asked yet.</p>
            </div>
          ) : (
            <ol className="max-h-[44rem] space-y-3 overflow-y-auto pr-1">
              {state.questions.toReversed().map((question) => (
                <li key={question.askId} className="border-paper/15 bg-paper/3.5 rounded-lg border p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 flex-1 font-heading text-lg leading-tight font-bold break-words uppercase">
                      {question.prompt}
                    </p>
                    <span
                      className={cn(
                        "text-foreground shrink-0 rounded-full border px-2 py-1 font-display text-xs font-bold uppercase",
                        CATEGORY_STYLES[question.category],
                      )}
                    >
                      {question.category}
                    </span>
                  </div>
                  <QuestionResponse question={question} />
                  {(question.status === "waiting" || question.status === "answered") && (
                    <p className="text-card-meta mt-3 flex items-start gap-2 text-xs">
                      <Layers className="mt-px size-3.5 shrink-0" aria-hidden="true" />
                      <span><span className="sr-only">Hider’s card reward: </span>{question.reward}</span>
                    </p>
                  )}
                  <p className="text-card-meta mt-3 font-display text-xs font-bold uppercase">
                    Asked at {formatPlayedAt(question.askedAt)}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div>
          <SectionHeading>Card log</SectionHeading>
          {state.cardPlays.length === 0 ? (
            <p className="text-card-meta border-paper/15 bg-paper/3.5 rounded-lg border border-dashed px-4 py-5 text-center text-sm">
              No cards played.
            </p>
          ) : (
            <ol className="space-y-3">
              {state.cardPlays.toReversed().map((play, index) => (
                <li
                  key={state.cardPlays.length - index}
                  className="border-paper/15 bg-paper/3.5 rounded-lg border px-4 py-3"
                >
                  <p className="text-sm font-medium">{play.detail}</p>
                  <p className="text-card-meta mt-1 font-display text-xs font-bold uppercase">
                    {formatPlayedAt(play.playedAt)}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </section>
  );
}
