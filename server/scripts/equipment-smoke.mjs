import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const BASE_URL = "http://localhost:5000";
const runId = randomUUID();
const password = `Equipment-smoke-${runId}`;
const ownerEmail = `equipment-owner-${runId}@example.com`;
const otherEmail = `equipment-other-${runId}@example.com`;
const listingName = `Smoke Tractor ${runId}`;
const checks = [];
let ownerToken;
let otherToken;
let equipmentId;

function assertNoPasswordHash(value) {
  if (Array.isArray(value)) {
    value.forEach(assertNoPasswordHash);
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, nestedValue] of Object.entries(value)) {
      assert.equal(/password.?hash/i.test(key), false, "Password hash exposed in response");
      assertNoPasswordHash(nestedValue);
    }
  }
}

async function request(path, { method = "GET", token, body } = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
      headers: {
        Accept: "application/json",
        ...(body === undefined ? {} : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch {
    throw new Error("Cannot reach the API at http://localhost:5000");
  }

  const text = await response.text();
  let data;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    throw new Error("API returned a non-JSON response");
  }
  assertNoPasswordHash(data);
  return { status: response.status, body: data };
}

async function check(name, run) {
  try {
    await run();
    checks.push(true);
    console.log(`PASS ${name}`);
  } catch {
    checks.push(false);
    console.log(`FAIL ${name}`);
  }
}

const registration = (email) => ({
  name: "Synthetic Equipment Smoke User",
  email,
  password,
  location: "Synthetic Test Region",
});

await check("Create unique synthetic owner account", async () => {
  const response = await request("/api/auth/register", {
    method: "POST",
    body: registration(ownerEmail),
  });
  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  ownerToken = response.body.data.token;
  assert.equal(typeof ownerToken, "string");
});

await check("Equipment creation requires authentication", async () => {
  const response = await request("/api/equipment", {
    method: "POST",
    body: {
      name: listingName,
      description: "Synthetic smoke-test listing.",
      category: "Tractor",
      location: "Synthetic Test Region",
    },
  });
  assert.equal(response.status, 401);
});

await check("Create a valid equipment listing", async () => {
  assert.equal(typeof ownerToken, "string");
  const response = await request("/api/equipment", {
    method: "POST",
    token: ownerToken,
    body: {
      name: listingName,
      description: "Synthetic smoke-test listing for local verification.",
      category: "Tractor",
      location: "Synthetic Test Region",
    },
  });
  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.name, listingName);
  assert.equal(response.body.data.owner.name, "Synthetic Equipment Smoke User");
  equipmentId = response.body.data.id;
});

await check("Reject invalid equipment input", async () => {
  const response = await request("/api/equipment", {
    method: "POST",
    token: ownerToken,
    body: {
      name: "",
      description: "",
      category: "Not a category",
      location: "",
      ownerId: "507f1f77bcf86cd799439011",
    },
  });
  assert.equal(response.status, 400);
});

await check("Marketplace search, category filter, and pagination", async () => {
  const response = await request(
    `/api/equipment?search=${encodeURIComponent(listingName)}&category=Tractor&page=1&pageSize=12`,
  );
  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.ok(response.body.data.items.some((item) => item.id === equipmentId));
  assert.equal(response.body.data.pagination.page, 1);
  assert.equal(response.body.data.pagination.pageSize, 12);
});

await check("Public equipment details include only public owner fields", async () => {
  const response = await request(`/api/equipment/${equipmentId}`);
  assert.equal(response.status, 200);
  assert.equal(response.body.data.id, equipmentId);
  assert.deepEqual(Object.keys(response.body.data.owner).sort(), ["id", "location", "name"]);
});

await check("Owner listing endpoint requires authentication and returns own listing", async () => {
  const unauthenticated = await request("/api/equipment/mine");
  assert.equal(unauthenticated.status, 401);
  const response = await request("/api/equipment/mine", { token: ownerToken });
  assert.equal(response.status, 200);
  assert.ok(response.body.data.items.some((item) => item.id === equipmentId));
});

await check("A different authenticated user cannot edit or deactivate listing", async () => {
  const account = await request("/api/auth/register", {
    method: "POST",
    body: registration(otherEmail),
  });
  assert.equal(account.status, 201);
  otherToken = account.body.data.token;

  const edit = await request(`/api/equipment/${equipmentId}`, {
    method: "PATCH",
    token: otherToken,
    body: { location: "Unauthorized Region" },
  });
  const deletion = await request(`/api/equipment/${equipmentId}`, {
    method: "DELETE",
    token: otherToken,
  });
  assert.equal(edit.status, 403);
  assert.equal(deletion.status, 403);
});

await check("Reject invalid equipment ObjectId", async () => {
  const response = await request("/api/equipment/not-an-object-id");
  assert.equal(response.status, 400);
});

await check("Owner can update listing", async () => {
  const response = await request(`/api/equipment/${equipmentId}`, {
    method: "PATCH",
    token: ownerToken,
    body: { location: "Updated Synthetic Region" },
  });
  assert.equal(response.status, 200);
  assert.equal(response.body.data.location, "Updated Synthetic Region");
});

await check("Owner soft-deletes listing and it disappears from public marketplace", async () => {
  const deletion = await request(`/api/equipment/${equipmentId}`, {
    method: "DELETE",
    token: ownerToken,
  });
  assert.equal(deletion.status, 200);
  const publicLookup = await request(`/api/equipment/${equipmentId}`);
  assert.equal(publicLookup.status, 404);
  const search = await request(`/api/equipment?search=${encodeURIComponent(listingName)}`);
  assert.equal(search.status, 200);
  assert.equal(search.body.data.items.some((item) => item.id === equipmentId), false);
});

await check("Deactivated listing remains in owner history", async () => {
  const response = await request("/api/equipment/mine", { token: ownerToken });
  assert.equal(response.status, 200);
  assert.ok(response.body.data.items.some((item) => item.id === equipmentId && item.isActive === false));
});

const passed = checks.filter(Boolean).length;
const failed = checks.length - passed;
console.log(`\nEquipment smoke summary: ${passed}/${checks.length} passed, ${failed} failed.`);
if (failed > 0) process.exitCode = 1;
