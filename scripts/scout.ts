// Onboard a brand and find its rivals.
// Usage: npm run scout -- https://www.limelight.pk
import { findRivals, onboard } from "../src/lib/scout";

const url = process.argv[2] ?? "https://www.limelight.pk";

const profile = await onboard(url);
console.log("PROFILE", profile.value, `${profile.ms} ms`, profile.cached ? "(cached)" : "");

const rivals = await findRivals(profile.value, url);
console.log("RIVALS", rivals.value, `${rivals.ms} ms`, rivals.cached ? "(cached)" : "");
console.log("SOURCES", rivals.sources);
