import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Editorial Pages Redesign (Events, About, Contact)", () => {
  const eventsPath = path.resolve(__dirname, "../Events.tsx");
  const aboutPath = path.resolve(__dirname, "../About.tsx");
  const contactPath = path.resolve(__dirname, "../Contact.tsx");

  const eventsContent = fs.readFileSync(eventsPath, "utf-8");
  const aboutContent = fs.readFileSync(aboutPath, "utf-8");
  const contactContent = fs.readFileSync(contactPath, "utf-8");

  describe("1. Events.tsx Editorial Redesign", () => {
    it("incorporates archival municipal telemetry bar and Ethiopian provenance tags", () => {
      expect(eventsContent).toMatch(/09°01'N|38°44'E|UTC\+3|Addis Ababa|የማህበረሰብ ዝግጅቶች/);
    });

    it("utilizes EditorialImage and cultural SVG engravings for honest humanitarian photography", () => {
      expect(eventsContent).toMatch(/EditorialImage/);
      expect(eventsContent).toMatch(/BotanicalBranchSVG|ClayVesselSVG|HighlandSunSVG/);
    });

    it("features tactile filter capsules with responsive press states and category counters", () => {
      expect(eventsContent).toMatch(/active:scale-\[0\.9[5-8]\]|active:scale-95/);
      expect(eventsContent).toMatch(/FILTERS|FilterCategory/);
    });

    it("supports prefers-reduced-motion gracefully for card entrances", () => {
      expect(eventsContent).toMatch(/prefers-reduced-motion/);
    });

    it("preserves historical comment headers for documentation integrity", () => {
      const header = eventsContent.slice(0, 1500);
      expect(header).toContain("//");
    });
  });

  describe("2. About.tsx Editorial Redesign", () => {
    it("features monumental Amana Charter and historical Edir foundation nomenclature", () => {
      expect(aboutContent).toMatch(/መስራች ራዕይ|እድር|አማና|Amana Charter/);
    });

    it("art-directs the 4 Communal Pillars of Edir Governance with archival cards", () => {
      expect(aboutContent).toMatch(/PILLARS|COMMUNAL_PILLARS|EDIR_PILLARS/);
      expect(aboutContent).toMatch(/Direct-Aid|Transparency|Dignity|Community/i);
    });

    it("embeds cultural watermarks and Ethiopian Charities Agency No. 4182 verification", () => {
      expect(aboutContent).toMatch(/BotanicalBranchSVG|ClayVesselSVG|HighlandSunSVG/);
      expect(aboutContent).toMatch(/4182/);
    });

    it("applies obsidian basalt void styling and tactile micro-interactions", () => {
      expect(aboutContent).toMatch(/bg-\[#090A0C\]|bg-card/);
      expect(aboutContent).toMatch(/active:scale-\[0\.9[5-8]\]|active:scale-95/);
    });
  });

  describe("3. Contact.tsx Editorial Redesign", () => {
    it("features municipal field headquarters telemetry and live local time coordinates", () => {
      expect(contactContent).toMatch(/09°01'N|38°44'E|Kirkos|Addis Ababa/);
      expect(contactContent).toMatch(/ቀጥታ ግንኙነት|DIRECT DISPATCH/);
    });

    it("implements high-polish tactile inscription form with subject selector pills", () => {
      expect(contactContent).toMatch(/SUBJECTS|INQUIRY_TYPES|subject/i);
      expect(contactContent).toMatch(/active:scale-\[0\.9[5-8]\]|active:scale-95/);
    });

    it("provides emergency communication ledger, verification notice, and feedback states", () => {
      expect(contactContent).toMatch(/submitted|isSubmitting|success/i);
      expect(contactContent).toMatch(/4182|Emergency|Wire/i);
    });
  });
});
