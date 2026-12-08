import {
  boolean,
  date,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import type { InvitationContent } from "@/lib/content/schema";
import type { Package } from "@/lib/packages/features";
import type { TemplateDefinition } from "@/lib/templates/types";

export type TemplateStatus = "draft" | "active" | "hidden";
export type InvitationStatus = "draft" | "pending_payment" | "pending_review" | "live";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
};

export const templates = pgTable("templates", {
  id: text("id").primaryKey(),
  definition: jsonb("definition").$type<TemplateDefinition>().notNull(),
  status: text("status").$type<TemplateStatus>().notNull().default("draft"),
  sortOrder: integer("sort_order").notNull().default(0),
  ...timestamps,
});

export const invitations = pgTable("invitations", {
  id: uuid("id").primaryKey().defaultRandom(),
  shortCode: varchar("short_code", { length: 8 }).notNull().unique(),
  slug: varchar("slug", { length: 60 }).unique(),
  templateId: text("template_id").notNull(),
  package: text("package").$type<Package>(),
  status: text("status").$type<InvitationStatus>().notNull().default("draft"),
  content: jsonb("content").$type<InvitationContent>().notNull(),
  weddingDate: date("wedding_date"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  ...timestamps,
});

export const rsvps = pgTable(
  "rsvps",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    invitationId: uuid("invitation_id")
      .notNull()
      .references(() => invitations.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 80 }).notNull(),
    phone: varchar("phone", { length: 20 }),
    attending: boolean("attending").notNull(),
    pax: integer("pax").notNull(),
    ...timestamps,
  },
  (t) => [unique("rsvps_invitation_phone_unique").on(t.invitationId, t.phone)],
);
