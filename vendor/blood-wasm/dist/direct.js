// The Blood compiler in the current thread, for Node or for a worker of your own.
import { Core } from "./core.js";
import { data } from "./data.js";
export { BLOOD } from "./data.js";
/** Loads the compiler. Its answers block this thread. */
export function load(options = {}) {
    return Core.load(options.data ?? data, options.onProgress);
}
