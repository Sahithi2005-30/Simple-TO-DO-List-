import { Meteor } from 'meteor/meteor';
import { Blaze } from 'meteor/blaze';
import { Template } from 'meteor/templating';
import '../imports/ui/App.js';
import './main.css';


Meteor.startup(() => {
  Blaze.render(Template.App, document.body);
});
