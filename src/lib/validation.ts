import { z } from "zod";

export const bookingDetailsSchema = z.object({
  serviceId: z.string().min(1, "Please select a service"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date"),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time"),
  firstName: z.string().min(1, "First name is required").max(60),
  lastName: z.string().min(1, "Last name is required").max(60),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(7, "Enter a valid phone number").max(20),
  note: z.string().max(500).optional().or(z.literal("")),
});

export type BookingDetailsInput = z.infer<typeof bookingDetailsSchema>;

export const registerSchema = z.object({
  name: z.string().min(2, "Name is required").max(80),
  email: z.string().email("Enter a valid email"),
  phone: z.string().max(20).optional().or(z.literal("")),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

// Admin manual booking — lighter than the public flow (no payment).
export const adminBookingSchema = z.object({
  serviceId: z.string().min(1, "Select a service"),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Invalid date"),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Pick a time slot"),
  firstName: z.string().min(1, "First name is required").max(60),
  lastName: z.string().max(60).optional().or(z.literal("")),
  email: z.string().email("Enter a valid email").optional().or(z.literal("")),
  phone: z.string().max(20).optional().or(z.literal("")),
  note: z.string().max(500).optional().or(z.literal("")),
  status: z.enum(["PENDING", "CONFIRMED", "CANCELLED"]).default("CONFIRMED"),
});

export const galleryImageSchema = z.object({
  url: z.string().url(),
  alt: z.string().max(120).optional(),
  category: z.enum(["hero", "gallery"]).default("gallery"),
});
