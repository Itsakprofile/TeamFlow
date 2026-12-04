
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);

  const [activePage, setActivePage] = useState("Dashboard");
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");

  // COMMENTS AND ACTIVITY LOGS
  const [activeCommentTaskId, setActiveCommentTaskId] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [activityLogs, setActivityLogs] = useState([]);

  const [taskTitle, setTaskTitle] = useState("");
  const [taskDescription, setTaskDescription] = useState("");
  const [selectedProject, setSelectedProject] = useState("");
  const [taskPriority, setTaskPriority] = useState("medium");
  const [assignedTo, setAssignedTo] = useState("");

  const [users, setUsers] = useState([]);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserPassword, setNewUserPassword] = useState("");
  const [newUserRole, setNewUserRole] = useState("developer");

  const [stats, setStats] = useState({
    total_projects: 0,
    total_tasks: 0,
    completed_tasks: 0,
    pending_tasks: 0,
  });

  // DASHBOARD CHART CALCULATIONS
  const completedPercent =
    stats.total_tasks > 0
      ? Math.round((stats.completed_tasks / stats.total_tasks) * 100)
      : 0;

  const pendingPercent =
    stats.total_tasks > 0 ? 100 - completedPercent : 0;

  // FETCH DASHBOARD STATS
  async function fetchStats() {
    const token = localStorage.getItem("access_token");

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/dashboard/stats",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        setStats(await response.json());
      }
    } catch (error) {
      console.log("Unable to fetch dashboard stats", error);
    }
  }

  // CHECK EXISTING LOGIN
  useEffect(() => {
    async function checkLogin() {
      const token = localStorage.getItem("access_token");

      if (!token) return;

      try {
        const response = await fetch("http://127.0.0.1:8000/auth/me", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
          setIsLoggedIn(true);
          await fetchStats();
        } else {
          localStorage.removeItem("access_token");
        }
      } catch (error) {
        console.log("Login check failed", error);
      }
    }

    checkLogin();
  }, []);

  // LOGIN
  async function handleLogin(event) {
    event.preventDefault();
    setMessage("Logging in...");

    try {
      const response = await fetch("http://127.0.0.1:8000/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.detail || "Login failed");
        return;
      }

      localStorage.setItem("access_token", data.access_token);

      const userResponse = await fetch("http://127.0.0.1:8000/auth/me", {
        headers: {
          Authorization: `Bearer ${data.access_token}`,
        },
      });

      if (!userResponse.ok) {
        setMessage("Unable to fetch user details");
        localStorage.removeItem("access_token");
        return;
      }

      const userData = await userResponse.json();

      setUser(userData);
      setIsLoggedIn(true);
      setActivePage("Dashboard");
      setMessage("");

      await fetchStats();
    } catch (error) {
      setMessage("Unable to connect to backend");
    }
  }

  // FETCH PROJECTS
  async function fetchProjects() {
    const token = localStorage.getItem("access_token");

    const projectsUrl =
      user?.role === "developer"
        ? "http://127.0.0.1:8000/projects/my-projects/assigned"
        : "http://127.0.0.1:8000/projects/";

    try {
      const response = await fetch(projectsUrl, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setProjects(data);
        setMessage("");
      } else {
        setMessage(data.detail || "Unable to load projects");
      }
    } catch (error) {
      setMessage("Unable to connect to backend");
    }
  }

  // FETCH TASKS
  async function fetchTasks() {
    const token = localStorage.getItem("access_token");

    try {
      const response = await fetch("http://127.0.0.1:8000/tasks/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setTasks(data);
        setMessage("");
      } else {
        setMessage(data.detail || "Unable to load tasks");
      }
    } catch (error) {
      setMessage("Unable to connect to backend");
    }
  }

  // FETCH COMMENTS FOR A TASK
  async function fetchComments(taskId) {
    const token = localStorage.getItem("access_token");

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/tasks/${taskId}/comments`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        setComments(data);
        setActiveCommentTaskId(taskId);
        setMessage("");
      } else {
        setMessage(data.detail || "Unable to load comments");
      }
    } catch (error) {
      setMessage("Unable to connect to backend");
    }
  }

  // FETCH ACTIVITY LOGS
  async function fetchActivityLogs() {
    const token = localStorage.getItem("access_token");

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/activity-logs/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.ok) {
        setActivityLogs(data);
        setMessage("");
      } else {
        setMessage(data.detail || "Unable to load activity logs");
      }
    } catch (error) {
      setMessage("Unable to connect to backend");
    }
  }

  // ADD NEW COMMENT
  async function addComment(taskId) {
    if (!newComment.trim()) {
      setMessage("Please enter a comment");
      return;
    }

    const token = localStorage.getItem("access_token");

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/tasks/${taskId}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            content: newComment.trim(),
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setNewComment("");
        setMessage("Comment added successfully!");
        await fetchComments(taskId);
      } else {
        setMessage(data.detail || "Unable to add comment");
      }
    } catch (error) {
      setMessage("Unable to connect to backend");
    }
  }

  // FETCH USERS - ADMIN ONLY
  async function fetchUsers() {
    const token = localStorage.getItem("access_token");

    try {
      const response = await fetch("http://127.0.0.1:8000/users/", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setUsers(data);
        setMessage("");
      } else {
        setMessage(data.detail || "Unable to load users");
      }
    } catch (error) {
      setMessage("Unable to connect to backend");
    }
  }

  // CREATE USER - ADMIN ONLY
  async function createUser(event) {
    event.preventDefault();

    const token = localStorage.getItem("access_token");

    try {
      const response = await fetch("http://127.0.0.1:8000/users/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newUserName,
          email: newUserEmail,
          password: newUserPassword,
          role: newUserRole,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setNewUserName("");
        setNewUserEmail("");
        setNewUserPassword("");
        setNewUserRole("developer");
        setMessage("User created successfully!");
        await fetchUsers();
      } else {
        setMessage(data.detail || "Unable to create user");
      }
    } catch (error) {
      setMessage("Unable to connect to backend");
    }
  }

  // UPDATE TASK STATUS
  async function updateTaskStatus(taskId, newStatus) {
    const token = localStorage.getItem("access_token");

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/tasks/${taskId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage("Task status updated successfully!");
        await fetchTasks();
        await fetchStats();
      } else {
        setMessage(data.detail || "Unable to update task status");
      }
    } catch (error) {
      setMessage("Unable to connect to backend");
    }
  }

  // CREATE TASK
  async function createTask(event) {
    event.preventDefault();

    const token = localStorage.getItem("access_token");

    try {
      const response = await fetch("http://127.0.0.1:8000/tasks/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: taskTitle,
          description: taskDescription,
          priority: taskPriority,
          project_id: Number(selectedProject),
          assigned_to: assignedTo ? Number(assignedTo) : null,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setTaskTitle("");
        setTaskDescription("");
        setSelectedProject("");
        setTaskPriority("medium");
        setAssignedTo("");
        setMessage("Task created successfully!");

        await fetchTasks();
        await fetchStats();
      } else {
        setMessage(data.detail || "Unable to create task");
      }
    } catch (error) {
      setMessage("Unable to connect to backend");
    }
  }

  // CREATE PROJECT
  async function createProject(event) {
    event.preventDefault();

    const token = localStorage.getItem("access_token");

    try {
      const response = await fetch("http://127.0.0.1:8000/projects/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: projectName,
          description: projectDescription,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setProjectName("");
        setProjectDescription("");
        setMessage("Project created successfully!");

        await fetchProjects();
        await fetchStats();
      } else {
        setMessage(data.detail || "Unable to create project");
      }
    } catch (error) {
      setMessage("Unable to connect to backend");
    }
  }

  // LOGOUT
  function handleLogout() {
    localStorage.removeItem("access_token");
    setIsLoggedIn(false);
    setUser(null);
    setPassword("");
    setProjects([]);
    setTasks([]);
    setUsers([]);
    setComments([]);
    setNewComment("");
    setActiveCommentTaskId(null);
    setActivityLogs([]);
    setMessage("");
    setActivePage("Dashboard");
  }

  // LOGGED-IN DASHBOARD
  if (isLoggedIn) {
    return (
      <div className="dashboard">
        <aside className="sidebar">
          <h2>TeamFlow</h2>

          <p
            onClick={() => {
              setActivePage("Dashboard");
              fetchStats();
            }}
          >
            Dashboard
          </p>

          <p
            onClick={() => {
              setActivePage("Projects");
              fetchProjects();
            }}
          >
            Projects
          </p>

          <p
            onClick={() => {
              setActivePage("Tasks");
              setActiveCommentTaskId(null);
              setComments([]);
              fetchTasks();

              if (user?.role !== "developer") {
                fetchProjects();
              }
            }}
          >
            Tasks
          </p>

          <p
            onClick={() => {
              setActivePage("Activity Logs");
              fetchActivityLogs();
            }}
          >
            Activity Logs
          </p>

          {user?.role === "admin" && (
            <p
              onClick={() => {
                setActivePage("User Management");
                fetchUsers();
              }}
            >
              User Management
            </p>
          )}

          <button onClick={handleLogout}>Logout</button>
        </aside>

        <main className="dashboard-content">
          {/* DASHBOARD PAGE */}
          {activePage === "Dashboard" && (
            <>
              <h1>Dashboard</h1>
              <p>Welcome back, {user?.name}!</p>
              <p>Role: {user?.role}</p>

              <div className="stats-container">
                <div className="stat-card">
                  <h3>Total Projects</h3>
                  <h2>{stats.total_projects}</h2>
                </div>

                <div className="stat-card">
                  <h3>Total Tasks</h3>
                  <h2>{stats.total_tasks}</h2>
                </div>

                <div className="stat-card">
                  <h3>Completed Tasks</h3>
                  <h2>{stats.completed_tasks}</h2>
                </div>

                <div className="stat-card">
                  <h3>Pending Tasks</h3>
                  <h2>{stats.pending_tasks}</h2>
                </div>
              </div>

              <div className="stats-container">
                <div className="stat-card">
                  <h3>Task Completion Overview</h3>

                  <div
                    style={{
                      width: "180px",
                      height: "180px",
                      borderRadius: "50%",
                      margin: "25px auto",
                      background: `conic-gradient(#16a34a 0% ${completedPercent}%, #e2e8f0 ${completedPercent}% 100%)`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <div
                      style={{
                        width: "125px",
                        height: "125px",
                        borderRadius: "50%",
                        background: "#ffffff",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexDirection: "column",
                      }}
                    >
                      <h2 style={{ margin: 0 }}>{completedPercent}%</h2>
                      <small>Completed</small>
                    </div>
                  </div>

                  <p>
                    <span style={{ color: "#16a34a" }}>●</span> Completed:{" "}
                    {stats.completed_tasks}
                  </p>

                  <p>
                    <span style={{ color: "#94a3b8" }}>●</span> Pending:{" "}
                    {stats.pending_tasks}
                  </p>
                </div>

                <div className="stat-card">
                  <h3>Task Progress</h3>

                  <p>Completed Tasks</p>
                  <div
                    style={{
                      width: "100%",
                      height: "14px",
                      background: "#e2e8f0",
                      borderRadius: "10px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${completedPercent}%`,
                        height: "100%",
                        background: "#16a34a",
                        borderRadius: "10px",
                      }}
                    />
                  </div>

                  <p>{completedPercent}% completed</p>

                  <p>Pending Tasks</p>
                  <div
                    style={{
                      width: "100%",
                      height: "14px",
                      background: "#e2e8f0",
                      borderRadius: "10px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        width: `${pendingPercent}%`,
                        height: "100%",
                        background: "#f59e0b",
                        borderRadius: "10px",
                      }}
                    />
                  </div>

                  <p>{pendingPercent}% pending</p>
                </div>
              </div>
            </>
          )}

          {/* PROJECTS PAGE */}
          {activePage === "Projects" && (
            <>
              <h1>Projects</h1>

              <p>
                {user?.role === "developer"
                  ? "View your assigned projects."
                  : "Create and manage your projects."}
              </p>

              {user?.role !== "developer" && (
                <div className="stat-card">
                  <h3>Create New Project</h3>

                  <form onSubmit={createProject}>
                    <label>Project Name</label>
                    <input
                      type="text"
                      placeholder="Enter project name"
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      required
                      minLength={3}
                    />

                    <label>Description</label>
                    <textarea
                      placeholder="Enter project description"
                      value={projectDescription}
                      onChange={(e) => setProjectDescription(e.target.value)}
                      rows="4"
                    />

                    <button type="submit">Create Project</button>
                  </form>
                </div>
              )}

              {message && <p>{message}</p>}

              <h2>Project List</h2>

              {projects.length === 0 ? (
                <p>No projects found.</p>
              ) : (
                <div className="stats-container">
                  {projects.map((project) => (
                    <div className="stat-card" key={project.id}>
                      <h3>{project.name}</h3>
                      <p>{project.description || "No description"}</p>
                      <p>Status: {project.status}</p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* TASKS PAGE */}
          {activePage === "Tasks" && (
            <>
              <h1>Tasks</h1>
              <p>Create, assign and manage project tasks.</p>

              {user?.role !== "developer" && (
                <div className="stat-card">
                  <h3>Create New Task</h3>

                  <form onSubmit={createTask}>
                    <label>Task Title</label>
                    <input
                      type="text"
                      placeholder="Enter task title"
                      value={taskTitle}
                      onChange={(e) => setTaskTitle(e.target.value)}
                      required
                      minLength={3}
                    />

                    <label>Description</label>
                    <textarea
                      placeholder="Enter task description"
                      value={taskDescription}
                      onChange={(e) => setTaskDescription(e.target.value)}
                      rows="3"
                    />

                    <label>Select Project</label>
                    <select
                      value={selectedProject}
                      onChange={(e) => setSelectedProject(e.target.value)}
                      required
                    >
                      <option value="">Choose a project</option>
                      {projects.map((project) => (
                        <option key={project.id} value={project.id}>
                          {project.name}
                        </option>
                      ))}
                    </select>

                    <label>Priority</label>
                    <select
                      value={taskPriority}
                      onChange={(e) => setTaskPriority(e.target.value)}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>

                    <label>Developer User ID (Optional)</label>
                    <input
                      type="number"
                      placeholder="Enter developer user ID"
                      value={assignedTo}
                      onChange={(e) => setAssignedTo(e.target.value)}
                      min="1"
                    />

                    <button type="submit">Create Task</button>
                  </form>
                </div>
              )}

              {message && <p>{message}</p>}

              <h2>Task List</h2>

              {tasks.length === 0 ? (
                <p>No tasks found.</p>
              ) : (
                <div className="stats-container">
                  {tasks.map((task) => (
                    <div className="stat-card" key={task.id}>
                      <h3>{task.title}</h3>
                      <p>{task.description || "No description"}</p>
                      <p>Task ID: {task.id}</p>
                      <p>Project ID: {task.project_id}</p>
                      <p>Status: {task.status}</p>

                      {user?.role === "developer" && (
                        <>
                          <label>Update Task Status</label>
                          <select
                            value={task.status}
                            onChange={(e) =>
                              updateTaskStatus(task.id, e.target.value)
                            }
                          >
                            <option value="todo">To Do</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                          </select>
                        </>
                      )}

                      <p>Priority: {task.priority}</p>
                      <p>
                        Assigned Developer:{" "}
                        {task.assigned_to || "Not assigned"}
                      </p>

                      {/* COMMENTS SECTION */}
                      <div
                        style={{
                          marginTop: "15px",
                          paddingTop: "12px",
                          borderTop: "1px solid #e2e8f0",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (activeCommentTaskId === task.id) {
                              setActiveCommentTaskId(null);
                              setComments([]);
                              setNewComment("");
                              setMessage("");
                            } else {
                              setNewComment("");
                              fetchComments(task.id);
                            }
                          }}
                        >
                          {activeCommentTaskId === task.id
                            ? "Hide Comments"
                            : "View Comments"}
                        </button>

                        {activeCommentTaskId === task.id && (
                          <div style={{ marginTop: "12px" }}>
                            <h4>Comments</h4>

                            {comments.length === 0 ? (
                              <p>No comments yet.</p>
                            ) : (
                              comments.map((comment) => (
                                <div
                                  key={comment.id}
                                  style={{
                                    padding: "10px",
                                    marginBottom: "8px",
                                    background: "#f1f5f9",
                                    borderRadius: "8px",
                                  }}
                                >
                                  <p style={{ margin: "0 0 5px" }}>
                                    {comment.content}
                                  </p>
                                  <small>
                                    User ID: {comment.user_id} |{" "}
                                    {new Date(
                                      comment.created_at
                                    ).toLocaleString()}
                                  </small>
                                </div>
                              ))
                            )}

                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                addComment(task.id);
                              }}
                            >
                              <textarea
                                placeholder="Write a comment..."
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                rows="2"
                                maxLength={1000}
                                required
                              />

                              <button type="submit">Add Comment</button>
                            </form>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ACTIVITY LOGS PAGE */}
          {activePage === "Activity Logs" && (
            <>
              <h1>Activity Logs</h1>
              <p>Track project and task activities.</p>

              {message && <p>{message}</p>}

              {activityLogs.length === 0 ? (
                <div className="stat-card">
                  <p>No activity logs found.</p>
                </div>
              ) : (
                <div className="stats-container">
                  {activityLogs.map((log) => (
                    <div className="stat-card" key={log.id}>
                      <h3>{log.action}</h3>
                      <p>{log.description}</p>
                      <p>User ID: {log.user_id}</p>
                      <p>
                        Project ID: {log.project_id ?? "N/A"}
                      </p>
                      <p>
                        Task ID: {log.task_id ?? "N/A"}
                      </p>
                      <small>
                        {new Date(log.created_at).toLocaleString()}
                      </small>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ADMIN USER MANAGEMENT PAGE */}
          {activePage === "User Management" && user?.role === "admin" && (
            <>
              <h1>User Management</h1>
              <p>Create and view team members.</p>

              {message && <p>{message}</p>}

              <div className="stat-card">
                <h3>Create New User</h3>

                <form onSubmit={createUser}>
                  <label>Full Name</label>
                  <input
                    type="text"
                    placeholder="Enter full name"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    required
                    minLength={2}
                  />

                  <label>Email Address</label>
                  <input
                    type="email"
                    placeholder="Enter email address"
                    value={newUserEmail}
                    onChange={(e) => setNewUserEmail(e.target.value)}
                    required
                  />

                  <label>Password</label>
                  <input
                    type="password"
                    placeholder="Enter password (minimum 8 characters)"
                    value={newUserPassword}
                    onChange={(e) => setNewUserPassword(e.target.value)}
                    required
                    minLength={8}
                  />

                  <label>Select Role</label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value)}
                  >
                    <option value="developer">Developer</option>
                    <option value="project_manager">Project Manager</option>
                  </select>

                  <button type="submit">Create User</button>
                </form>
              </div>

              <h2>User List</h2>

              {users.length === 0 ? (
                <p>No users found.</p>
              ) : (
                <div className="stats-container">
                  {users.map((item) => (
                    <div className="stat-card" key={item.id}>
                      <h3>{item.name}</h3>
                      <p>User ID: {item.id}</p>
                      <p>Email: {item.email}</p>
                      <p>Role: {item.role}</p>
                      <p>
                        Status: {item.is_active ? "Active" : "Inactive"}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    );
  }

  // LOGIN PAGE
  return (
    <div className="login-container">
      <div className="login-card">
        <h1>TeamFlow</h1>
        <p>Welcome back! Please login to your account.</p>

        <form onSubmit={handleLogin}>
          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">Login</button>
        </form>

        <p>{message}</p>

        <p className="footer-text">
          Team and Project Management System
        </p>
      </div>
    </div>
  );
}

export default App;
