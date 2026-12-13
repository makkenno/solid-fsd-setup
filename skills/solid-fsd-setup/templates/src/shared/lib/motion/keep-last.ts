import { createMemo } from "solid-js";

/**
 * The last value of `source` that was not `undefined`. A dialog that closes because its subject
 * went away (an item deleted, a selection cleared) shows this, so its content stays while it
 * fades out instead of emptying at once
 */
export const createLastDefined = <T>(
  source: () => T | undefined
): (() => T | undefined) =>
  createMemo((previous: T | undefined) => source() ?? previous);
