import type { Layout, LayoutItem, ResponsiveLayouts } from "react-grid-layout";

import {
  LOGICAL_LAYOUT_BREAKPOINT_KEYS,
  SCALE_Y,
  type LogicalLayoutBreakpoint,
} from "./config";
import { collapseAliasBreakpointsToLogical } from "./cookie";
import { MAP_LAYOUT_ITEM_ID } from "./resize-policy";

const PRESET_VERSION = "a" as const;
const BASE62 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const PRESET_PATTERN = /^a[0-9A-Za-z]+$/;

const BITS_X = 4;
const BITS_Y = 6;
const BITS_W = 3;
const BITS_H = 4;
const MAX_X = (1 << BITS_X) - 1;
const MAX_Y = (1 << BITS_Y) - 1;
const MAX_W = (1 << BITS_W) - 1;
const MAX_H = (1 << BITS_H) - 1;

type LayoutPresetMode = "main" | "image";

type EncodeLayoutPresetOptions = {
  mode: LayoutPresetMode;
  itemIds: readonly string[];
};

type DecodeLayoutPresetOptions = {
  mode: LayoutPresetMode;
  itemIds: readonly string[];
  defaults: ResponsiveLayouts;
};

type UnitItem = { x: number; y: number; w: number; h: number };

function clampInt(n: number, max: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.min(Math.max(Math.round(n), 0), max);
}

function unitsFromScaled(
  breakpoint: LogicalLayoutBreakpoint,
  item: Pick<LayoutItem, "x" | "y" | "w" | "h">,
): UnitItem {
  const scale = SCALE_Y[breakpoint];
  return {
    x: clampInt(item.x, MAX_X),
    y: clampInt(item.y / scale, MAX_Y),
    w: clampInt(item.w, MAX_W),
    h: clampInt(item.h / scale, MAX_H),
  };
}

function scaledFromUnits(
  breakpoint: LogicalLayoutBreakpoint,
  id: string,
  units: UnitItem,
): LayoutItem {
  const scale = SCALE_Y[breakpoint];
  return {
    i: id,
    x: units.x,
    y: units.y * scale,
    w: units.w,
    h: units.h * scale,
  };
}

function indexById(layout: Layout | undefined): Map<string, LayoutItem> {
  const map = new Map<string, LayoutItem>();
  if (!layout) return map;
  for (let i = 0; i < layout.length; i++) {
    map.set(layout[i]!.i, layout[i]!);
  }
  return map;
}

function writeBits(
  buf: { value: bigint; length: number },
  bits: number,
  width: number,
): void {
  buf.value = (buf.value << BigInt(width)) | BigInt(bits & ((1 << width) - 1));
  buf.length += width;
}

function readBits(
  value: bigint,
  totalBits: number,
  offset: { bit: number },
  width: number,
): number {
  const shift = BigInt(totalBits - offset.bit - width);
  const mask = (BigInt(1) << BigInt(width)) - BigInt(1);
  offset.bit += width;
  return Number((value >> shift) & mask);
}

function toBase62(value: bigint): string {
  if (value === BigInt(0)) return "0";
  let n = value;
  let out = "";
  while (n > BigInt(0)) {
    out = BASE62[Number(n % BigInt(62))]! + out;
    n /= BigInt(62);
  }
  return out;
}

function fromBase62(encoded: string): bigint | null {
  let value = BigInt(0);
  for (let i = 0; i < encoded.length; i++) {
    const idx = BASE62.indexOf(encoded[i]!);
    if (idx < 0) return null;
    value = value * BigInt(62) + BigInt(idx);
  }
  return value;
}

function packsSize(mode: LayoutPresetMode, id: string): boolean {
  return mode === "main" && id === MAP_LAYOUT_ITEM_ID;
}

function bitsPerItem(mode: LayoutPresetMode, id: string): number {
  return BITS_X + BITS_Y + (packsSize(mode, id) ? BITS_W + BITS_H : 0);
}

function totalBits(mode: LayoutPresetMode, itemIds: readonly string[]): number {
  let bits = 0;
  for (let b = 0; b < LOGICAL_LAYOUT_BREAKPOINT_KEYS.length; b++) {
    for (let i = 0; i < itemIds.length; i++) {
      bits += bitsPerItem(mode, itemIds[i]!);
    }
  }
  return bits;
}

function resolveUnits(
  mode: LayoutPresetMode,
  id: string,
  bp: LogicalLayoutBreakpoint,
  item: LayoutItem | undefined,
  fallback: LayoutItem | undefined,
): UnitItem {
  const source = item ?? fallback;
  if (!source) {
    return { x: 0, y: 0, w: 1, h: 1 };
  }
  const units = unitsFromScaled(bp, source);
  if (!packsSize(mode, id) && fallback) {
    const fb = unitsFromScaled(bp, fallback);
    return { x: units.x, y: units.y, w: fb.w, h: fb.h };
  }
  return units;
}

function cloneLayout(layout: Layout): Layout {
  const len = layout.length;
  const out: LayoutItem[] = new Array(len);
  for (let i = 0; i < len; i++) {
    const item = layout[i]!;
    out[i] = { i: item.i, x: item.x, y: item.y, w: item.w, h: item.h };
  }
  return out;
}

function expandLogical(logical: {
  lg?: Layout;
  sm?: Layout;
  xs?: Layout;
}): ResponsiveLayouts {
  const out: ResponsiveLayouts = {};
  if (logical.lg) {
    out.lg = cloneLayout(logical.lg);
    out.md = cloneLayout(logical.lg);
  }
  if (logical.sm) out.sm = cloneLayout(logical.sm);
  if (logical.xs) {
    out.xs = cloneLayout(logical.xs);
    out.xxs = cloneLayout(logical.xs);
  }
  return out;
}

export function isLayoutPresetCode(value: string): boolean {
  return PRESET_PATTERN.test(value);
}

export function encodeLayoutPreset(
  layouts: ResponsiveLayouts,
  options: EncodeLayoutPresetOptions,
): string | null {
  const { mode, itemIds } = options;
  if (itemIds.length === 0) return null;

  const logical = collapseAliasBreakpointsToLogical(layouts);
  const buf = { value: BigInt(0), length: 0 };

  for (let b = 0; b < LOGICAL_LAYOUT_BREAKPOINT_KEYS.length; b++) {
    const bp = LOGICAL_LAYOUT_BREAKPOINT_KEYS[b]!;
    const byId = indexById(logical[bp]);

    for (let i = 0; i < itemIds.length; i++) {
      const id = itemIds[i]!;
      const units = resolveUnits(mode, id, bp, byId.get(id), byId.get(id));
      writeBits(buf, units.x, BITS_X);
      writeBits(buf, units.y, BITS_Y);
      if (packsSize(mode, id)) {
        writeBits(buf, units.w, BITS_W);
        writeBits(buf, units.h, BITS_H);
      }
    }
  }

  const expected = totalBits(mode, itemIds);
  if (buf.length < expected) writeBits(buf, 0, expected - buf.length);

  return `${PRESET_VERSION}${toBase62(buf.value)}`;
}

export function decodeLayoutPreset(
  code: string,
  options: DecodeLayoutPresetOptions,
): ResponsiveLayouts | null {
  if (!isLayoutPresetCode(code)) return null;

  const { mode, itemIds, defaults } = options;
  if (itemIds.length === 0) return null;

  const payload = fromBase62(code.slice(1));
  if (payload === null) return null;

  const expected = totalBits(mode, itemIds);
  const offset = { bit: 0 };
  const logical: { lg?: Layout; sm?: Layout; xs?: Layout } = {};
  const defaultLogical = collapseAliasBreakpointsToLogical(defaults);

  for (let b = 0; b < LOGICAL_LAYOUT_BREAKPOINT_KEYS.length; b++) {
    const bp = LOGICAL_LAYOUT_BREAKPOINT_KEYS[b]!;
    const defaultById = indexById(defaultLogical[bp]);
    const out: LayoutItem[] = [];

    for (let i = 0; i < itemIds.length; i++) {
      const id = itemIds[i]!;
      const x = readBits(payload, expected, offset, BITS_X);
      const y = readBits(payload, expected, offset, BITS_Y);
      const fallback = defaultById.get(id);
      let w = 1;
      let h = 1;

      if (packsSize(mode, id)) {
        w = Math.max(readBits(payload, expected, offset, BITS_W), 1);
        h = Math.max(readBits(payload, expected, offset, BITS_H), 1);
      } else if (fallback) {
        const units = unitsFromScaled(bp, fallback);
        w = Math.max(units.w, 1);
        h = Math.max(units.h, 1);
      }

      if (!fallback && x === 0 && y === 0) continue;

      out.push(scaledFromUnits(bp, id, { x, y, w, h }));
    }

    if (out.length > 0) logical[bp] = out;
  }

  if (offset.bit !== expected) return null;
  return expandLogical(logical);
}

export function layoutPresetEqualsDefault(
  layouts: ResponsiveLayouts,
  defaults: ResponsiveLayouts,
  options: EncodeLayoutPresetOptions,
): boolean {
  const encoded = encodeLayoutPreset(layouts, options);
  const defaultEncoded = encodeLayoutPreset(defaults, options);
  return encoded !== null && encoded === defaultEncoded;
}
