import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import HomeRedirect from "./HomeRedirect";

const api = vi.hoisted(() => ({ getUserFriendsPage: vi.fn() }));
vi.mock("@/lib/api", () => api);

const authUser = { _id: "user-1", isOnboarded: true, accountStatus: "active" };
const renderHome = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route path="/" element={<HomeRedirect authUser={authUser} />} />
          <Route path="/messages" element={<h1>Messages home</h1>} />
          <Route path="/discover" element={<h1>Discover home</h1>} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
};

describe("HomeRedirect", () => {
  beforeEach(() => api.getUserFriendsPage.mockReset());

  it("sends returning users with a connection to messages", async () => {
    api.getUserFriendsPage.mockResolvedValue({ data: [{ _id: "friend-1" }], meta: {} });
    renderHome();
    expect(await screen.findByRole("heading", { name: "Messages home" })).toBeInTheDocument();
  });

  it("sends users without a connection to discover", async () => {
    api.getUserFriendsPage.mockResolvedValue({ data: [], meta: {} });
    renderHome();
    expect(await screen.findByRole("heading", { name: "Discover home" })).toBeInTheDocument();
  });

});
