
import { useEffect, useState } from "react";

const API = "http://127.0.0.1:5000/api";

const categories = [
  { name: "Roads", icon: "🛣️", description: "Potholes and damaged roads" },
  { name: "Garbage", icon: "♻️", description: "Waste collection issues" },
  { name: "Water", icon: "💧", description: "Water supply problems" },
  { name: "Streetlights", icon: "💡", description: "Faulty streetlights" },
  { name: "Drainage", icon: "🚰", description: "Blocked drainage" },
  { name: "Other", icon: "📢", description: "Other community issues" }
];

// ==========================================
// API HELPER
// ==========================================

async function apiRequest(endpoint, options = {}, token = null) {
  const headers = {
    "Content-Type": "application/json",
    ...options.headers
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API}${endpoint}`, {
      ...options,
      headers
    });
  } catch {
    throw new Error(
      "Cannot connect to the backend. Make sure Flask is running."
    );
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong.");
  }

  return data;
}

// ==========================================
// MAIN APP
// ==========================================

function App() {
  const [page, setPage] = useState("home");
  const [token, setToken] = useState(
    localStorage.getItem("manaToken") || ""
  );
  const [user, setUser] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Load profile and complaints after login.
  useEffect(() => {
    if (!token) {
      setUser(null);
      setComplaints([]);
      return;
    }

    let active = true;

    async function loadUserData() {
      setLoading(true);

      try {
        const [profileData, complaintData] = await Promise.all([
          apiRequest("/profile", {}, token),
          apiRequest("/complaints", {}, token)
        ]);

        if (!active) return;

        setUser(profileData.user);
        setComplaints(complaintData.complaints);
      } catch (err) {
        if (!active) return;

        localStorage.removeItem("manaToken");
        setToken("");
        setUser(null);
        setComplaints([]);
        setError(err.message);
        setPage("login");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadUserData();

    return () => {
      active = false;
    };
  }, [token]);

  function navigate(destination) {
    setPage(destination);
    setError("");
    setMessage("");
    window.scrollTo(0, 0);
  }

  // ========================================
  // LOGIN
  // ========================================

  async function login(email, password) {
    const data = await apiRequest("/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    });

    localStorage.setItem("manaToken", data.access_token);
    setToken(data.access_token);
    setMessage("Login successful!");
    setPage("dashboard");
  }

  // ========================================
  // REGISTER
  // ========================================

  async function register(name, email, password) {
    await apiRequest("/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password })
    });

    setMessage("Registration successful! Please login.");
    setPage("login");
  }

  // ========================================
  // LOGOUT
  // ========================================

  function logout() {
    localStorage.removeItem("manaToken");
    setToken("");
    setUser(null);
    setComplaints([]);
    setMessage("Logged out successfully!");
    setPage("home");
  }

  // ========================================
  // SUBMIT COMPLAINT
  // ========================================

  async function addComplaint(complaint) {
    const data = await apiRequest(
      "/complaints",
      {
        method: "POST",
        body: JSON.stringify(complaint)
      },
      token
    );

    const updated = await apiRequest("/complaints", {}, token);

    setComplaints(updated.complaints);
    setMessage(data.message);
    navigate("complaints");
  }

  // ========================================
  // REFRESH COMPLAINTS
  // ========================================

  async function refreshComplaints() {
    const data = await apiRequest("/complaints", {}, token);
    setComplaints(data.complaints);
  }

  const isAdmin = user?.role === "admin";

  return (
    <div>
      <header className="navbar">

        <button className="logo" onClick={() => navigate("home")}>
          <span className="logo-icon">మ</span>
          <span>Mana<span className="green">Ooru</span></span>
        </button>

        <nav>
          <button onClick={() => navigate("home")}>Home</button>
          <button onClick={() => navigate("dashboard")}>Dashboard</button>
          <button onClick={() => navigate("complaints")}>Complaints</button>

          {isAdmin && (
            <button onClick={() => navigate("admin")}>Admin</button>
          )}
        </nav>

        <div className="nav-right">
          {user ? (
            <>
              <span className="welcome">
                Hi, {user.name}
              </span>

              <button className="outline-btn" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <button
              className="primary-btn"
              onClick={() => navigate("login")}
            >
              Login / Signup
            </button>
          )}
        </div>
      </header>

      {message && (
        <div className="toast" onClick={() => setMessage("")}>
          {message} ✕
        </div>
      )}

      {error && (
        <div className="toast error" onClick={() => setError("")}>
          {error} ✕
        </div>
      )}

      {loading ? (
        <section className="page">
          <h2>Loading your information...</h2>
        </section>
      ) : (
        <>
          {page === "home" && (
            <Home navigate={navigate} />
          )}

          {page === "login" && (
            <Login
              onLogin={login}
              navigate={navigate}
            />
          )}

          {page === "register" && (
            <Register
              onRegister={register}
              navigate={navigate}
            />
          )}

          {page === "dashboard" && (
            <Dashboard
              user={user}
              complaints={complaints}
              navigate={navigate}
            />
          )}

          {page === "submit" && (
            <SubmitComplaint
              onSubmit={addComplaint}
            />
          )}

          {page === "complaints" && (
            <Complaints
              complaints={complaints}
              onRefresh={refreshComplaints}
            />
          )}

          {page === "admin" && (
            isAdmin ? (
              <Admin token={token} />
            ) : (
              <section className="page">
                <h2>Admin access required.</h2>
              </section>
            )
          )}
        </>
      )}

      <footer>
        <h2>ManaOoru 🌱</h2>
        <p>Your Voice. Your Community. Your Solution.</p>
        <small>
          © 2026 ManaOoru | Community Support Platform
        </small>
      </footer>
    </div>
  );
}

// ==========================================
// HOME PAGE
// ==========================================

function Home({ navigate }) {
  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="tag">YOUR COMMUNITY, YOUR VOICE</span>

          <h1>
            Together, let's build a
            <span className="green"> Better Ooru.</span>
          </h1>

          <p>
            Every neighbourhood deserves to be heard.
            Report local problems using your voice or text
            and track their progress with ManaOoru.
          </p>

          <div className="hero-buttons">
            <button
              className="primary-btn big-btn"
              onClick={() => navigate("submit")}
            >
              Report an Issue →
            </button>

            <button
              className="outline-btn big-btn"
              onClick={() => navigate("dashboard")}
            >
              Explore Dashboard
            </button>
          </div>

          <div className="hero-note">
            🌿 Simple reporting · Community participation · Better living
          </div>
        </div>

        <div className="hero-art">
          <div className="circle-art">
            <span>మన ఊరు</span>
            <small>OUR COMMUNITY</small>
            <div>🌳</div>
          </div>

          <div className="floating-card">
            🎙️ Speak your concern
          </div>

          <div className="floating-card second-card">
            ✅ Track your complaint
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <span className="tag">HOW IT WORKS</span>
          <h2>Making change starts with one voice.</h2>
          <p>Three simple steps to improve your neighbourhood.</p>
        </div>

        <div className="steps">
          <div className="step-card">
            <span>01</span>
            <div>🎙️</div>
            <h3>Speak or Type</h3>
            <p>Describe your community problem in your preferred language.</p>
          </div>

          <div className="step-card">
            <span>02</span>
            <div>📝</div>
            <h3>Submit Complaint</h3>
            <p>Choose the category and provide the issue location.</p>
          </div>

          <div className="step-card">
            <span>03</span>
            <div>📊</div>
            <h3>Track Progress</h3>
            <p>Follow your complaint until it gets resolved.</p>
          </div>
        </div>
      </section>

      <section className="section category-section">
        <div className="section-heading">
          <span className="tag">COMMUNITY ISSUES</span>
          <h2>What needs attention?</h2>
        </div>

        <div className="category-grid">
          {categories.map(category => (
            <div className="category-card" key={category.name}>
              <span>{category.icon}</span>
              <h3>{category.name}</h3>
              <p>{category.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="cta">
        <h2>Your Ooru. Your Responsibility. Your Voice.</h2>
        <p>Start making a difference today.</p>

        <button
          className="white-btn"
          onClick={() => navigate("submit")}
        >
          Submit a Complaint →
        </button>
      </section>
    </>
  );
}

// ==========================================
// LOGIN PAGE
// ==========================================

function Login({ onLogin, navigate }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await onLogin(email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="form-page">
      <form className="form-card" onSubmit={handleSubmit}>
        <span className="tag">WELCOME TO MANAOORU</span>
        <h2>Welcome Back!</h2>
        <p>Login to access your account.</p>

        <label>Email Address</label>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Enter your password"
          required
        />

        {error && <p className="error">{error}</p>}

        <button
          className="primary-btn full-btn"
          type="submit"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login →"}
        </button>

        <p>
          Don't have an account?{" "}
          <button
            type="button"
            className="text-btn"
            onClick={() => navigate("register")}
          >
            Sign up
          </button>
        </p>
      </form>
    </section>
  );
}

// ==========================================
// REGISTER PAGE
// ==========================================

function Register({ onRegister, navigate }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      await onRegister(name, email, password);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="form-page">
      <form className="form-card" onSubmit={handleSubmit}>
        <span className="tag">JOIN MANAOORU</span>
        <h2>Create Account</h2>
        <p>Become a part of your community.</p>

        <label>Full Name</label>
        <input
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Enter your name"
          required
        />

        <label>Email Address</label>
        <input
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="Minimum 8 characters"
          minLength={8}
          required
        />

        <label>Confirm Password</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          placeholder="Confirm your password"
          required
        />

        {error && <p className="error">{error}</p>}

        <button
          className="primary-btn full-btn"
          disabled={loading}
        >
          {loading ? "Creating Account..." : "Create Account →"}
        </button>

        <p>
          Already registered?{" "}
          <button
            type="button"
            className="text-btn"
            onClick={() => navigate("login")}
          >
            Login
          </button>
        </p>
      </form>
    </section>
  );
}

// ==========================================
// DASHBOARD
// ==========================================

function Dashboard({ user, complaints, navigate }) {
  const pending = complaints.filter(
    c => c.status === "Pending"
  ).length;

  const progress = complaints.filter(
    c => c.status === "In Progress"
  ).length;

  const resolved = complaints.filter(
    c => c.status === "Resolved"
  ).length;

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <span className="tag">YOUR DASHBOARD</span>
          <h1>Hello{user ? `, ${user.name}` : ""}! 👋</h1>
          <p>Here's an overview of your complaints.</p>
        </div>

        <button
          className="primary-btn"
          onClick={() => navigate("submit")}
        >
          + Report Issue
        </button>
      </div>

      <div className="stats">
        <Stat title="Total Complaints" value={complaints.length} />
        <Stat title="Pending" value={pending} />
        <Stat title="In Progress" value={progress} />
        <Stat title="Resolved" value={resolved} />
      </div>

      <div className="panel">
        <div className="panel-heading">
          <h2>Recent Complaints</h2>

          <button
            className="text-btn"
            onClick={() => navigate("complaints")}
          >
            View All →
          </button>
        </div>

        <ComplaintList complaints={complaints.slice(0, 5)} />
      </div>
    </section>
  );
}

function Stat({ title, value }) {
  return (
    <div className="stat-card">
      <span>✳</span>
      <h2>{value}</h2>
      <p>{title}</p>
    </div>
  );
}

// ==========================================
// SUBMIT COMPLAINT
// ==========================================

function SubmitComplaint({ onSubmit }) {
  const [category, setCategory] = useState("Roads");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [language, setLanguage] = useState("en-IN");
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [recognition, setRecognition] = useState(null);

  function startVoice() {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError(
        "Voice recognition is not supported. Please use Chrome or type instead."
      );
      return;
    }

    const speech = new SpeechRecognition();

    speech.lang = language;
    speech.continuous = true;
    speech.interimResults = true;

    speech.onresult = event => {
      let result = "";

      for (let i = 0; i < event.results.length; i++) {
        result += event.results[i][0].transcript;
      }

      setDescription(result);
    };

    speech.onerror = () => {
      setError("Microphone access failed. Check browser permissions.");
      setListening(false);
    };

    speech.onend = () => setListening(false);

    setRecognition(speech);
    setError("");

    try {
      speech.start();
      setListening(true);
    } catch {
      setError("Unable to start voice recognition.");
    }
  }

  function stopVoice() {
    recognition?.stop();
    setListening(false);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (description.trim().length < 5 || !location.trim()) {
      setError("Enter your complaint and location.");
      return;
    }

    if (listening) stopVoice();

    setLoading(true);

    try {
      await onSubmit({
        category,
        description: description.trim(),
        location: location.trim(),
        language
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="form-page">
      <form
        className="form-card wide-form"
        onSubmit={handleSubmit}
      >
        <span className="tag">MAKE YOUR VOICE HEARD</span>
        <h1>Report a Community Issue</h1>
        <p>Tell us what needs attention in your neighbourhood.</p>

        <label>Choose Language</label>

        <select
          value={language}
          onChange={e => setLanguage(e.target.value)}
        >
          <option value="en-IN">English</option>
          <option value="te-IN">Telugu</option>
          <option value="hi-IN">Hindi</option>
        </select>

        <div className="voice-box">
          <span>🎙️</span>

          <div>
            <b>{listening ? "Listening..." : "Voice Complaint"}</b>
            <p>Speak naturally to describe your issue.</p>
          </div>

          <button
            type="button"
            className={listening ? "stop-btn" : "primary-btn"}
            onClick={listening ? stopVoice : startVoice}
          >
            {listening ? "Stop" : "Start Speaking"}
          </button>
        </div>

        <label>Describe your complaint</label>

        <textarea
          rows="5"
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="Type or speak your complaint..."
          required
        />

        <label>Complaint Category</label>

        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
        >
          {categories.map(c => (
            <option key={c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>

        <label>Issue Location</label>

        <input
          value={location}
          onChange={e => setLocation(e.target.value)}
          placeholder="Enter area, street or landmark"
          required
        />

        {error && <p className="error">{error}</p>}

        <button
          className="primary-btn full-btn"
          disabled={loading}
        >
          {loading ? "Submitting..." : "Submit Complaint →"}
        </button>
      </form>
    </section>
  );
}

// ==========================================
// COMPLAINT LIST
// ==========================================

function ComplaintList({ complaints }) {
  if (!complaints.length) {
    return (
      <div className="empty">
        <span>📋</span>
        <h3>No complaints yet</h3>
        <p>Submitted complaints will appear here.</p>
      </div>
    );
  }

  return (
    <div className="complaint-list">
      {complaints.map(c => (
        <div
          className="complaint-item"
          key={c.complaint_id}
        >
          <div>
            <b>{c.category}</b>
            <p>{c.description}</p>

            <small>
              MO-{c.complaint_id} · {c.location} · {c.created_at}
            </small>
          </div>

          <Status status={c.status} />
        </div>
      ))}
    </div>
  );
}

function Status({ status }) {
  return (
    <span className={`status ${status.toLowerCase().replace(" ", "-")}`}>
      {status}
    </span>
  );
}

// ==========================================
// COMPLAINT HISTORY
// ==========================================

function Complaints({ complaints, onRefresh }) {
  const [filter, setFilter] = useState("All");
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const filtered = filter === "All"
    ? complaints
    : complaints.filter(c => c.status === filter);

  async function refresh() {
    setRefreshing(true);
    setError("");

    try {
      await onRefresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <span className="tag">REPORT HISTORY</span>
          <h1>My Complaints</h1>
          <p>Track the progress of your submitted issues.</p>
        </div>

        <button
          className="outline-btn"
          onClick={refresh}
          disabled={refreshing}
        >
          {refreshing ? "Refreshing..." : "↻ Refresh"}
        </button>
      </div>

      <div className="filters">
        {["All", "Pending", "In Progress", "Resolved"].map(f => (
          <button
            key={f}
            className={filter === f ? "filter-active" : ""}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      {error && <p className="error">{error}</p>}

      <div className="panel">
        <ComplaintList complaints={filtered} />
      </div>
    </section>
  );
}

// ==========================================
// ADMIN DASHBOARD
// ==========================================

function Admin({ token }) {
  const [complaints, setComplaints] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadComplaints() {
    setError("");

    try {
      const data = await apiRequest(
        "/admin/complaints",
        {},
        token
      );

      setComplaints(data.complaints);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadComplaints();
  }, [token]);

  async function updateStatus(id, status) {
    setError("");

    try {
      await apiRequest(
        `/admin/complaints/${id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ status })
        },
        token
      );

      await loadComplaints();
    } catch (err) {
      setError(err.message);
    }
  }

  const pending = complaints.filter(c => c.status === "Pending").length;
  const progress = complaints.filter(c => c.status === "In Progress").length;
  const resolved = complaints.filter(c => c.status === "Resolved").length;

  if (loading) {
    return (
      <section className="page">
        <h2>Loading admin dashboard...</h2>
      </section>
    );
  }

  return (
    <section className="page">
      <span className="tag">ADMINISTRATION</span>
      <h1>Admin Dashboard</h1>
      <p>Manage community complaints.</p>

      {error && <p className="error">{error}</p>}

      <div className="stats">
        <Stat title="Total" value={complaints.length} />
        <Stat title="Pending" value={pending} />
        <Stat title="In Progress" value={progress} />
        <Stat title="Resolved" value={resolved} />
      </div>

      <div className="panel">
        <h2>Manage Complaints</h2>

        {complaints.length === 0 ? (
          <div className="empty">
            No complaints to manage.
          </div>
        ) : (
          complaints.map(c => (
            <div
              className="admin-item"
              key={c.complaint_id}
            >
              <div>
                <b>
                  MO-{c.complaint_id} · {c.category}
                </b>

                <p>{c.description}</p>

                <small>
                  Reported by: {c.user_name} · {c.location}
                </small>
              </div>

              <select
                value={c.status}
                onChange={e =>
                  updateStatus(c.complaint_id, e.target.value)
                }
              >
                <option>Pending</option>
                <option>In Progress</option>
                <option>Resolved</option>
              </select>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default App;
