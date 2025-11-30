import React, { useState, createContext, useContext } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
  Outlet,
  useNavigate,
  useLocation,
  useParams
} from "react-router-dom";

import "./App.css";

// --- 1. CONTEXT (Authentication State) ---
const AuthContext = createContext(null);

// --- 2. MOCK DATA (Consolidated) ---

const MOCK_COURSES = [
  {
    id: "101",
    title: "Web Development Basics",
    instructor: "Dr. Smith",
    progress: 40,
    modules: 4
  },
  {
    id: "205",
    title: "Advanced Python Programming",
    instructor: "Prof. Jones",
    progress: 15,
    modules: 6
  },
  {
    id: "310",
    title: "Digital Marketing Fundamentals",
    instructor: "Ms. Lee",
    progress: 85,
    modules: 5
  }
];

// Course content with video URLs
const MOCK_COURSE_CONTENT = {
  "101": {
    title: "Web Development Basics",
    content: [
      {
        type: "video",
        id: "v1",
        title: "Module 1: HTML Fundamentals",
        videoUrl: "https://www.youtube.com/embed/qz0aGYrrlhU"
      },
      {
        type: "assignment",
        id: "a1",
        title: "Assignment: Build a Static Page",
        status: "Pending"
      },
      {
        type: "video",
        id: "v2",
        title: "Module 2: CSS Styling and Layout",
        videoUrl: "https://www.youtube.com/embed/1Rs2ND1ryYc"
      },
      {
        type: "test",
        id: "t1",
        title: "Quiz: HTML & CSS Basics",
        status: "Due Tomorrow"
      }
    ]
  },
  "205": {
    title: "Advanced Python Programming",
    content: [
      {
        type: "video",
        id: "v1",
        title: "Module 1: Python Basics Refresher",
        videoUrl: "https://www.youtube.com/embed/rfscVS0vtbw"
      },
      {
        type: "assignment",
        id: "a1",
        title: "Assignment: Build a CLI Calculator",
        status: "Pending"
      },
      {
        type: "video",
        id: "v2",
        title: "Module 2: Object-Oriented Programming in Python",
        videoUrl: "https://www.youtube.com/embed/JeznW_7DlB0"
      },
      {
        type: "test",
        id: "t1",
        title: "Quiz: Python OOP & Functions",
        status: "Upcoming"
      }
    ]
  },
  "310": {
    title: "Digital Marketing Fundamentals",
    content: [
      {
        type: "video",
        id: "v1",
        title: "Module 1: Introduction to Digital Marketing",
        videoUrl: "https://www.youtube.com/embed/nJq3q0r5hf8"
      },
      {
        type: "assignment",
        id: "a1",
        title: "Assignment: Create a Social Media Campaign Plan",
        status: "Submitted"
      },
      {
        type: "video",
        id: "v2",
        title: "Module 2: SEO & Content Strategy",
        videoUrl: "https://www.youtube.com/embed/guvsH5OFizE"
      },
      {
        type: "test",
        id: "t1",
        title: "Quiz: SEO & Social Media",
        status: "Due Next Week"
      }
    ]
  }
};

const MOCK_DASHBOARD_DATA = {
  totalCourses: 3,
  pendingAssignments: 2,
  upcomingTests: 1,
  recentActivity: [
    {
      type: "Assignment",
      title: "Build a Static Page",
      date: "Oct 30",
      status: "Due"
    },
    {
      type: "Video",
      title: "CSS Styling and Layout",
      date: "Oct 25",
      status: "Completed"
    },
    {
      type: "Test",
      title: "Python Basics Quiz",
      date: "Nov 5",
      status: "Upcoming"
    }
  ]
};

const MOCK_ASSIGNMENTS = [
  {
    id: 1,
    title: "Build a Static Page",
    course: "Web Development Basics",
    dueDate: "Oct 30, 2025",
    status: "Pending",
    score: null
  },
  {
    id: 2,
    title: "Python Loop Exercise",
    course: "Advanced Python Programming",
    dueDate: "Oct 20, 2025",
    status: "Graded",
    score: 92
  },
  {
    id: 3,
    title: "Digital Ad Campaign Draft",
    course: "Digital Marketing Fundamentals",
    dueDate: "Nov 15, 2025",
    status: "Submitted",
    score: null
  }
];

// NOTE: tests now also support an optional accessPassword (set by admin)
const MOCK_TESTS = [
  {
    id: 101,
    title: "HTML & CSS Basics Quiz",
    course: "Web Development Basics",
    date: "Nov 5, 2025",
    status: "Upcoming",
    duration: "30 min",
    accessPassword: "" // admin can set
  },
  {
    id: 102,
    title: "Python Fundamentals Midterm",
    course: "Advanced Python Programming",
    date: "Oct 15, 2025",
    status: "Completed",
    score: 88,
    duration: "60 min",
    accessPassword: ""
  }
];

// Small summary used on the Admin Dashboard
const ADMIN_OVERVIEW = {
  totalAssignments: MOCK_ASSIGNMENTS.length,
  upcomingTests: MOCK_TESTS.filter((t) => t.status === "Upcoming").length
};

// Extended ticket mock with details
const MOCK_TICKETS = [
  {
    id: 201,
    subject: "Issue with Module 2 Video",
    status: "Open",
    date: "Oct 27, 2025",
    category: "Technical Issue",
    priority: "High",
    description: "The video in Module 2 stops loading around the 3-minute mark."
  },
  {
    id: 202,
    subject: "Question about Assignment 3",
    status: "Closed",
    date: "Oct 20, 2025",
    category: "Assignment / Test",
    priority: "Medium",
    description:
      "I was unsure about the submission format for Assignment 3 and needed clarification."
  }
];

const MOCK_SINGLE_ASSIGNMENT = {
  title: "Build a Static Page",
  course: "Web Development Basics",
  dueDate: "Oct 30, 2025",
  instructions:
    "Create a simple one-page website using only HTML and CSS. The page must include a header, a navigation bar, an image, and a footer. Zip all files (index.html, style.css) and submit below.",
  maxScore: 100,
  submissionStatus: "Pending", // 'Pending', 'Submitted', or 'Graded'
  submittedFile: null
};

const MOCK_TEST_QUESTIONS = [
  {
    id: 1,
    text: "What does HTML stand for?",
    type: "multiple-choice",
    options: [
      "HyperText Markup Language",
      "High-Tech Modern Language",
      "Hyperlink and Text Management"
    ],
    answer: null
  },
  {
    id: 2,
    text: "Which CSS property is used to change the text color of an element?",
    type: "fill-in",
    answer: null
  },
  {
    id: 3,
    text: "The use of flexbox is primarily for creating complex 3D animations.",
    type: "true-false",
    answer: null
  }
];

// --- small shared hooks for assignments & tests data (used by student/instructor/admin) ---

const useAssignmentsData = () => {
  const [assignments, setAssignments] = useState(() => {
    const saved = localStorage.getItem("assignments");
    return saved ? JSON.parse(saved) : MOCK_ASSIGNMENTS;
  });

  const updateAssignments = (next) => {
    setAssignments(next);
    localStorage.setItem("assignments", JSON.stringify(next));
  };

  return { assignments, updateAssignments };
};

const useTestsData = () => {
  const [tests, setTests] = useState(() => {
    const saved = localStorage.getItem("tests");
    return saved ? JSON.parse(saved) : MOCK_TESTS;
  });

  const updateTests = (next) => {
    setTests(next);
    localStorage.setItem("tests", JSON.stringify(next));
  };

  return { tests, updateTests };
};

// --- 3. LAYOUT & AUTH COMPONENTS ---

const DashboardLayout = ({ role }) => {
  const { logout, userName } = useContext(AuthContext);
  const navigate = useNavigate();

  const displayName = userName || "My Profile";
  const initial = (userName || role || "?").charAt(0).toUpperCase();

  const handleProfileClick = () => {
    navigate(`/${role}/profile`);
  };

  return (
    <div className="app-layout">
      <header className="app-header">
        <h1>LMS - {role.toUpperCase()} Portal</h1>

        <div className="header-right">
          <button
            className="profile-pill"
            type="button"
            onClick={handleProfileClick}
          >
            <span className="profile-avatar">{initial}</span>
            <span className="profile-name">{displayName}</span>
          </button>

          <button onClick={logout} className="logout-button">
            Logout
          </button>
        </div>
      </header>

      <div className="app-content-wrapper">
        <Sidebar role={role} />
        <main className="app-main">
          <Outlet />
        </main>
      </div>
      <footer className="app-footer">© 2025 LMS Platform | Role: {role}</footer>
    </div>
  );
};

const ProtectedRoute = ({ allowedRoles }) => {
  const { role } = useContext(AuthContext);

  if (!role) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    return <div className="unauthorized">Unauthorized Access!</div>;
  }

  return <DashboardLayout role={role} />;
};

// --- 4. LOGIN, REGISTER & PASSWORD RECOVERY COMPONENTS ---

const LoginPage = () => {
  const { login } = useContext(AuthContext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedRole, setSelectedRole] = useState("student");
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    if (!email || !password) return;
    login(selectedRole, email);
    navigate(`/${selectedRole}`, { replace: true });
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>LMS Login</h2>
        <form onSubmit={handleLogin}>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="input-field"
          >
            <option value="student">Student</option>
            <option value="instructor">Instructor</option>
            <option value="admin">Admin</option>
          </select>
          <input
            type="email"
            placeholder="Email (e.g., student@lms.com)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-field"
            required
          />
          <button type="submit" className="login-button">
            Login
          </button>
        </form>

        <div className="forgot-password-link-container">
          <Link to="/forgot-password" className="forgot-password-link">
            Forgot Password?
          </Link>
        </div>

        <div className="register-link-container">
          <span>Don't have an account? </span>
          <Link to="/register" className="register-link">
            Create one
          </Link>
        </div>
      </div>
    </div>
  );
};

const RegisterPage = () => {
  const navigate = useNavigate();
  const [role, setRole] = useState("student");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleRegister = (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    alert(
      `Account created for ${name} (${role}) with email ${email}. (Mock registration)`
    );
    navigate("/login");
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Create Account</h2>
        <form onSubmit={handleRegister}>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="input-field"
          >
            <option value="student">Student</option>
            <option value="instructor">Instructor</option>
            <option value="admin">Admin</option>
          </select>

          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-field"
            required
          />

          <input
            type="email"
            placeholder="Email (e.g., student@lms.com)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-field"
            required
          />

          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="input-field"
            required
          />

          <button type="submit" className="login-button">
            Register
          </button>
        </form>

        <div className="return-link-container">
          <span>Already have an account? </span>
          <Link to="/login" className="return-link">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
};

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Password reset link mocked to be sent to ${email}.`);
    navigate("/login");
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Reset Password</h2>
        <p className="forgot-text">
          Enter your email to receive a password reset link.
        </p>
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Registered Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
            required
          />
          <button type="submit" className="login-button">
            Send Reset Link
          </button>
        </form>
        <div className="return-link-container">
          <Link to="/login" className="return-link">
            ← Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

// --- 5. SIDEBAR NAVIGATION ---

const Sidebar = ({ role }) => {
  const getNavLinks = (roleName) => {
    switch (roleName) {
      case "student":
        return [
          { name: "Dashboard", path: "" },
          { name: "My Courses", path: "courses" },
          { name: "Assignments", path: "assignments" },
          { name: "Tests & Quizzes", path: "tests" },
          { name: "Support Tickets", path: "tickets" }
        ];
      case "instructor":
        return [
          { name: "Dashboard", path: "" },
          { name: "Manage Courses", path: "manage-courses" },
          { name: "Grade Assignments", path: "grading" },
          { name: "View Tickets", path: "tickets" }
        ];
      case "admin":
        return [
          { name: "Dashboard", path: "" },
          { name: "User Assignments", path: "users" },
          { name: "System Settings", path: "settings" }
        ];
      default:
        return [];
    }
  };

  const location = useLocation();
  const links = getNavLinks(role);

  return (
    <nav className="app-sidebar">
      <h3>{role.toUpperCase()} Menu</h3>
      <ul>
        {links.map((link) => {
          const isActive =
            link.path === ""
              ? location.pathname === `/${role}`
              : location.pathname.endsWith(`/${link.path}`);

          return (
            <li key={link.name}>
              <Link to={link.path} className={isActive ? "active" : ""}>
                {link.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

// --- 6. HELPER COMPONENTS ---

const DashboardCard = ({ title, value, icon, linkTo, color }) => (
  <Link
    to={linkTo}
    className="dashboard-kpi-card"
    style={{ borderLeftColor: color }}
  >
    <span className="kpi-icon" style={{ backgroundColor: color }}>
      {icon}
    </span>
    <div className="kpi-details">
      <p className="kpi-title">{title}</p>
      <span className="kpi-value">{value}</span>
    </div>
  </Link>
);

// --- 7. PAGE COMPONENTS ---

// Student Dashboard
const StudentDashboard = () => (
  <div className="dashboard-content">
    <h3>Welcome Back! 👋</h3>
    <p className="dashboard-greeting">
      You have <strong>{MOCK_DASHBOARD_DATA.pendingAssignments} tasks</strong>{" "}
      and <strong>{MOCK_DASHBOARD_DATA.upcomingTests} upcoming exam</strong>.
      Let's get learning!
    </p>

    <div className="kpi-cards-container">
      <DashboardCard
        title="Courses Enrolled"
        value={MOCK_DASHBOARD_DATA.totalCourses}
        icon="📚"
        linkTo="/student/courses"
        color="#4f46e5"
      />
      <DashboardCard
        title="Pending Assignments"
        value={MOCK_DASHBOARD_DATA.pendingAssignments}
        icon="📝"
        linkTo="/student/assignments"
        color="#f97316"
      />
      <DashboardCard
        title="Upcoming Tests"
        value={MOCK_DASHBOARD_DATA.upcomingTests}
        icon="⏰"
        linkTo="/student/tests"
        color="#ef4444"
      />
    </div>

    <h4 className="section-title">Recent Activity & Deadlines</h4>
    <div className="activity-list-container">
      {MOCK_DASHBOARD_DATA.recentActivity.map((activity, index) => (
        <div
          key={index}
          className={`activity-item activity-item-${activity.status
            .toLowerCase()
            .replace(" ", "-")}`}
        >
          <div className="activity-details">
            <p className="activity-title">{activity.title}</p>
            <span className="activity-type">{activity.type}</span>
          </div>
          <div className="activity-meta">
            <span className="activity-date">{activity.date}</span>
            <span className="activity-status">{activity.status}</span>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const InstructorDashboard = () => (
  <div className="dashboard-content">
    <h3>Hello, Instructor! 🧑‍🏫</h3>
    <p>Manage courses, grade submissions, and respond to student tickets.</p>
  </div>
);

const AdminDashboard = () => (
  <div className="dashboard-content">
    <h3>Hello, Administrator! ⚙</h3>
    <p className="dashboard-greeting">
      Use the admin tools below to monitor user assignments and control tests &
      quizzes for the entire LMS.
    </p>

    <div className="kpi-cards-container">
      <DashboardCard
        title="User Assignments"
        value={`${ADMIN_OVERVIEW.totalAssignments} items`}
        icon="🧑‍🎓"
        linkTo="/admin/users"
        color="#22c55e"
      />
      <DashboardCard
        title="Tests & Quizzes Settings"
        value={`${ADMIN_OVERVIEW.upcomingTests} upcoming`}
        icon="🧪"
        linkTo="/admin/settings"
        color="#0ea5e9"
      />
      <DashboardCard
        title="LMS Overview"
        value="Admin Controls"
        icon="📊"
        linkTo="/admin/profile"
        color="#6366f1"
      />
    </div>
  </div>
);

// Courses
const CoursesPage = () => (
  <div className="page-content">
    <h3>📚 My Enrolled Courses</h3>
    <p>Your learning journey starts here. Click a course to view modules.</p>

    <div className="course-list-container">
      {MOCK_COURSES.map((course) => (
        <div key={course.id} className="course-card">
          <h4>{course.title}</h4>
          <p>Instructor: {course.instructor}</p>
          <div className="progress-bar-container">
            <div
              className="progress-bar-fill"
              style={{ width: `${course.progress}%` }}
            />
          </div>
          <span>Progress: {course.progress}%</span>
          <Link
            to={`/student/courses/${course.id}`}
            className="view-course-button"
          >
            View Course
          </Link>
        </div>
      ))}
    </div>
  </div>
);

// Course Detail
const CourseDetailPage = () => {
  const { courseId } = useParams();
  const courseData =
    MOCK_COURSE_CONTENT[courseId] || { title: "Course Not Found", content: [] };
  const navigate = useNavigate();

  return (
    <div className="page-content">
      <button onClick={() => navigate(-1)} className="back-button">
        ← Back to All Courses
      </button>
      <h3 style={{ marginTop: "15px" }}>
        📖 {courseData.title} ({courseId})
      </h3>

      <div className="image-placeholder">
        [Placeholder: Replace this with your actual Course Banner Image]
      </div>

      <p>Here is your structured course content:</p>

      <div className="module-list">
        {courseData.content.map((item, index) => (
          <div key={item.id} className={`module-item module-item-${item.type}`}>
            <span>{index + 1}.</span>
            <span className="module-type-tag">{item.type.toUpperCase()}</span>
            <span className="module-title">{item.title}</span>
            {item.status && (
              <span className="module-status">({item.status})</span>
            )}

            <Link
              to={item.type === "video" ? `videos/${item.id}` : `#${item.id}`}
              className="module-action-link"
            >
              {item.type === "video" ? "Watch" : "Start"}
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

// Video Player Page
const VideoPlayerPage = () => {
  const { courseId, videoId } = useParams();
  const navigate = useNavigate();

  const courseData = MOCK_COURSE_CONTENT[courseId];
  const videoItem = courseData?.content.find(
    (item) => item.type === "video" && item.id === videoId
  );

  if (!videoItem) {
    return (
      <div className="page-content">
        <button onClick={() => navigate(-1)} className="back-button">
          ← Back
        </button>
        <h3 style={{ marginTop: "15px" }}>Video Not Found</h3>
        <p>We couldn't find this video in the course content.</p>
      </div>
    );
  }

  const isYouTube =
    videoItem.videoUrl.includes("youtube.com") ||
    videoItem.videoUrl.includes("youtu.be");

  return (
    <div className="page-content">
      <button onClick={() => navigate(-1)} className="back-button">
        ← Back to Course
      </button>
      <h3 style={{ marginTop: "15px" }}>{videoItem.title}</h3>
      <p style={{ marginBottom: "15px" }}>
        Course ID: <strong>{courseId}</strong> | Video ID:{" "}
        <strong>{videoId}</strong>
      </p>

      <div className="video-wrapper">
        {isYouTube ? (
          <iframe
            src={videoItem.videoUrl}
            title={videoItem.title}
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{ width: "100%", height: "480px", borderRadius: "12px" }}
          />
        ) : (
          <video
            key={videoItem.videoUrl}
            controls
            style={{ width: "100%", borderRadius: "12px" }}
          >
            <source src={videoItem.videoUrl} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        )}
      </div>
    </div>
  );
};

// --- STUDENT ASSIGNMENTS (list – uses shared data) ---

const AssignmentsPage = () => {
  const { assignments } = useAssignmentsData();

  return (
    <div className="page-content">
      <h3>📝 Assignments</h3>
      <p>View the status of your assignments and submit work.</p>

      <div className="feature-list-container">
        {assignments.map((assignment) => (
          <div key={assignment.id} className="feature-item">
            <div className="item-details">
              <h4>{assignment.title}</h4>
              <p className="item-meta">
                Course: {assignment.course} | Due: {assignment.dueDate}
              </p>
            </div>
            <div className="item-status-action">
              <span
                className={`status-tag status-${assignment.status.toLowerCase()}`}
              >
                {assignment.score != null
                  ? `Score: ${assignment.score}`
                  : assignment.status}
              </span>
              <Link
                to={`/student/assignments/${assignment.id}`}
                className={`action-button action-${assignment.status.toLowerCase()}`}
              >
                {assignment.status === "Pending" ? "Submit Work" : "View Details"}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- INSTRUCTOR ASSIGNMENTS (Grade Assignments) ---

const InstructorAssignmentsPage = () => {
  const { assignments } = useAssignmentsData();

  return (
    <div className="page-content">
      <h3>📝 Grade Assignments</h3>
      <p>Review student submissions and assign marks.</p>

      <div className="feature-list-container">
        {assignments.map((assignment) => (
          <div key={assignment.id} className="feature-item">
            <div className="item-details">
              <h4>{assignment.title}</h4>
              <p className="item-meta">
                Course: {assignment.course} | Due: {assignment.dueDate}
              </p>
            </div>
            <div className="item-status-action">
              <span
                className={`status-tag status-${assignment.status.toLowerCase()}`}
              >
                {assignment.score != null
                  ? `Score: ${assignment.score}`
                  : assignment.status}
              </span>
              <Link
                to={`/instructor/grading/${assignment.id}`}
                className="action-button action-view"
              >
                {assignment.score != null ? "Edit Grade" : "Grade Now"}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Assignment grading detail (for instructor)
const AssignmentGradingPage = () => {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const { assignments, updateAssignments } = useAssignmentsData();

  const idx = assignments.findIndex(
    (a) => a.id.toString() === assignmentId.toString()
  );
  const assignment = assignments[idx];

  const [scoreInput, setScoreInput] = useState(
    assignment && assignment.score != null ? assignment.score : ""
  );
  const [status, setStatus] = useState(assignment ? assignment.status : "Graded");
  const [feedback, setFeedback] = useState("");

  if (!assignment) {
    return (
      <div className="page-content">
        <button className="back-button" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <h3 style={{ marginTop: "15px" }}>Assignment Not Found</h3>
      </div>
    );
  }

  const handleSaveGrade = (e) => {
    e.preventDefault();
    const numericScore =
      scoreInput === "" ? null : Math.max(0, Math.min(100, Number(scoreInput)));

    const updated = [...assignments];
    updated[idx] = {
      ...assignment,
      score: numericScore,
      status: status || "Graded",
      feedback: feedback || assignment.feedback
    };

    updateAssignments(updated);
    alert("Grade saved successfully!");
  };

  return (
    <div className="page-content">
      <button
        className="back-button"
        onClick={() => navigate("/instructor/grading")}
      >
        ← Back to Grade Assignments
      </button>

      <h3 style={{ marginTop: "15px" }}>Grade: {assignment.title}</h3>
      <p className="item-meta">
        Course: {assignment.course} | Due: {assignment.dueDate}
      </p>

      <form className="ticket-form" onSubmit={handleSaveGrade}>
        <div className="form-group">
          <label>Score (0 - 100)</label>
          <input
            type="number"
            min="0"
            max="100"
            value={scoreInput}
            onChange={(e) => setScoreInput(e.target.value)}
            placeholder="Enter marks"
          />
        </div>

        <div className="form-group">
          <label>Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>Pending</option>
            <option>Submitted</option>
            <option>Graded</option>
          </select>
        </div>

        <div className="form-group">
          <label>Feedback (optional)</label>
          <textarea
            rows="4"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Write feedback for the student..."
          />
        </div>

        <button type="submit" className="submission-button">
          Save Grade
        </button>
      </form>
    </div>
  );
};

// Assignment Detail (student)
const AssignmentDetailPage = () => {
  const navigate = useNavigate();
  const [submission, setSubmission] = useState(
    MOCK_SINGLE_ASSIGNMENT.submissionStatus
  );
  const [file, setFile] = useState(null);

  const handleFileUpload = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (file) {
      setSubmission("Submitted");
      alert(`File "${file.name}" submitted successfully!`);
    } else {
      alert("Please select a file to submit.");
    }
  };

  return (
    <div className="page-content">
      <button
        onClick={() => navigate("/student/assignments")}
        className="back-button"
      >
        ← Back to Assignments List
      </button>
      <h3 style={{ marginTop: "15px" }}>{MOCK_SINGLE_ASSIGNMENT.title}</h3>

      <div className="assignment-details-grid">
        <div className="detail-item">
          <strong>Course:</strong>{" "}
          <span>{MOCK_SINGLE_ASSIGNMENT.course}</span>
        </div>
        <div className="detail-item">
          <strong>Due Date:</strong>{" "}
          <span>{MOCK_SINGLE_ASSIGNMENT.dueDate}</span>
        </div>
        <div className="detail-item">
          <strong>Max Score:</strong>{" "}
          <span>{MOCK_SINGLE_ASSIGNMENT.maxScore} points</span>
        </div>
        <div className="detail-item">
          <strong>Your Status:</strong>{" "}
          <span className={`status-tag status-${submission.toLowerCase()}`}>
            {submission}
          </span>
        </div>
      </div>

      <div className="assignment-instructions">
        <h4>Instructions</h4>
        <p>{MOCK_SINGLE_ASSIGNMENT.instructions}</p>
      </div>

      {submission === "Pending" && (
        <div className="submission-box">
          <h4>Submit Your Work</h4>
          <form onSubmit={handleSubmit}>
            <input
              type="file"
              onChange={handleFileUpload}
              className="file-input"
              required
            />
            <button
              type="submit"
              className="submission-button"
              disabled={!file}
            >
              {file ? `Submit: ${file.name}` : "Select File"}
            </button>
          </form>
        </div>
      )}

      {(submission === "Submitted" || submission === "Graded") && (
        <div className="submission-review">
          <h4>Submission History</h4>
          <p>Your work was successfully submitted. Thank you!</p>
        </div>
      )}
    </div>
  );
};

// --- TESTS (student) with password gate ---

const TestsPage = () => {
  const navigate = useNavigate();
  const { tests } = useTestsData();

  const [activeTestId, setActiveTestId] = useState(null);
  const [passwordInput, setPasswordInput] = useState("");
  const [error, setError] = useState("");

  const handleStartClick = (id) => {
    setActiveTestId(id);
    setPasswordInput("");
    setError("");
  };

  const handleConfirmPassword = () => {
    const test = tests.find((t) => t.id === activeTestId);
    if (!test) return;

    // If no password set OR password matches → allow test
    if (!test.accessPassword || test.accessPassword === passwordInput) {
      navigate(`/student/tests/${test.id}`);
    } else {
      setError("Incorrect password. Please try again.");
    }
  };

  const handleCancelPassword = () => {
    setActiveTestId(null);
    setPasswordInput("");
    setError("");
  };

  return (
    <div className="page-content">
      <h3>✅ Tests & Quizzes</h3>
      <p>Prepare for upcoming exams or review scores from past assessments.</p>

      <div className="feature-list-container">
        {tests.map((test) => {
          const isUpcoming = test.status === "Upcoming";
          const isActive = activeTestId === test.id;

          return (
            <div key={test.id} className="feature-item">
              <div className="item-details">
                <h4>{test.title}</h4>
                <p className="item-meta">
                  Course: {test.course} | Duration: {test.duration}
                </p>
              </div>
              <div className="item-status-action">
                <span
                  className={`status-tag status-${test.status.toLowerCase()}`}
                >
                  {test.score ? `Score: ${test.score}` : test.status}
                </span>

                {/* For completed tests → Review only */}
                {!isUpcoming ? (
                  <button
                    className={`action-button action-${test.status.toLowerCase()}`}
                    style={{ pointerEvents: "none", opacity: 0.7 }}
                  >
                    Review
                  </button>
                ) : (
                  <>
                    {!isActive && (
                      <button
                        className={`action-button action-${test.status.toLowerCase()}`}
                        onClick={() => handleStartClick(test.id)}
                      >
                        Start Test
                      </button>
                    )}

                    {isActive && (
                      <div className="password-panel">
                        <input
                          type="password"
                          value={passwordInput}
                          onChange={(e) => setPasswordInput(e.target.value)}
                          placeholder={
                            test.accessPassword
                              ? "Enter quiz password"
                              : "No password set (press Start)"
                          }
                          className="input-field"
                        />
                        <div className="password-buttons">
                          <button
                            className="nav-button submit-button"
                            type="button"
                            onClick={handleConfirmPassword}
                          >
                            Start
                          </button>
                          <button
                            className="nav-button prev-button"
                            type="button"
                            onClick={handleCancelPassword}
                          >
                            Cancel
                          </button>
                        </div>
                        {error && (
                          <p className="error-text" style={{ marginTop: 4 }}>
                            {error}
                          </p>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Test Taking
const TestTakingPage = () => {
  const { testId } = useParams();
  const navigate = useNavigate();
  const { tests } = useTestsData();

  const test = tests.find((t) => t.id.toString() === (testId || "").toString());

  const [answers, setAnswers] = useState(
    MOCK_TEST_QUESTIONS.map((q) => ({
      id: q.id,
      type: q.type,
      value: q.answer
    }))
  );
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const activeQuestion = MOCK_TEST_QUESTIONS[activeQuestionIndex];
  const totalQuestions = MOCK_TEST_QUESTIONS.length;

  const handleAnswerChange = (e) => {
    const newAnswers = [...answers];
    newAnswers[activeQuestionIndex].value = e.target.value;
    setAnswers(newAnswers);
  };

  const handleNavigation = (index) => {
    if (index >= 0 && index < totalQuestions) {
      setActiveQuestionIndex(index);
    }
  };

  const handleSubmitTest = () => {
    if (
      window.confirm(
        "Are you sure you want to submit your test? This action cannot be undone."
      )
    ) {
      alert("Test submitted successfully! Results will be available soon.");
      navigate("/student/tests", { replace: true });
    }
  };

  const renderQuestionInput = (question) => {
    const currentValue = answers[activeQuestionIndex].value || "";
    switch (question.type) {
      case "multiple-choice":
        return (
          <div className="question-options">
            {question.options.map((option, index) => (
              <label key={index} className="option-label">
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  value={option}
                  checked={currentValue === option}
                  onChange={handleAnswerChange}
                />
                {option}
              </label>
            ))}
          </div>
        );
      case "fill-in":
        return (
          <input
            type="text"
            value={currentValue}
            onChange={handleAnswerChange}
            placeholder="Type your answer here..."
            className="fill-in-input"
          />
        );
      case "true-false":
        return (
          <div className="question-options">
            <label className="option-label">
              <input
                type="radio"
                name={`question-${question.id}`}
                value="True"
                checked={currentValue === "True"}
                onChange={handleAnswerChange}
              />
              True
            </label>
            <label className="option-label">
              <input
                type="radio"
                name={`question-${question.id}`}
                value="False"
                checked={currentValue === "False"}
                onChange={handleAnswerChange}
              />
              False
            </label>
          </div>
        );
      default:
        return <p>Unsupported question type.</p>;
    }
  };

  return (
    <div className="test-interface">
      <div className="test-header">
        <h3>{test ? `Quiz: ${test.title}` : "Quiz"}</h3>
        <div className="timer-display">⏰ Time Remaining: *28:45* (Mock Timer)</div>
      </div>

      <div className="question-content-area">
        <div className="question-navigation-panel">
          <h4>Questions</h4>
          <div className="question-pills">
            {MOCK_TEST_QUESTIONS.map((q, index) => (
              <button
                key={q.id}
                className={`question-pill ${
                  index === activeQuestionIndex ? "active" : ""
                } ${answers[index].value ? "answered" : ""}`}
                onClick={() => handleNavigation(index)}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>

        <div className="question-card">
          <p className="question-number">
            Question {activeQuestionIndex + 1} of {totalQuestions}
          </p>
          <h4 className="question-text">{activeQuestion.text}</h4>

          <div className="question-input-area">
            {renderQuestionInput(activeQuestion)}
          </div>

          <div className="question-controls">
            <button
              onClick={() => handleNavigation(activeQuestionIndex - 1)}
              disabled={activeQuestionIndex === 0}
              className="nav-button prev-button"
            >
              ← Previous
            </button>
            {activeQuestionIndex < totalQuestions - 1 ? (
              <button
                onClick={() => handleNavigation(activeQuestionIndex + 1)}
                className="nav-button next-button"
              >
                Next →
              </button>
            ) : (
              <button
                onClick={handleSubmitTest}
                className="nav-button submit-button"
              >
                Submit Test
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- STUDENT TICKETS (raise tickets + list + summary) ---

const StudentTicketsPage = () => {
  const [tickets, setTickets] = useState(() => {
    const saved = localStorage.getItem("tickets");
    return saved ? JSON.parse(saved) : MOCK_TICKETS;
  });

  const [showForm, setShowForm] = useState(false);
  const [submittedTicket, setSubmittedTicket] = useState(null);
  const [formData, setFormData] = useState({
    subject: "",
    category: "Technical Issue",
    priority: "Medium",
    description: ""
  });

  const handleNewTicketClick = () => {
    setShowForm(true);
    setSubmittedTicket(null);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();

    const nextId = tickets.length > 0 ? tickets[tickets.length - 1].id + 1 : 201;

    const today = new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric"
    });

    const newTicket = {
      id: nextId,
      subject: formData.subject,
      category: formData.category,
      priority: formData.priority,
      description: formData.description,
      status: "Open",
      date: today
    };

    const updated = [...tickets, newTicket];
    setTickets(updated);
    localStorage.setItem("tickets", JSON.stringify(updated));

    setSubmittedTicket(newTicket);
    setShowForm(false);

    setFormData({
      subject: "",
      category: "Technical Issue",
      priority: "Medium",
      description: ""
    });
  };

  const handleBackToList = () => {
    setSubmittedTicket(null);
    setShowForm(false);
  };

  return (
    <div className="page-content">
      <h3>💬 Support Tickets</h3>
      <p>Need help? Submit a new ticket or check your existing requests.</p>

      {!showForm && !submittedTicket && (
        <button className="new-ticket-button" onClick={handleNewTicketClick}>
          + New Support Ticket
        </button>
      )}

      {showForm && !submittedTicket && (
        <form className="ticket-form" onSubmit={handleFormSubmit}>
          <div className="form-group">
            <label>Ticket Subject</label>
            <input
              name="subject"
              value={formData.subject}
              onChange={handleFormChange}
              placeholder="e.g. Video not loading in Module 2"
              required
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleFormChange}
            >
              <option>Technical Issue</option>
              <option>Assignment / Test</option>
              <option>Course Content</option>
              <option>Account / Login</option>
              <option>Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Priority</label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleFormChange}
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              rows="4"
              value={formData.description}
              onChange={handleFormChange}
              placeholder="Explain your issue in detail..."
              required
            />
          </div>

          <button type="submit" className="submission-button">
            Submit Ticket
          </button>
        </form>
      )}

      {submittedTicket && (
        <div className="success-message-box">
          <h4 className="success-header">Ticket Submitted!</h4>
          <div className="ticket-summary">
            <p>
              <strong>Ticket ID:</strong> #{submittedTicket.id}
            </p>
            <p>
              <strong>Subject:</strong> {submittedTicket.subject}
            </p>
            <p>
              <strong>Category:</strong> {submittedTicket.category}
            </p>
            <p>
              <strong>Priority:</strong> {submittedTicket.priority}
            </p>
          </div>
          <button className="view-course-button" onClick={handleBackToList}>
            ← Back to Tickets List
          </button>
        </div>
      )}

      {!showForm && !submittedTicket && (
        <div className="feature-list-container" style={{ marginTop: "20px" }}>
          {tickets.map((ticket) => (
            <div key={ticket.id} className="feature-item">
              <div className="item-details">
                <h4>
                  Ticket #{ticket.id}: {ticket.subject}
                </h4>
                <p className="item-meta">Opened: {ticket.date}</p>
              </div>
              <div className="item-status-action">
                <span
                  className={`status-tag status-${ticket.status.toLowerCase()}`}
                >
                  {ticket.status}
                </span>
                <Link
                  to={`/student/tickets/${ticket.id}`}
                  className="action-button action-view"
                >
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// --- INSTRUCTOR TICKETS (view only, to observe student issues) ---

const InstructorTicketsPage = () => {
  const [tickets] = useState(() => {
    const saved = localStorage.getItem("tickets");
    return saved ? JSON.parse(saved) : MOCK_TICKETS;
  });

  return (
    <div className="page-content">
      <h3>💬 Support Tickets</h3>
      <p>Review issues reported by students.</p>

      <div className="feature-list-container" style={{ marginTop: "20px" }}>
        {tickets.map((ticket) => (
          <div key={ticket.id} className="feature-item">
            <div className="item-details">
              <h4>
                Ticket #{ticket.id}: {ticket.subject}
              </h4>
              <p className="item-meta">Opened: {ticket.date}</p>
            </div>
            <div className="item-status-action">
              <span
                className={`status-tag status-${ticket.status.toLowerCase()}`}
              >
                {ticket.status}
              </span>
              <Link
                to={`/instructor/tickets/${ticket.id}`}
                className="action-button action-view"
              >
                View Details
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// Ticket Details Page (shared for student & instructor)
const TicketDetailsPage = () => {
  const { ticketId } = useParams();
  const navigate = useNavigate();
  const [tickets] = useState(() => {
    const saved = localStorage.getItem("tickets");
    return saved ? JSON.parse(saved) : MOCK_TICKETS;
  });

  const ticket = tickets.find((t) => t.id.toString() === ticketId);

  if (!ticket) {
    return (
      <div className="page-content">
        <button className="back-button" onClick={() => navigate(-1)}>
          ← Back
        </button>
        <h3 style={{ marginTop: "15px" }}>Ticket Not Found</h3>
        <p>We couldn't find this ticket. It may have been removed.</p>
      </div>
    );
  }

  return (
    <div className="page-content">
      <button className="back-button" onClick={() => navigate(-1)}>
        ← Back to Tickets
      </button>

      <h3 style={{ marginTop: "15px" }}>🎫 Ticket #{ticket.id}</h3>

      <div className="ticket-details-box">
        <p>
          <strong>Subject:</strong> {ticket.subject}
        </p>
        <p>
          <strong>Status:</strong> {ticket.status}
        </p>
        <p>
          <strong>Date Submitted:</strong> {ticket.date}
        </p>
        <p>
          <strong>Category:</strong> {ticket.category || "Not specified"}
        </p>
        <p>
          <strong>Priority:</strong> {ticket.priority || "Not specified"}
        </p>
        <p>
          <strong>Description:</strong>
        </p>
        <div className="ticket-description">
          {ticket.description || "No description provided."}
        </div>
      </div>
    </div>
  );
};

// --- ADMIN: USER ASSIGNMENTS VIEW ---

const AdminAssignmentsPage = () => {
  const { assignments } = useAssignmentsData();

  return (
    <div className="page-content">
      <h3>🧑‍🎓 User Assignments</h3>
      <p>Overview of all assignments across courses.</p>

      <div className="feature-list-container">
        {assignments.map((assignment) => (
          <div key={assignment.id} className="feature-item">
            <div className="item-details">
              <h4>{assignment.title}</h4>
              <p className="item-meta">
                Course: {assignment.course} | Due: {assignment.dueDate}
              </p>
            </div>
            <div className="item-status-action">
              <span
                className={`status-tag status-${assignment.status.toLowerCase()}`}
              >
                {assignment.score != null
                  ? `Score: ${assignment.score}`
                  : assignment.status}
              </span>
              {/* Admin can view full details (read-only) */}
              <Link
                to={`/admin/users/${assignment.id}`}
                className="action-button action-view"
              >
                View Details
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- ADMIN: SINGLE ASSIGNMENT DETAIL (READ ONLY) ---

const AdminAssignmentDetailPage = () => {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const { assignments } = useAssignmentsData();

  const assignment = assignments.find(
    (a) => a.id.toString() === assignmentId.toString()
  );

  if (!assignment) {
    return (
      <div className="page-content">
        <button className="back-button" onClick={() => navigate("/admin/users")}>
          ← Back to User Assignments
        </button>
        <h3 style={{ marginTop: "15px" }}>Assignment Not Found</h3>
        <p>We couldn't find this assignment.</p>
      </div>
    );
  }

  return (
    <div className="page-content">
      <button className="back-button" onClick={() => navigate("/admin/users")}>
        ← Back to User Assignments
      </button>

      <h3 style={{ marginTop: "15px" }}>{assignment.title}</h3>

      <div className="assignment-details-grid">
        <div className="detail-item">
          <strong>Course:</strong> <span>{assignment.course}</span>
        </div>
        <div className="detail-item">
          <strong>Due Date:</strong> <span>{assignment.dueDate}</span>
        </div>
        <div className="detail-item">
          <strong>Status:</strong>{" "}
          <span
            className={`status-tag status-${assignment.status
              .toLowerCase()
              .replace(" ", "-")}`}
          >
            {assignment.status}
          </span>
        </div>
        <div className="detail-item">
          <strong>Score:</strong>{" "}
          <span>
            {assignment.score != null ? `${assignment.score} / 100` : "Not graded"}
          </span>
        </div>
      </div>

      <div className="assignment-instructions">
        <h4>Admin Notes</h4>
        <p>
          This is a read-only view for administrators. Use this page to quickly
          review the key information of the user assignment (title, course,
          status, score and due date).
        </p>
      </div>
    </div>
  );
};

// --- ADMIN: SYSTEM SETTINGS (set passwords for quizzes) ---

const AdminSystemSettingsPage = () => {
  const { tests, updateTests } = useTestsData();
  const [editedPasswords, setEditedPasswords] = useState(() => {
    const initial = {};
    tests.forEach((t) => {
      initial[t.id] = t.accessPassword || "";
    });
    return initial;
  });

  const handlePasswordChange = (id, value) => {
    setEditedPasswords((prev) => ({ ...prev, [id]: value }));
  };

  const handleSavePassword = (id) => {
    const updated = tests.map((t) =>
      t.id === id ? { ...t, accessPassword: editedPasswords[id] || "" } : t
    );
    updateTests(updated);
    alert("Password updated for this quiz.");
  };

  return (
    <div className="page-content">
      <h3>⚙ System Settings – Tests & Quizzes</h3>
      <p>Set or change passwords required to start each quiz.</p>

      <div className="feature-list-container">
        {tests.map((test) => (
          <div key={test.id} className="feature-item">
            <div className="item-details">
              <h4>{test.title}</h4>
              <p className="item-meta">
                Course: {test.course} | Duration: {test.duration}
              </p>
            </div>
            <div
              className="item-status-action"
              style={{ flexDirection: "column", alignItems: "flex-end" }}
            >
              <span
                className={`status-tag status-${test.status.toLowerCase()}`}
                style={{ marginBottom: "8px" }}
              >
                {test.status}
              </span>
              <input
                type="text"
                className="input-field"
                style={{ maxWidth: "220px" }}
                placeholder="Set quiz password (optional)"
                value={editedPasswords[test.id] ?? ""}
                onChange={(e) => handlePasswordChange(test.id, e.target.value)}
              />
              <button
                className="submission-button"
                type="button"
                style={{ marginTop: "6px" }}
                onClick={() => handleSavePassword(test.id)}
              >
                Save Password
              </button>
            </div>
          </div>
        ))}
      </div>

      <p style={{ marginTop: "16px", fontSize: "0.9rem", opacity: 0.8 }}>
        Note: If a password is left empty, students can start the quiz without
        entering a password.
      </p>
    </div>
  );
};

// Profile Page
const ProfilePage = () => {
  const { role, userName, userEmail } = useContext(AuthContext);

  return (
    <div className="page-content">
      <h3>👤 My Profile</h3>
      <div className="profile-card">
        <div className="profile-avatar-large">
          {(userName || role || "?").charAt(0).toUpperCase()}
        </div>
        <div className="profile-info">
          <p>
            <strong>Name:</strong>{" "}
            {userName || "Not set (derived from login/register)"}
          </p>
          <p>
            <strong>Email:</strong> {userEmail || "Not set"}
          </p>
          <p>
            <strong>Role:</strong> {role}
          </p>
        </div>
      </div>
    </div>
  );
};

// --- 8. MAIN APP COMPONENT (Routing Logic) ---

const App = () => {
  const [role, setRole] = useState(null);
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");

  const handleLogin = (newRole, email, nameOptional) => {
    setRole(newRole);
    setUserEmail(email || "");

    if (nameOptional) {
      setUserName(nameOptional);
    } else if (email) {
      const beforeAt = email.split("@")[0];
      const pretty =
        beforeAt.charAt(0).toUpperCase() + beforeAt.slice(1).toLowerCase();
      setUserName(pretty);
    } else {
      setUserName("");
    }
  };

  const handleLogout = () => {
    setRole(null);
    setUserName("");
    setUserEmail("");
  };

  const authContextValue = {
    role,
    userName,
    userEmail,
    login: handleLogin,
    logout: handleLogout
  };

  return (
    <BrowserRouter>
      <AuthContext.Provider value={authContextValue}>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Student */}
          <Route
            path="/student"
            element={<ProtectedRoute allowedRoles={["student"]} />}
          >
            <Route index element={<StudentDashboard />} />
            <Route path="courses" element={<CoursesPage />} />
            <Route path="courses/:courseId" element={<CourseDetailPage />} />
            <Route
              path="courses/:courseId/videos/:videoId"
              element={<VideoPlayerPage />}
            />

            <Route path="assignments" element={<AssignmentsPage />} />
            <Route
              path="assignments/:assignmentId"
              element={<AssignmentDetailPage />}
            />
            <Route path="tests" element={<TestsPage />} />
            <Route path="tests/:testId" element={<TestTakingPage />} />

            <Route path="tickets" element={<StudentTicketsPage />} />
            <Route path="tickets/:ticketId" element={<TicketDetailsPage />} />

            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* Instructor */}
          <Route
            path="/instructor"
            element={<ProtectedRoute allowedRoles={["instructor"]} />}
          >
            <Route index element={<InstructorDashboard />} />
            <Route path="manage-courses" element={<CoursesPage />} />
            <Route path="grading" element={<InstructorAssignmentsPage />} />
            <Route
              path="grading/:assignmentId"
              element={<AssignmentGradingPage />}
            />
            <Route path="tickets" element={<InstructorTicketsPage />} />
            <Route path="tickets/:ticketId" element={<TicketDetailsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* Admin */}
          <Route
            path="/admin"
            element={<ProtectedRoute allowedRoles={["admin"]} />}
          >
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<AdminAssignmentsPage />} />
            <Route
              path="users/:assignmentId"
              element={<AdminAssignmentDetailPage />}
            />
            <Route path="settings" element={<AdminSystemSettingsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          {/* Root redirect */}
          <Route
            path="/"
            element={
              role ? (
                <Navigate to={`/${role}`} replace />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          {/* 404 */}
          <Route
            path="*"
            element={<div className="not-found">404 Not Found</div>}
          />
        </Routes>
      </AuthContext.Provider>
    </BrowserRouter>
  );
};

export default App;
