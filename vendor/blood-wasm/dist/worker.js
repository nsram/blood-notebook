// Holds the compiler, so that the page doesn't freeze while it works. client.ts is the other side.
import { Core } from "./core.js";
const say = (m) => postMessage(m);
let core;
onmessage = async ({ data: ask }) => {
    try {
        if ("data" in ask) {
            core = await Core.load(ask.data, (p) => say({ is: "progress", ...p }));
            say({ is: "ready", memory: core.memory });
        }
        else {
            const answer = "check" in ask ? core.check(ask.check) : core.evaluate(ask.input);
            say({ is: "answer", answer, memory: core.memory });
        }
    }
    catch (e) {
        say({ is: "broken", why: e instanceof Error ? e.message : String(e) });
    }
};
