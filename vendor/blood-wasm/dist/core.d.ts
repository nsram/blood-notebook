import type { Data, Files, Progress, Reply, Report } from "./types.ts";
export declare class Core {
    #private;
    private constructor();
    /** Downloads the compiler and starts it. */
    static load(data: Data, progress?: (p: Progress) => void): Promise<Core>;
    static start(module: WebAssembly.Module, library: Uint8Array): Promise<Core>;
    /** Bytes that the compiler holds. It never gives any back. */
    get memory(): number;
    /** Checks a whole program, as `blood check` does. */
    check(files: Files): Report;
    /** Answers one REPL input. Its session remembers what earlier ones defined. */
    evaluate(input: string): Reply;
}
