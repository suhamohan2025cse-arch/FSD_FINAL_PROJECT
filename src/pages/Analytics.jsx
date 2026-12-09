import React, { useEffect, useState } from "react";
import { Title, Muted, Grid, Card, StatNumber, ErrorText } from "../styles";
import API, { getErrorMessage } from "../services/api";

export default function Analytics() {
  const [data, setData] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
  });
  const [error, setError] = useState("");

  async function loadAnalytics() {
    try {
      const response = await API.get("/task/getAllTaskStats");
      const stats = response.data.data;
      setData({
        total: stats.totalTasks,
        pending: stats.totalPendingTasks,
        inProgress: stats.totalInProgressTasks,
        completed: stats.totalCompletedTasks,
      });
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to load analytics."));
    }
  }

  useEffect(() => {
    loadAnalytics();
  }, []);

  return (
    <>
      <Title>Analytics</Title>
      <Muted>Simple overview of task progress.</Muted>
      {error && <ErrorText role="alert">{error}</ErrorText>}
      <Grid style={{ marginTop: 20 }}>
        <Card>
          <Muted>Total</Muted>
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
    </>
  );
}
