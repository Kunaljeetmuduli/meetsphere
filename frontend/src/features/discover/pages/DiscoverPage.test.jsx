import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import DiscoverPage, { RequestAction } from "./DiscoverPage";

const api = vi.hoisted(() => ({
  getRecommendedUsers: vi.fn(),
  getOutgoingFriendReqs: vi.fn(),
  sendFriendRequest: vi.fn(),
  cancelFriendRequest: vi.fn(),
  getProfile: vi.fn(),
}));

vi.mock("@/lib/api", () => api);
vi.mock("@/hooks/useAuthUser", () => ({
  default: () => ({
    authUser: {
      _id: "viewer-1",
      fullName: "Kunal",
      nativeLanguage: "english",
      learningLanguage: "spanish",
      timezone: "Asia/Kolkata",
      learningGoals: ["Conversation confidence"],
      proficiencyLevel: "intermediate",
    },
  }),
}));

const LocationProbe = () => {
  const location = useLocation();
  return <output data-testid="location-search">{location.search}</output>;
};

const renderPage = (initialEntry = "/discover") => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <QueryClientProvider client={client}><DiscoverPage /><LocationProbe /></QueryClientProvider>
    </MemoryRouter>
  );
};

describe("DiscoverPage", () => {
  beforeEach(() => {
    api.getRecommendedUsers.mockResolvedValue({ data: [], meta: {} });
    api.getOutgoingFriendReqs.mockResolvedValue([]);
  });

  it("renders contextual match filters and the compact mobile filter action", async () => {
    renderPage();

    expect(await screen.findByText("You are ready. Your lineup is next.")).toBeInTheDocument();
    expect(screen.getByText("They speak")).toBeInTheDocument();
    expect(screen.getByText("They are learning")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /filters/i })).toBeInTheDocument();
  });

  it("moves the connection command through connect, sending, and requested states", async () => {
    const sendRequest = { isPending: false, variables: undefined, mutate: vi.fn() };
    const cancelRequest = { isPending: false, variables: undefined, mutate: vi.fn() };
    const { rerender } = render(<RequestAction user={{ _id: "partner-1" }} sendRequest={sendRequest} cancelRequest={cancelRequest} />);
    expect(screen.getByRole("button", { name: "Connect" })).toBeEnabled();

    rerender(<RequestAction user={{ _id: "partner-1" }} sendRequest={{ ...sendRequest, isPending: true, variables: "partner-1" }} cancelRequest={cancelRequest} />);
    expect(await screen.findByRole("button", { name: "Sending" })).toBeDisabled();

    rerender(<RequestAction user={{ _id: "partner-1" }} requestId="request-1" sendRequest={sendRequest} cancelRequest={cancelRequest} />);
    expect(await screen.findByRole("button", { name: "Requested" })).toBeEnabled();
  });

  it("opens an in-context profile without dropping active filters", async () => {
    const user = userEvent.setup();
    const partner = { _id: "partner-1", username: "marina", fullName: "Marina Silva", nativeLanguage: "english", learningLanguage: "spanish", proficiencyLevel: "intermediate" };
    api.getRecommendedUsers.mockResolvedValue({ data: [partner], meta: {} });
    api.getProfile.mockResolvedValue(partner);
    renderPage("/discover?native=english");

    await user.click(await screen.findByRole("button", { name: "See profile" }));
    expect(screen.getByTestId("location-search")).toHaveTextContent("native=english");
    expect(screen.getByTestId("location-search")).toHaveTextContent("profile=marina");
    expect(await screen.findByRole("heading", { name: "Marina Silva" })).toBeInTheDocument();
  });
});
