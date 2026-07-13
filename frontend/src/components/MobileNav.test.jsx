import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";

import MobileNav from "./MobileNav";

describe("MobileNav", () => {
  it("marks the current destination and keeps every primary route available", () => {
    render(<MemoryRouter initialEntries={["/discover"]}><MobileNav /></MemoryRouter>);

    expect(screen.getByRole("link", { name: "Discover" })).toHaveClass("text-primary");
    expect(screen.getAllByRole("link")).toHaveLength(5);
    expect(screen.getByRole("link", { name: "Messages" })).toHaveAttribute("href", "/messages");
  });
});
