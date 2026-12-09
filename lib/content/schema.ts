import { z } from "zod";

const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Format masa mestilah HH:mm");
const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tarikh mestilah YYYY-MM-DD")
  .refine((v) => {
    const d = new Date(`${v}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
  }, "Tarikh tidak sah");

/**
 * Every link in invitation content ends up in an href or src on a public page,
 * so only http(s) is allowed: z.url() alone accepts javascript: and data: URLs.
 */
export const httpUrl = z.url({
  protocol: /^https?$/,
  error: "Pautan mesti bermula dengan http:// atau https://",
});

export const venueSchema = z.object({
  name: z.string().min(1).max(120),
  address: z.string().min(1).max(300),
  wazeUrl: httpUrl.optional(),
  mapsUrl: httpUrl.optional(),
});

export const scheduleItemSchema = z.object({
  time: timeSchema,
  label: z.string().min(1).max(80),
});

export const invitationEventSchema = z
  .object({
    id: z.string().min(1),
    title: z.string().min(1).max(60).default("Majlis Perkahwinan"),
    date: dateSchema,
    startTime: timeSchema,
    endTime: timeSchema,
    venue: venueSchema,
    schedule: z.array(scheduleItemSchema).max(12).default([]),
  })
  .refine((e) => e.endTime > e.startTime, {
    message: "Masa tamat mestilah selepas masa mula",
    path: ["endTime"],
  });

export const contactSchema = z.object({
  name: z.string().min(1).max(60),
  relation: z.string().max(40).optional(),
  phone: z.string(),
});

export const salamKautSchema = z.object({
  qrImageUrl: httpUrl.optional(),
  bankName: z.string().optional(),
  accountName: z.string().optional(),
  accountNumber: z.string().optional(),
});

export const extrasSchema = z.object({
  musicUrl: httpUrl.optional(),
  gallery: z.array(httpUrl).max(40).default([]),
  videoUrl: httpUrl.optional(),
  salamKaut: salamKautSchema.optional(),
});

export const invitationContentSchema = z.object({
  greeting: z.string().default("Assalamualaikum Warahmatullahi Wabarakatuh"),
  couple: z.object({
    groomShort: z.string().min(1).max(80),
    groomFull: z.string().min(1).max(80),
    brideShort: z.string().min(1).max(80),
    brideFull: z.string().min(1).max(80),
  }),
  hosts: z.object({
    names: z.array(z.string().min(1).max(100)).min(1).max(4),
    side: z.enum(["lelaki", "perempuan"]),
  }),
  inviteText: z
    .string()
    .min(1)
    .max(400)
    .default(
      "Dengan segala hormatnya kami mempersilakan Dato' | Datin | Tuan | Puan | Encik | Cik seisi keluarga ke majlis perkahwinan anakanda kami",
    ),
  events: z.array(invitationEventSchema).min(1).max(3),
  contacts: z.array(contactSchema).max(4).default([]),
  extras: extrasSchema,
});

export type Venue = z.infer<typeof venueSchema>;
export type InvitationEvent = z.infer<typeof invitationEventSchema>;
export type InvitationContent = z.infer<typeof invitationContentSchema>;
