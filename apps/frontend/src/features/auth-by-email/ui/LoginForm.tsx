import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { Button, Field } from "@/shared/ui";
import { useLogin } from "../model/useAuth";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const login = useLogin();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    login.mutate({ email, password }, { onSuccess: () => navigate("/") });
  }

  return (
    <form onSubmit={handleSubmit}>
      <Field
        label="Email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        required
      />
      <Field
        label="Password"
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        required
        minLength={8}
      />
      {login.isError && <p role="alert">{login.error.message}</p>}
      <Button type="submit" disabled={login.isPending}>
        {login.isPending ? "Logging in..." : "Log in"}
      </Button>
    </form>
  );
}
