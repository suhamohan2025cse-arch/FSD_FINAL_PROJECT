import React from "react";
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import API, { getErrorMessage } from "./services/api";
import {
  GlobalStyle,
  Shell,
  Topbar,
  Brand,
  Layout,
  Sidebar,
  Nav,
  NavItem,
  Main,
  ErrorText,
} from "./styles";
import {
  LayoutDashboard,
  ListTodo,
  Users as UsersIcon,
  BarChart3,
  Settings as SettingsIcon,
} from "lucide-react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Tasks from "./pages/Tasks";
import CreateTask from "./pages/CreateTask";
import Users from "./pages/Users";
import Analytics from "./pages/Analytics";
import SettingsPage from "./pages/Settings";

function LayoutShell({ children }) {
  const nav = useNavigate();
  const location = useLocation();
  const [logoutError, setLogoutError] = React.useState("");
  const links = [
    ["/dashboard", "Dashboard", LayoutDashboard],
    ["/tasks", "Tasks", ListTodo],
    ["/users", "Users", UsersIcon],
    ["/analytics", "Analytics", BarChart3],
    ["/settings", "Settings", SettingsIcon],
  ];

  async function logout() {
    setLogoutError("");
    try {
      await API.post("/auth/logout");
      nav("/login", { replace: true });
    } catch (error) {
      setLogoutError(getErrorMessage(error, "Unable to log out."));
    }
  }

  return (
    <Shell>
      <Topbar>
        <Brand>
          Pulse<span>Works</span>
        </Brand>
        <div>
          Student Workspace
          <button onClick={logout} style={{ marginLeft: 12 }}>
            Logout
          </button>
          {logoutError && <ErrorText role="alert">{logoutError}</ErrorText>}
        </div>
      </Topbar>
      <Layout>
        <Sidebar>
          <Nav>
            {links.map(([path, label, Icon]) => (
              <NavItem
                key={path}
                className={location.pathname === path ? "active" : ""}
                onClick={() => nav(path)}
              >
                <Icon size={18} />
                <span className="label">{label}</span>
              </NavItem>
            ))}
          </Nav>
        </Sidebar>
        <Main>{children}</Main>
      </Layout>
    </Shell>
  );
}

function WorkspacePage({ children }) {
  return <LayoutShell>{children}</LayoutShell>;
}

export default function App() {
  return (
    <>
      <GlobalStyle />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<WorkspacePage><Dashboard /></WorkspacePage>} />
        <Route path="/tasks" element={<WorkspacePage><Tasks /></WorkspacePage>} />
        <Route path="/tasks/create" element={<WorkspacePage><CreateTask /></WorkspacePage>} />
        <Route path="/users" element={<WorkspacePage><Users /></WorkspacePage>} />
        <Route path="/analytics" element={<WorkspacePage><Analytics /></WorkspacePage>} />
        <Route path="/settings" element={<WorkspacePage><SettingsPage /></WorkspacePage>} />
      </Routes>
    </>
  );
}
