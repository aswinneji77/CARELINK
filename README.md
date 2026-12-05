# CARELINK - Elderly Assistance and Emergency Support System
**The Right Help. At the Right Time.**

CARELINK is an **assistance coordination platform** (MERN stack). It is **not** an official emergency service.

## Run the project

You need Node.js 18+ and MongoDB running locally (or a MongoDB Atlas URI).

```bash
# 1. Backend
cd backend
npm install
npm run seed      # optional demo data (clears the carelink database first)
npm run dev       # http://localhost:5000

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev       # http://localhost:5173
```

`backend/.env` holds `MONGO_URI`, `JWT_SECRET`, `PORT` (change `JWT_SECRET` before any real use).
`frontend/.env` holds `VITE_API_URL` (default `http://localhost:5000/api`).

## Demo accounts (after `npm run seed`)

| Role | Email | Password |
|---|---|---|
| Admin | admin@carelink.com | Admin@123 |
| Elderly (Ravi Kumar, Kochi) | ravi@carelink.com | Test@123 |
| Family (Anil, Ravi's son) | family@carelink.com | Test@123 |
| Volunteer (Arun) | arun@carelink.com | Test@123 |
| Provider, verified (ABC Auto Care, Mechanic) | abc@carelink.com | Test@123 |
| Provider, verified (Raj Motors, Towing) | raj@carelink.com | Test@123 |
| Provider, NOT verified (QuickFix) - for admin verify demo | quickfix@carelink.com | Test@123 |

Other seeded helpers: `meera@` (volunteer, unavailable), `spark@` (electrician), `aquafix@` (plumber), all `@carelink.com`.

## Demo script for the viva

**A. Volunteer path**
1. Login as Ravi -> *Ask for help* -> type "My car suddenly stopped and won't start." -> *Check what help is needed*.
   AI says **Vehicle Breakdown**; recommended: Mechanic, Battery Service, Towing Service; nearby helpers shown with distance (ABC Auto Care 1.8 km, Raj Motors 3.2 km).
2. *Send request*. Arun (volunteer) is notified, family (Anil) is notified.
3. Login as Arun -> *Available Requests* -> Accept -> *I am on the way* -> *Start assistance* -> *Mark as completed*.
4. Login as Anil (family) to see the notifications and the request tracker update.

**B. Fallback + professional + payment path**
1. Login as Arun -> *Availability* -> pause requests (or log in as Meera, who is already unavailable).
2. Ravi (or Anil) creates the same request. No volunteer is available -> family is notified -> verified providers nearby are notified.
3. Login as ABC Auto Care -> open the request -> enter estimated cost -> Accept -> status updates -> *Mark as completed* (optionally change the final amount).
4. Ravi/Anil open the request -> **Pay now (demo payment)** (payer: elderly / family / sponsor). Provider sees it under *Payment Records*.

**C. Admin**: verify QuickFix, deactivate accounts, manage categories, view requests / payments / reports.

## How it works

```
Elderly / Family -> Create request -> AI classifies (WHAT help is needed)
 -> Location matching (WHO can help: category + availability + service area + distance)
 -> Notify volunteers -> (none?) notify family + notify verified providers
 -> Accept -> ON_THE_WAY -> IN_PROGRESS -> COMPLETED -> Payment (professional service only)
```

* `backend/services/aiService.js` - local keyword classifier (no API key needed). Replace `classifyLocally` with a real AI call later; nothing else changes.
* `backend/services/matchingService.js` - Haversine distance + availability + service radius + verified providers.
* `backend/services/notificationService.js` - in-app notifications.
* Statuses: PENDING, NOTIFIED, ACCEPTED, ON_THE_WAY, IN_PROGRESS, COMPLETED (tracker shows request status, not GPS).

## Things I added beyond your spec (the spec did not specify them)

| Addition | Why |
|---|---|
| `bcryptjs` instead of `bcrypt` | Same hashing, but installs everywhere without native build tools |
| Models `Category`, `Notification`, `Report` | Needed for admin-managed categories, in-app notifications and complaints |
| `backend/utils/` (asyncHandler, httpError, validators, authHelper, constants) | Keeps the 5 role controllers short instead of repeating register/login code |
| `middleware/errorMiddleware.js` | Friendly error messages instead of raw server errors |
| `isActive` on accounts, `serviceRadiusKm` on volunteers/providers | Admin activate/deactivate; "service area" as a travel radius for matching |
| Volunteer `skills` = category names | Simple way to match volunteers to a category |
| Notifications / reports endpoints live in `assistanceRoutes.js` | Keeps to your file list |
| "Find a professional provider" and "Search again" buttons | Volunteers/family can bring in a professional; retry when nobody was available |
| Medical-emergency safety banner (shows 112 / 108) | The AI never diagnoses; if words like "chest pain" appear we only warn the user that CARELINK is not an emergency service |
| `frontend/src/config` not used; form fields are in `services/fields.js` | Fewer folders |

Provider-category mapping lives in the `Category.providerTypes` field (editable by admin).

## Not included (future scope)

One-touch SOS, live GPS tracking, mobile app, SMS/WhatsApp, emergency service integration, automatic emergency calling, ambulance/police/fire integration, voice assistance, advanced AI, wider professional network, sponsor/community fund (the "sponsor" payer exists only as a recorded option), ratings and reviews, volunteer background verification. Payment is a mock flow (no real gateway).
