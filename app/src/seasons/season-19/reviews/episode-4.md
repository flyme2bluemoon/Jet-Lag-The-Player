# Episode 4 extraction

Source: [We Raced The Entire Length Of Japan, Episode 4](https://www.youtube.com/watch?v=u_lWztXd9jw). Reviewed in full using T3 Code Browser Use, then checked against the video frames and YouTube's displayed English transcript. Gameplay ends at approximately 45:10; the remainder of the 52:28 upload is promotional material.

The data extends the existing event streams in `timeline-data.ts`. Episode timestamps are seconds into this YouTube upload. Later corrections to this episode are recorded in `reconciliation.md`.

## Checks against the footage

| Event | Timestamp |
| --- | --- |
| Adam & Tom complete the house of cards; Osaka unlocks | [14:16](https://www.youtube.com/watch?v=u_lWztXd9jw&t=856s) |
| Sam & Ben play Forbidden Quest on the sushi challenge | [16:32](https://www.youtube.com/watch?v=u_lWztXd9jw&t=992s) |
| Sam & Ben complete the sushi challenge; Osaka unlocks | [21:21](https://www.youtube.com/watch?v=u_lWztXd9jw&t=1281s) |
| Sam & Ben keep the opponent-prefecture Shinkansen | [23:51](https://www.youtube.com/watch?v=u_lWztXd9jw&t=1431s) |
| Find a Sika Deer enters the board for three pulls | [24:11](https://www.youtube.com/watch?v=u_lWztXd9jw&t=1451s) |
| Adam & Tom complete the iconic-sound challenge; Kyoto unlocks | [30:55](https://www.youtube.com/watch?v=u_lWztXd9jw&t=1855s) |
| Bamboozle in Bamboo is revealed | [31:57](https://www.youtube.com/watch?v=u_lWztXd9jw&t=1917s) |
| Sam & Ben complete the rice challenge; Kyoto unlocks | [38:00](https://www.youtube.com/watch?v=u_lWztXd9jw&t=2280s) |
| Sam & Ben discard Golden Carriage and keep a second Unlock Any Prefecture | [40:08](https://www.youtube.com/watch?v=u_lWztXd9jw&t=2408s) · [40:14](https://www.youtube.com/watch?v=u_lWztXd9jw&t=2414s) |
| Mind Meld at a Tokubetsu Meishō is revealed | [40:31](https://www.youtube.com/watch?v=u_lWztXd9jw&t=2431s) |

- The Episode 3 house attempts carry forward. Sam & Ben's open attempt fails before they leave; Adam & Tom declare a new attempt and complete it. Practice and wind-blown cards outside declared attempts are not separate attempts.
- Forbidden Quest is recorded as used when Sam & Ben lock the newly revealed sushi challenge. Their retained sushi reward is recorded only after the multi-card pull is resolved.
- Adam & Tom visibly hold two 45-minute Shinkansen cards. Sam & Ben hold a landlocked-prefecture Shinkansen and an opponent-prefecture Shinkansen. They consider another opponent-prefecture card after the rice challenge and choose the second Unlock Any Prefecture.
- Episode 4 is the first extracted episode to show a full-hand replacement. `discarded` removes the replaced card without falsely treating it as played; rejected reward pulls are still omitted.
- The full Find a Sika Deer card at 24:14 gives three pulls and the rules for eligible wild deer. Adam & Tom react to the reveal at 24:36. [Full card](https://www.youtube.com/watch?v=u_lWztXd9jw&t=1454s)
- Team routes preserve the established alternating stationary/transit model. Minoh, Arashiyama, and the Shugakuin Imperial Villa fields use the locations shown in the episode; edited-away local transfers are represented only at the first clear vehicle or arrival frame.

## Repeat the review

Run the timeline and catalog tests from `app/`:

```sh
pnpm test src/seasons/season-19/timeline-data.test.ts src/data/season-19.test.ts
```

For visual review, open the source URL in T3 Code Browser Use. Read `review-frames.mjs`, remove its `export default` prefix, and evaluate the function expression with up to four timestamps, for example `(<function source>)([856, 1281, 1855, 2280])`, with promise awaiting enabled. Then take a T3 browser snapshot. The helper waits for each seek and draws labeled frames in an overlay without downloading video. Reload the page to remove the overlay.
