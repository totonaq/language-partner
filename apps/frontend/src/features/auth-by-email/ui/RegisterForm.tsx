import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { Button, Field } from "@/shared/ui";
import { useRegister } from "../model/useAuth";

export function RegisterForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const register = useRegister();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    register.mutate({ email, password }, { onSuccess: () => navigate("/onboarding") });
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
      {register.isError && <p role="alert">{register.error.message}</p>}
      <Button type="submit" disabled={register.isPending}>
        {register.isPending ? "Creating account..." : "Register"}
      </Button>
    </form>
  );
}
