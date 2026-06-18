import { Meteor } from 'meteor/meteor';
import { Blaze } from 'meteor/blaze';
import { Template } from 'meteor/templating';
import '../imports/ui/App.js';
import './main.css';

// Rendered explicitly here, rather than relying on the literal <body>
// content of main.html, since that automatic body-merge step wasn't
// firing reliably in testing. This is equivalent, just more explicit.
Meteor.startup(() => {
  Blaze.render(Template.App, document.body);
});
