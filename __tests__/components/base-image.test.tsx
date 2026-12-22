import { render, screen } from "@testing-library/react";
import { BaseImage } from "@/components/ui/base-image";

describe("BaseImage", () => {
  it("renders informative alternative text for meaningful images", () => {
    render(
      <BaseImage
        src="/projects/npm.png"
        alt="normalizedui package preview"
        width={320}
        height={180}
      />,
    );

    expect(
      screen.getByRole("img", { name: "normalizedui package preview" }),
    ).toBeInTheDocument();
  });

  it("supports decorative images with an explicit empty alt attribute", () => {
    const { container } = render(
      <BaseImage src="/file-icon.png" alt="" width={32} height={32} />,
    );

    expect(container.querySelector("img")).toHaveAttribute("alt", "");
  });
});
