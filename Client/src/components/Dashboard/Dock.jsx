import { motion as Motion } from 'framer-motion';
import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from './navigation';

/** The menu on a phone, in both directions. Settings are in the menu behind the person's initials. */
const Dock = () => (
  <nav
    className="fixed inset-x-3 bottom-3 z-40 mx-auto flex max-w-[440px] justify-between rounded-full bg-ink/95 p-[7px] text-white shadow-ink backdrop-blur-xl [--tc-focus:#ffae1f] side:hidden"
    style={{ marginBottom: 'env(safe-area-inset-bottom)' }}
    aria-label="Pages"
  >
    {NAV_ITEMS.filter((item) => item.short).map((item) => (
      <NavLink
        key={item.path}
        to={item.path}
        end={item.path === '/dashboard'}
        className="grid h-[58px] flex-1 place-items-center content-center gap-0.5 rounded-full text-[0.72rem] font-semibold"
      >
        {({ isActive }) => (
          <>
            <span className="relative grid h-[34px] w-12 place-items-center">
              {isActive && (
                <Motion.span
                  layoutId="dock-active"
                  className="absolute inset-0 rounded-full shadow-[inset_0_1.5px_0_rgb(255_255_255/0.45)]"
                  style={{ background: item.color }}
                  transition={{ type: 'spring', stiffness: 460, damping: 38 }}
                />
              )}
              <item.icon className="relative" size={21} strokeWidth={2.2} aria-hidden="true" />
            </span>
            <span className={isActive ? 'text-white' : 'text-[#cfc8ea]'}>{item.short}</span>
          </>
        )}
      </NavLink>
    ))}
  </nav>
);

export default Dock;
