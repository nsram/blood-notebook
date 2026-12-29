import { Core } from "./core.ts";
import type { Options } from "./index.ts";
export { BLOOD } from "./data.ts";
export type { Core as Blood } from "./core.ts";
export type { Data, Files, Part, Progress, Reply, Report } from "./types.ts";
/** Loads the compiler. Its answers block this thread. */
export declare function load(options?: Options): Promise<Core>;
