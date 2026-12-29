// The Blood compiler for a web page, in a worker.
import { start as startFrom } from "./client.js";
import { data } from "./data.js";
export { BLOOD } from "./data.js";
/** Downloads the compiler and starts it in a worker. */
export function start(options = {}) {
    return startFrom(options.data ?? data, options.onProgress);
}
