"use client";
import { ApiError, createRegistration } from "@/lib/events-api";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import z, { success } from "zod";
import type {Event } from "@/schemas/event"
import {sleep } from "@/components/reusable-ui/RegisterButton"
import { useAuth } from "@/providers/AuthProvider";
import { useRegistrations } from "@/providers/RegistrationProvider";

const schema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  attendance: z.enum(["Online", "In-Person"]),
  agreed: z.boolean().refine((val) => val === true, {
    message: "You need to agree the terms and conditions",
  }),
  notes: z
    .string()
    .max(100, "Notes must be less than 100 characters")
    .optional(),
});
type RegistrationFormData = z.infer<typeof schema>;
const inputClass = (hasError?: boolean) =>
  "w-full rounded-xl border bg-white px-4 py-3 text-slate-700 placeholder:text-slate-400 outline-none transition focus:ring-2 focus:ring-primary " +
  (hasError
    ? "border-red-300 focus:border-red-400"
    : "border-slate-200 focus:border-primary");

const labelClass = "text-sm font-semibold text-slate-700";
const errorClass = "text-xs text-red-600";

export default function RegistrationForm({event}:{event :Event}) {
  const {
    register,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors },
  } = useForm<RegistrationFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      agreed: false,
      attendance: "Online",
      notes: "",
    },
  });

const {userId} = useAuth();
type SubmitStatus = "idle"| "loading" | "success" | "expired" | "full" | "retry" | "already";
const [status, setStatus] = useState<SubmitStatus>("idle");
const { addRegistration } = useRegistrations();

const onSubmit = async (data: RegistrationFormData) => {
  setStatus("loading");
  try {
    await sleep(500);
    const reg =await createRegistration({
      id_event: event.id,
      event_name: event.name,
      event_date:event.date,
      id_user: userId? userId : "",
      date: new Date().toISOString(),
      body: { ...data },
    });
    addRegistration(reg);
    setStatus("success");
  } catch (err) {
     console.log(err);
    if (err instanceof ApiError) {
      if (err.status === 401) return setStatus("expired");
      if (err.status === 409) { 
        if(err.code&&err.code==="FULL_EVENT")
           return setStatus("full");
        if(err.code&&err.code==="USER_ALREADY_REGISTERED")
           return setStatus("already");
        } 
      
      if (err.status === 422) {
        const fieldErrors =
          (err.body as { errors?: Record<string, string> })?.errors ?? {};
        const order = [
          "firstName",
          "lastName",
          "email",
          "attendance",
          "agreed",
          "notes",
        ] as const;
        const invalid = order.filter((n) => n in fieldErrors);
        invalid.forEach((n) =>
          setError(n, { type: "server", message: fieldErrors[n] }),
        );
        if (invalid[0]) {setStatus("idle");return setFocus(invalid[0]);}
      }
    }
    setStatus("retry"); // 500 sau network
  }
};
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
        onSubmit={handleSubmit((data) => onSubmit(data))}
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
            Notes
          </label>
          <textarea
            id="notes"
            {...register("notes")}
            rows={4}
            placeholder="Anything we should know? (optional)"
            className={inputClass(!!errors.notes)}
          />
          {errors.notes && <p className={errorClass}>{errors.notes.message}</p>}
        </div>
        <div>
          <div className="flex items-center gap-3">
            <input
              id="agreed"
              type="checkbox"
              {...register("agreed")}
              className="h-4 w-4 accent-deep-violet"
            />
            <label htmlFor="agreed" className="text-sm text-slate-700">
              I agree to the event participation terms.
            </label>
          </div>
          {errors.agreed && (
            <p className={errorClass}>{errors.agreed.message}</p>
          )}
        </div>

        {status === "expired" && (
          <p role="alert" className={errorClass}>
            Your session has expired. Please sign in again.
          </p>
        )}
        {status === "full" && (
          <p role="alert" className={errorClass}>
            Sorry, this event is full.
          </p>
        )}
        {status === "retry" && (
          <div role="alert" className={errorClass}>
            Something went wrong. Your details are saved.
            <button
              type="button"
              onClick={handleSubmit(onSubmit)}
              className="ml-2 underline"
            >
              Retry
            </button>
          </div>
        )}
        {
          status==="already" &&(
            <span role="alert" className={errorClass}>
            User already registered for this event!
            </span>
          )
        }
        {status === "success" && <p role="status">Registration complete!</p>}

        <button
          type="submit"
          disabled={status === "loading" || status==="success"}
          className="w-full rounded-xl bg-deep-violet px-4 py-3.5 font-semibold text-white shadow-md transition hover:bg-primary disabled:cursor-not-allowed disabled:opacity-50"
        >
          {status == "loading" ? (
            <p>Registering...</p>
          ) : (
            <div className="flex items-center justify-center gap-2">
              Complete registration
              <ArrowRight />{" "}
            </div>
          )}
        </button>

        <p className="text-center text-xs text-slate-500">
          On 422 or 409, keep the inputs and show an explanation.
        </p>
      </form>
    </div>
  );
}
