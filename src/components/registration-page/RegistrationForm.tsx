"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import z from "zod";

const schema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  attendance: z.enum(["Online", "In-Person"]),
  notes: z
    .string()
    .max(100, "Notes must be less than 100 characters")
    .optional(),
});

const inputClass = (hasError?: boolean) =>
  "w-full rounded-xl border bg-white px-4 py-3 text-slate-700 placeholder:text-slate-400 outline-none transition focus:ring-2 focus:ring-primary " +
  (hasError
    ? "border-red-300 focus:border-red-400"
    : "border-slate-200 focus:border-primary");

const labelClass = "text-sm font-semibold text-slate-700";
const errorClass = "text-xs text-red-600";

export default function RegistrationForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      attendance: "Online",
      notes: "",
    },
  });
  const [agreement, setAgreement] = useState(false);
  return (
    <div className="mx-auto w-full max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
      <span className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-deep-violet">
        Step 1 of 1
      </span>
      <h1 className="mt-4 text-3xl font-bold text-slate-800">
        Registration details
      </h1>
      <p className="mt-3 text-sm text-slate-500">
        Fields marked * are required.
      </p>

      <form
        onSubmit={handleSubmit((data) => console.log(data))}
        className="mt-6 flex flex-col gap-5"
        noValidate
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor="firstName" className={labelClass}>
              First name *
            </label>
            <input
              id="firstName"
              {...register("firstName")}
              placeholder="Alice"
              className={inputClass(!!errors.firstName)}
            />
            {errors.firstName && (
              <p className={errorClass}>{errors.firstName.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="lastName" className={labelClass}>
              Last name *
            </label>
            <input
              id="lastName"
              {...register("lastName")}
              placeholder="Morgan"
              className={inputClass(!!errors.lastName)}
            />
            {errors.lastName && (
              <p className={errorClass}>{errors.lastName.message}</p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="email" className={labelClass}>
            Email address *
          </label>
          <input
            id="email"
            {...register("email")}
            placeholder="alice@example.com"
            type="email"
            className={inputClass(!!errors.email)}
          />
          {errors.email && <p className={errorClass}>{errors.email.message}</p>}
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="attendance" className={labelClass}>
            Attendance type *
          </label>
          <select
            id="attendance"
            {...register("attendance")}
            className={inputClass(!!errors.attendance)}
          >
            <option value="Online">Online</option>
            <option value="In-Person">In person</option>
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="notes" className={labelClass}>
            Additional notes (optional)
          </label>
          <textarea
            id="notes"
            {...register("notes")}
            placeholder="Accessibility needs, questions..."
            rows={3}
            className={inputClass(!!errors.notes)}
          />
          {errors.notes && <p className={errorClass}>{errors.notes.message}</p>}
        </div>

        <div className="flex items-center gap-3">
          <input
            id="agreement"
            type="checkbox"
            name="agreement"
            checked={agreement}
            onChange={(e) => setAgreement(e.target.checked)}
            className="h-4 w-4 accent-deep-violet"
          />
          <label htmlFor="agreement" className="text-sm text-slate-700">
            I agree to the event participation terms.
          </label>
        </div>

        <button
          type="submit"
          disabled={!agreement}
          className="w-full rounded-xl bg-deep-violet px-4 py-3.5 font-semibold text-white shadow-md transition hover:bg-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          <div className="flex items-center justify-center gap-2">
            Complete registration
            <ArrowRight />{" "}
          </div>
        </button>

        <p className="text-center text-xs text-slate-500">
          On 422 or 409, keep the inputs and show an explanation.
        </p>
      </form>
    </div>
  );
}
