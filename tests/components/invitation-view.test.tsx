import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InvitationView } from "@/components/invitation/InvitationView";
import { ThankYou } from "@/components/invitation/sections/ThankYou";
import type { InvitationContent } from "@/lib/content/schema";
import {
  longNamesContent,
  minimalContent,
  sampleContent,
  threeEventsContent,
} from "@/lib/content/fixtures";
import { getFeatures, type Package } from "@/lib/packages/features";
import { defaultTemplates } from "@/lib/templates/defaults";

const template = defaultTemplates[0];

function renderView(content: InvitationContent, pkg: Package) {
  return render(
    <InvitationView
      content={content}
      template={template}
      features={getFeatures(pkg)}
      invitationId="inv-123"
      skipOpening
    />,
  );
}

const galleryImages = () => screen.queryAllByRole("img", { name: /^Galeri \d+$/ });

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("InvitationView", () => {
  it("sample + premium shows names, date, schedule, contacts and salam kaut without branding", () => {
    renderView(sampleContent, "premium");
    expect(screen.getAllByText("Aiman").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Sabtu, 20 Mac 2027").length).toBeGreaterThan(0);
    expect(screen.getByRole("heading", { name: "Aturcara Majlis" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Hubungi" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Salam Kaut" })).toBeInTheDocument();
    expect(screen.queryByText("Dibuat dengan walimatul.my")).not.toBeInTheDocument();
    expect(galleryImages()).toHaveLength(6);
  });

  it("sample + basic shows branding, no salam kaut and no gallery", () => {
    renderView(sampleContent, "basic");
    expect(screen.getByText("Dibuat dengan walimatul.my")).toBeInTheDocument();
    expect(screen.queryByText("Salam Kaut")).not.toBeInTheDocument();
    expect(galleryImages()).toHaveLength(0);
  });

  it("minimal + premium hides empty sections and builds a Waze link", () => {
    renderView(minimalContent, "premium");
    expect(screen.queryByText("Aturcara Majlis")).not.toBeInTheDocument();
    expect(screen.queryByText("Hubungi")).not.toBeInTheDocument();
    expect(screen.queryByText("Salam Kaut")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Waze" }).getAttribute("href")).toMatch(
      /^https:\/\/waze\.com\/ul\?q=/,
    );
    expect(screen.getByRole("link", { name: "Google Maps" })).toHaveAttribute(
      "href",
      expect.stringMatching(/^https:\/\/www\.google\.com\/maps\//),
    );
  });

  it("renders only as many events as the package allows", () => {
    const titles = ["Majlis Akad Nikah", "Majlis Bersanding", "Majlis Bertandang"];
    const shown = () => titles.filter((t) => screen.queryByText(t) !== null);

    renderView(threeEventsContent, "premium");
    expect(shown()).toHaveLength(1);
    cleanup();

    renderView(threeEventsContent, "eksklusif");
    expect(shown()).toEqual(titles);
  });

  it("caps the gallery at the package limit", () => {
    const gallery = Array.from({ length: 30 }, (_, i) => `https://example.com/g/${i}.jpg`);
    renderView({ ...sampleContent, extras: { ...sampleContent.extras, gallery } }, "premium");
    const imgs = galleryImages();
    expect(imgs).toHaveLength(20);
    expect(imgs[0]).toHaveAttribute("loading", "lazy");
    expect(imgs[0]).toHaveAccessibleName("Galeri 1");
  });

  it("embeds video only for packages with video", () => {
    const content = {
      ...sampleContent,
      extras: { ...sampleContent.extras, videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
    };
    const { container } = renderView(content, "premium");
    expect(container.querySelector("iframe")).toBeNull();
    cleanup();

    const eks = renderView(content, "eksklusif");
    const iframe = eks.container.querySelector("iframe");
    expect(iframe).not.toBeNull();
    expect(iframe!.getAttribute("src")).toContain("youtube-nocookie.com");
  });

  it("sets the template's CSS variables on the root element", () => {
    const { container } = renderView(sampleContent, "premium");
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute("style")).toContain("--accent");
    expect(root.style.getPropertyValue("--accent")).toBe(template.colors.accent);
  });

  it("links contacts to tel: and wa.me", () => {
    renderView(sampleContent, "premium");
    const calls = screen.getAllByRole("link", { name: /^Telefon/ });
    const was = screen.getAllByRole("link", { name: /^WhatsApp/ });
    expect(calls[0]).toHaveAttribute("href", "tel:+60121234567");
    expect(was[0]).toHaveAttribute("href", "https://wa.me/60121234567");
    expect(was[1]).toHaveAttribute("href", "https://wa.me/60127654321");
  });

  it("offers Google Calendar and an .ics download", async () => {
    renderView(sampleContent, "premium");
    expect(screen.getByRole("heading", { name: "Tambah ke Kalendar" })).toBeInTheDocument();
    const google = screen.getByRole("link", { name: "Google Calendar" });
    expect(google.getAttribute("href")).toMatch(/^https:\/\/calendar\.google\.com\//);
    expect(google.getAttribute("href")).toContain("Walimatul+Urus+Aiman+%26+Aisyah");

    const createObjectURL = vi.fn<(b: Blob) => string>(() => "blob:ics");
    const revokeObjectURL = vi.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    fireEvent.click(screen.getByRole("button", { name: /\.ics/ }));

    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(click).toHaveBeenCalledTimes(1);
    const blob = createObjectURL.mock.calls[0][0];
    expect(blob.type).toContain("text/calendar");
    const text = await blob.text();
    expect(text).toContain("BEGIN:VCALENDAR");
    expect(text).toContain("SUMMARY:Walimatul Urus Aiman & Aisyah");
    expect(text).toContain("UID:inv-123-majlis-resepsi@walimatul.my");
  });

  it("calendar title names the hosting side's child first", () => {
    renderView(minimalContent, "premium");
    const google = screen.getByRole("link", { name: "Google Calendar" });
    expect(google.getAttribute("href")).toContain("Walimatul+Urus+Sofea+%26+Hafiz");
  });

  it("shows salam kaut bank details", () => {
    renderView(sampleContent, "premium");
    expect(screen.getByText("Maybank")).toBeInTheDocument();
    expect(screen.getByText("1234567890")).toBeInTheDocument();
  });

  it("lets long names and venue names wrap anywhere", () => {
    renderView(longNamesContent, "premium");
    const venue = screen.getByText(longNamesContent.events[0].venue.name);
    expect(venue.className).toContain("[overflow-wrap:anywhere]");
    const name = screen.getByText(longNamesContent.couple.groomFull);
    expect(name.className).toContain("[overflow-wrap:anywhere]");
  });
});

describe("ThankYou", () => {
  it("thanks guests for the given couple", () => {
    render(<ThankYou coupleTitle="Aiman & Aisyah" />);
    expect(screen.getByRole("heading", { name: "Aiman & Aisyah" })).toBeInTheDocument();
    expect(screen.getByText(/Terima kasih/)).toBeInTheDocument();
  });
});
