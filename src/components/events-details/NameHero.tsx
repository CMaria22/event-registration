export default function NameHero({ name }: { name?: string }) {
  return (
    <section
      aria-label="Event name"
      className="relative flex min-h-[260px] items-end overflow-hidden rounded-2xl bg-gradient-to-br from-deep-violet via-primary to-[#9b7cf0] p-6 text-white sm:min-h-[340px] sm:p-10"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -left-10 -top-24 h-64 w-64 rounded-full bg-white/10"
      />

      <div
        aria-hidden
        className="pointer-events-none absolute -top-[60%] left-[28%] h-[220%] w-[90%] rotate-[35deg] rounded-[3rem] bg-white/10"
      />

      <h1 className="relative max-w-md text-4xl font-extrabold uppercase leading-[0.95] tracking-tight drop-shadow-lg sm:text-6xl">
        {name}
      </h1>
    </section>
  );
}
