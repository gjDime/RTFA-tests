# Real-Time Feedback App - Tests
This application represents a testing suite for the RTFA project.

## Test Coverage Summary

## auth.spec.ts
- User registration
- Password mismatch handling
- Duplicate email prevention
- User login
- Invalid credential handling

## access_control.spec.ts
- Regular users blocked from presenter‑only routes
- Regular users blocked from presenter‑only UI elements (e.g., Create Event)
- Role‑based access enforcement

## dashboard_filtering.spec.ts
- Events categorized into Active / Upcoming / Past
- Dashboard tab filtering
- Search bar filtering

## event_crud.spec.ts
- Create Event
- Read/View Event
- Update Event
- Delete Event

## event_flow.spec.ts
- Admin creates an event
- User joins the event
- User submits a live quiz response
- Admin receives real‑time results via SignalR

## How to Run Tests

Install dependencies:
```bash
npm install
```

Run tests:
```bash
npx playwright test
```
