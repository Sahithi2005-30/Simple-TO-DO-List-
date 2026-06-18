import { Meteor } from 'meteor/meteor';
import { Accounts } from 'meteor/accounts-base';
import { Template } from 'meteor/templating';
import { ReactiveVar } from 'meteor/reactive-var';

import './LoginForm.html';

// Simple password rule: minimum 8 characters
const isStrongEnough = (p) => p.length >= 8;

Template.LoginForm.onCreated(function () {
  this.isRegisterMode = new ReactiveVar(false);
  this.errorMessage   = new ReactiveVar('');
});

Template.LoginForm.helpers({
  isRegisterMode() { return Template.instance().isRegisterMode.get(); },
  errorMessage()   { return Template.instance().errorMessage.get(); },
});

Template.LoginForm.events({

  // Switch between Sign in ↔ Create account
  'click .toggle-mode'(event, instance) {
    event.preventDefault();
    instance.isRegisterMode.set(!instance.isRegisterMode.get());
    instance.errorMessage.set('');
  },

  'submit .auth-form'(event, instance) {
    event.preventDefault();

    const target   = event.target;
    const email    = target.email.value.trim().toLowerCase();
    const password = target.password.value;

    if (!email || !password) {
      instance.errorMessage.set('Please fill in all fields.');
      return;
    }

    // Basic email format check
    if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,10}$/.test(email)) {
      instance.errorMessage.set('Please enter a valid email address.');
      return;
    }

    instance.errorMessage.set('');

    // ── SIGN UP ──────────────────────────────────────────────────────────
    if (instance.isRegisterMode.get()) {

      if (!isStrongEnough(password)) {
        instance.errorMessage.set('Password must be at least 8 characters.');
        return;
      }

      Accounts.createUser({ email, password }, (error) => {
        if (error) {
          // Meteor throws error code 403 with reason "Email already exists."
          if (
            error.error === 403 ||
            (error.reason && error.reason.toLowerCase().includes('exists'))
          ) {
            instance.errorMessage.set(
              'An account with this email already exists. Please sign in instead.'
            );
          } else {
            instance.errorMessage.set(error.reason || 'Could not create account.');
          }
        }
        // On success Meteor auto-logs the user in — no extra step needed.
      });

    // ── SIGN IN ──────────────────────────────────────────────────────────
    } else {

      Meteor.loginWithPassword(email, password, (error) => {
        if (error) {
          // Meteor returns "User not found" or "Incorrect password"
          if (
            error.error === 403 ||
            (error.reason && error.reason.toLowerCase().includes('not found'))
          ) {
            instance.errorMessage.set(
              'No account found with that email. Please create an account first.'
            );
          } else if (
            error.reason && error.reason.toLowerCase().includes('incorrect')
          ) {
            instance.errorMessage.set('Incorrect password. Please try again.');
          } else {
            instance.errorMessage.set(error.reason || 'Login failed. Please try again.');
          }
        }
      });
    }
  },
});
