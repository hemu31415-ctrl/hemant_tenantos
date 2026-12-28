import { describe, expect, it } from "vitest";
import { buildCsvContent } from "./exportCsv.js";

describe("buildCsvContent", () => {
  it("formats headers and rows into CSV", () => {
    const csv = buildCsvContent(["Name", "Role"], [["Aarav", "Admin"]]);
    expect(csv).toBe("Name,Role\nAarav,Admin");
  });

  it("escapes cells containing commas or quotes", () => {
    const csv = buildCsvContent(
      ["Name", "Note"],
      [['Mehta, "Aarav"', "Line 1"]]
    );
    expect(csv).toBe('Name,Note\n"Mehta, ""Aarav""",Line 1');
  });
});