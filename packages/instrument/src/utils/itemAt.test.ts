import { itemAt } from "./itemAt";

describe("itemAt", () => {
  it("gives the item that stands at the index", () => {
    expect(itemAt(["E", "A", "D"], 1)).toBe("A");
  });

  it("gives an item that is falsy but present", () => {
    expect(itemAt([0, null, ""], 0)).toBe(0);
    expect(itemAt([0, null, ""], 1)).toBeNull();
  });

  it("refuses an index outside the list", () => {
    expect(() => itemAt(["E"], 1)).toThrow("No item at 1 of 1.");
    expect(() => itemAt(["E"], -1)).toThrow("No item at -1 of 1.");
  });
});
