import { z } from "zod";

export const newRegistrationSchema = z.object({
  id_event: z.string().nonempty("Event ID is required"),
  id_user: z.string().nonempty("User ID is required"),
  event_name: z.string().nonempty("Event name is required"),
  event_date: z.string().nonempty("Event date is required"),
  date: z.string().nonempty("Date is required"),
  body: z
    .object({
      firstName: z.string().nonempty("First name user is required."),
      lastName: z.string().nonempty("Last name is required."),
      email: z.email().nonempty("Email is required"),
      attendance: z.string().nonempty("Attendance is required"),
      agreed: z.boolean().refine((val) => val === true, {
        message: "You must agree the terms and conditions",
      }),
      notes: z
        .string()
        .max(100, "Notes must be maximum 100 characters long")
        .optional(),
    })
    .optional(),
});

export type NewRegistration = z.infer<typeof newRegistrationSchema>;

export const successResponse = <T extends z.ZodTypeAny>(data: T) =>
  z.object({ data, status: z.number(), isSuccess: z.literal(true) });

export const errorResponseSchema = z.object({
  error: z.string(),
  status: z.number(),
  fields: z.array(z.string()).optional(),
  code: z.string().optional(),
  isSuccess: z.literal(false),
});
