# SyncTalk

SyncTalk is a modern **real-time communication platform** developed using **Python, Django, Django Channels, WebSockets, Bootstrap, JavaScript, HTML, CSS, and SQLite**. The application allows users to communicate instantly through public chat rooms while providing a secure authentication system, live online user tracking, typing indicators, file sharing, message management, and an interactive analytics dashboard.

The primary objective of SyncTalk is to demonstrate how **Django Channels and WebSockets** can be used to build a scalable real-time messaging application with a responsive and user-friendly interface.

---

# Table of Contents

* Overview
* Features
* Technology Stack
* System Architecture
* Project Structure
* Installation
* Configuration
* Running the Project
* Application Workflow
* Database Design
* WebSocket Communication
* Screenshots (Optional)
* Future Enhancements
* Contributing
* License
* Author

---

# Overview

Traditional web applications rely on request-response communication, which is not suitable for instant messaging systems. SyncTalk overcomes this limitation by implementing **WebSocket-based communication using Django Channels**, enabling messages to be delivered instantly to all connected users.

The project is designed with modular architecture and includes both **frontend and backend components** integrated into a single Django application.

Key goals of the project include:

* Real-time communication
* Secure user authentication
* Responsive user interface
* Efficient message management
* File sharing capability
* User activity analytics
* Theme customization (Light/Dark Mode)

---

# Features

## Authentication Module

* User registration
* Secure login
* Logout functionality
* Session-based authentication
* Password validation
* User-specific access control

## User Profile Management

* View personal profile
* Edit profile information
* Upload profile picture
* Display profile avatars across chat rooms

## Chat Room Management

* Create new chat rooms
* Join existing chat rooms
* Browse available rooms
* Search rooms
* Display room activity

## Real-Time Messaging

* Instant message delivery
* WebSocket-based communication
* Automatic message synchronization
* Live message updates
* Persistent message history

## Online User Tracking

* View currently online users
* Automatic online/offline detection
* Join notifications
* Leave notifications

## Typing Indicator

Users can see when another participant is typing, providing a more natural chat experience.

## Emoji Support

* Emoji picker integration
* Send emojis directly within chat messages

## Message Management

* Edit previously sent messages
* Delete messages
* Real-time update after editing or deletion
* Ownership-based message permissions

## File Sharing

Supported file types include:

* Images
* PDF documents
* Word documents (DOC/DOCX)
* Text files
* ZIP archives

Users can upload, preview, download, and access shared files directly within chat rooms.

## Analytics Dashboard

The dashboard provides useful application statistics such as:

* Total registered users
* Total chat rooms
* Total messages
* Shared files count
* Currently online users
* Most active room
* Most active user
* Messages sent today
* Recently created rooms
* Top active users
* Room activity charts
* Message analytics graphs

## Dark Mode

* Light theme
* Dark theme
* Theme preference stored in browser local storage
* Smooth theme switching

## Responsive User Interface

* Bootstrap 5 responsive layout
* Mobile-friendly design
* Modern UI components
* Animated transitions
* Toast notifications
* Loading indicators
* Empty-state screens

## Custom Error Handling

* Custom 404 page
* Custom 500 page
* User-friendly error messages

---

# Technology Stack

## Backend

* Python
* Django
* Django Channels
* ASGI
* Daphne
* WebSockets

## Frontend

* HTML5
* CSS3
* JavaScript (ES6)
* Bootstrap 5
* Bootstrap Icons

## Database

* SQLite

## Libraries and Utilities

* Pillow
* Chart.js
* Asgiref
* Twisted
* Autobahn

---

# System Architecture

```text
+----------------------+
|   Web Browser        |
+----------+-----------+
           |
           | HTTP / WebSocket
           |
+----------v-----------+
| Django Application   |
|  - Views             |
|  - Templates         |
|  - Authentication    |
+----------+-----------+
           |
           | Channels
           |
+----------v-----------+
| Django Channels      |
| WebSocket Consumers  |
+----------+-----------+
           |
           | ASGI
           |
+----------v-----------+
| Daphne Server        |
+----------+-----------+
           |
           |
+----------v-----------+
| SQLite Database      |
+----------------------+
```

---

# Project Structure

```text
SyncTalk/
│
├── chat/
│   ├── migrations/
│   ├── templates/
│   ├── static/
│   ├── admin.py
│   ├── apps.py
│   ├── consumers.py
│   ├── forms.py
│   ├── models.py
│   ├── routing.py
│   ├── signals.py
│   ├── urls.py
│   └── views.py
│
├── chatproject/
│   ├── settings.py
│   ├── urls.py
│   ├── asgi.py
│   └── wsgi.py
│
├── templates/
├── static/
├── media/
├── db.sqlite3
├── manage.py
├── requirements.txt
└── README.md
```

---

# Installation

## Prerequisites

* Python 3.10 or higher
* pip
* Virtual environment (recommended)

## Clone the Repository

```bash
git clone https://github.com/your-username/SyncTalk.git
cd SyncTalk
```

## Create a Virtual Environment

### Windows

```bash
python -m venv venv
venv\\Scripts\\activate
```

### Linux / macOS

```bash
python3 -m venv venv
source venv/bin/activate
```

## Install Dependencies

```bash
pip install -r requirements.txt
```

## Apply Database Migrations

```bash
python manage.py makemigrations
python manage.py migrate
```

## Create a Superuser (Optional)

```bash
python manage.py createsuperuser
```

---

# Configuration

By default, SyncTalk uses **SQLite** as the database and **Daphne** as the ASGI server for WebSocket communication.

Important files:

* `chatproject/settings.py`
* `chatproject/asgi.py`
* `chat/routing.py`
* `chat/consumers.py`

---

# Running the Project

Start the development server:

```bash
python manage.py runserver
```

Open the application:

```text
http://127.0.0.1:8000/
```

For WebSocket functionality, Django Channels automatically handles real-time communication through the ASGI application.

---

# Application Workflow

1. User registers a new account.
2. User logs into the system.
3. User creates or joins a chat room.
4. A WebSocket connection is established.
5. Messages are sent instantly to all connected users.
6. Typing indicators appear during message composition.
7. Online user list updates automatically.
8. Files and images can be shared.
9. Messages can be edited or deleted in real time.
10. Analytics dashboard displays overall application activity.

---

# Database Design

The application primarily includes the following models:

## User

Stores authentication and profile information.

## Room

Represents a chat room created by users.

## Message

Stores:

* Sender
* Room
* Message content
* Timestamp
* Edited status
* Deleted status

## SharedFile

Stores uploaded files associated with chat messages.

---

# WebSocket Communication

SyncTalk uses **Django Channels Consumers** to manage real-time events.

### Events Supported

* User joins room
* User leaves room
* New message
* Edit message
* Delete message
* Typing started
* Typing stopped
* Online user update

This ensures that all connected users receive updates instantly without refreshing the page.

---

# Security Features

* CSRF protection
* Session authentication
* User authorization
* Message ownership validation
* Secure file upload handling
* Form validation
* Input sanitization

---

# Performance Features

* Asynchronous WebSocket communication
* Efficient room-based message broadcasting
* Optimized database queries
* Responsive frontend rendering
* Browser-side theme persistence

---

# Future Enhancements

Potential improvements include:

* Private one-to-one messaging
* Group chat administration
* Role-based permissions
* Message reactions
* Read receipts
* Push notifications
* Email verification
* Password reset via email
* Redis channel layer for production
* PostgreSQL support
* Docker containerization
* Cloud file storage
* Voice messaging
* Video calling
* End-to-end encryption

---

# Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to your branch
5. Open a Pull Request

---

# License

This project is developed for educational, academic, and portfolio purposes. It may be freely used and modified for learning and non-commercial projects.

---

# Author

**Damini Ramrao Sonawane**

If you found this project useful, consider giving the repository a **star** on GitHub and sharing feedback for future improvements.
