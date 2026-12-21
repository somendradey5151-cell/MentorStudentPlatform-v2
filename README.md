# EduConnect
### Connecting Students and Mentors Through Real-Time Learning and Collaboration

EduConnect is a web-based Mentor–Student Collaboration Platform designed to connect students with mentors and provide an interactive environment for learning, guidance, and practical skill development.

The platform brings together mentor discovery, session booking, collaborative programming, real-time chat, and video communication in one place.

---

## 1. Introduction

Students often need individual guidance when learning technical subjects, programming languages, and practical skills. However, finding suitable mentors and communicating with them through different applications can make the learning process difficult.

EduConnect aims to solve this problem by providing a common online platform where students can connect with mentors, schedule mentoring sessions, discuss technical problems, and work together on programming tasks.

The platform provides separate functionalities for students and mentors, making online mentoring more organized, interactive, and convenient.

## 2. Problem Statement

Students commonly face the following challenges:

- Difficulty finding suitable mentors for specific subjects or skills.
- Lack of direct interaction with experienced mentors.
- Dependence on multiple applications for messaging, video meetings, and coding.
- Difficulty discussing and solving programming problems collaboratively.
- Lack of an organized environment for managing mentoring sessions.

EduConnect addresses these challenges by integrating mentoring, communication, and practical coding activities into a single web-based platform.

## 3. Research and Background

Online learning has made educational resources more accessible. However, recorded lectures and independent study do not always provide the personal guidance required by students.

Mentoring allows students to ask questions, receive feedback, discuss problems, and improve their practical skills through direct interaction.

Existing digital tools often provide separate facilities for communication, video conferencing, and collaborative coding.

EduConnect combines these important activities into one integrated environment.

The project focuses on three major areas:

1. **Mentorship:** Connecting students with mentors and managing mentoring sessions.
2. **Communication:** Supporting real-time interaction through chat and video calling.
3. **Practical Learning:** Providing collaborative programming facilities through an online code editor.

## 4. Objectives

The main objectives of EduConnect are:

- To create a common platform for students and mentors.
- To allow students to discover available mentors.
- To provide a mentor search and sorting facility.
- To implement a session booking and acceptance system.
- To support communication between students and mentors.
- To provide a collaborative code editing environment.
- To support Python and JavaScript code execution.
- To make online mentoring more interactive and convenient.

## 5. Proposed System

EduConnect follows a student–mentor interaction model.

Students can register, log in, explore available mentors, view mentor information, and request mentoring sessions.

Mentors can register, log in, view incoming session requests, and accept requests.

Once a session is accepted, participants can use the available session facilities, including collaborative coding, chat, and video communication.

The application consists of three major components:

- Frontend – Provides the user interface.
- Backend – Handles application logic, authentication, and API requests.
- Database – Stores user, session, and message information.

## 6. Use Cases

### 6.1 Student Use Cases

A student can:

- Register for an account.
- Log in securely.
- Access the student dashboard.
- Explore available mentors.
- Search for mentors.
- Sort mentor listings.
- View mentor information.
- Request mentoring sessions.
- Join accepted sessions.
- Write and edit code collaboratively.
- Execute Python and JavaScript programs.
- Send and receive chat messages.
- Participate in video calls.
- Share their screen.

### 6.2 Mentor Use Cases

A mentor can:

- Register for an account.
- Log in securely.
- Access the mentor dashboard.
- View incoming session requests.
- Accept mentoring requests.
- Join accepted sessions.
- Collaborate with students through the code editor.
- Communicate through real-time chat.
- Participate in video calls.
- Share their screen.

## 7. Technology Stack

 Technology            Purpose 

 Next.js              Frontend application framework 
 React                Building user interface components 
 TypeScript           Type-safe frontend development 
 Tailwind CSS         Frontend styling 
 Monaco Editor        Online code editor 
 Yjs                  Collaborative editing and data synchronization 
 y-monaco             Integration of Yjs with Monaco Editor
 y-websocket          WebSocket-based synchronization 
 Python               Backend programming lanuage 
 FastAPI              Backend API development 
 PostgreSQL            Relational database 
 Supabase              Hosted PostgreSQL database service 
 JWT                   User authentication 
 WebRTC                Real-time audio and video communication 
 Render                Backend deployment 
 Vercel                Frontend deployment 
 Git and GitHub        Version control and source code management 

## 8. System Architecture

EduConnect follows a frontend–backend–database architecture.

### 8.1 Frontend

The frontend provides the interface through which students and mentors interact with the application.

It is developed using Next.js, React, TypeScript, and Tailwind CSS.

It handles user interaction, page navigation, form submissions, and communication with backend APIs.

### 8.2 Backend

The backend is developed using Python and FastAPI.

It handles:

- User registration and login.
- Authentication and authorization.
- Mentor information retrieval.
- Session booking and management.
- Session acceptance and joining.
- Communication with the database.
- Backend API operations.

### 8.3 Database

PostgreSQL is used as the relational database.

Supabase provides the hosted PostgreSQL database service.

The database stores information such as user accounts, roles, mentoring sessions, session status, and chat messages.

### 8.4 Real-Time Communication

The platform uses real-time technologies to support collaborative learning.

- WebSockets support real-time communication and collaborative editing synchronization.
- Yjs manages collaborative editing data.
- WebRTC supports audio and video communication between participants.

## 9. Frontend Description

The frontend is responsible for displaying application pages and providing an interface for students and mentors.

The major frontend sections include:

- Home page.
- Student registration and login.
- Mentor registration and login.
- Student dashboard.
- Mentor dashboard.
- Mentor discovery.
- Mentor search and sorting.
- Session booking.
- Collaborative code editor.
- Chat interface.
- Video calling interface.

The frontend communicates with the backend through API requests to retrieve and submit application data.

## 10. Backend Description

The backend is developed using FastAPI.

It receives requests from the frontend, processes application operations, and communicates with the PostgreSQL database.

Its major responsibilities include:

- User registration.
- User login and authentication.
- Role-based access for students and mentors.
- Retrieving mentor information.
- Managing mentoring session requests.
- Accepting and joining sessions.
- Managing chat-related data.
- Database operations.
- Providing API endpoints for frontend communication.

JWT-based authentication is used to protect authenticated application operations.

## 11. Database Description

EduConnect uses PostgreSQL as its relational database.

Supabase provides the hosted database environment.

The main categories of stored information include:

- User account details.
- User profile information.
- Student and mentor roles.
- Mentoring session information.
- Session status.
- Chat messages.

The database allows the application to maintain and retrieve information required for mentoring activities.

## 12. Major Features

### 12.1 User Registration and Login

Students and mentors can create accounts and log in to the application.

The platform distinguishes between student and mentor roles.

### 12.2 Separate Dashboards

Students and mentors have separate dashboards according to their roles and available activities.

### 12.3 Mentor Discovery

Students can explore available mentors and view their information before requesting a session.

### 12.4 Mentor Search and Sorting

Students can search for mentors using available profile information and sort mentor listings alphabetically.

This makes it easier to find and explore suitable mentors.

### 12.5 Session Booking and Management

Students can request mentoring sessions.

Mentors can view incoming requests and accept them.

Students can join sessions that have been accepted, subject to the session's joining conditions.

### 12.6 Collaborative Code Editor

The platform provides an online code editor using Monaco Editor.

Yjs and its integration libraries support collaborative editing and synchronization between participants.

### 12.7 Code Execution

The code editor supports executing Python and JavaScript programs.

This allows students and mentors to practise programming and discuss code during mentoring sessions.

### 12.8 Real-Time Chat

Students and mentors can exchange messages during mentoring sessions.

### 12.9 Video Calling

The platform supports video communication between participants through WebRTC.

Users can control their camera and microphone.

### 12.10 Screen Sharing

Participants can share their screens during mentoring sessions to demonstrate code, explain programming concepts, and discuss technical problems.

## 13. Deployment

EduConnect is deployed using cloud hosting services.

 Component         Deployment Platform                   Address 

 Frontend             Vercel                         https://mentor-student-platform-blush.vercel.app 
 Backend              Render                         https://mentor-student-backend-4id3.onrender.com 
 Source Code          GitHub                         https://github.com/somendradey5151-cell/MentorStudentPlatform-v2 

The frontend communicates with the deployed backend through API requests.

The backend connects to the hosted PostgreSQL database.

## 14. Installation and Setup

The project can be executed locally by setting up the frontend and backend separately.

### Prerequisites

- Node.js and npm.
- Python.
- PostgreSQL database access.
- Git.

### 14.1 Clone the Repository

```bash
git clone https://github.com/somendradey5151-cell/MentorStudentPlatform-v2.git
cd MentorStudentPlatform-v2
```

### 14.2 Frontend Setup

Open the frontend directory:

```bash
cd frontend
```

Install the required packages:

```bash
npm install
```

Configure the required frontend environment variables using the project's environment configuration.

For example, the backend API address is configured through:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Start the frontend development server:

```bash
npm run dev
```

The frontend normally runs at:

```text
http://localhost:3000
```

### 14.3 Backend Setup

Open a separate terminal and navigate to the backend directory:

```bash
cd backend
```

Create a Python virtual environment:

```bash
python -m venv venv
```

Activate the environment on Windows:

```bash
venv\Scripts\activate
```

Install the required dependencies:

```bash
pip install -r requirements.txt
```

Configure the database connection and other required backend environment variables.

Start the FastAPI server:

```bash
python -m uvicorn app.main:app --reload
```

The backend normally runs at:

```text
http://127.0.0.1:8000
```

### 14.4 API Documentation

FastAPI provides interactive API documentation.

After starting the backend, open:

```text
http://127.0.0.1:8000/docs
```

**Note:** Actual environment variable names and configuration requirements should be checked against the project's environment configuration. Never commit passwords, database credentials, JWT secrets, or other sensitive information to GitHub.

## 15. Advantages of EduConnect

- Provides a common platform for students and mentors.
- Makes mentor discovery easier.
- Supports mentor searching and sorting.
- Simplifies mentoring session booking.
- Provides direct communication between participants.
- Supports collaborative programming.
- Combines coding, chat, and video communication.
- Encourages practical and interactive learning.
- Reduces the need to switch between multiple applications.

## 16. Future Scope

Although EduConnect provides several important mentoring functionalities, it can be enhanced further.

Possible future improvements include:

- Mentor ratings and feedback.
- Session history and progress tracking.
- Calendar integration and automated reminders.
- Additional programming language support.
- Advanced code debugging facilities.
- Notifications for session requests and updates.
- Improved mentor profile management.
- More advanced mentor filtering options.

These improvements can make the platform more comprehensive and useful for online learning.

## 17. Conclusion

EduConnect is developed to provide an integrated environment for online mentoring and collaborative learning.

The platform brings together mentor discovery, search and sorting, session booking, collaborative code editing, code execution, real-time chat, video calling, and screen sharing.

By combining these functionalities, EduConnect aims to make interaction between students and mentors more convenient, organized, and practical.

The project also demonstrates the practical application of modern web development technologies, backend API development, database management, authentication, and real-time communication.

Overall, EduConnect provides a web-based solution that supports interactive mentoring and practical technical learning.

---

### Project Information

 Detail               Description 

 Project Name          EduConnect 
 Project Type          Web-Based Mentor–Student Collaboration Platform 
 Frontend              Next.js, React, TypeScript, Tailwind CSS 
 Backend                Python, FastAPI 
 Database               PostgreSQL (Supabase) 
 Authentication         JWT 
 Real-Time Technologies   WebSockets, Yjs, WebRTC 
 Frontend Hosting          Vercel 
 Backend Hosting            Render 
 Source Code               GitHub
