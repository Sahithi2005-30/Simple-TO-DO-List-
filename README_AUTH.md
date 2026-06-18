# Authentication Notes

## Login and Registration

The application includes a simple authentication system that allows users to create an account and sign in using their Email-ID and password.

Features include:

* Email and password-based authentication
* Email format validation during registration
* Minimum password length validation
* Helpful error messages for common scenarios:

  * Account not found
  * Incorrect password
  * Email already registered
* Users can log out and log back in using the same credentials

## User-Specific Tasks

Each task is linked to the user who created it.

* Users can only view their own tasks.
* Tasks are stored with the creator's user ID.
* Server-side publications ensure that users only receive their own task data.
* Task operations such as update, delete, and reorder are restricted to authenticated users.

## Packages Used

```bash
meteor add accounts-base accounts-password
```

These packages provide the authentication functionality used in the application.
