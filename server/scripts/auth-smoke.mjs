import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

const BASE_URL = "http://localhost:5000";
const runId = randomUUID();
const email = `yieldshare-smoke-${runId}@example.com`;
const nonexistentEmail = `yieldshare-missing-${runId}@example.com`;
const password = `Smoke-test-${runId}`;
const shortPassword = "short";
const checks = [];

const assertNoPasswordHashes = (value) => {
    if (Array.isArray(value)) {
        for (const item of value) assertNoPasswordHashes(item);
        return;
    }

    if (value && typeof value === "object") {
        for (const [key, nestedValue] of Object.entries(value)) {
            assert.equal(
                /password.?hash/i.test(key),
                false,
                "API response exposed a password hash field"
            );
            assertNoPasswordHashes(nestedValue);
        }
    }
};

const requestJson = async (path, { method = "GET", body, token } = {}) => {
    const headers = { Accept: "application/json" };
    if (body !== undefined) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = `Bearer ${token}`;

    let response;
    try {
        response = await fetch(`${BASE_URL}${path}`, {
            method,
            headers,
            body: body === undefined ? undefined : JSON.stringify(body),
            redirect: "manual"
        });
    } catch {
        throw new Error("Could not reach the API at http://localhost:5000");
    }

    const raw = await response.text();
    let data;
    try {
        data = raw ? JSON.parse(raw) : null;
    } catch {
        throw new Error("API response was not valid JSON");
    }

    assertNoPasswordHashes(data);
    return { status: response.status, body: data };
};

const expectStatus = (response, expectedStatus) => {
    assert.equal(response.status, expectedStatus, "Unexpected HTTP status");
};

const expectSuccess = (response) => {
    assert.equal(response.body?.success, true, "Expected a successful API response");
};

const runCheck = async (name, check) => {
    try {
        await check();
        checks.push({ name, passed: true });
        console.log(`PASS ${name}`);
    } catch {
        checks.push({ name, passed: false });
        console.log(`FAIL ${name}`);
    }
};

let registrationSucceeded = false;
let loginSucceeded = false;
let registeredToken;
let loginToken;
const registration = {
    name: "YieldShare Smoke Test Farmer",
    email,
    password,
    location: "Synthetic Test Location"
};

await runCheck("Health-check endpoint", async () => {
    const response = await requestJson("/api/health");
    expectStatus(response, 200);
    expectSuccess(response);
});

await runCheck("Successful registration", async () => {
    const response = await requestJson("/api/auth/register", {
        method: "POST",
        body: registration
    });
    expectStatus(response, 201);
    expectSuccess(response);
    assert.equal(response.body.data?.user?.email, email, "Registered email did not match");
    assert.equal(typeof response.body.data?.token, "string", "Registration token missing");
    registrationSucceeded = true;
    registeredToken = response.body.data.token;
});

await runCheck("Duplicate email registration", async () => {
    assert.equal(registrationSucceeded, true, "Initial registration did not succeed");
    const response = await requestJson("/api/auth/register", {
        method: "POST",
        body: registration
    });
    expectStatus(response, 409);
    assert.equal(response.body?.success, false, "Duplicate registration unexpectedly succeeded");
});

await runCheck("Invalid email registration", async () => {
    const response = await requestJson("/api/auth/register", {
        method: "POST",
        body: { ...registration, email: `invalid-${runId}` }
    });
    expectStatus(response, 400);
    assert.equal(response.body?.success, false, "Invalid email unexpectedly succeeded");
});

await runCheck("Short password registration", async () => {
    const response = await requestJson("/api/auth/register", {
        method: "POST",
        body: { ...registration, email: `yieldshare-short-${runId}@example.com`, password: shortPassword }
    });
    expectStatus(response, 400);
    assert.equal(response.body?.success, false, "Short password unexpectedly succeeded");
});

await runCheck("Missing required registration fields", async () => {
    const response = await requestJson("/api/auth/register", {
        method: "POST",
        body: { email: `yieldshare-missing-fields-${runId}@example.com` }
    });
    expectStatus(response, 400);
    assert.equal(response.body?.success, false, "Incomplete registration unexpectedly succeeded");
});

await runCheck("Successful login", async () => {
    const response = await requestJson("/api/auth/login", {
        method: "POST",
        body: { email, password }
    });
    expectStatus(response, 200);
    expectSuccess(response);
    assert.equal(response.body.data?.user?.email, email, "Login email did not match");
    assert.equal(typeof response.body.data?.token, "string", "Login token missing");
    loginSucceeded = true;
    loginToken = response.body.data.token;
});

await runCheck("Incorrect password login", async () => {
    const response = await requestJson("/api/auth/login", {
        method: "POST",
        body: { email, password: `Wrong-${runId}` }
    });
    expectStatus(response, 401);
    assert.equal(response.body?.success, false, "Incorrect password unexpectedly succeeded");
});

await runCheck("Nonexistent user login", async () => {
    const response = await requestJson("/api/auth/login", {
        method: "POST",
        body: { email: nonexistentEmail, password }
    });
    expectStatus(response, 401);
    assert.equal(response.body?.success, false, "Nonexistent user unexpectedly logged in");
});

await runCheck("Current-user endpoint with valid JWT", async () => {
    assert.equal(loginSucceeded, true, "Login did not succeed");
    const response = await requestJson("/api/auth/me", { token: loginToken });
    expectStatus(response, 200);
    expectSuccess(response);
    assert.equal(response.body.data?.email, email, "Current-user email did not match");
});

await runCheck("Current-user endpoint without JWT", async () => {
    const response = await requestJson("/api/auth/me");
    expectStatus(response, 401);
    assert.equal(response.body?.success, false, "Unauthenticated request unexpectedly succeeded");
});

await runCheck("Current-user endpoint with invalid JWT", async () => {
    const response = await requestJson("/api/auth/me", { token: "invalid-token" });
    expectStatus(response, 401);
    assert.equal(response.body?.success, false, "Invalid token unexpectedly succeeded");
});

await runCheck("Password hashes are never returned", async () => {
    assert.equal(registrationSucceeded, true, "Registration response was unavailable");
    assert.equal(loginSucceeded, true, "Login response was unavailable");
    assert.equal(typeof registeredToken, "string", "Registration response had no token");
    assert.equal(typeof loginToken, "string", "Login response had no token");
});

const passed = checks.filter((check) => check.passed).length;
const failed = checks.length - passed;
console.log(`\nAuth smoke summary: ${passed}/${checks.length} passed, ${failed} failed.`);

if (failed > 0) process.exitCode = 1;
