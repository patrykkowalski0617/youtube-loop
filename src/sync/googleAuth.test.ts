import { afterEach, describe, expect, it, vi } from "vitest";

import { buildAuthUrl, idTokenFromRedirect, requestGoogleIdToken } from "./googleAuth";

const REDIRECT_URI = "https://abcdef.chromiumapp.org/";
const NONCE = "0123456789abcdef";

describe("buildAuthUrl", () => {
  it("asks Google for an id_token that comes back to the extension", () => {
    const url = new URL(buildAuthUrl(REDIRECT_URI, NONCE));
    expect(url.origin + url.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
    expect(url.searchParams.get("response_type")).toBe("id_token");
    expect(url.searchParams.get("redirect_uri")).toBe(REDIRECT_URI);
    expect(url.searchParams.get("nonce")).toBe(NONCE);
    expect(url.searchParams.get("scope")).toContain("openid");
  });
});

describe("idTokenFromRedirect", () => {
  it("reads the token out of the URL fragment", () => {
    expect(idTokenFromRedirect(`${REDIRECT_URI}#id_token=abc.def.ghi&token_type=bearer`)).toBe(
      "abc.def.ghi",
    );
  });

  it("returns null when the flow was cancelled or failed", () => {
    expect(idTokenFromRedirect(`${REDIRECT_URI}#error=access_denied`)).toBeNull();
    expect(idTokenFromRedirect(REDIRECT_URI)).toBeNull();
  });
});

describe("requestGoogleIdToken", () => {
  const googleAnswers = (redirect: string | undefined) => {
    const launchWebAuthFlow = vi.fn<(details: { url: string }) => Promise<string | undefined>>(() =>
      Promise.resolve(redirect),
    );
    vi.stubGlobal("chrome", {
      identity: { getRedirectURL: () => REDIRECT_URI, launchWebAuthFlow },
    });
    return launchWebAuthFlow;
  };

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns the token, and uses a new nonce every time", async () => {
    const launch = googleAnswers(`${REDIRECT_URI}#id_token=abc`);
    expect(await requestGoogleIdToken()).toBe("abc");
    await requestGoogleIdToken();
    const nonces = launch.mock.calls.map(([{ url }]) => new URL(url).searchParams.get("nonce"));
    expect(nonces[0]).toMatch(/^[0-9a-f]{32}$/);
    expect(nonces[0]).not.toBe(nonces[1]);
  });

  it.each([undefined, `${REDIRECT_URI}#error=access_denied`])("fails on %s", async (redirect) => {
    googleAnswers(redirect);
    await expect(requestGoogleIdToken()).rejects.toThrow("no id_token");
  });
});
