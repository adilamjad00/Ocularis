import { AsyncLocalStorage } from "node:async_hooks";

// API keys a visitor brought for one run of "Try it on your store". Calls made inside withKeys() use them
// instead of ours, so the visitor's credits pay for their brand. They live only for that request: never
// stored, logged or sent back.
export type VisitorKeys = { olostep: string; groq?: string };

const scope = new AsyncLocalStorage<VisitorKeys>();

export const withKeys = <T>(keys: VisitorKeys, run: () => Promise<T>) => scope.run(keys, run);
export const visitorKeys = () => scope.getStore();
