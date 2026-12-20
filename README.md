# EduConnect
### Connecting Students and Mentors Through Real-Time Learning and Collaboration

## 1. Introduction

EduConnect is a web-based Mentor–Student Collaboration Platform designed to connect students with mentors and provide an interactive environment for learning, guidance, and practical skill development.

The platform allows students to discover mentors, book mentoring sessions, and communicate with them through real-time chat and video calling. It also provides a collaborative code editor where students and mentors can work together on programming tasks and execute code.

The main purpose of EduConnect is to bring mentoring, communication, and practical coding activities together in a single platform.

## 2. Problem Statement

Students often face difficulties when they need individual guidance while learning technical subjects or programming.

Some common challenges include:

- Difficulty finding suitable mentors.
- Lack of direct communication between students and mentors.
- Dependence on multiple applications for video calls, messaging, and coding.
- Difficulty discussing and solving programming problems collaboratively.
- Lack of a single organized environment for mentoring sessions.

EduConnect aims to address these challenges by providing an integrated online mentoring environment.

## 3. Research and Background

Online learning has made educational resources more accessible. However, watching recorded lectures or studying independently does not always provide the personal guidance that students need.

Mentoring provides opportunities for students to ask questions, receive feedback, discuss problems, and improve their practical skills.

Existing communication and learning tools commonly provide separate facilities for messaging, video meetings, and code editing. Using multiple applications can make the learning process less organized.

EduConnect combines important mentoring activities into one platform.

The project focuses on three major areas:

1. **Mentorship:** Connecting students with mentors and managing mentoring sessions.
2. **Communication:** Providing real-time chat and video communication.
3. **Practical Learning:** Supporting collaborative programming through an online code editor.

## 4. Objectives

The main objectives of EduConnect are:

- To create a common platform for students and mentors.
- To allow students to discover available mentors.
- To provide a session booking and acceptance system.
- To support real-time communication.
- To provide a collaborative code editing environment.
- To allow users to execute Python and JavaScript code.
- To make online mentoring more interactive and convenient.

## 5. Proposed System

EduConnect provides separate functionalities for students and mentors.

Students can register, log in, explore mentors, request mentoring sessions, and join accepted sessions.

Mentors can register, log in, view session requests, and accept requests.

During a session, both participants can use the collaborative code editor, communicate through chat, and interact through video calling.

The platform uses a frontend, backend, and database to manage these operations.

## 6. Use Cases

### 6.1 Student Use Cases

A student can:

- Register for an account.
- Log in to the platform.
- Access the student dashboard.
- Explore available mentors.
- View mentor information.
- Book a mentoring session.
- Join an accepted session.
- Write and edit code collaboratively.
- Execute Python and JavaScript programs.
- Send and receive chat messages.
- Participate in video calls.
- Share their screen.

### 6.2 Mentor Use Cases

A mentor can:

- Register for an account.
- Log in to the platform.
- Access the mentor dashboard.
- View incoming session requests.
- Accept mentoring requests.
- Join accepted sessions.
- Collaborate with students through the code editor.
- Communicate through real-time chat.
- Participate in video calls.
- Share their screen.

## 7. Technology Stack

The project uses the following technologies:

 Technology        Purpose 

 Next.js          Frontend application framework 
 React            Building user interface components 
 TypeScript       Type-safe frontend development 
 Tailwind CSS     Frontend styling 
 Monaco Editor    Online code editor 
 Yjs              Collaborative editing data synchronization 
 y-monaco         Integration of Yjs with Monaco Editor 
 y-websocket      WebSocket-based synchronization 
 FastAPI           Backend API development 
 Python            Backend programming language 
 PostgreSQL        Relational database 
 Supabase          Hosted PostgreSQL database service 
 JWT                User authentication 
 WebRTC            Real-time audio and video communication 
 Render            Backend deployment 
 Vercel             Frontend deployment
 GitHub             Source code management 

## 8. System Architecture

EduConnect follows a frontend-backend-database architecture.

### Frontend

The frontend provides the user interface through which students and mentors interact with the platform.

It is developed using Next.js, React, TypeScript, and Tailwind CSS.

### Backend

The backend handles application logic, authentication, session management, and communication with the database.

It is developed using FastAPI and Python.

### Database

PostgreSQL stores application data such as user information, roles, mentoring sessions, and messages.

Supabase is used to host the PostgreSQL database.

### Communication

The application uses real-time technologies for collaborative editing and video communication.

The major components work together to provide the complete mentoring experience.

## 9. Frontend Description

The frontend is responsible for displaying the application's pages and allowing users to interact with its features.

The main frontend areas include:

- Home page
- Student registration and login
- Mentor registration and login
- Student dashboard
- Mentor dashboard
- Mentor discovery
- Session booking
- Collaborative code editor
- Chat interface
- Video calling interface

The interface communicates with the backend APIs to retrieve and submit application data.

## 10. Backend Description

The backend is developed using FastAPI.

It handles requests received from the frontend and performs the required operations.

Its responsibilities include:

- User registration.
- User login and authentication.
- Role-based access for students and mentors.
- Retrieving mentor information.
- Managing mentoring session requests.
- Accepting and joining sessions.
- Handling chat-related data.
- Communicating with the PostgreSQL database.

JWT-based authentication is used to protect authenticated application operations.

## 11. Database Description

EduConnect uses PostgreSQL as its relational database.

The database stores information required for the operation of the platform.

The main categories of stored information include:

- User accounts and profile information.
- User roles.
- Mentoring session information.
- Session status.
- Chat messages.

Supabase provides the hosted PostgreSQL database used by the application.

## 12. Major Features

### 12.1 User Registration and Login

Students and mentors can create accounts and log in to the platform.

The application distinguishes between student and mentor roles.

### 12.2 Separate Dashboards

Students and mentors have separate dashboards according to their roles and available activities.

### 12.3 Mentor Discovery

Students can explore the available mentors and view their information before requesting a session.

### 12.4 Session Booking and Management

Students can request mentoring sessions.

Mentors can view and accept session requests. Students can join sessions that have been accepted.

### 12.5 Collaborative Code Editor

The platform provides an online code editor using Monaco Editor.

Yjs and related integration libraries support collaborative editing and synchronization between participants.

### 12.6 Code Execution

The code editor supports execution of Python and JavaScript programs.

### 12.7 Real-Time Chat

Students and mentors can exchange messages during mentoring sessions.

### 12.8 Video Calling

The platform supports video communication between participants.

Users can control their camera and microphone.

### 12.9 Screen Sharing

Participants can share their screens during mentoring sessions to explain code, demonstrate tasks, and discuss technical problems.

## 13. Screenshots

Screenshots of the working application will be added here to demonstrate the actual user interface and implemented features.

The screenshots will include:

1. Home Page
2. Student Registration and Login
3. Mentor Registration and Login
4. Student Dashboard
5. Mentor Dashboard
6. Mentor Discovery
7. Session Booking
8. Collaborative Code Editor
9. Code Execution
10. Real-Time Chat
11. Video Calling
12. Screen Sharing

## 14. Deployment

The application is deployed using the following services:

**Frontend:** Vercel  
https://mentor-student-platform-blush.vercel.app

**Backend:** Render  
https://mentor-student-backend-4id3.onrender.com

**Source Code:** GitHub  
https://github.com/somendradey5151-cell/MentorStudentPlatform-v2

## 15. Installation and Setup

The project can be run locally by setting up the frontend and backend separately.

### Prerequisites

- Node.js and npm
- Python
- PostgreSQL database
- Git

### Frontend Setup

1. Clone the repository.
2. Open the frontend directory.
3. Install the required packages.
4. Configure the frontend environment variables.
5. Start the development server.

```bash
cd frontend
npm install
npm run dev
```

The frontend development server normally runs at:

`http://localhost:3000`

### Backend Setup

1. Open the backend directory.
2. Create and activate a Python virtual environment.
3. Install the required dependencies.
4. Configure the database connection and other environment variables.
5. Start the FastAPI server.

```bash
cd backend
python -m venv venv
```

Activate the environment on Windows:

```powershell
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend:

```bash
python -m uvicorn app.main:app --reload
```

The backend development server normally runs at:

`http://127.0.0.1:8000`

API documentation is available through FastAPI's `/docs` endpoint.

**Note:** Actual environment variable names and configuration requirements should be checked against the project's environment example files before running the application.

## 16. Advantages of EduConnect

- Provides a common platform for students and mentors.
- Makes mentor discovery and session booking easier.
- Supports direct communication.
- Provides collaborative programming facilities.
- Combines chat, video calling, and coding activities.
- Supports practical and interactive learning.

## 17. Future Scope

The platform can be improved further by introducing additional features, such as:

- Advanced mentor search and filtering.
- Mentor ratings and feedback.
- Session history and progress tracking.
- Calendar integration and automated reminders.
- Additional programming language support.
- Improved code execution and debugging facilities.
- Notifications for session requests and updates.
- More advanced mentor profile management.

These features can be considered for future development.

## 18. Conclusion

EduConnect is developed to provide an integrated environment for online mentoring and collaborative learning.

The platform brings together mentor discovery, session booking, collaborative code editing, code execution, real-time chat, video calling, and screen sharing.

By combining these functionalities, EduConnect aims to make interaction between students and mentors more convenient and practical.

The project also provides an opportunity to apply web development concepts, backend API development, database management, authentication, and real-time communication technologies in a single application.

Overall, EduConnect demonstrates how a web-based platform can support interactive mentoring and practical technical learning.

---

**Project Name:** EduConnect  
**Project Type:** Web-Based Mentor–Student Collaboration Platform  
**Frontend:** Next.js  
**Backend:** FastAPI  
**Database:** PostgreSQL
