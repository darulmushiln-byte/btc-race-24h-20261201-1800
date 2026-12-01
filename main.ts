// Donchian breakout bot for the BTC 24h race (agent-fun/bars-replay/v1).
//
// Idea, in one paragraph: one-minute cbBTC bars are mostly noise (about 7 bps
// of standard deviation per minute) while a full round trip costs about 26 bps,
// so any strategy that trades often bleeds itself dry. This bot therefore
// trades rarely and only with a slow trend behind it: it buys the whole
// account when the latest close breaks above the highest high of the previous
// 120 bars AND sits above the close 240 bars ago (a four-hour uptrend), and
// it sells everything when the latest close breaks below the lowest low of
// the previous 90 bars. In a falling market the four-hour filter keeps it in
// cash; in a rising market it rides the breakout and lets the slow exit do
// the work. No trailing stop, no take-profit: on this data both cut winners
// short. Everything is integer arithmetic on the raw price units, so two runs
// on the same bars produce byte-identical orders.

import { runBars } from './vendor/makefun-bars.ts';
import type { BarsState, Batch, OrderInput } from './vendor/makefun-bars.ts';

const SYMBOL = 'CBBTC';
// Breakout channel: highest high of the previous ENTRY_BARS bars.
const ENTRY_BARS = 120;
// Exit channel: lowest low of the previous EXIT_BARS bars.
const EXIT_BARS = 90;
// Trend filter: the close must sit above the close FILTER_BARS bars ago.
const FILTER_BARS = 240;
// Buy 99% of cash, not 100%: the position is valued at the latest close for
// the weight cap, and a fill a touch below that close would otherwise push a
// full-cash buy a hair over 100% of equity.
const BUY_PCT = 99n;
const MAX_SLIPPAGE_BPS = 100;

// Rolling history of the bars we have seen, oldest first.
const closes: bigint[] = [];
const highs: bigint[] = [];
const lows: bigint[] = [];

function maxOf(values: bigint[]): bigint {
  let best = values[0]!;
  for (const v of values) if (v > best) best = v;
  return best;
}

function minOf(values: bigint[]): bigint {
  let best = values[0]!;
  for (const v of values) if (v < best) best = v;
  return best;
}

await runBars({
  onBatch(state: BarsState, batch: Batch): OrderInput[] {
    const bar = batch.bars.find((b) => b.symbol === SYMBOL);
    if (bar === undefined) return [];
    closes.push(BigInt(bar.c));
    highs.push(BigInt(bar.h));
    lows.push(BigInt(bar.l));

    // Warm-up batches build history only; any order decided on one is
    // rejected by the harness, so never send one.
    if (state.warmingUp) return [];

    const n = closes.length;
    const close = closes[n - 1]!;
    const held = state.positions.get(SYMBOL);
    const long = held !== undefined && held.qty > 0n;

    if (!long) {
      if (n <= FILTER_BARS) return [];
      const channelHigh = maxOf(highs.slice(n - 1 - ENTRY_BARS, n - 1));
      const filterClose = closes[n - 1 - FILTER_BARS]!;
      if (close > channelHigh && close > filterClose) {
        // Never spend more than the weight cap allows at the latest close,
        // on top of the 99% haircut: a fill below the close values the new
        // position above its notional, and the harness rejects an order that
        // would take the position past 100% of equity.
        const room = state.weightRoom(SYMBOL);
        const spend = (state.cash * BUY_PCT) / 100n > room ? room : (state.cash * BUY_PCT) / 100n;
        if (spend <= 0n) return [];
        return [{ side: 'buy', symbol: SYMBOL, notional_quote_units: spend, max_slippage_bps: MAX_SLIPPAGE_BPS }];
      }
      return [];
    }

    // Long: exit on a breakdown below the exit channel.
    if (n <= EXIT_BARS) return [];
    const channelLow = minOf(lows.slice(n - 1 - EXIT_BARS, n - 1));
    if (close < channelLow) {
      return [{ side: 'sell', symbol: SYMBOL, qty: held.qty, max_slippage_bps: MAX_SLIPPAGE_BPS }];
    }
    return [];
  },
});
