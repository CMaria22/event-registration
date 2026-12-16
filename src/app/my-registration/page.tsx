import Link from "next/link";
import RegistrationsCatalog from "@/components/registrations-page/RegistrationsCatalog";
import { UserSelector } from "@/components/user/UserSelector";

export default async function MyRegistrationPage() {
  return (
    <div className="min-h-screen bg-[#F5F6FA] text-[#1E2235]">
      <UserSelector />

      <main className="mx-auto w-full max-w-6xl px-6 py-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[32px] font-bold tracking-tight text-[#1E2235]">
              My registrations
            </h1>
            <p className="mt-1 text-sm text-[#646A82]">
              Your upcoming and past events
            </p>
          </div>

          <Link
            href="/events"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#E4E6FA] px-4 py-2.5 text-xs font-semibold text-deep-violet transition-colors hover:bg-[#D8DBFA] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A47D5]"
          >
            <span>Explore events</span>
            <span aria-hidden="true">→</span>
          </Link>
        </header>

        <section className="mt-7">
          <RegistrationsCatalog />
        </section>
      </main>
    </div>
  );
}
