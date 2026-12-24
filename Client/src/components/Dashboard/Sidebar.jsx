// src/components/Dashboard/Sidebar.jsx
import { motion as Motion } from 'framer-motion';
import { LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import useLogout from '../../services/logout';
import Logo, { LogoMark } from '../Shared/Logo';
import Powder from '../Shared/Powder';
import { NAV_ITEMS } from './navigation';

/** Only shown where there is room for it; a phone gets the dock instead. */
const Sidebar = ({ isOpen, onToggle }) => {
  const navigate = useNavigate();
  const logout = useLogout();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const label = `overflow-hidden whitespace-nowrap transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`;
  const row = `relative flex h-[54px] w-full items-center gap-3 rounded-full pr-4 text-[0.97rem] font-semibold ${isOpen ? 'pl-[5px]' : 'pl-[10px]'}`;

  return (
    <aside
      className={`fixed bottom-5 left-5 top-5 z-40 hidden flex-col overflow-clip rounded-[40px] bg-ink p-[10px] text-white shadow-ink transition-[width] duration-500 ease-spring [--tc-focus:#ffae1f] side:flex ${
        isOpen ? 'w-[250px]' : 'w-[84px]'
      }`}
    >
      <Powder shape="burst" color="var(--color-jamun)" className="-left-24 -top-28 w-[340px] opacity-55" />
      <Powder shape="burst" color="var(--color-gulal)" className="-bottom-36 -left-20 w-[360px] opacity-40" />

      <Link
        to="/dashboard"
        className="relative mb-4 mt-2 flex h-[54px] items-center rounded-full pl-[13px]"
        aria-label="TimeCapsule Connect, dashboard"
      >
        {isOpen ? <Logo onInk short size={38} /> : <LogoMark size={38} />}
      </Link>

      <nav className="relative flex flex-1 flex-col gap-1 overflow-y-auto overflow-x-hidden" aria-label="Pages">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/dashboard'}
            title={isOpen ? undefined : item.name}
            className={({ isActive }) =>
              `${row} group transition-colors duration-200 ${isActive ? 'text-white' : 'text-[#cfc8ea] hover:text-white'}`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <Motion.span
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-full bg-white/16 shadow-[inset_0_0_0_1px_rgb(255_255_255/0.2),inset_0_1px_0_rgb(255_255_255/0.28)]"
                    transition={{ type: 'spring', stiffness: 420, damping: 36 }}
                  />
                )}
                <span
                  className="relative grid size-11 flex-none place-items-center rounded-full transition-transform duration-300 ease-spring group-hover:scale-105"
                  style={{
                    background: isActive ? item.color : 'rgb(255 255 255 / 0.09)',
                    boxShadow: isActive ? 'inset 0 1.5px 0 rgb(255 255 255 / 0.45)' : 'none',
                  }}
                >
                  <item.icon size={20} strokeWidth={2.2} aria-hidden="true" />
                </span>
                <span className={`relative ${label}`}>{item.name}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="relative mt-3 grid gap-1 border-t border-white/12 pt-3">
        <button type="button" className={`${row} text-[#cfc8ea] transition-colors hover:text-white`} onClick={handleLogout} title={isOpen ? undefined : 'Logout'}>
          <span className="grid size-11 flex-none place-items-center rounded-full bg-white/9"><LogOut size={19} aria-hidden="true" /></span>
          <span className={label}>Logout</span>
        </button>
        <button
          type="button"
          className={`${row} text-[#cfc8ea] transition-colors hover:text-white`}
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Make the menu narrow' : 'Make the menu wide'}
        >
          <span className="grid size-11 flex-none place-items-center rounded-full bg-white/9">
            {isOpen ? <PanelLeftClose size={19} aria-hidden="true" /> : <PanelLeftOpen size={19} aria-hidden="true" />}
          </span>
          <span className={label}>Collapse</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
