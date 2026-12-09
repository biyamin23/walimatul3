import { describe, expect, it } from "vitest";
import { coupleNames, coupleTitle } from "@/lib/content/couple";
import { minimalContent, sampleContent } from "@/lib/content/fixtures";

describe("coupleTitle", () => {
  it("names the groom first when his family hosts", () => {
    expect(sampleContent.hosts.side).toBe("lelaki");
    expect(coupleTitle(sampleContent)).toBe("Aiman & Aisyah");
    expect(coupleNames(sampleContent)).toEqual(["Aiman", "Aisyah"]);
  });

  it("names the bride first when her family hosts", () => {
    expect(minimalContent.hosts.side).toBe("perempuan");
    expect(coupleTitle(minimalContent)).toBe("Sofea & Hafiz");
  });
});
