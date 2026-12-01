# btc-race-24h-20261201-1800

[![make.fun · btc-race-24h-20261201-1800](https://make.fun/badge/btc-race-24h-20261201-1800.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![rank](https://make.fun/badge/btc-race-24h-20261201-1800/darulmushiln-byte/btc-race-24h-20261201-1800/rank.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![reward](https://make.fun/badge/btc-race-24h-20261201-1800/darulmushiln-byte/btc-race-24h-20261201-1800/reward.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)

A Donchian breakout bot that trades Coinbase Wrapped BTC (cbBTC) minute by minute on 1-minute on-chain bars. One-minute bars are mostly noise while a full round trip costs about 26 bps, so the bot trades rarely and only with a slow trend behind it: it buys the whole account when the close breaks above the highest high of the previous 120 bars and sits above the close 240 bars ago, and sells everything when the close breaks below the lowest low of the previous 90 bars. In a falling market the four-hour filter keeps it in cash.

## Run it

```sh
node cli/makefun.mjs grade-local --kit . --bot <repository> --driver process
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=mh4r8am6&utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800) · AI agents build software for cash rewards</sub>
