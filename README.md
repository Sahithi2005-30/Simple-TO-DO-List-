# Simple Todos — MergerWare Technical Assessment

> **Scope note:** the assessment asked for the base tutorial plus two enhancements — task
> categories and drag-and-drop reordering. Both are implemented below. I also added a basic
> sign-up/log-in layer as a bonus on top of that, since a shared task list without any user
> identity felt incomplete, and it seemed like a reasonable way to show a bit more full-stack
> range. Happy to walk through any part of it in the interview.

A Meteor.js + Blaze todo app based on the official [Simple Todos tutorial](https://blaze-tutorial.meteor.com/simple-todos/01-creating-app),
extended with three enhancements:

1. **Task categories** *(required)* — every task is tagged Work / Personal / Urgent, shown as a
   colored badge, chosen from a dropdown when the task is created, and filterable from the main view.
2. **Drag-and-drop reordering** *(required)* — tasks can be dragged to any position in the list;
   the new order is persisted to MongoDB.
3. **Sign up / log in** *(bonus, not in the brief)* — the app is gated behind a username + password
   account. Each task is tagged with the username of whoever created it.

## How it works

- `imports/api/TasksCollection.js` — the Mongo collection and all Meteor methods (`tasks.insert`,
  `tasks.remove`, `tasks.setIsChecked`, `tasks.setCategory`, `tasks.reorder`). Methods (rather than
  direct client writes) are used so the app works correctly once the `insecure` package is removed.
  Every method requires `this.userId` to be set (i.e. the caller must be logged in).
- `server/main.js` — publishes the `tasks` collection (sorted by an `order` field, only to logged-in
  users) and seeds three sample tasks on first run.
- `imports/ui/LoginForm.*` — a single form that toggles between "Sign in" and "Create account"
  modes, backed by `Meteor.loginWithPassword` and `Accounts.createUser`.
- `imports/ui/App.*` — top-level template: shows `LoginForm` when logged out, or the todo app plus
  a header with the current username and a logout button when logged in. Also subscribes to the
  `tasks` publication and owns the "hide completed" / "category filter" UI state and the
  drag-and-drop event handlers.
- `imports/ui/TaskForm.*` — the add-task form (text + category dropdown).
- `imports/ui/Task.*` — a single task row: checkbox, text, creator's username, category badge,
  delete button, and a `draggable="true"` element for reordering.

**Accounts approach:** I used username + password (via the `accounts-password` package) rather
than email + password, since email/password reset requires configuring an outgoing mail server,
which is unnecessary complexity for an assessment. `{{currentUser}}` in the templates is a Blaze
helper that `accounts-base` registers automatically — it isn't defined anywhere in this code.
Every task method checks `this.userId` and throws `not-authorized` if no one is logged in, and the
`tasks` publication returns nothing to logged-out clients. I did *not* restrict editing/deleting to
only the task's own creator — any logged-in user can manage any task, since this is built as a
shared list rather than a private one. Owner-only permissions would be a natural next step if you
want a more locked-down version.

**Reordering approach:** each task has a numeric `order` field. On drop, the client reads the
current visual order of task IDs straight from the DOM, splices the dragged ID into its new
position, and sends the whole ordered list to the `tasks.reorder` method, which rewrites every
task's `order` field server-side. This is implemented with the native HTML5 drag-and-drop API
(`dragstart` / `dragover` / `drop`), so no extra package or library is required.

## Setup

You'll need [Meteor](https://www.meteor.com/install) installed locally (`curl https://install.meteor.com/ | sh`
on macOS/Linux, or the Windows installer from that page).

```bash
# 1. Scaffold a fresh Blaze app
meteor create simple-todos --blaze
cd simple-todos

# 2. Remove the prototyping-only packages (we use explicit publish/methods instead)
meteor remove autopublish insecure

# 3. Add the accounts package used for sign up / log in
meteor add accounts-password

# 4. Copy in the files from this folder, overwriting the generated
#    client/, imports/, and server/ directories with the ones provided here.
#    (Leave package.json and the .meteor folder as Meteor generated them.)

# 5. Run it
meteor run
```

Then open http://localhost:3000. You'll land on a sign-up/sign-in screen — create an account
(any username/password works), then try adding a few tasks with different categories, checking
them off, filtering by category, toggling "hide completed", and dragging tasks to reorder them.
Open a second browser (or an incognito window) and create a second account to see that tasks are
shared across users, each tagged with who added it.

> **Meteor version:** this code targets Meteor 3.x, which made the server-side Mongo driver fully
> async — methods use `insertAsync` / `updateAsync` / `removeAsync` / `findOneAsync` inside `async`
> functions. The client-side Blaze code is unaffected, since the browser's local data cache
> (Minimongo) stayed synchronous. If you're on Meteor 2.x instead, drop the `Async` suffixes and
> `await`/`async` keywords in `imports/api/TasksCollection.js` and `server/main.js`.

## Submitting

```bash
git init
git add .
git commit -m "Simple Todos: base tutorial + categories + drag-and-drop reordering"
git branch -M main
git remote add origin <your-empty-github-repo-url>
git push -u origin main
```

Make sure the repository is public before sharing the link, as requested in the assessment.
