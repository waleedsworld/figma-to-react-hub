import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Activity } from "lucide-react";
import { DashboardCard } from "./DashboardCard";

describe("DashboardCard", () => {
  it("renders the title", () => {
    render(<DashboardCard title="Weekly reach" />);
    expect(screen.getByText("Weekly reach")).toBeInTheDocument();
  });

  it("renders the description when provided", () => {
    render(<DashboardCard title="Reach" description="Last 7 days" />);
    expect(screen.getByText("Last 7 days")).toBeInTheDocument();
  });

  it("omits the description when not provided", () => {
    const { container } = render(<DashboardCard title="Reach" />);
    expect(container.textContent).toBe("Reach");
  });

  it("renders children inside the content area", () => {
    render(
      <DashboardCard title="Reach">
        <span>chart body</span>
      </DashboardCard>,
    );
    expect(screen.getByText("chart body")).toBeInTheDocument();
  });

  it("renders an icon when supplied", () => {
    const { container } = render(<DashboardCard title="Reach" icon={Activity} />);
    expect(container.querySelector("svg")).not.toBeNull();
  });

  it("applies a custom className to the card root", () => {
    const { container } = render(
      <DashboardCard title="Reach" className="custom-card" />,
    );
    expect(container.querySelector(".custom-card")).not.toBeNull();
  });
});
