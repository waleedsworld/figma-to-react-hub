import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { NavLink } from "./NavLink";

describe("NavLink", () => {
  it("renders an anchor pointing at its destination", () => {
    render(
      <MemoryRouter initialEntries={["/other"]}>
        <NavLink to="/topics">Topics</NavLink>
      </MemoryRouter>,
    );
    const link = screen.getByRole("link", { name: "Topics" });
    expect(link).toHaveAttribute("href", "/topics");
  });

  it("applies the base className", () => {
    render(
      <MemoryRouter initialEntries={["/other"]}>
        <NavLink to="/topics" className="nav-base">
          Topics
        </NavLink>
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "Topics" })).toHaveClass("nav-base");
  });

  it("adds the active class when the route matches", () => {
    render(
      <MemoryRouter initialEntries={["/topics"]}>
        <NavLink to="/topics" className="nav-base" activeClassName="is-active">
          Topics
        </NavLink>
      </MemoryRouter>,
    );
    const link = screen.getByRole("link", { name: "Topics" });
    expect(link).toHaveClass("nav-base");
    expect(link).toHaveClass("is-active");
  });

  it("does not add the active class on a non-matching route", () => {
    render(
      <MemoryRouter initialEntries={["/other"]}>
        <NavLink to="/topics" className="nav-base" activeClassName="is-active">
          Topics
        </NavLink>
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "Topics" })).not.toHaveClass("is-active");
  });
});
