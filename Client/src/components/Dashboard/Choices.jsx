import { motion as Motion } from 'framer-motion';

/**
 * A row of buttons of which one is on.
 *
 * @param {object} props
 * @param {string} props.name - unlike any other row on the page
 * @param {string} props.label - says what is chosen, for people who cannot see the row
 * @param {Array<{id: string, title: string, count?: number}>} props.choices
 */
const Choices = ({ name, label, choices, selected, onSelect }) => (
  <div className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border border-white/90 bg-white/75 p-1.5 shadow-card" role="group" aria-label={label}>
    {choices.map(({ id, title, count }) => {
      const isActive = id === selected;
      return (
        <button
          key={id}
          type="button"
          aria-pressed={isActive}
          onClick={() => onSelect(id)}
          className={`relative flex h-10 flex-none items-center gap-2 rounded-full px-4 text-[0.95rem] font-bold transition-colors ${isActive ? 'text-white' : 'text-soft hover:text-ink'}`}
        >
          {isActive && (
            <Motion.span layoutId={`choice-${name}`} className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 460, damping: 38 }} />
          )}
          <span className="relative">{title}</span>
          {count !== undefined && (
            <span className={`relative text-[0.86rem] ${isActive ? 'text-[#cfc8ea]' : 'text-muted'}`}>{count}</span>
          )}
        </button>
      );
    })}
  </div>
);

export default Choices;
