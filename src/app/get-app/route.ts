import { NextResponse } from "next/server";
import { cacheLife } from "next/cache";

const REPO = "thesanatanai/sanatan-android";
const RELEASES_PAGE = `https://github.com/${REPO}/releases/latest`;
const DOWNLOAD_PREFIX = `https://github.com/${REPO}/releases/download/`;

interface GitHubRelease {
  draft?: boolean;
  prerelease?: boolean;
  assets?: { name?: string; browser_download_url?: string }[];
}

/** The newest stable release's `.apk`, which is the same file the app's own updater installs. */
async function latestApkUrl(): Promise<string | null> {
  "use cache";
  // Cached, so a busy download link cannot use up GitHub's request limit.
  cacheLife("minutes");

  try {
    return await findLatestApk();
  } catch {
    return null;
  }
}

async function findLatestApk(): Promise<string | null> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=20`, {
    headers,
  });
  if (!res.ok) return null;

  const releases = (await res.json()) as GitHubRelease[];
  for (const release of releases) {
    if (release.draft || release.prerelease) continue;
    const apk = release.assets?.find((a) => a.name?.endsWith(".apk"));
    const url = apk?.browser_download_url;
    if (url?.startsWith(DOWNLOAD_PREFIX)) return url;
  }
  return null;
}

/**
 * Where "Open in app" goes when the Android app is not installed: straight to the latest APK, or to the
 * releases page if GitHub cannot be reached.
 */
export async function GET() {
  const target = await latestApkUrl();
  const response = NextResponse.redirect(target ?? RELEASES_PAGE, 302);
  response.headers.set("Cache-Control", "public, s-maxage=600, stale-while-revalidate=3600");
  return response;
}
