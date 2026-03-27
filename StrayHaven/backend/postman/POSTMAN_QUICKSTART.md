# StrayHaven Postman Quickstart

## 1) Start backend

From `backend` folder:

```bash
node src/server.js
```

You should see:

`StrayHaven API running on http://localhost:4000`

## 2) Import in Postman

- Import collection: `StrayHaven_API.postman_collection.json`
- Import environment: `StrayHaven_Local.postman_environment.json`
- Select environment: **StrayHaven Local**

## 3) Run requests in this order

1. `GET Health`
2. `POST Register` (first time only; change email if user exists)
3. `POST Login (Save Token)`  
   This stores JWT automatically in `token`.
4. `GET Me` (validates token)
5. Continue with protected routes:
   - `POST Rescue`
   - `POST Adoption`
   - `POST Donation`

## 4) Correct payload formats

- **Adoption**: supports both
  - `animalId` (camelCase)
  - `animal_id` (snake_case)
- **Donation**: supports both
  - `paymentMethod` or `payment_method`
  - `animalId` or `animal_id`
  - `referenceCode` or `reference_code`
- **Rescue**: supports `location` or `location_text`

## 5) Common issues and fixes

- **401 Unauthorized**
  - Run `POST Login (Save Token)` again.
  - Confirm `Authorization: Bearer {{token}}` is present.
- **409 User already exists**
  - Use a new email in `POST Register`.
- **404 Route not found**
  - Confirm `baseUrl = http://localhost:4000/api`
  - Use routes from the provided collection.
- **Cannot connect**
  - Backend not running or wrong port.
  - Confirm `.env` uses correct `PORT` and DB values.

## 6) Optional role-based tests

Some endpoints need role checks:

- Admin-only:
  - `PATCH /adoptions/:id/status`
  - `POST /vets`
- Volunteer/Vet/Admin:
  - `PATCH /rescues/:id/report-status`

Register/login a user with the required role before testing those endpoints.
