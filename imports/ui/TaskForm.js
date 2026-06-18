import { Meteor } from 'meteor/meteor';
import { Template } from 'meteor/templating';

import './TaskForm.html';

Template.TaskForm.onCreated(function () {
  // Guard flag — prevents double-submit if the user clicks Add Task
  // rapidly or if the event somehow fires twice.
  this.submitting = false;
});

Template.TaskForm.events({
  'submit .task-form'(event, instance) {
    event.preventDefault();
    event.stopPropagation();

    if (instance.submitting) return;

    const target   = event.target;
    const text     = target.text.value.trim();
    const category = target.category.value;

    if (!text) return;

    // Lock immediately, clear the input, then call the server.
    instance.submitting = true;
    target.text.value   = '';
    target.text.focus();

    Meteor.call('tasks.insert', text, category, (error) => {
      instance.submitting = false;
      if (error) {
        alert(error.reason || 'Could not add task');
      }
    });
  },
});
