import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API, { getErrorMessage } from "../services/api";
import {
  HeaderRow,
  Title,
  Muted,
  Grid,
  Card,
  StatNumber,
  Button,
} from "../styles";

export default function Dashboard() {
  const [data, setData] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
  });
  const [role, setRole] = useState("user");
  const [error, setError] = useState("");
  const nav = useNavigate();

  async function loadDashboard() {
    try {
      const [statsResponse, userResponse] = await Promise.all([
        API.get("/task/getAllTaskStats"),
        API.get("/auth/me"),
      ]);
      const stats = statsResponse.data.data;
      setData({
        total: stats.totalTasks,
        pending: stats.totalPendingTasks,
        inProgress: stats.totalInProgressTasks,
        completed: stats.totalCompletedTasks,
      });
      setRole(userResponse.data.data.role);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to load dashboard data."));
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  return (
    <>
      <HeaderRow>
        <div>
          <Title>Dashboard</Title>
          <Muted>Simple task management for your workspace.</Muted>
        </div>
        {role === "admin" && (
          <Button onClick={() => nav("/tasks/create")}>+ Create Task</Button>
        )}
      </HeaderRow>
      {error && <Muted role="alert">{error}</Muted>}
      <Grid>
        <Card>
          <Muted>Total Tasks</Muted>
          <StatNumber>{data.total}</StatNumber>
        </Card>
        <Card>
          <Muted>Pending</Muted>
          <StatNumber>{data.pending}</StatNumber>
        </Card>
        <Card>
          <Muted>In Progress</Muted>
          <StatNumber>{data.inProgress}</StatNumber>
        </Card>
        <Card>
          <Muted>Completed</Muted>
          <StatNumber>{data.completed}</StatNumber>
        </Card>
      </Grid>
      <Card>
        <h3>Quick overview</h3>
        <p>Use Tasks to manage work in your workspace.</p>
      </Card>
    </>
  );
}
