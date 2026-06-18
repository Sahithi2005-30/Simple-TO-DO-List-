# Simple Todos List

This project is based on the Meteor Simple Todos tutorial and has been extended with additional features required for the assessment. Along with the basic task management functionality, I implemented task categories and drag-and-drop reordering. I also added a simple authentication system so users can create an account, log in, and manage their own tasks.

## Features

### Task Categories

Users can assign a category (Work, Personal, or Urgent) when creating a task. Categories are displayed as colored badges and can be used to filter tasks.

### Drag-and-Drop Reordering

Tasks can be rearranged using drag-and-drop. The updated order is saved and maintained across sessions.

### User Authentication

Users can create an account and log in using an Email-ID and password. Only logged-in users can access the application.

### Task Management

* Add new tasks
* Mark tasks as completed
* Delete tasks
* Hide completed tasks
* Filter tasks by category

### User-Specific Tasks

Each user can only view and manage their own tasks, ensuring a personalized task list.

## Technologies Used

* Meteor 3
* Blaze
* MongoDB
* JavaScript
* HTML
* CSS

## Running the Project

```bash
meteor install
meteor run
```

Then open:

http://localhost:3000

Create an account, log in, and start managing your tasks.

## Future Improvements

* Password reset functionality
* Email verification with google 
* Task reminders and due dates
* Advanced search and filtering
