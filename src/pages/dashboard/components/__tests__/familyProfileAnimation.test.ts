import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("FamilyProfile1 animation integrity (TDD)", () => {
  const profileFilePath = path.resolve(__dirname, "../../FamilyProfile1.tsx");
  const content = fs.readFileSync(profileFilePath, "utf8");

  it("ensures MemberCard does not use transition-all which fights GSAP opacity entrance", () => {
    // Extract MemberCard definition
    const memberCardMatch = content.match(/const MemberCard = \(\{[\s\S]*?return \([\s\S]*?className="([^"]+)"/);
    expect(memberCardMatch).not.toBeNull();
    const className = memberCardMatch![1];
    
    // Hard rule from /animate: NEVER ship transition-all on animated items
    expect(className).not.toContain("transition-all");
    expect(className).toContain("anim-in");
  });

  it("ensures all .anim-in elements in FamilyProfile1 avoid transition-all", () => {
    // Matches all classNames that contain anim-in
    const animInClasses = [...content.matchAll(/className="([^"]*anim-in[^"]*)"/g)].map(m => m[1]);
    
    expect(animInClasses.length).toBeGreaterThan(0);
    for (const cls of animInClasses) {
      expect(cls).not.toContain("transition-all");
    }
  });

  it("ensures animatedIdRef guards against re-animating on state updates", () => {
    expect(content).toContain("animatedIdRef.current !== family._id");
  });
});
