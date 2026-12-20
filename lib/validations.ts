import { z } from "zod";

const phone = z
  .string()
  .trim()
  .regex(/^(\+?88)?01[3-9]\d{8}$|^\+?\d{10,15}$/, "Enter a valid phone number");

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});
export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Full name must be at least 2 characters"),
    email: z.string().trim().email("Enter a valid email address"),
    phone,
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Za-z]/, "Include at least one letter")
      .regex(/\d/, "Include at least one number"),
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((v) => v.password === v.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });
export type RegisterValues = z.infer<typeof registerSchema>;

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  phone,
  address: z.string().trim().optional(),
  image: z.string().optional(),
});
export type ProfileValues = z.infer<typeof profileSchema>;

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  description: z.string().trim().min(10, "Description must be at least 10 characters"),
  examples: z.string().trim().optional(),
  pricePerKg: z.number({ message: "Enter a price" }).positive("Price must be greater than 0"),
  image: z.string().min(1, "Category image is required"),
  isActive: z.boolean(),
});
export type CategoryValues = z.infer<typeof categorySchema>;

export const operatorSchema = z.object({
  name: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Enter a valid email address"),
  phone,
  password: z.string().min(8, "Temporary password must be at least 8 characters"),
});
export type OperatorValues = z.infer<typeof operatorSchema>;

export const operatorUpdateSchema = operatorSchema.omit({ email: true, password: true });
export type OperatorUpdateValues = z.infer<typeof operatorUpdateSchema>;

export const areaSchema = z.object({
  name: z.string().trim().min(2, "Area name is required"),
  city: z.string().trim().min(2, "City or district is required"),
  description: z.string().trim().min(5, "Add a short description"),
  isActive: z.boolean(),
});
export type AreaValues = z.infer<typeof areaSchema>;

export const pickupInfoSchema = z.object({
  pickupAddress: z.string().trim().min(8, "Enter the full pickup address"),
  area: z.string().min(1, "Select a service area"),
  preferredDate: z.string().min(1, "Select a pickup date"),
  preferredTimeSlot: z.string().min(1, "Select a time slot"),
  instructions: z.string().trim().max(500).optional(),
});
export type PickupInfoValues = z.infer<typeof pickupInfoSchema>;

export const rejectSchema = z.object({
  reason: z.string().trim().min(5, "Please give a reason (min 5 characters)"),
});

export const scheduleSchema = z.object({
  date: z.string().min(1, "Select a pickup date"),
  timeSlot: z.string().min(1, "Select a time slot"),
});
export type ScheduleValues = z.infer<typeof scheduleSchema>;
