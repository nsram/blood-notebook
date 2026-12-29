import type { Part } from "./types.ts";
/** Pauses before each new try, in ms: right after a site update, a new file can be missing for a few seconds. */
export declare const PAUSES: number[];
/** Fetches `path`, trying again when it fails. */
export declare function fetched(path: string, from?: typeof fetch, pauses?: number[]): Promise<Response>;
/** Downloads a part's files side by side and answers their unzipped content, as it arrives. */
export declare function unzipped(part: Part, count: (bytes: number) => void): Promise<Response>;
