import Decimal from 'decimal.js';

// Prices are charged in XAF (the franc of CEMAC). The gateway lists USD, so the site converts at the owner's rate of
// 2026-12-03 (the EUR peg): XAF = USD x 655.957, rounded half to even to two decimals. This is the rule of the gateway's own price
// book (price_micros, XAF rows). No other file converts: pages call `toXaf`.
export const xafPerUsd = '655.957';
export const xafDecimals = 2;

export function toXaf(usd: Decimal.Value): Decimal {
  return new Decimal(usd).times(xafPerUsd).toDecimalPlaces(xafDecimals, Decimal.ROUND_HALF_EVEN);
}
