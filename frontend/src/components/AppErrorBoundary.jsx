import { Component } from "react";

import { Button } from "@/components/ui/button";

class AppErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="grid min-h-dvh place-items-center bg-background px-6 text-center">
        <div className="max-w-md"><p className="text-sm font-semibold text-primary">MeetSphere</p><h1 className="mt-2 text-2xl font-bold">This screen could not be displayed</h1><p className="mt-3 text-sm leading-6 text-muted-foreground">Your account data is safe. Reload the application to restore this session.</p><Button className="mt-6" onClick={() => window.location.reload()}>Reload application</Button></div>
      </main>
    );
  }
}

export default AppErrorBoundary;
