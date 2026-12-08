import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Rsvp } from "@/components/invitation/sections/Rsvp";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function fill() {
  fireEvent.change(screen.getByLabelText("Nama"), { target: { value: "Ali Baba" } });
  fireEvent.click(screen.getByRole("radio", { name: "Hadir" }));
  fireEvent.change(screen.getByLabelText("Bilangan Tetamu"), { target: { value: "2" } });
  fireEvent.click(screen.getByRole("button", { name: "Hantar RSVP" }));
}

describe("Rsvp form", () => {
  it("posts JSON, disables the button while pending and thanks the guest", async () => {
    let resolve!: (r: Response) => void;
    const fetchMock = vi.fn(() => new Promise<Response>((r) => (resolve = r)));
    vi.stubGlobal("fetch", fetchMock);
    render(<Rsvp invitationId="11111111-1111-4111-8111-111111111111" />);
    fill();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("/api/rsvp");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual({
      invitationId: "11111111-1111-4111-8111-111111111111",
      name: "Ali Baba",
      attending: true,
      pax: 2,
    });
    expect(screen.getByRole("button", { name: /Hantar RSVP/ })).toBeDisabled();
    resolve(new Response(JSON.stringify({ ok: true }), { status: 200 }));
    expect(await screen.findByText("Terima kasih! RSVP anda telah diterima.")).toBeInTheDocument();
  });

  it("shows the server message on 409", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        new Response(
          JSON.stringify({ ok: false, error: "full", message: "Maaf, RSVP telah penuh." }),
          { status: 409 },
        ),
      ),
    );
    render(<Rsvp invitationId="11111111-1111-4111-8111-111111111111" />);
    fill();
    expect(await screen.findByText("Maaf, RSVP telah penuh.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hantar RSVP" })).toBeEnabled();
  });

  it("hides the guest count when Tidak Hadir is chosen", () => {
    render(<Rsvp invitationId="x" />);
    fireEvent.click(screen.getByRole("radio", { name: "Tidak Hadir" }));
    expect(screen.queryByLabelText("Bilangan Tetamu")).not.toBeInTheDocument();
  });

  it("demo card (no invitationId) does not call fetch", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<Rsvp />);
    fill();
    await waitFor(() =>
      expect(screen.getByText("Ini kad contoh — RSVP tidak dihantar.")).toBeInTheDocument(),
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
