import { Meteor } from 'meteor/meteor';
import { TasksCollection } from '/imports/api/TasksCollection';



// Only publish the logged-in user's OWN tasks.


Meteor.publish('tasks', function publishTasks() {
  if (!this.userId) return this.ready();
  return TasksCollection.find(
    { userId: this.userId },   
    { sort: { order: 1 } }
  );
});


// Cleanup old tasks without user ownership
Meteor.startup(async () => {
  
  
  await TasksCollection.removeAsync({ userId: { $exists: false } });
});
