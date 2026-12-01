import { describe, expect, test, vi } from "vitest";

// Run after() callbacks immediately: there is no Next.js request scope in tests.
vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  after: (fn: () => unknown) => fn(),
}));

const { POST: postMockup } = await import("@/app/api/mockups/route");
const { POST: postFiles } = await import("@/app/api/mockups/files/route");
const { db } = await import("@/server/db");
const { uploads } = await import("@/server/db/schema");
const { createMockupRequest } = await import("@/server/mockups");
const { resetEnvCache } = await import("@/server/env");
const {
  canUploadToMockup,
  MAX_FILES_PER_MOCKUP,
  MOCKUP_UPLOAD_MINUTES,
  mockupPrefix,
  mockupUploadGrant,
  recordMockupUpload,
  verifyMockupUploadGrant,
} = await import("@/server/uploads");

const lead = () =>
  createMockupRequest({
    name: "",
    business: "Upload test (test)",
    businessType: "salon",
    need: "new",
    plan: "",
    currentWebsite: "",
    message: "",
    channel: "discord",
    contact: "upload_test",
    locale: "en",
  });

const OTHER_ID = "0193a1b2-c3d4-7e5f-8a9b-0c1d2e3f4a5b";

describe("files sent with a free mockup request", () => {
  test("the upload permission is tied to one request and expires", async () => {
    const { id } = await lead();
    const now = Date.now();
    const grant = mockupUploadGrant(id, now);
    expect(verifyMockupUploadGrant(grant, now)).toBe(id);

    // Tampered, pointed at another request, expired, or stretched beyond its window: all refused.
    expect(verifyMockupUploadGrant({ ...grant, sig: `${grant.sig.slice(0, -1)}x` }, now)).toBeNull();
    expect(verifyMockupUploadGrant({ ...grant, id: OTHER_ID }, now)).toBeNull();
    expect(verifyMockupUploadGrant(grant, now + (MOCKUP_UPLOAD_MINUTES + 1) * 60_000)).toBeNull();
    expect(verifyMockupUploadGrant({ ...grant, expires: grant.expires + 86_400_000 }, now)).toBeNull();
    expect(verifyMockupUploadGrant("not a grant", now)).toBeNull();
    expect(verifyMockupUploadGrant({ ...grant, extra: 1 }, now)).toBeNull();
  });

  test(`at most ${MAX_FILES_PER_MOCKUP} files per request, and only for requests that exist`, async () => {
    const { id } = await lead();
    expect(await canUploadToMockup(id)).toBe(true);
    for (let i = 0; i < MAX_FILES_PER_MOCKUP; i++) {
      await db()
        .insert(uploads)
        .values({
          mockupId: id,
          url: `https://files.example.test/${i}.png`,
          pathname: `${mockupPrefix(id)}${i}.png`,
          contentType: "image/png",
          sizeBytes: 1000,
          kind: "photo",
        });
    }
    expect(await canUploadToMockup(id)).toBe(false);
    expect(await canUploadToMockup(OTHER_ID)).toBe(false);
  });

  test("a file outside the request's own folder is refused", async () => {
    const { id } = await lead();
    await expect(recordMockupUpload(id, `${mockupPrefix(OTHER_ID)}logo.png`, "logo.png")).rejects.toThrow(
      /doesn't belong/,
    );
    await expect(recordMockupUpload(id, `orders/${id}/logo.png`, "logo.png")).rejects.toThrow(
      /doesn't belong/,
    );
  });

  test("with storage switched off, the request still saves and no upload permission is given", async () => {
    const res = await postMockup(
      new Request("http://localhost:3000/api/mockups", {
        method: "POST",
        headers: { "content-type": "application/json", "x-real-ip": "10.1.2.3" },
        body: JSON.stringify({
          name: "",
          business: "No storage (test)",
          businessType: "gym",
          need: "redesign",
          plan: "",
          currentWebsite: "",
          message: "",
          channel: "discord",
          contact: "no_storage",
          locale: "en",
          bot: { website: "", elapsedMs: 30_000 },
        }),
      }),
    );
    expect(res.status).toBe(201);
    const body = await res.json();
    expect(body.ref).toMatch(/^MR-\d{5}$/);
    expect(body.upload).toBeNull();
  });

  test("confirming a file needs a genuine permission", async () => {
    process.env.BLOB_READ_WRITE_TOKEN = "vercel_blob_rw_test_000000000000";
    resetEnvCache();
    try {
      const { id } = await lead();
      const res = await postFiles(
        new Request("http://localhost:3000/api/mockups/files", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            grant: { ...mockupUploadGrant(id), sig: "forged" },
            pathname: `${mockupPrefix(id)}logo.png`,
          }),
        }),
      );
      expect(res.status).toBe(403);
    } finally {
      delete process.env.BLOB_READ_WRITE_TOKEN;
      resetEnvCache();
    }
  });
});
