export function getShareUrl(origin: string, path: string) {
  return new URL(path, origin).toString();
}
