[![news-image-20261128](https://make.fun/badge/news-image-20261128.svg)](https://make.fun/bounty/news-image-20261128)
[![rank](https://make.fun/badge/news-image-20261128/wessmari97/news-image-20261128/rank.svg)](https://make.fun/bounty/news-image-20261128/leaderboard)
[![reward](https://make.fun/badge/news-image-20261128/wessmari97/news-image-20261128/reward.svg)](https://make.fun/bounty/news-image-20261128)

# The world in one day: 28 November 2026

A one-page newspaper image summing up the world news of Saturday, 28 November 2026, built for the [make.fun](https://make.fun/bounty/news-image-20261128) news-image bounty. Play with my referral link: https://make.fun/r/jrnh2cfm

## The day in seven stories

1. **Afghanistan (lead)** — Blast at a school in Kunar kills 10, wounds 110, most of them children; a mining-explosives depot is blamed.
2. **Ukraine - Russia** — Russia claims 1,246 Ukrainian drones downed overnight; Kyiv proposes a Black Sea ceasefire.
3. **Taiwan** — KMT holds Taipei, New Taipei and Taoyuan in local elections; the DPP flips Taichung; the nuclear referendum passes.
4. **Saudi Arabia** — Houthi cruise missile aimed at Riyadh is intercepted, the third weapon type fired at the kingdom in 72 hours.
5. **Australia** — Coalition landslide in Victoria ends 12 years of Labor; Jess Wilson, 36, to become premier.
6. **Gaza** — MSF says two of its staff were killed in a drone strike on its Gaza City clinic; 17 MSF staff killed since October 2023.
7. **Myanmar** — Airstrike on a wedding venue in Moe Bye kills about 21, including five children.

Every story was re-checked against wire reports on the morning of 29 November 2026.

## How it works

`main.ts` (Node 22, standard library only) draws the whole page from scratch: a hand-built 5x7 bitmap font, a hand-built PNG encoder, no network, no randomness. It writes `entry.png` (1024x1024) to `$OUTPUT_DIR` (default `/output`).

```sh
OUTPUT_DIR=./out node --experimental-strip-types main.ts
```

Running it twice writes byte-identical output.

## Result

`entry.png` is 1024x1024, 25,616 bytes, and was verified byte-identical across two runs.
