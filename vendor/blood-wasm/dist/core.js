// The compiler in the current thread, which it blocks while it works. worker.ts runs it in a worker, and direct.ts
// offers it as it is.
import { connect, SAID } from "./compiler.js";
import { unzipped } from "./download.js";
export class Core {
    #compiler;
    #held = 0n;
    #message = new Uint8Array();
    #said = "";
    #refused = false;
    constructor() { }
    /** Downloads the compiler and starts it. */
    static async load(data, progress) {
        const total = data.wasm.size + data.std.size;
        let loaded = 0;
        const count = (bytes) => progress?.({ loaded: (loaded += bytes), total });
        const [module, library] = await Promise.all([
            unzipped(data.wasm, count).then((r) => WebAssembly.compileStreaming(r)),
            unzipped(data.std, count).then((r) => r.arrayBuffer()),
        ]);
        return Core.start(module, new Uint8Array(library));
    }
    static async start(module, library) {
        const core = new Core();
        const text = new TextDecoder();
        core.#compiler = await connect(module, {
            next: () => core.#message,
            said(kind, bytes) {
                core.#said = text.decode(bytes);
                core.#refused = kind === SAID.refused;
            },
        });
        core.#message = library;
        core.#held = core.#compiler.blood_web_open();
        core.#message = new Uint8Array();
        if (!core.#held)
            throw new Error(`The compiler refused its library: ${core.#said}`);
        return core;
    }
    /** Bytes that the compiler holds. It never gives any back. */
    get memory() {
        return this.#compiler.memory.buffer.byteLength;
    }
    /** Checks a whole program, as `blood check` does. */
    check(files) {
        const all = typeof files === "string" ? { "src/main.blood": files } : files;
        return this.#ask({ check: Object.entries(all).map(([path, text]) => ({ path, text })) });
    }
    /** Answers one REPL input. Its session remembers what earlier ones defined. */
    evaluate(input) {
        return this.#ask({ input });
    }
    #ask(ask) {
        this.#message = new TextEncoder().encode(JSON.stringify(ask));
        this.#compiler.blood_web_call(this.#held);
        if (this.#refused)
            throw new Error(this.#said);
        return JSON.parse(this.#said);
    }
}
