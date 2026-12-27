import { Component } from "react";
import { Badge, Button, Card, FullPageCenter } from "./UI.jsx";

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || "An unexpected error occurred.",
    };
  }

  componentDidCatch(error, info) {
    console.error("TenantOS UI Error:", error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <FullPageCenter>
          <Card style={{ maxWidth: "460px", width: "100%", textAlign: "center" }}>
            <Badge $tone="danger">Unexpected Error</Badge>
            <h1 style={{ margin: "0.75rem 0 0.5rem", fontSize: "1.35rem" }}>
              Something went wrong
            </h1>
            <p style={{ color: "var(--color-text-muted)", marginBottom: "1.25rem" }}>
              {this.state.errorMessage}
            </p>
            <Button type="button" onClick={this.handleReload}>
              Reload Workspace
            </Button>
          </Card>
        </FullPageCenter>
      );
    }

    return this.props.children;
  }
}