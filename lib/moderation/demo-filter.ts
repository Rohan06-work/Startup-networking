export interface DemoCheckable {
  username?: string | null;
  full_name?: string | null;
  name?: string | null;
  slug?: string | null;
  email?: string | null;
  is_demo?: boolean | null;
  owner?: {
    username?: string | null;
    full_name?: string | null;
    email?: string | null;
  } | null;
  author?: {
    username?: string | null;
    full_name?: string | null;
  } | null;
  startup?: {
    name?: string | null;
    slug?: string | null;
    owner?: {
      username?: string | null;
      full_name?: string | null;
    } | null;
  } | null;
}

export const EXCLUDED_TEST_USERNAMES = [
  "test-data",
  "test_data",
  "testdata",
  "demo-user",
  "demo_user",
  "demo-founder",
  "seed-user",
];

const TEST_HANDLE_PATTERN = /^(test[-_]?data|test[-_]?user\d*|demo[-_]?(user|founder|account)\d*|seed[-_]?user\d*)$/i;
const TEST_NAME_PATTERN = /^(test\s*data|demo\s*(user|founder|account|startup)\d*|seed\s*(user|startup))$/i;
const TEST_EMAIL_PATTERN = /^(test[-_]?data|demo|seed)@|@example\.(com|org|net)$/i;

export function isTestOrDemoRecord(record: DemoCheckable | null | undefined): boolean {
  if (!record) return false;
  if (record.is_demo === true) return true;

  const handles = [
    record.username,
    record.slug,
    record.owner?.username,
    record.author?.username,
    record.startup?.slug,
    record.startup?.owner?.username,
  ];
  if (handles.some((h) => h && TEST_HANDLE_PATTERN.test(h.trim()))) {
    return true;
  }

  const names = [
    record.full_name,
    record.name,
    record.owner?.full_name,
    record.author?.full_name,
    record.startup?.name,
    record.startup?.owner?.full_name,
  ];
  if (names.some((n) => n && TEST_NAME_PATTERN.test(n.trim()))) {
    return true;
  }

  const emails = [record.email, record.owner?.email];
  if (emails.some((e) => e && TEST_EMAIL_PATTERN.test(e.trim()))) {
    return true;
  }

  return false;
}

export function filterOutTestRecords<T extends object>(records: T[] | null | undefined): T[] {
  if (!Array.isArray(records)) return [];
  return records.filter((item) => !isTestOrDemoRecord(item as DemoCheckable));
}
