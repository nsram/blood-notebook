/** What the module exports, as far as it's used here. */
export interface Compiler {
    memory: WebAssembly.Memory;
    __stack_pointer: WebAssembly.Global;
    blood_alloc(size: number, align: number): number;
    /** Prepares the standard library, once, at build time; 0 when it worked. */
    blood_web_pack(): number;
    /** Starts from the prepared library and answers what `blood_web_call` takes, or 0 when it was refused. */
    blood_web_open(): bigint;
    /** Answers one message. */
    blood_web_call(held: bigint): void;
}
/** What the compiler says: an answer (JSON), why it refused, or the packed library. */
export declare const SAID: {
    readonly answer: 0;
    readonly refused: 1;
    readonly packed: 3;
};
export interface Host {
    /** The message for this call. */
    next(): Uint8Array;
    /** `bytes` is a view of the compiler's memory: copy it to keep it. */
    said(kind: number, bytes: Uint8Array): void;
}
export declare function connect(module: WebAssembly.Module, host: Host): Promise<Compiler>;
