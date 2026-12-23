# API reference

Default base: http://localhost:5000/api. JSON request/response bodies. Protected endpoints require Authorization: Bearer TOKEN.

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | /health | No | API status |
| POST | /auth/register | No | name, email, password, location |
| POST | /auth/login | No | email, password |
| GET | /auth/me | Yes | Current user |
| GET | /equipment | No | search, category, page, pageSize |
| GET | /equipment/mine | Yes | Own listings (including archived) |
| GET | /equipment/:id | No | Active listing |
| POST | /equipment | Yes | Create listing |
| PATCH | /equipment/:id | Yes, owner | Update listing |
| DELETE | /equipment/:id | Yes, owner | Deactivate listing |
| GET | /exchanges/availability/:equipmentId | No | Accepted upcoming dates |
| GET | /exchanges | Yes | direction=sent or received, status, page, pageSize |
| POST | /exchanges | Yes | Create produce offer |
| PATCH | /exchanges/:id/status | Yes, owner | Accept or reject pending offer |
| GET | /exchanges/summary | Yes | Current user's dashboard counts |

Equipment create: name, description, category (Tractor, Harvester, Irrigation, Tillage, Sprayer, Other), location, optional imageUrl. PATCH accepts any editable subset.

Exchange create example (use a real equipment ID and non-past date):
```json
{"equipmentId":"507f1f77bcf86cd799439011","requestedDate":"2099-06-01","produceType":"Wheat","quantity":50,"unit":"kg","message":"Can deliver on the booking day."}
```
Units: kg, quintal, tonne, litre, piece. Decision: {"status":"accepted"} or {"status":"rejected"}. Server derives identities from JWT/equipment record and refuses client-supplied identity/status fields.

Success responses include success: true, message and data (health has no data). Lists return data.items and data.pagination. Failures include success: false, message, and optionally validation details by field. Main status codes: 200, 201, 400 bad input, 401 unauthorized, 403 forbidden, 404 not found, 409 conflict, 500 unexpected error. Internal errors are not exposed.

## Marketplace and exchange updates

GET /api/equipment supports place (case-insensitive substring up to 100 characters), day (today or later, YYYY-MM-DD in India) and sort=name in addition to existing filters. A day excludes accepted reservations before pagination. Availability can change until acceptance.

PATCH /api/exchanges/:id/status accepts {"status":"cancelled"} for a requester withdrawing a pending offer or either participant cancelling an accepted booking before its date. Invalid transitions return 409. The exchange list supports status=cancelled.
