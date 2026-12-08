import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Ambient } from "@/components/invitation/effects/Ambient";
import { MusicToggle } from "@/components/invitation/effects/MusicToggle";
import { Opening } from "@/components/invitation/effects/Opening";
import { InvitationView } from "@/components/invitation/InvitationView";
import { Countdown } from "@/components/invitation/sections/Countdown";
import { sampleContent } from "@/lib/content/fixtures";
import { getFeatures, type Package } from "@/lib/packages/features";
import { defaultTemplates } from "@/lib/templates/defaults";
import {
  AMBIENT_VARIANTS,
  OPENING_VARIANTS,
  type AmbientVariant,
} from "@/lib/templates/types";

const template = defaultTemplates[0];

/** jsdom has no matchMedia: install one that answers the reduced-motion query. */
function mockReducedMotion(reduce: boolean) {
  window.matchMedia = vi.fn((query: string) => ({
    matches: reduce && query.includes("prefers-reduced-motion: reduce"),
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(() => false),
  })) as unknown as typeof window.matchMedia;
}

/** jsdom does not implement media playback. */
function mockMedia() {
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  return { play, pause };
}

function renderView(pkg: Package, skipOpening: boolean) {
  return render(
    <InvitationView
      content={sampleContent}
      template={template}
      features={getFeatures(pkg)}
      invitationId="inv-123"
      skipOpening={skipOpening}
    />,
  );
}

const particles = (container: HTMLElement) => container.querySelectorAll("[data-particle]");

beforeEach(() => mockReducedMotion(false));

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  Reflect.deleteProperty(window, "matchMedia");
  document.body.style.overflow = "";
});

describe("Opening", () => {
  it('shows the couple and "Buka Kad"; clicking calls onOpen after the animation', () => {
    vi.useFakeTimers();
    const onOpen = vi.fn();
    render(<Opening variant="envelope" coupleTitle="Aiman & Aisyah" onOpen={onOpen} />);

    expect(screen.getByText("Aiman & Aisyah")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Buka Kad" }));
    expect(onOpen).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(1500));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it.each(OPENING_VARIANTS)("%s: focuses the button, locks scroll and opens once", (variant) => {
    vi.useFakeTimers();
    const onOpen = vi.fn();
    const { unmount } = render(
      <Opening variant={variant} coupleTitle="Aiman & Aisyah" guestName="Pak Long" onOpen={onOpen} />,
    );
    const button = screen.getByRole("button", { name: "Buka Kad" });

    expect(button).toHaveFocus();
    expect(screen.getByRole("dialog", { name: "Aiman & Aisyah" })).toBeInTheDocument();
    expect(screen.getByText("Pak Long")).toBeInTheDocument();
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(button);
    fireEvent.click(button);
    act(() => vi.advanceTimersByTime(1500));
    expect(onOpen).toHaveBeenCalledTimes(1);

    unmount();
    expect(document.body.style.overflow).toBe("");
  });

  it("with reduced motion, opens immediately", () => {
    mockReducedMotion(true);
    const onOpen = vi.fn();
    render(<Opening variant="doors" coupleTitle="Aiman & Aisyah" onOpen={onOpen} />);

    fireEvent.click(screen.getByRole("button", { name: "Buka Kad" }));
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});

describe("Ambient", () => {
  const moving = AMBIENT_VARIANTS.filter((v): v is Exclude<AmbientVariant, "none"> => v !== "none");

  it.each(moving)("%s: draws at most 20 decorative particles that ignore taps", (variant) => {
    const { container } = render(<Ambient variant={variant} />);
    const count = particles(container).length;
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThanOrEqual(20);
    const layer = container.firstElementChild as HTMLElement;
    expect(layer).toHaveAttribute("aria-hidden", "true");
    expect(layer.className).toContain("pointer-events-none");
  });

  it('"none" renders nothing', () => {
    const { container } = render(<Ambient variant="none" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("with reduced motion, renders no particles", () => {
    mockReducedMotion(true);
    const { container } = render(<Ambient variant="petals" />);
    expect(particles(container)).toHaveLength(0);
  });
});

describe("Countdown", () => {
  it("counts down in days, hours, minutes and seconds, every second", () => {
    vi.useFakeTimers();
    const now = new Date("2027-03-19T08:00:00+08:00");
    vi.setSystemTime(now);
    const target = new Date(now.getTime() + ((1 * 24 + 2) * 3600 + 3 * 60 + 4) * 1000);
    render(<Countdown target={target} />);

    for (const label of ["Hari", "Jam", "Minit", "Saat"]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    const timer = screen.getByRole("timer");
    expect(timer).toHaveTextContent("1Hari02Jam03Minit04Saat");

    act(() => vi.advanceTimersByTime(1000));
    expect(timer).toHaveTextContent("03Saat");
  });

  it("says the majlis is on once the time has passed", () => {
    render(<Countdown target={new Date("2020-01-01T10:00:00+08:00")} />);
    expect(screen.getByText("Majlis sedang/telah berlangsung")).toBeInTheDocument();
    expect(screen.queryByText("Hari")).not.toBeInTheDocument();
  });
});

describe("InvitationView effects", () => {
  it('basic has no countdown; premium shows "Hari"', () => {
    renderView("basic", true);
    expect(screen.queryByText("Hari")).not.toBeInTheDocument();
    cleanup();

    renderView("premium", true);
    expect(screen.getByText("Hari")).toBeInTheDocument();
  });

  it("skipOpening shows the invitation with no opening screen", () => {
    renderView("premium", true);
    expect(screen.queryByRole("button", { name: "Buka Kad" })).not.toBeInTheDocument();
    expect(screen.getByRole("main")).not.toHaveAttribute("inert");
  });

  it("music starts on the Buka Kad click, once, then focus moves to the main heading", () => {
    vi.useFakeTimers();
    const { play, pause } = mockMedia();
    renderView("premium", false);
    expect(play).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Buka Kad" }));
    expect(play).toHaveBeenCalledTimes(1);

    act(() => vi.advanceTimersByTime(1500));
    expect(screen.queryByRole("button", { name: "Buka Kad" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveFocus();
    expect(play).toHaveBeenCalledTimes(1);
    expect(pause).not.toHaveBeenCalled();
  });

  it("basic has no music toggle", () => {
    renderView("basic", true);
    expect(screen.queryByRole("button", { name: /muzik/ })).not.toBeInTheDocument();
  });
});

describe("MusicToggle", () => {
  it("without autoStart stays paused until the toggle is pressed, then toggles", async () => {
    const { play, pause } = mockMedia();
    render(<MusicToggle src="https://example.com/lagu.mp3" autoStart={false} />);
    expect(play).not.toHaveBeenCalled();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Hidupkan muzik" }));
    });
    expect(play).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Matikan muzik" }));
    expect(pause).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Hidupkan muzik" })).toBeInTheDocument();
  });
});
