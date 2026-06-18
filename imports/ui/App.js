import { Meteor } from 'meteor/meteor';
import { Template } from 'meteor/templating';
import { ReactiveVar } from 'meteor/reactive-var';
import { TasksCollection } from '/imports/api/TasksCollection';

import './App.html';
import './LoginForm.js';
import './TaskForm.js';
import './Task.js';

// Builds the Mongo selector — only the current user's tasks.
const getFilter = (instance) => {
  const filter = { userId: Meteor.userId() };

  if (instance.hideCompleted.get()) filter.isChecked = false;

  const category = instance.categoryFilter.get();
  if (category !== 'all') filter.category = category;

  return filter;
};

Template.App.onCreated(function () {
  this.subscribe('tasks');
  this.hideCompleted  = new ReactiveVar(false);
  this.categoryFilter = new ReactiveVar('all');
});

Template.App.helpers({
  tasks() {
    return TasksCollection.find(getFilter(Template.instance()), { sort: { order: 1 } });
  },
  hasTasks() {
    return TasksCollection.find(getFilter(Template.instance())).count() > 0;
  },
  incompleteCount() {
    return TasksCollection.find({ userId: Meteor.userId(), isChecked: false }).count();
  },
  totalCount() {
    return TasksCollection.find({ userId: Meteor.userId() }).count();
  },
  hideCompleted() {
    return Template.instance().hideCompleted.get();
  },

  // Show the logged-in user's email address in the header
  userEmail() {
    const user = Meteor.user();
    if (!user) return '';
    return (user.emails && user.emails[0] && user.emails[0].address) || 'User';
  },
});

Template.App.events({
  'click .logout'() { Meteor.logout(); },

  'change #hide-completed'(event, instance) {
    instance.hideCompleted.set(event.target.checked);
  },

  'change #category-filter'(event, instance) {
    instance.categoryFilter.set(event.target.value);
  },

  // ── Drag-and-drop reordering ─────────────────────────────────────────
  'dragstart .task'(event) {
    event.originalEvent.dataTransfer.setData('text/plain', event.currentTarget.dataset.id);
    event.originalEvent.dataTransfer.effectAllowed = 'move';
    event.currentTarget.classList.add('dragging');
  },
  'dragend .task'(event) {
    event.currentTarget.classList.remove('dragging');
  },
  'dragover .task'(event) {
    event.preventDefault();
    event.currentTarget.classList.add('drag-over');
  },
  'dragleave .task'(event) {
    event.currentTarget.classList.remove('drag-over');
  },
  'drop .task'(event) {
    event.preventDefault();
    event.currentTarget.classList.remove('drag-over');

    const draggedId = event.originalEvent.dataTransfer.getData('text/plain');
    const targetId  = event.currentTarget.dataset.id;
    if (!draggedId || draggedId === targetId) return;

    const list = event.currentTarget.closest('.tasks-list');
    const ids  = Array.from(list.querySelectorAll('.task')).map((el) => el.dataset.id);

    const from = ids.indexOf(draggedId);
    const to   = ids.indexOf(targetId);
    if (from === -1 || to === -1) return;

    ids.splice(from, 1);
    ids.splice(to, 0, draggedId);

    Meteor.call('tasks.reorder', ids, (error) => {
      if (error) console.error('Reorder failed:', error.reason);
    });
  },
});
