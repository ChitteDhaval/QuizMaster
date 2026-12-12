# 🎓 QuizMaster - Online Quiz Platform (MERN Stack)

A complete, full-stack Online Quiz Platform built for college evaluation using the **MERN** stack:
- **MongoDB Atlas** & **Mongoose** (Database & Modeling)
- **Express.js** (Backend Web Framework)
- **React.js (with Vite)** (Frontend UI)
- **Node.js** (Backend Runtime)
- **JSON Web Tokens (JWT)** & **bcryptjs** (Secure Authentication)

---

## 📁 1. Project Folder Structure

```text
quizmaster/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx           # Responsive college-friendly navigation
│   │   │   └── ProtectedRoute.jsx   # Role-based route guard
│   │   ├── context/
│   │   │   └── AuthContext.jsx      # Global auth state & persistence
│   │   ├── pages/
│   │   │   ├── Home.jsx             # Clean home landing page
│   │   │   ├── Login.jsx            # User login with JWT
│   │   │   ├── Register.jsx         # Teacher/Student registration
│   │   │   ├── TeacherDashboard.jsx # Teacher management dashboard
│   │   │   ├── CreateQuiz.jsx       # 4-option quiz creation form
│   │   │   ├── EditQuiz.jsx         # Edit existing quiz
│   │   │   ├── TeacherResults.jsx   # Student score breakdown
│   │   │   ├── StudentDashboard.jsx # Enter code & view past tests
│   │   │   ├── TakeQuiz.jsx         # Take quiz (secure, no client answers)
│   │   │   └── QuizResult.jsx       # Final score & percentage
│   │   ├── services/
│   │   │   └── api.js               # Centralized Axios service with interceptors
│   │   ├── App.jsx                  # Main routing component
│   │   ├── main.jsx                 # React root render
│   │   └── index.css                # Simple, clean college CSS
│   ├── .env.example                 # Frontend env template
│   ├── .env                         # Frontend local env (VITE_API_URL)
│   ├── index.html                   # HTML entry point
│   ├── package.json                 # Client dependencies & scripts
│   ├── vercel.json                  # SPA routing configuration for Vercel
│   └── vite.config.js               # Vite config with API proxy
├── server/
│   ├── config/
│   │   └── db.js                    # MongoDB Atlas connection
│   ├── middleware/
│   │   └── authMiddleware.js        # JWT protect & role-based authorize
│   ├── models/
│   │   ├── User.js                  # User schema (teacher/student)
│   │   ├── Quiz.js                  # Quiz schema (questions, 4 options)
│   │   └── Result.js                # Result schema (student marks & score)
│   ├── routes/
│   │   ├── authRoutes.js            # /api/auth (register, login, me)
│   │   ├── quizRoutes.js            # /api/quizzes (CRUD & join/submit)
│   │   └── resultRoutes.js          # /api/results (teacher & student views)
│   ├── .env.example                 # Backend env template
│   ├── .env                         # Backend private env
│   ├── package.json                 # Server dependencies & scripts
│   └── server.js                    # Express app entry point
├── .gitignore                       # Excludes node_modules and .env
├── package.json                     # Root helper scripts
└── README.md                        # Complete project documentation
```

---

## 🛠️ 2. How to Install Dependencies

### Option A: Install from the Project Root (Recommended)
From the root directory `D:\QuizMaster`, run:
```bash
npm run install:all
```

### Option B: Install Separately in Each Folder
1. **Backend**:
   ```bash
   cd server
   npm install
   ```
2. **Frontend**:
   ```bash
   cd client
   npm install
   ```

---

## ☁️ 3. How to Configure MongoDB Atlas

1. **Sign Up / Log In**:
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and create a free account.
2. **Create a Free Cluster**:
   - Select the **M0 Free Tier** (Shared), choose a region close to you, and click **Create Deployment**.
3. **Create Database User**:
   - Go to **Security > Database Access** in the left sidebar.
   - Click **Add New Database User**.
   - Set **Authentication Method** to `Password`.
   - Enter a username (e.g. `quizmaster_admin`) and a password (e.g. `MySecurePassword123`).
   - Give the user **Read and write to any database** privilege, then click **Add User**.
4. **Configure Network Access**:
   - Go to **Security > Network Access** in the left sidebar.
   - Click **Add IP Address**.
   - Select **Allow Access From Anywhere (`0.0.0.0/0`)** and click **Confirm**.
5. **Get Connection String**:
   - Go to **Database > Connect**.
   - Choose **Drivers** (Node.js).
   - Copy your connection string:
     ```text
     mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/?retryWrites=true&w=majority
     ```
6. **Insert into `server/.env`**:
   - Open `server/.env` and paste your connection string, replacing `<username>` and `<password>` with your actual database user credentials and adding `/quizmaster`:
     ```env
     MONGODB_URI=mongodb+srv://quizmaster_admin:MySecurePassword123@cluster0.abcde.mongodb.net/quizmaster?retryWrites=true&w=majority
     ```

---

## 🚀 4. Exact Commands to Run Locally

### Start Backend Server (Port 5000)
Open a terminal in `D:\QuizMaster`:
```bash
cd server
npm run dev
```
*The backend server will run at: `http://localhost:5000`*

### Start Frontend Client (Port 5173)
Open a second terminal in `D:\QuizMaster`:
```bash
cd client
npm run dev
```
*The React frontend will run at: `http://localhost:5173`*

---

## 🧪 5. Step-by-Step Testing Guide

Follow these steps to demonstrate every feature for your college project viva:

### Step 1: Register a Teacher Account
1. Open `http://localhost:5173` and click **Register**.
2. Enter:
   - **Username**: `prof_john`
   - **Password**: `password123`
   - **Confirm Password**: `password123`
   - **Role**: Select `Teacher`
3. Click **Register**. You will be redirected to the **Teacher Dashboard**.

### Step 2: Create a Quiz
1. On the Teacher Dashboard, click **+ Create New Quiz**.
2. Enter:
   - **Quiz Title**: `Computer Science Fundamentals`
3. Fill in Question #1:
   - **Question Text**: `What does CPU stand for?`
   - **Option 1**: `Central Processing Unit`
   - **Option 2**: `Central Power Unit`
   - **Option 3**: `Computer Personal Unit`
   - **Option 4**: `Control Processing Utility`
   - **Select Correct Answer**: Choose `Option 1 is Correct`
4. Click **+ Add Question** and fill in Question #2:
   - **Question Text**: `Which protocol is used for secure web browsing?`
   - **Option 1**: `FTP`
   - **Option 2**: `HTTP`
   - **Option 3**: `HTTPS`
   - **Option 4**: `SMTP`
   - **Select Correct Answer**: Choose `Option 3 is Correct`
5. Click **Create Quiz**.
6. Note down the generated **6-character Quiz Code** (e.g. `QZ4892`).
7. Click **Logout**.

### Step 3: Register a Student Account
1. Click **Register**.
2. Enter:
   - **Username**: `student_alex`
   - **Password**: `student123`
   - **Confirm Password**: `student123`
   - **Role**: Select `Student`
3. Click **Register**. You will be redirected to the **Student Dashboard**.

### Step 4: Join and Submit the Quiz
1. In the **Join an Online Quiz** box, enter the teacher's **Quiz Code** (e.g. `QZ4892`).
2. Click **Join Quiz**.
3. Notice that all questions and options are loaded, but **correct answers are completely hidden**.
4. Select your answers for each question.
5. Click **Submit Quiz**.
6. The test is graded on the backend, and you will see your **Score** (e.g., `2 / 2`), **Percentage** (`100%`), and status (`Passed`).

### Step 5: Verify Duplicate Submission Prevention
1. Go back to the Student Dashboard.
2. Enter the same Quiz Code (`QZ4892`) and click **Join Quiz**.
3. The platform displays: *"You have already submitted this quiz! Duplicate attempts are not allowed."*

### Step 6: View Results as Teacher
1. Click **Logout**.
2. Log in as `prof_john`.
3. Click **View Student Results**.
4. You will see `student_alex`, the quiz title, score (`2`), total marks (`2`), and submission date.

---

## 🌐 6. Deployment Guide

### A. Deploy Backend on Render
1. Push your repository to GitHub.
2. Log in to [Render](https://render.com) and click **New + > Web Service**.
3. Connect your GitHub repository.
4. Set the following settings:
   - **Root Directory**: `server`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
5. In the **Environment Variables** tab, add:
   - `NODE_ENV`: `production`
   - `PORT`: `5000`
   - `MONGODB_URI`: *Your MongoDB Atlas connection string*
   - `JWT_SECRET`: *A secure random string (e.g. `render_quizmaster_jwt_secret_982`)*
   - `CLIENT_URL`: *Your Vercel frontend URL (e.g. `https://quizmaster.vercel.app`)*
6. Click **Deploy Web Service**.
7. Copy the backend service URL (e.g. `https://quizmaster-api.onrender.com`).

### B. Deploy Frontend on Vercel
1. Log in to [Vercel](https://vercel.com) and click **Add New > Project**.
2. Import your GitHub repository.
3. Configure project settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `client`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. In the **Environment Variables** section, add:
   - `VITE_API_URL`: *Your Render backend URL (e.g. `https://quizmaster-api.onrender.com`)*
5. Click **Deploy**.
6. Vercel provides a live URL for your application (e.g. `https://quizmaster.vercel.app`).
7. Update `CLIENT_URL` in Render environment variables with this Vercel domain to configure CORS properly.

---

## 🔒 7. Security Best Practices Implemented

- **Password Hashing**: Passwords are never stored in plain text; `bcryptjs` with 10 salt rounds is used.
- **Role-Based Authorization**: `protect` and `authorize` middlewares prevent students from calling teacher endpoints.
- **Backend-Only Grading**: Correct answers are stripped from question objects before sending them to students.
- **Duplicate Prevention**: Both database-level indexing and route-level checks prevent re-taking the same quiz.
- **Zero Secrets in Frontend**: Database credentials and JWT secrets exist only in `server/.env` and are strictly excluded from version control via `.gitignore`.
