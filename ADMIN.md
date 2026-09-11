# Admin role and one-form listing

This note covers the admin work added to Kota Home: a DB-only `ADMIN` role and a single form to create a full property listing.

## Goal

Let a trusted operator add a property in one place (owner phone, property details, location, rooms, optional photos) without a heavy admin panel.

The owner of that listing is the phone you enter on the form, not the admin user. The owner can later log in as **Owner** and manage it.

## How someone becomes admin

Admin is **not** a login option. The Student / Owner toggle cannot grant `ADMIN`.

1. The person logs in once (as Student or Owner) so a `users` document exists.
2. You set the role in MongoDB yourself.

```js
db.users.updateOne(
  { phone: "+9198xxxxxxxx" },
  { $set: { role: "ADMIN" } }
)
```

Use the same phone format already stored on the user (usually `+91` plus 10 digits).

On later logins, that role is left unchanged. New accounts are only `STUDENT` or `OWNER`.

## What admin sees

After login, `role === "ADMIN"` gets a simple home (`Dashboard`) with:

- **Add listing** → `/admin/listings/add`
- A short list of **all** properties (not only ones the admin owns)

The properties page title becomes **All Properties** and shows owner phone. Plus (`+`) goes to the same combined form.

Admin can also use existing owner tools on any listing (status, rooms, media, delete) because ownership checks allow `ADMIN`.

## Combined listing form

Route: `/admin/listings/add` (admin only)

One submit creates:

| Field | Notes |
| --- | --- |
| Owner phone | Required. Existing user is reused; otherwise an OWNER user is created. Student accounts on that phone are upgraded to OWNER. |
| Owner name | Optional; set if the user has no name yet. |
| Property | Name, type (`PG` / `HOSTEL`), gender, description. |
| Location | Search, pick a result (address, area, lat/lng). |
| Rooms | One or more rows: sharing, monthly price, availability. |
| Photos | Optional Cloudinary upload, stored as property media. |

API: `POST /api/admin/listings`  
Auth: Firebase Bearer token + Mongo user `role === "ADMIN"`.

## Other backend behavior for admin

- `GET /api/properties` returns **every** property for admin (with `ownerPhone` / `ownerName`).
- Inactive properties are visible to admin, not only to the owner.
- `GET /api/reviews/mine` returns reviews across all properties for admin.
- Location, room, media, and property status/delete routes still use owner middleware; **admin is allowed through**.

## Files

**New**

- `backend/src/middleware/adminMiddleware.js` — `requireAdmin`
- `backend/src/controllers/adminController.js` — `createAdminListing`
- `backend/src/routes/adminRoutes.js` — `POST /listings`
- `backend/src/utils/phone.js` — phone normalize / E.164 helpers
- `backend/src/utils/firebasePhoneUser.js` — find/create Firebase user by phone (shared with auth)
- `frontend/src/pages/AdminAddProperty.jsx` — one-page form
- `frontend/src/config/services/adminService.js` — client call

**Updated**

- `backend/server.js` — mounts `/api/admin`
- `backend/src/controllers/authController.js` — login never writes `ADMIN`; existing role (including admin) is preserved
- `backend/src/middleware/propertyOwnerMiddleware.js`
- `backend/src/middleware/roomOwnerMiddleware.js`
- `backend/src/controllers/propertyController.js`
- `backend/src/controllers/reviewController.js`
- `frontend/src/App.jsx` — `/admin/listings/add`
- `frontend/src/pages/Dashboard.jsx` — admin home
- `frontend/src/pages/Properties.jsx` — all listings + owner phone
- `frontend/src/pages/PropertyDetails.jsx` / `RoomDetails.jsx` — treat admin as allowed to manage

The User model already had `role` enum `STUDENT | OWNER | ADMIN`.
