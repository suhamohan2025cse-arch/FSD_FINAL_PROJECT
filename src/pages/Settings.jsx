import React, { useEffect, useState } from "react";
import API, { getErrorMessage } from "../services/api";
import {
  Title,
  Muted,
  Card,
  Form,
  Field,
  Input,
  Button,
  ErrorText,
} from "../styles";

export default function Settings() {
  const [user, setUser] = useState({ name: "", email: "" });
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadUser() {
    try {
      const response = await API.get("/auth/me");
      setUser(response.data.data);
      setName(response.data.data.name);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to load your profile."));
    }
  }

  useEffect(() => {
    loadUser();
  }, []);

  async function save(event) {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      const response = await API.patch("/auth/me", { name });
      setUser(response.data.data);
      setName(response.data.data.name);
      setMessage(response.data.message);
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to save your profile."));
    }
  }

  return (
    <>
      <Title>Settings</Title>
      <Muted>Manage your basic profile details.</Muted>
      <Card style={{ marginTop: 20 }}>
        <Form onSubmit={save}>
          <Field>
            Name
            <Input
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </Field>
          <Field>
            Email
            <Input value={user.email} disabled />
          </Field>
          <Button>Save Changes</Button>
          {message && <div>{message}</div>}
          {error && <ErrorText>{error}</ErrorText>}
        </Form>
      </Card>
    </>
  );
}
