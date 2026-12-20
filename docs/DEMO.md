# Two-account demonstration (about 3 minutes)

Use a fresh development database and two browser profiles (normal and incognito) to avoid shared browser session storage.

1. Register an equipment owner with a synthetic email and a password of at least 12 characters. Create a Tractor listing with a name, description, and location.
2. In the other browser session register a second user. Open Marketplace, search for the listing, and use its detail view.
3. Click Request exchange. Choose today or a future date, enter Wheat, quantity 50 kg, and submit. Confirm the offer appears as Pending in Sent.
4. Switch to the owner. Open Exchanges → Received. Accept the offer. The owner's dashboard should show an upcoming booking.
5. Switch to the requester and refresh. The Sent request now shows Accepted; that date is unavailable for new offers.
6. Optionally create a third user to submit another offer *before* the acceptance; after one is accepted, the other acceptance must fail with a conflict. Reject the competing pending request.
7. Edit the listing as owner, then deactivate it. The marketplace hides it while existing exchange history remains.

Capture screenshots for README after running: marketplace, listing details, exchange form, received/accepted request, dashboard. Do not capture real credentials or tokens. Add your screenshots to docs/screenshots and link actual filenames in README, or record a short demonstration and link its URL. The above is a walkthrough, not a claim that browser verification was performed in the packaging environment.
