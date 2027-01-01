export default function ProductLoading() {
  return (
    <div className="pb-24 pt-10 md:pt-14" aria-busy="true" aria-label="Loading product">
      <div className="container-x">
        <div className="skeleton mb-8 h-4 w-56" />
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14">
          <div className="skeleton aspect-[4/3] rounded-[var(--radius)]" />
          <div className="space-y-4">
            <div className="skeleton h-5 w-32" />
            <div className="skeleton h-12 w-3/4" />
            <div className="skeleton h-7 w-24" />
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-5/6" />
            <div className="mt-6 space-y-2.5">
              <div className="skeleton h-3.5 w-full" />
              <div className="skeleton h-3.5 w-11/12" />
              <div className="skeleton h-3.5 w-4/5" />
            </div>
            <div className="mt-6 flex gap-3">
              <div className="skeleton h-12 w-36 rounded-full" />
              <div className="skeleton h-12 w-36 rounded-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
