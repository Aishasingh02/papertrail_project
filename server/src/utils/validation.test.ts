import test from "node:test";
import assert from "node:assert/strict";

import {
  validateStaffName,
  validateHoldReason,
  validateTrackingCredentials,
} from "./validation.js";

test("Staff name validation", async (t) => {
  await t.test("accepts a valid staff name", () => {
    const result = validateStaffName("Aisha Singh");

    assert.equal(result.valid, true);

    if (result.valid) {
      assert.equal(result.value, "Aisha Singh");
    }
  });

  await t.test("trims unnecessary spaces", () => {
    const result = validateStaffName("  Aisha  ");

    assert.equal(result.valid, true);

    if (result.valid) {
      assert.equal(result.value, "Aisha");
    }
  });

  await t.test("rejects an empty name", () => {
    assert.equal(validateStaffName("   ").valid, false);
  });

  await t.test("rejects a missing name", () => {
    assert.equal(validateStaffName(undefined).valid, false);
  });

  await t.test("rejects excessively long names", () => {
    assert.equal(
      validateStaffName("A".repeat(81)).valid,
      false
    );
  });
});

test("Hold reason validation", async (t) => {
  await t.test("accepts a valid hold reason", () => {
    const result = validateHoldReason(
      "Waiting for customer documents"
    );

    assert.equal(result.valid, true);
  });

  await t.test("trims the hold reason", () => {
    const result = validateHoldReason("  Pending documents  ");

    assert.equal(result.valid, true);

    if (result.valid) {
      assert.equal(result.value, "Pending documents");
    }
  });

  await t.test("rejects an empty reason", () => {
    assert.equal(validateHoldReason("").valid, false);
  });

  await t.test("rejects a missing reason", () => {
    assert.equal(validateHoldReason(undefined).valid, false);
  });

  await t.test("rejects excessively long reasons", () => {
    assert.equal(
      validateHoldReason("R".repeat(501)).valid,
      false
    );
  });
});

test("Customer tracking validation", async (t) => {
  await t.test("accepts valid tracking details", () => {
    const result = validateTrackingCredentials(
      "PT-1001",
      "asha@example.com"
    );

    assert.equal(result.valid, true);
  });

  await t.test("normalizes email to lowercase", () => {
    const result = validateTrackingCredentials(
      "PT-1001",
      "ASHA@EXAMPLE.COM"
    );

    assert.equal(result.valid, true);

    if (result.valid) {
      assert.equal(result.value.email, "asha@example.com");
    }
  });

  await t.test("trims the reference number", () => {
    const result = validateTrackingCredentials(
      " PT-1001 ",
      "asha@example.com"
    );

    assert.equal(result.valid, true);

    if (result.valid) {
      assert.equal(result.value.reference, "PT-1001");
    }
  });

  await t.test("rejects missing reference", () => {
    assert.equal(
      validateTrackingCredentials("", "asha@example.com").valid,
      false
    );
  });

  await t.test("rejects missing email", () => {
    assert.equal(
      validateTrackingCredentials("PT-1001", "").valid,
      false
    );
  });

  await t.test("rejects malformed email", () => {
    assert.equal(
      validateTrackingCredentials("PT-1001", "invalid-email").valid,
      false
    );
  });

  await t.test("rejects non-string input", () => {
    assert.equal(
      validateTrackingCredentials(1001, "asha@example.com").valid,
      false
    );
  });
});