export function SkipLink() {
  return (
    <a
      href="#main"
      className="fixed left-4 top-4 z-[var(--z-overlay)] -translate-y-24 rounded-full bg-primary px-5 py-3 text-small font-medium text-black opacity-0 transition-[transform,opacity] duration-200 ease-[var(--ease-out-expo)] focus-visible:translate-y-0 focus-visible:opacity-100"
    >
      Skip to content
    </a>
  );
}
