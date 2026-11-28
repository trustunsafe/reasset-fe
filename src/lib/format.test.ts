import assert from "node:assert/strict";
import { test } from "node:test";
import { inr } from "./format.ts";
import { toRow } from "./baanknet.ts";
import { regionFor } from "./ncr.ts";

test("inr compact", () => {
  assert.equal(inr(38500000), "₹3.85 Cr");
  assert.equal(inr(11400000), "₹1.14 Cr");
  assert.equal(inr(3850000), "₹38.5 L");
  assert.equal(inr(95000), "₹95,000");
});

test("NCR regions", () => {
  assert.equal(regionFor(9, "New Delhi"), "delhi");
  assert.equal(regionFor(12, "Gurugram"), "gurugram");
  assert.equal(regionFor(34, "Gautambuddha Nagar"), "noida");
  assert.equal(regionFor(34, "Gautam Buddha Nagar"), "noida");
  assert.equal(regionFor(12, "Karnal"), null);
  assert.equal(regionFor(34, "Varanasi"), null);
});

test("BAANKNET listing → row (synthetic sample)", () => {
  const row = toRow({
    propertyDetailId: 1, propertyHeading: "835.5 sq feet Flat for sale in New Delhi", propertyType: "Residential",
    propertySubType: "Flat", stateId: 9, cityName: "New Delhi", districtName: "New Delhi", propertyPrice: 38500000,
    auctionPrice: "38500000.00000", area: 835.5, measurementAbb: "sq feet", builtUpArea: 0, bankName: "Punjab National Bank",
    photos: ["https://cdn.baanknet.com/a.png", "javascript:alert(1)"], auctionStartTime: "2026-12-10T06:30:00.000Z",
    emdEndTime: "2026-12-09T06:30:00.000Z", inspectionStart: null,
  });
  assert.ok(row);
  assert.equal(row.region, "delhi");
  assert.equal(row.reservePrice, 38500000);
  assert.equal(row.builtUpArea, null); // 0 means "not given"
  assert.deepEqual(row.photos, ["https://cdn.baanknet.com/a.png"]);
  assert.equal(row.auctionStart?.toISOString(), "2026-12-10T06:30:00.000Z");
  assert.equal(row.inspectionStart, null);
  assert.equal(toRow({ propertyDetailId: 2, stateId: 34, districtName: "Lucknow" }), null);
});
