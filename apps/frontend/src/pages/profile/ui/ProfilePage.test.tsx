import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useCurrentUser } from "@/entities/user";
import { useUpdatePreferences } from "@/features/update-preferences";
import { ProfilePage } from "./ProfilePage";

vi.mock("@/entities/user", () => ({
  useCurrentUser: vi.fn(),
}));

vi.mock("@/features/update-preferences", () => ({
  useUpdatePreferences: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(useUpdatePreferences).mockReturnValue({
    mutate: vi.fn(),
    isPending: false,
    isError: false,
    isSuccess: false,
  } as unknown as ReturnType<typeof useUpdatePreferences>);
});

describe("ProfilePage", () => {
  it("shows a loading state while the query is pending", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: undefined,
      isPending: true,
      isError: false,
    } as unknown as ReturnType<typeof useCurrentUser>);

    render(<ProfilePage />);

    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("shows an error message when the query fails", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: undefined,
      isPending: false,
      isError: true,
    } as unknown as ReturnType<typeof useCurrentUser>);

    render(<ProfilePage />);

    expect(screen.getByText("Failed to load profile.")).toBeInTheDocument();
  });

  it("shows the current user's email and pre-filled level/strictness", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: { id: "1", email: "a@b.com", level: "B1", strictness: "moderate" },
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useCurrentUser>);

    render(<ProfilePage />);

    expect(screen.getByText("Email: a@b.com")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "B1 — Intermediate" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "Moderate" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("saves the picked level/strictness", async () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: { id: "1", email: "a@b.com", level: "B1", strictness: "moderate" },
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useCurrentUser>);
    const mutate = vi.fn();
    vi.mocked(useUpdatePreferences).mockReturnValue({
      mutate,
      isPending: false,
      isError: false,
      isSuccess: false,
    } as unknown as ReturnType<typeof useUpdatePreferences>);
    const user = userEvent.setup();

    render(<ProfilePage />);
    await user.click(screen.getByRole("button", { name: "Strict" }));
    await user.click(screen.getByRole("button", { name: "Save" }));

    expect(mutate).toHaveBeenCalledWith({ level: "B1", strictness: "strict" });
  });

  it("shows an error when saving fails", () => {
    vi.mocked(useCurrentUser).mockReturnValue({
      data: { id: "1", email: "a@b.com", level: "B1", strictness: "moderate" },
      isPending: false,
      isError: false,
    } as unknown as ReturnType<typeof useCurrentUser>);
    vi.mocked(useUpdatePreferences).mockReturnValue({
      mutate: vi.fn(),
      isPending: false,
      isError: true,
      error: new Error("boom"),
      isSuccess: false,
    } as unknown as ReturnType<typeof useUpdatePreferences>);

    render(<ProfilePage />);

    expect(screen.getByRole("alert")).toHaveTextContent("boom");
  });
});
