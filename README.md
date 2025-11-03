# Hospital Management / Appointment System

Simple full-stack demo built with Node.js, Express and MongoDB. Static frontend pages (HTML/CSS/Bootstrap) and backend APIs to manage doctors, appointments and logins for admin and doctors.

Features included in this deliverable:
- Home, About, Events, Contact, Registration pages
- Responsive layout with Bootstrap
- Client-side validation for registration form
- Dynamic event listing with search and category filter
- Backend using Node.js + Express + MongoDB (Mongoose)
- Admin can add/delete doctors (admin login required)
- Doctors can login and view/accept appointments
- Patient can submit appointment requests which are stored in MongoDB

Getting started

1. Install dependencies

```powershell
cd c:/Users/HP/Desktop/lp2
npm install
```

2. Start MongoDB locally or set `MONGODB_URI` env var. Default used is `mongodb://localhost:27017/hospitaldb`.

3. Run the server

```powershell
npm run dev   # or npm start
```

4. Open http://localhost:3000 in your browser.

Default admin seeded: username `admin` password `admin123`.

Notes and next steps
- Sessions are stored in memory for this demo. For production, configure a session store and secure cookie settings.
- Add input sanitization, CSRF protection and better error handling for production readiness.
- Optional: add email notifications on appointment acceptance.
