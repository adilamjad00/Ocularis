import { z } from "zod";
import { answer, extractJson } from "./calls";
import { parseJson } from "./product";
import { parseRivals } from "./rivals";

export const Profile = z.object({
  name: z.string().min(1),
  categories: z.array(z.string()).min(1),
  audience: z.string().nullish(),
});
export type Profile = z.infer<typeof Profile>;

const PROFILE_SCHEMA = {
  type: "object",
  properties: {
    name: { type: "string" },
    categories: { type: "array", items: { type: "string" } },
    audience: { type: "string" },
  },
  required: ["name", "categories"],
};

export async function onboard(url: string, country: string) {
  const res = await extractJson(
    url,
    PROFILE_SCHEMA,
    "Describe the retail brand that owns this site: its name, the product categories it sells, " +
      "and who it sells to. Use only what the page shows.",
    country,
  );
  const profile = Profile.safeParse(parseJson(res.value)).data;
  if (!profile) throw new Error(`Could not read a brand profile from ${url}`);
  return { ...res, value: profile };
}

export async function findRivals(profile: Profile, ownUrl: string, market: string) {
  // Wording kept from the first (Pakistan) version so that brand's cached answer still matches.
  const task =
    market === "Pakistan"
      ? `Find 5 to 8 Pakistani retail brands that compete with ${profile.name} (${ownUrl}). ` +
        `It sells ${profile.categories.slice(0, 6).join(", ")}. ` +
        "Only brands with their own online store in Pakistan. Give each official store URL."
      : `Find 5 to 8 retail brands that compete with ${profile.name} (${ownUrl}) for shoppers in ${market}. ` +
        `It sells ${profile.categories.slice(0, 6).join(", ")}. ` +
        `Only brands with their own online store that ships in ${market}. Give each official store URL.`;
  const res = await answer(task, { rivals: [{ name: "", website: "", why: "" }] });
  const rivals = parseRivals(res.value.json, ownUrl);
  return { ...res, value: rivals, sources: res.value.sources };
}
