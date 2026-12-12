import { describe, expect, it } from "vitest";
import fs from "fs";
import path from "path";
import * as searchMotion from "../search-motion";

describe("search motion helpers", () => {
  it("maps a pill's viewport box to a transform relative to the final sheet", () => {
    expect(searchMotion.transformFromBox).toBeTypeOf("function");
    expect(
      searchMotion.transformFromBox!(
        { top: 100, left: 20, width: 400, height: 700 },
        { top: 25, left: 60, width: 120, height: 48 },
      ),
    ).toEqual({ x: 40, y: -75, scaleX: 0.3, scaleY: 48 / 700 });
  });

  it("caps the liquid renderer's pixel ratio to keep mobile shader work bounded", () => {
    expect(searchMotion.liquidPixelRatio).toBeTypeOf("function");
    expect(searchMotion.liquidPixelRatio!(1)).toBe(1);
    expect(searchMotion.liquidPixelRatio!(1.25)).toBe(1.25);
    expect(searchMotion.liquidPixelRatio!(3)).toBe(1.5);
  });

  it("limits the glass blur to the smaller desktop palette", () => {
    const css = fs.readFileSync(path.resolve(__dirname, "../global-search.css"), "utf-8");
    const desktop = css.slice(css.indexOf("@media (min-width: 768px)"), css.indexOf("@media (max-width: 767px)"));
    const mobile = css.slice(css.indexOf("@media (max-width: 767px)"));

    expect(desktop).toContain("backdrop-filter: blur(16px)");
    expect(mobile).not.toContain("backdrop-filter");
  });
});
