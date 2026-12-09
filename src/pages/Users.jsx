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
  Table,
  TableRow,
  DangerButton,
  SecondaryButton,
  ErrorText,
} from "../styles";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  async function load() {
    try {
      const response = await API.get("/user/getAllUsers");
      setUsers(response.data.data);
      setError("");
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to load users."));
    }
  }

  useEffect(() => {
    load();
  }, []);

  function change(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function add(event) {
    event.preventDefault();
    setError("");
    try {
      await API.post("/user/createUser", form);
      setForm({ name: "", email: "", password: "" });
      await load();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to create user."));
    }
  }

  async function block(id) {
    try {
      await API.post("/user/blockUser", { userId: id });
      await load();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to update user status."));
    }
  }

  async function del(id) {
    try {
      await API.delete("/user/deleteUser", { data: { id } });
      await load();
    } catch (requestError) {
      setError(getErrorMessage(requestError, "Unable to delete user."));
    }
  }

  return (
    <>
      <Title>Users</Title>
      <Muted>Create and manage workspace users.</Muted>
      <Card style={{ margin: "20px 0" }}>
        <h3>Add User</h3>
        <Form onSubmit={add}>
          <Field>
            Name
            <Input name="name" value={form.name} onChange={change} required />
          </Field>
          <Field>
            Email
            <Input name="email" type="email" value={form.email} onChange={change} required />
          </Field>
          <Field>
            Temporary Password
            <Input name="password" type="password" value={form.password} onChange={change} required />
          </Field>
          {error && <ErrorText>{error}</ErrorText>}
          <Button>Add User</Button>
        </Form>
      </Card>
      <Table>
        <TableRow style={{ fontWeight: 800 }}>
          <div>Name</div><div>Email</div><div>Role</div><div>Status</div><div>Actions</div>
        </TableRow>
        {users.map((user) => (
          <TableRow key={user._id}>
            <div>{user.name}</div>
            <div>{user.email}</div>
            <div>{user.role}</div>
            <div>{user.status ? "Active" : "Blocked"}</div>
            <div>
              {user.role !== "admin" && (
                <>
                  <SecondaryButton onClick={() => block(user._id)}>
                    {user.status ? "Block" : "Unblock"}
                  </SecondaryButton>{" "}
                  <DangerButton onClick={() => del(user._id)}>Delete</DangerButton>
                </>
              )}
            </div>
          </TableRow>
        ))}
      </Table>
    </>
  );
}
