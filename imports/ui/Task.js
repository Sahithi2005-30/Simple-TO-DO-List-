import { Meteor } from 'meteor/meteor';
import { Template } from 'meteor/templating';

import './Task.html';

Template.Task.events({
  'click .toggle-checked'() {
    const task = Template.currentData();
    Meteor.call('tasks.setIsChecked', task._id, !task.isChecked);
  },

  'click .delete'() {
    const task = Template.currentData();
    Meteor.call('tasks.remove', task._id);
  },
});
