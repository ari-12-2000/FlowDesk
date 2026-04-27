"use client";

import { useEffect, useMemo, useState } from "react";

const STATUS_ORDER = ["backlog", "in_progress", "blocked", "done"];
const STATUS_LABELS = {
  backlog: "Backlog",
  in_progress: "In Progress",
  blocked: "Blocked",
  done: "Done",
};
const STORAGE_KEY = "flowdesk-mvp-v1";

function uid(prefix) {
  return `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
}

function todayOffset(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function isPastDate(dateString) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const date = new Date(dateString);
  return date.getTime() < today.getTime();
}

function loadState() {
  if (typeof window === "undefined") {
    return { projects: [], tasks: [] };
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return { projects: [], tasks: [] };
  }

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.projects) || !Array.isArray(parsed.tasks)) {
      return { projects: [], tasks: [] };
    }
    return parsed;
  } catch {
    return { projects: [], tasks: [] };
  }
}

export default function Page() {
  const [state, setState] = useState({ projects: [], tasks: [] });
  const [hydrated, setHydrated] = useState(false);

  const [projectName, setProjectName] = useState("");
  const [projectClient, setProjectClient] = useState("");
  const [projectPriority, setProjectPriority] = useState("medium");

  const [taskTitle, setTaskTitle] = useState("");
  const [taskProjectId, setTaskProjectId] = useState("");
  const [taskDueDate, setTaskDueDate] = useState("");
  const [taskNotes, setTaskNotes] = useState("");

  useEffect(() => {
    const initial = loadState();
    setState(initial);
    setTaskProjectId(initial.projects[0]?.id || "");
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, hydrated]);

  useEffect(() => {
    if (!state.projects.length) {
      setTaskProjectId("");
      return;
    }
    const exists = state.projects.some((project) => project.id === taskProjectId);
    if (!exists) {
      setTaskProjectId(state.projects[0].id);
    }
  }, [state.projects, taskProjectId]);

  const stats = useMemo(() => {
    return {
      totalProjects: state.projects.length,
      totalTasks: state.tasks.length,
      inProgress: state.tasks.filter((task) => task.status === "in_progress").length,
      blocked: state.tasks.filter((task) => task.status === "blocked").length,
      overdue: state.tasks.filter(
        (task) => task.dueDate && task.status !== "done" && isPastDate(task.dueDate)
      ).length,
    };
  }, [state]);

  function createProject(event) {
    event.preventDefault();
    if (!projectName.trim() || !projectClient.trim()) {
      return;
    }

    const project = {
      id: uid("project"),
      name: projectName.trim(),
      client: projectClient.trim(),
      priority: projectPriority,
      createdAt: Date.now(),
    };

    setState((prev) => ({ ...prev, projects: [project, ...prev.projects] }));
    setProjectName("");
    setProjectClient("");
    setProjectPriority("medium");
  }

  function createTask(event) {
    event.preventDefault();
    if (!state.projects.length) {
      window.alert("Please create a project first.");
      return;
    }
    if (!taskTitle.trim() || !taskProjectId) {
      return;
    }

    const task = {
      id: uid("task"),
      title: taskTitle.trim(),
      projectId: taskProjectId,
      dueDate: taskDueDate || null,
      notes: taskNotes.trim(),
      status: "backlog",
      createdAt: Date.now(),
    };

    setState((prev) => ({ ...prev, tasks: [task, ...prev.tasks] }));
    setTaskTitle("");
    setTaskDueDate("");
    setTaskNotes("");
  }

  function moveTask(taskId, direction) {
    setState((prev) => {
      const tasks = prev.tasks.map((task) => {
        if (task.id !== taskId) {
          return task;
        }
        const idx = STATUS_ORDER.indexOf(task.status);
        const next = idx + direction;
        if (next < 0 || next >= STATUS_ORDER.length) {
          return task;
        }
        return { ...task, status: STATUS_ORDER[next] };
      });
      return { ...prev, tasks };
    });
  }

  function deleteTask(taskId) {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((task) => task.id !== taskId),
    }));
  }

  function loadDemoData() {
    const projects = [
      {
        id: uid("project"),
        name: "Website Revamp",
        client: "Acme Co.",
        priority: "high",
        createdAt: Date.now(),
      },
      {
        id: uid("project"),
        name: "Q2 Lead Campaign",
        client: "Greenline Labs",
        priority: "medium",
        createdAt: Date.now(),
      },
    ];

    const tasks = [
      {
        id: uid("task"),
        title: "Collect brand assets",
        projectId: projects[0].id,
        dueDate: todayOffset(-1),
        notes: "Need logo pack and latest product screenshots",
        status: "blocked",
        createdAt: Date.now(),
      },
      {
        id: uid("task"),
        title: "Kickoff call prep",
        projectId: projects[0].id,
        dueDate: todayOffset(1),
        notes: "Agenda and timeline draft",
        status: "in_progress",
        createdAt: Date.now(),
      },
      {
        id: uid("task"),
        title: "Draft campaign brief",
        projectId: projects[1].id,
        dueDate: todayOffset(3),
        notes: "",
        status: "backlog",
        createdAt: Date.now(),
      },
    ];

    setState({ projects, tasks });
  }

  return (
    <>
      <header className="topbar">
        <div>
          <h1>FlowDesk</h1>
          <p className="muted">Client work, projects, and tasks in one place.</p>
        </div>
        <button type="button" className="ghost" onClick={loadDemoData}>
          Load Demo Data
        </button>
      </header>

      <main className="layout">
        <aside className="panel">
          <section>
            <h2>New Project</h2>
            <form className="stack" onSubmit={createProject}>
              <label>
                Project Name
                <input
                  required
                  placeholder="Website Revamp"
                  value={projectName}
                  onChange={(event) => setProjectName(event.target.value)}
                />
              </label>
              <label>
                Client
                <input
                  required
                  placeholder="Acme Co."
                  value={projectClient}
                  onChange={(event) => setProjectClient(event.target.value)}
                />
              </label>
              <label>
                Priority
                <select
                  value={projectPriority}
                  onChange={(event) => setProjectPriority(event.target.value)}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </label>
              <button type="submit">Add Project</button>
            </form>
          </section>

          <section>
            <h2>New Task</h2>
            <form className="stack" onSubmit={createTask}>
              <label>
                Task Title
                <input
                  required
                  placeholder="Prepare kickoff deck"
                  value={taskTitle}
                  onChange={(event) => setTaskTitle(event.target.value)}
                />
              </label>
              <label>
                Project
                <select
                  required
                  value={taskProjectId}
                  onChange={(event) => setTaskProjectId(event.target.value)}
                  disabled={!state.projects.length}
                >
                  {!state.projects.length ? (
                    <option value="">Create a project first</option>
                  ) : (
                    state.projects.map((project) => (
                      <option key={project.id} value={project.id}>
                        {project.name} ({project.client})
                      </option>
                    ))
                  )}
                </select>
              </label>
              <label>
                Due Date
                <input
                  type="date"
                  value={taskDueDate}
                  onChange={(event) => setTaskDueDate(event.target.value)}
                />
              </label>
              <label>
                Notes
                <textarea
                  rows={3}
                  placeholder="Optional details"
                  value={taskNotes}
                  onChange={(event) => setTaskNotes(event.target.value)}
                />
              </label>
              <button type="submit">Add Task</button>
            </form>
          </section>
        </aside>

        <section className="main">
          <section className="stats">
            <article className="stat">
              <div className="value">{stats.totalProjects}</div>
              <div className="muted">Projects</div>
            </article>
            <article className="stat">
              <div className="value">{stats.totalTasks}</div>
              <div className="muted">Tasks</div>
            </article>
            <article className="stat">
              <div className="value">{stats.inProgress}</div>
              <div className="muted">In Progress</div>
            </article>
            <article className="stat">
              <div className="value">{stats.blocked}</div>
              <div className="muted">Blocked</div>
            </article>
            <article className="stat">
              <div className="value">{stats.overdue}</div>
              <div className="muted">Overdue</div>
            </article>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Projects</h2>
              <small className="muted">Active client commitments</small>
            </div>
            <div className="project-list">
              {!state.projects.length ? (
                <p className="muted">No projects yet. Add one to start planning work.</p>
              ) : (
                state.projects.map((project) => {
                  const openTasks = state.tasks.filter(
                    (task) => task.projectId === project.id && task.status !== "done"
                  ).length;
                  return (
                    <article className="project-item" key={project.id}>
                      <div className="project-meta">
                        <strong>{project.name}</strong>
                        <span className="muted">{project.client}</span>
                      </div>
                      <div className="project-meta">
                        <span className={`pill ${project.priority}`}>{project.priority}</span>
                        <small className="muted">{openTasks} open</small>
                      </div>
                    </article>
                  );
                })
              )}
            </div>
          </section>

          <section className="board-wrap">
            <div className="board-head">
              <h2>Task Board</h2>
              <small className="muted">Move tasks as work progresses</small>
            </div>
            <div className="board">
              {STATUS_ORDER.map((status) => (
                <section className="column" key={status}>
                  <h3>{STATUS_LABELS[status]}</h3>
                  <div className="task-list">
                    {state.tasks
                      .filter((task) => task.status === status)
                      .map((task) => {
                        const project = state.projects.find((p) => p.id === task.projectId);
                        const idx = STATUS_ORDER.indexOf(task.status);
                        const overdue =
                          task.dueDate && task.status !== "done" && isPastDate(task.dueDate);
                        return (
                          <article className="task-card" key={task.id}>
                            <div className="task-top">
                              <h3 className="task-title">{task.title}</h3>
                              <span className="pill project-pill">
                                {project ? project.name : "Unknown project"}
                              </span>
                            </div>
                            <p className="task-notes muted">{task.notes || "No notes"}</p>
                            <div className="task-bottom">
                              <span className={`due ${overdue ? "overdue" : ""}`}>
                                {task.dueDate ? `Due ${task.dueDate}` : "No due date"}
                              </span>
                              <div className="actions">
                                <button
                                  type="button"
                                  disabled={idx <= 0}
                                  onClick={() => moveTask(task.id, -1)}
                                  title="Move left"
                                >
                                  ←
                                </button>
                                <button
                                  type="button"
                                  disabled={idx >= STATUS_ORDER.length - 1}
                                  onClick={() => moveTask(task.id, 1)}
                                  title="Move right"
                                >
                                  →
                                </button>
                                <button
                                  type="button"
                                  className="danger"
                                  onClick={() => deleteTask(task.id)}
                                  title="Delete task"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    {!state.tasks.some((task) => task.status === status) && (
                      <p className="muted">No tasks.</p>
                    )}
                  </div>
                </section>
              ))}
            </div>
          </section>
        </section>
      </main>
    </>
  );
}
