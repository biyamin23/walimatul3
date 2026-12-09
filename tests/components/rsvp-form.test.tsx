import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Rsvp } from "@/components/invitation/sections/Rsvp";

const ID = "11111111-1111-4111-8111-111111111111";
const RSVP_ID = "22222222-2222-4222-8222-222222222222";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
});

const okResponse = () =>
  new Response(JSON.stringify({ ok: true, rsvpId: RSVP_ID }), { status: 200 });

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
    resolve(okResponse());
    expect(await screen.findByText("Terima kasih! RSVP anda telah diterima.")).toBeInTheDocument();
  });

  it("shows the PDPA notice under the submit button", () => {
    render(<Rsvp invitationId={ID} />);
    expect(
      screen.getByText(
        "Maklumat anda hanya dikongsi dengan pengantin untuk urusan majlis ini dan akan dipadam selepas tempoh kad tamat.",
      ),
    ).toBeInTheDocument();
  });

  it("replaces the form with a confirmation, and Tukar jawapan resubmits with the rsvpId", async () => {
    const fetchMock = vi.fn(async () => okResponse());
    vi.stubGlobal("fetch", fetchMock);
    render(<Rsvp invitationId={ID} />);
    fill();
    expect(await screen.findByText("Terima kasih! RSVP anda telah diterima.")).toBeInTheDocument();
    expect(screen.getByText("Hadir · 2 orang")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Hantar RSVP" })).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(`walimatul:rsvp:${ID}`)!)).toEqual({ rsvpId: RSVP_ID });

    fireEvent.click(screen.getByRole("button", { name: "Tukar jawapan" }));
    expect(screen.getByLabelText("Nama")).toHaveValue("Ali Baba");
    fireEvent.click(screen.getByRole("radio", { name: "Tidak Hadir" }));
    fireEvent.click(screen.getByRole("button", { name: "Hantar RSVP" }));
    expect(await screen.findByText("Tidak Hadir", { selector: "p" })).toBeInTheDocument();

    const [, init] = fetchMock.mock.calls[1] as unknown as [string, RequestInit];
    expect(JSON.parse(init.body as string)).toEqual({
      invitationId: ID,
      name: "Ali Baba",
      attending: false,
      pax: 1,
      rsvpId: RSVP_ID,
    });
  });

  it("sends a stored rsvpId from an earlier visit", async () => {
    localStorage.setItem(`walimatul:rsvp:${ID}`, JSON.stringify({ rsvpId: RSVP_ID }));
    const fetchMock = vi.fn(async () => okResponse());
    vi.stubGlobal("fetch", fetchMock);
    render(<Rsvp invitationId={ID} />);
    fill();
    await screen.findByText("Terima kasih! RSVP anda telah diterima.");
    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(JSON.parse(init.body as string)).toMatchObject({ rsvpId: RSVP_ID });
  });

  it("still works when storage is unavailable", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.stubGlobal("fetch", vi.fn(async () => okResponse()));
    render(<Rsvp invitationId={ID} />);
    fill();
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
