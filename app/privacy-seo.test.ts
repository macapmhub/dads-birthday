import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import nextConfig from "../next.config";
import robots from "./robots";

// Validates: Requirements 15.1, 15.2, 15.3, 15.4
describe("privacy and SEO", () => {
  it("layout metadata declares robots noindex, nofollow", () => {
    const src = readFileSync(path.join(__dirname, "layout.tsx"), "utf8");
    const match = src.match(/robots:\s*\{([^}]*)\}/);
    expect(match).not.toBeNull();
    expect(match![1]).toMatch(/index:\s*false/);
    expect(match![1]).toMatch(/follow:\s*false/);
  });

  it("next.config sends X-Robots-Tag noindex, nofollow on all paths including /studio", async () => {
    const rules = await nextConfig.headers!();
    const rule = rules.find((r) => r.source === "/:path*");
    expect(rule).toBeDefined();
    expect(rule!.headers).toContainEqual({
      key: "X-Robots-Tag",
      value: "noindex, nofollow",
    });
    // "/:path*" matches "/studio" and nested studio routes
    const re = /^\/(.*)$/;
    expect(re.test("/studio")).toBe(true);
    expect(re.test("/studio/structure")).toBe(true);
  });

  it("robots.txt disallows everything for all user agents", () => {
    const result = robots();
    const rules = Array.isArray(result.rules) ? result.rules : [result.rules];
    expect(rules).toHaveLength(1);
    expect(rules[0].userAgent).toBe("*");
    expect(rules[0].disallow).toBe("/");
  });
});
