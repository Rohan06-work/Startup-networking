export interface ProfileFieldsForCompletion {
  full_name: string | null;
  bio: string | null;
  location: string | null;
  website: string | null;
  linkedin_url: string | null;
  twitter_handle: string | null;
}

export function getProfileCompletionScore(profile: ProfileFieldsForCompletion): number {
  const checks = [
    Boolean(profile.full_name),
    Boolean(profile.bio),
    Boolean(profile.location),
    Boolean(profile.website),
    Boolean(profile.linkedin_url),
    Boolean(profile.twitter_handle),
  ];
  const completed = checks.filter(Boolean).length;
  return Math.round((completed / checks.length) * 100);
}
