export type ContactMethod =
  | "email"
  | "website"
  | "linkedin"
  | "twitter"
  | "github";

export interface ContactMethodRow {
  method: ContactMethod;
  value: string;
  visibility?: "public" | "members" | "connections" | "private";
}

export function hydrateProfileContacts<T extends Record<string, any>>(
  profile: T,
): T {
  const rows = (profile.contact_methods || []) as ContactMethodRow[];
  const contacts = new Map(rows.map((row) => [row.method, row.value]));
  return {
    ...profile,
    website: contacts.get("website") ?? null,
    linkedin_url: contacts.get("linkedin") ?? null,
    twitter_handle: contacts.get("twitter") ?? null,
    github_url: contacts.get("github") ?? null,
    contact_email: contacts.get("email") ?? null,
  };
}

export async function saveProfileContactMethods(
  client: any,
  profileId: string,
  contacts: Partial<Record<ContactMethod, string | null | undefined>>,
) {
  for (const [method, rawValue] of Object.entries(contacts) as Array<
    [ContactMethod, string | null | undefined]
  >) {
    const value = rawValue?.trim();
    if (!value) {
      await client
        .from("profile_contact_methods")
        .delete()
        .eq("profile_id", profileId)
        .eq("method", method);
      continue;
    }

    const { error } = await client.from("profile_contact_methods").upsert(
      {
        profile_id: profileId,
        method,
        value,
      },
      { onConflict: "profile_id,method" },
    );
    if (error) throw error;
  }
}
