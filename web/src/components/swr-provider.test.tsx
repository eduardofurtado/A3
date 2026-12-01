import { describe, expect, it } from "vitest";
import { errorResponseText } from "@/components/swr-provider";

describe("errorResponseText", () => {
  it("keeps plain-text error bodies unchanged", () => {
    expect(errorResponseText("Service unavailable")).toBe(
      "Service unavailable",
    );
  });

  it("reduces an HTML error page to its readable text", () => {
    const page =
      "<html><head><title>502 Bad Gateway</title></head><body><h1>502 Bad Gateway</h1><hr><center>nginx</center></body></html>";
    expect(errorResponseText(page)).toBe("502 Bad Gateway nginx");
  });

  it("never returns markup that could execute", () => {
    const payload =
      '<img src=x onerror="alert(1)"><script>alert(2)</script>Oops';
    const text = errorResponseText(payload);
    expect(text).not.toMatch(/[<>]/);
    expect(text).toBe("Oops");
  });
});
