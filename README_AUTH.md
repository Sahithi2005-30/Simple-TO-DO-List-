# Simple Todos — Auth Notes

## What the login page does

A single page handles both sign-in and sign-up with a toggle link.

- **Email + password** — no username, no Google, no social logins
- **Password rule** — minimum 8 characters (enforced on sign-up)
- **Email format** — validated before the request is sent
- **Clear error messages**
  - Wrong email → "No account found with that email. Please create an account first."
  - Wrong password → "Incorrect password. Please try again."
  - Duplicate email on sign-up → "An account with this email already exists. Please sign in instead."
  - After logout → same credentials work fine for signing back in

## Per-user task isolation

Every task is stored with the `userId` of whoever created it.

- The server publish only sends `{ userId: this.userId }` — so User B can never receive User A's tasks over the wire, even if they try to subscribe manually.
- Every method (`remove`, `setIsChecked`, `setCategory`, `reorder`) verifies ownership before writing, so one user cannot modify another user's data.
- The client-side filter also scopes queries to `Meteor.userId()` for an extra layer.
- Legacy seed tasks (which had no `userId`) are cleaned up automatically on server startup so they no longer appear for anyone.

## Packages needed

```bash
meteor add accounts-base accounts-password
```

Both are standard Meteor packages — no extra setup required.
