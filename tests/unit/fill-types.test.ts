import { describe, expect, it } from "vitest";

import { emptySchema, type ProductType } from "~/domain/attributes/types";
import { allowedTypeIds } from "~/domain/products/fill";

function plan(rows: Array<[id: string, name: string, parent: string | null]>) {
  const schema = emptySchema();
  schema.types = rows.map(
    ([id, name, parentId], i): ProductType => ({
      id,
      name,
      parentId,
      leaf: true,
      sortOrder: (i + 1) * 1000,
      shopifyCategory: "",
      archetype: "",
    }),
  );
  return schema;
}

// The live plan's shape: the same names under several sports.
const store = plan([
  ["all", "All products", null],
  ["foil", "Foil", "all"],
  ["foil-components", "Components", "foil"],
  ["foil-masts", "Masts", "foil-components"],
  ["sup", "SUP", "all"],
  ["sup-boards", "Boards", "sup"],
  ["ws", "Windsurf", "all"],
  ["ws-boards", "Boards", "ws"],
  ["ws-slalom", "Slalom boards", "ws-boards"],
  ["ws-masts", "Masts", "ws"],
  ["ws-rdm", "RDM masts", "ws-masts"],
  ["ws-acc", "Accessories", "ws"],
  ["ws-bases", "Mast bases", "ws-acc"],
  ["ws-ext", "Mast extensions", "ws"],
  ["ws-sdm-ext", "SDM extensions", "ws-ext"],
]);

describe("allowedTypeIds", () => {
  it("is every type when no filter is asked for", () => {
    expect(allowedTypeIds(store, null)).toBeNull();
  });

  it("takes a name only under Windsurf, with the types beneath it", () => {
    expect([...(allowedTypeIds(store, ["masts"]) ?? [])].sort()).toEqual([
      "ws-masts",
      "ws-rdm",
    ]);
    expect([...(allowedTypeIds(store, ["boards"]) ?? [])].sort()).toEqual([
      "ws-boards",
      "ws-slalom",
    ]);
  });

  it("reads bases as the mast bases and the extensions, wherever they sit", () => {
    expect([...(allowedTypeIds(store, ["bases"]) ?? [])].sort()).toEqual([
      "ws-bases",
      "ws-ext",
      "ws-sdm-ext",
    ]);
  });

  it("falls back to every type of the name when the plan has no Windsurf", () => {
    const flat = plan([
      ["a", "Masts", null],
      ["b", "Gear", null],
      ["c", "Masts", "b"],
    ]);
    expect([...(allowedTypeIds(flat, ["masts"]) ?? [])].sort()).toEqual([
      "a",
      "c",
    ]);
  });

  it("still knows the rig pack's own type name", () => {
    const pack = plan([
      ["ws", "Windsurf", null],
      ["be", "Bases and extensions", "ws"],
    ]);
    expect([...(allowedTypeIds(pack, ["bases"]) ?? [])]).toEqual(["be"]);
  });
});
