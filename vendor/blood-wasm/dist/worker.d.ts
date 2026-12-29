import type { Data, Files, Reply, Report } from "./types.ts";
export type ToWorker = {
    data: Data;
} | {
    check: Files;
} | {
    input: string;
};
export type FromWorker = {
    is: "progress";
    loaded: number;
    total: number;
} | {
    is: "ready";
    memory: number;
} | {
    is: "answer";
    answer: Report | Reply;
    memory: number;
}
/** The compiler can't be used any more. */
 | {
    is: "broken";
    why: string;
};
