import { Meteor } from 'meteor/meteor';
import { TasksCollection } from '/imports/api/TasksCollection';

// ── Publications ────────────────────────────────────────────────────────────

// Only publish the logged-in user's OWN tasks.
// This is the key security fix — no user can ever receive another
// user's tasks over the wire, even if they tried to subscribe.
Meteor.publish('tasks', function publishTasks() {
  if (!this.userId) return this.ready();
  return TasksCollection.find(
    { userId: this.userId },   // ← scoped to this user only
    { sort: { order: 1 } }
  );
});

// ── Startup / seed ──────────────────────────────────────────────────────────
// The old seed tasks had no userId, which meant they were visible to
// everyone. We now skip seeding entirely — each user starts with a
// clean list. (You can add per-user seeding in Accounts.onCreateUser
// if you want welcome tasks in the future.)

Meteor.startup(async () => {
  // Remove any legacy seed tasks that have no userId so they stop
  // appearing for new users.
  await TasksCollection.removeAsync({ userId: { $exists: false } });
});
