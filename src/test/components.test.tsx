import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { DimensionViewer } from "@/features/product/DimensionViewer";
import { SpatialDimensions } from "@/types";

describe("UI Primitives", () => {
  it("renders Button correctly with text and handles clicks", () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Commission Piece</Button>);

    const btn = screen.getByRole("button", { name: /Commission Piece/i });
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("disables Button and shows loading spinner when isLoading=true", () => {
    render(<Button isLoading>Save Changes</Button>);
    const btn = screen.getByRole("button");
    expect(btn).toBeDisabled();
    expect(screen.getByText(/Loading.../i)).toBeInTheDocument();
  });

  it("renders Input with label, placeholder, and error message", () => {
    render(
      <Input
        label="Delivery Street Address"
        placeholder="e.g. 450 Sutter St"
        error="Physical street address required"
      />
    );

    expect(screen.getByText("Delivery Street Address")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("e.g. 450 Sutter St")).toBeInTheDocument();
    expect(screen.getByText("Physical street address required")).toBeInTheDocument();
  });

  it("renders Badge variants properly", () => {
    render(<Badge variant="terracotta">Ready to Ship</Badge>);
    expect(screen.getByText("Ready to Ship")).toBeInTheDocument();
  });
});

describe("DimensionViewer Component", () => {
  const mockDimensions: SpatialDimensions = {
    unit: "in",
    width: 88,
    depth: 40,
    height: 32,
    weightLbs: 180,
    seatHeight: 17,
    seatDepth: 24,
    minDoorwayWidth: 32,
  };

  it("renders all spatial measurements and positive doorway clearance alert", () => {
    render(<DimensionViewer dimensions={mockDimensions} />);

    expect(screen.getByText("88\"")).toBeInTheDocument();
    expect(screen.getByText("40\"")).toBeInTheDocument();
    expect(screen.getByText("32\"")).toBeInTheDocument();
    expect(screen.getByText("180 lbs")).toBeInTheDocument();
    expect(screen.getByText(/Minimum Doorway Clearance: 32"/i)).toBeInTheDocument();
    expect(screen.getByText(/comfortably clears standard residential doorway/i)).toBeInTheDocument();
  });

  it("renders warning if doorway requirement exceeds 32 inches", () => {
    const tightDimensions: SpatialDimensions = {
      ...mockDimensions,
      minDoorwayWidth: 36,
    };
    render(<DimensionViewer dimensions={tightDimensions} />);

    expect(screen.getByText(/Warning: Requires at least 36" door clearance/i)).toBeInTheDocument();
  });
});
