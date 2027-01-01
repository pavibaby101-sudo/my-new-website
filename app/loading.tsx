export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading page">
      <div className="relative flex h-[100svh] min-h-[640px] w-full items-center justify-center">
        <div className="skeleton absolute inset-0 rounded-none opacity-30" />
        <div className="relative flex w-full max-w-[720px] flex-col items-center gap-4 px-5">
          <div className="skeleton h-14 w-4/5" />
          <div className="skeleton h-14 w-3/5" />
          <div className="skeleton mt-6 h-5 w-2/3" />
          <div className="mt-6 flex gap-3">
            <div className="skeleton h-12 w-40 rounded-full" />
            <div className="skeleton h-12 w-36 rounded-full" />
          </div>
        </div>
      </div>
      <div className="container-x py-24 md:py-32">
        <div className="grid gap-5 md:grid-cols-12">
          <div className="skeleton h-[420px] rounded-[var(--radius)] md:col-span-8" />
          <div className="skeleton h-[420px] rounded-[var(--radius)] md:col-span-4" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="skeleton h-80 rounded-[var(--radius)] md:col-span-4" />
          ))}
        </div>
      </div>
    </div>
  );
}
