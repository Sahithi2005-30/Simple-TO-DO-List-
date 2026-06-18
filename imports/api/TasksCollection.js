import { Meteor } from 'meteor/meteor';
import { Mongo } from 'meteor/mongo';
import { check } from 'meteor/check';

export const TasksCollection = new Mongo.Collection('tasks');

TasksCollection.allow({
  insert(userId) { return !!userId; },
  update(userId) { return !!userId; },
  remove(userId) { return !!userId; },
});

const requireLogin = (instance) => {
  if (!instance.userId) {
    throw new Meteor.Error('not-authorized', 'You must be logged in to do that.');
  }
};

Meteor.methods({

  async 'tasks.insert'(text, category) {
    check(text, String);
    check(category, String);
    requireLogin(this);

    // Skip the client-side simulation entirely.
    // The simulation cannot reliably await async Mongo calls, so the task
    // was appearing twice — once from the optimistic simulation and once
    // from the real server write. Disabling simulation means the task
    // appears after the server round-trip (no noticeable delay in practice).
    if (this.isSimulation) return;

    const trimmed = text.trim();
    if (!trimmed) {
      throw new Meteor.Error('tasks.insert.empty', 'Task text cannot be empty.');
    }

    const lastTask = await TasksCollection.findOneAsync(
      { userId: this.userId },
      { sort: { order: -1 } }
    );
    const nextOrder = lastTask ? lastTask.order + 1 : 0;

    const user = await Meteor.users.findOneAsync(this.userId);

    return TasksCollection.insertAsync({
      text: trimmed,
      category,
      isChecked: false,
      createdAt: new Date(),
      order: nextOrder,
      userId: this.userId,
      username: user?.emails?.[0]?.address || 'unknown',
    });
  },

  async 'tasks.remove'(taskId) {
    check(taskId, String);
    requireLogin(this);
    if (this.isSimulation) return;

    const task = await TasksCollection.findOneAsync({ _id: taskId, userId: this.userId });
    if (!task) {
      throw new Meteor.Error('not-authorized', 'You can only delete your own tasks.');
    }
    await TasksCollection.removeAsync(taskId);
  },

  async 'tasks.setIsChecked'(taskId, isChecked) {
    check(taskId, String);
    check(isChecked, Boolean);
    requireLogin(this);
    if (this.isSimulation) return;

    const task = await TasksCollection.findOneAsync({ _id: taskId, userId: this.userId });
    if (!task) throw new Meteor.Error('not-authorized', 'Not your task.');
    await TasksCollection.updateAsync(taskId, { $set: { isChecked } });
  },

  async 'tasks.setCategory'(taskId, category) {
    check(taskId, String);
    check(category, String);
    requireLogin(this);
    if (this.isSimulation) return;

    const task = await TasksCollection.findOneAsync({ _id: taskId, userId: this.userId });
    if (!task) throw new Meteor.Error('not-authorized', 'Not your task.');
    await TasksCollection.updateAsync(taskId, { $set: { category } });
  },

  async 'tasks.reorder'(orderedTaskIds) {
    check(orderedTaskIds, [String]);
    requireLogin(this);
    if (this.isSimulation) return;

    for (let i = 0; i < orderedTaskIds.length; i++) {
      await TasksCollection.updateAsync(
        { _id: orderedTaskIds[i], userId: this.userId },
        { $set: { order: i } }
      );
    }
  },
});
