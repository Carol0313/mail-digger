import assert from "node:assert/strict";
import test from "node:test";

const { normalizeWebsite, safeHttpUrl } = await import("../src/lib/domain.ts");
const { csvCell } = await import("../src/lib/export-umail.ts");
const { isPrivateAddress } = await import("../src/lib/public-address.ts");

test("website links only accept http and https", () => {
  assert.equal(normalizeWebsite("brand.com"), "https://brand.com");
  assert.equal(safeHttpUrl("javascript:alert(1)"), "");
  assert.equal(safeHttpUrl("https://brand.com/contact"), "https://brand.com/contact");
  assert.throws(() => normalizeWebsite("javascript:alert(1)"));
});

test("csv cells cannot start a spreadsheet formula", () => {
  assert.equal(csvCell("=1+1"), "'=1+1");
  assert.equal(csvCell("+cmd"), "'+cmd");
  assert.equal(csvCell("hello"), "hello");
  assert.equal(csvCell("a,b"), '"a,b"');
});

test("private and mapped addresses are rejected", () => {
  assert.equal(isPrivateAddress("127.0.0.1"), true);
  assert.equal(isPrivateAddress("10.0.0.8"), true);
  assert.equal(isPrivateAddress("::ffff:127.0.0.1"), true);
  assert.equal(isPrivateAddress("8.8.8.8"), false);
});
