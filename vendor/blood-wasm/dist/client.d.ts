import type { Data, Files, Progress, Reply, Report } from "./types.ts";
/** The compiler. Questions are answered one at a time, in order. */
export declare class Blood {
    #private;
    /** Use `start`. */
    constructor(worker: Worker, memory: number);
    /** Bytes that the compiler held after its last answer. It never gives any back: only a new one starts small. */
    get memory(): number;
    /** Checks a whole program, as `blood check` does. */
    check(files: Files): Promise<Report>;
    /** Answers one REPL input. Its session remembers what earlier ones defined. */
    evaluate(input: string): Promise<Reply>;
    /** Stops the compiler, also in the middle of an answer, and frees its memory. What is unanswered is rejected. */
    close(): void;
}
/** Downloads the compiler from `data` and starts it in a worker. */
export declare function start(data: Data, progress?: (p: Progress) => void): Promise<Blood>;
