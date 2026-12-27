import assert from "node:assert/strict";
import test from "node:test";

const { parseCustomerInfo, parseServiceInfo, formatQty, serviceStatusLabel, xmlTag } = await import("../src/lib/umail-xml.ts");

const customerXml = `<?xml version="1.0" encoding="UTF-8"?>
<customer>
  <id>2369</id>
  <username>bampack</username>
  <company>DY Packs &amp; Co</company>
  <contact>Carol</contact>
  <phone>021-00000000</phone>
  <mobile>13800000000</mobile>
  <email>hidden@example.com</email>
  <im></im>
  <address>Shanghai</address>
</customer>`;

const serviceXml = `<?xml version="1.0" encoding="UTF-8"?>
<service>
  <id>2369</id>
  <service_status>enabled</service_status>
  <beginning_date>2026-01-01</beginning_date>
  <expiration_date>2027-01-01</expiration_date>
  <qty_available>24065</qty_available>
  <qty_buytotal>50000</qty_buytotal>
</service>`;

test("customer parser keeps account fields and drops contact details", () => {
  const customer = parseCustomerInfo(customerXml);
  assert.deepEqual(customer, { username: "bampack", company: "DY Packs & Co" });
  assert.equal(xmlTag(customerXml, "email"), "hidden@example.com");
});

test("service parser reads remaining credits", () => {
  const service = parseServiceInfo(serviceXml);
  assert.equal(service?.qtyAvailable, "24065");
  assert.equal(service?.status, "enabled");
  assert.equal(formatQty("24065"), "24,065");
  assert.equal(serviceStatusLabel("enabled"), "可以群发");
  assert.equal(serviceStatusLabel("disabled"), "已停用");
});

test("parsers reject unrelated responses", () => {
  assert.equal(parseCustomerInfo("<html>login</html>"), null);
  assert.equal(parseServiceInfo("<error>bad password</error>"), null);
});

test("auth failure status is readable without exposing the error text", () => {
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<result>
<status>user_verify_error</status>
<data><![CDATA[bampack用户账号密码验证错误]]></data>
</result>`;
  assert.equal(xmlTag(body, "status"), "user_verify_error");
  assert.equal(parseCustomerInfo(body), null);
  assert.equal(parseServiceInfo(body), null);
});
