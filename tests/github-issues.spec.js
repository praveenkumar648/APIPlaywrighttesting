// tests/github-issues.spec.js
require('dotenv').config();

const { test, expect } = require('@playwright/test');

const OWNER = process.env.GITHUB_OWNER;
const REPO  = process.env.GITHUB_REPO;

test.describe('GitHub Issues API Testing', () => {

  let issueNumber; // Will store the created issue number

  // ─────────────────────────────────────────────
  // TEST: Create an Issue + Verify it exists
  // ─────────────────────────────────────────────
  test('TC01 - Create a GitHub Issue and verify it is created', async ({ request }) => {

    // STEP 1️⃣ - Define what issue you want to create
    const newIssue = {
      title: 'Team Dinner',
      body:  'Planned for Friday night at 7 PM. Please RSVP!',
    };

    // STEP 2️⃣ - Send POST request to create the issue
    const createResponse = await request.post(
      `/repos/${OWNER}/${REPO}/issues`,
      { data: newIssue }
    );

    // STEP 3️⃣ - Assert the response is successful using toBeTruthy()
    // response.ok() returns TRUE when status is 200-299 (GitHub returns 201)
    expect(createResponse.ok()).toBeTruthy();
    console.log('✅ Issue creation response is OK:', createResponse.status());

    // STEP 4️⃣ - Parse the response body to JSON
    const createdIssue = await createResponse.json();

    // Store the issue number for verification below
    issueNumber = createdIssue.number;
    console.log(`✅ Issue Created → #${issueNumber}: ${createdIssue.title}`);
    console.log(`🔗 URL: ${createdIssue.html_url}`);

    // STEP 5️⃣ - Verify the response body has correct data
    expect(createdIssue.title).toBe(newIssue.title);
    expect(createdIssue.body).toBe(newIssue.body);
    expect(createdIssue.state).toBe('open');
    expect(createdIssue.number).toBeTruthy(); // Issue number must exist

    // STEP 6️⃣ - GET the issue back from GitHub to fully verify it exists
    const getResponse = await request.get(
      `/repos/${OWNER}/${REPO}/issues/${issueNumber}`
    );

    // Again using toBeTruthy() to verify GET was successful
    expect(getResponse.ok()).toBeTruthy();
    console.log('✅ Issue GET response is OK:', getResponse.status());

    const fetchedIssue = await getResponse.json();

    // Final assertions - confirm data on GitHub matches what we sent
    expect(fetchedIssue.number).toBe(issueNumber);
    expect(fetchedIssue.title).toBe(newIssue.title);
    expect(fetchedIssue.body).toBe(newIssue.body);
    expect(fetchedIssue.state).toBe('open');

    console.log(`✅ VERIFIED → Issue #${issueNumber} confirmed to exist on GitHub!`);
  });

  // ─────────────────────────────────────────────
  // CLEANUP: Close the issue after test finishes
  // ─────────────────────────────────────────────
  test.afterAll(async ({ request }) => {
    if (issueNumber) {
      await request.patch(
        `/repos/${OWNER}/${REPO}/issues/${issueNumber}`,
        { data: { state: 'closed' } }
      );
      console.log(`🧹 Cleanup done → Issue #${issueNumber} closed`);
    }
  });

});