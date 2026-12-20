import { NextResponse } from "next/server";

/**
 * Digital Asset Links: lets Android verify that the Sanatan AI app may open links to this site, so a
 * tap on https://sanatan.shivam.click opens the app directly.
 *
 * The fingerprint below is the SHA-256 of the key the app's release APK is signed with. Set
 * `ANDROID_CERT_SHA256` (comma-separated) to add more, for example the Play App Signing key if the app
 * is also published on Google Play. Fingerprints are public, not secrets.
 */
const RELEASE_KEY_SHA256 =
  "5A:0E:E7:43:28:85:60:25:F3:5C:48:85:AA:78:0F:51:D7:FA:CB:C1:21:B9:19:83:70:19:09:6A:93:32:94:43";

export function GET() {
  const fingerprints = [RELEASE_KEY_SHA256, ...(process.env.ANDROID_CERT_SHA256 ?? "").split(",")]
    .map((f) => f.trim().toUpperCase())
    .filter((f, i, all) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(f) && all.indexOf(f) === i);

  const body = [
        {
          relation: ["delegate_permission/common.handle_all_urls"],
          target: {
            namespace: "android_app",
            package_name: "com.sanatanai.android",
            sha256_cert_fingerprints: fingerprints,
          },
        },
      ];

  return NextResponse.json(body, { headers: { "Cache-Control": "public, max-age=3600" } });
}
