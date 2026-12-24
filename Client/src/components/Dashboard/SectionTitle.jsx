/** Heads one part of a page: an icon in the colour of what follows, and how many there are. */
const SectionTitle = ({ icon, title, count, color }) => {
  const Icon = icon;
  return (
    <h2 className="mb-4 flex items-center gap-3 px-1 text-[1.3rem] font-bold tracking-[-0.01em]">
      <span
        className="grid size-10 flex-none place-items-center rounded-full text-white shadow-[inset_0_1.5px_0_rgb(255_255_255/0.45)]"
        style={{ background: color }}
      >
        <Icon size={19} strokeWidth={2.3} aria-hidden="true" />
      </span>
      {title}
      {count !== undefined && (
        <span className="rounded-full bg-white px-3 py-0.5 text-[0.95rem] font-bold text-muted shadow-[inset_0_0_0_1px_var(--color-line)]">
          {count}
        </span>
      )}
    </h2>
  );
};

export default SectionTitle;
