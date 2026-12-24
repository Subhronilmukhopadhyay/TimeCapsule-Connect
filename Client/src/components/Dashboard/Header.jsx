import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { LogOut, Plus, Search, Settings } from 'lucide-react';
import useLogout from '../../services/logout';
import Avatar from '../Shared/Avatar';
import { LogoMark } from '../Shared/Logo';
import Notifications from './Notifications';
import { POPOVER } from './popover';

const Header = () => {
  const [showDropdown, setShowDropdown] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const user = useSelector((state) => state.auth.userData);
  const logout = useLogout();
  const name = user?.name || user?.username;

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const handleSearch = (event) => {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get('q').trim();
    if (query) navigate(`/dashboard/search?q=${encodeURIComponent(query)}`);
  };

  useEffect(() => {
    if (!showDropdown) return;
    const onPress = (event) => {
      if (!menuRef.current?.contains(event.target)) setShowDropdown(false);
    };
    const onKey = (event) => event.key === 'Escape' && setShowDropdown(false);
    document.addEventListener('mousedown', onPress);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPress);
      document.removeEventListener('keydown', onKey);
    };
  }, [showDropdown]);

  const row = 'flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-left font-semibold transition-colors hover:bg-jamun-tint hover:text-jamun-deep';

  return (
    <header className="sticky top-3 z-30 mx-auto flex max-w-[1360px] items-center gap-2 rounded-full border border-white/90 bg-white/78 p-[7px] shadow-card backdrop-blur-xl backdrop-saturate-150 sm:gap-3 md:top-5">
      <Link to="/dashboard" className="grid size-11 flex-none place-items-center rounded-full side:hidden" aria-label="TimeCapsule Connect, dashboard">
        <LogoMark size={32} />
      </Link>

      {/* Search */}
      <form role="search" onSubmit={handleSearch} className="relative min-w-0 flex-1 md:max-w-[460px]">
        <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={19} aria-hidden="true" />
        <input
          key={params.get('q')}
          type="search"
          name="q"
          defaultValue={params.get('q') ?? ''}
          placeholder="Search"
          aria-label="Search capsules, places and people"
          className="h-[46px] w-full rounded-full bg-mist pl-11 pr-4 font-medium outline-none ring-inset transition-shadow placeholder:text-muted hover:ring-[1.5px] hover:ring-line focus:bg-white focus:ring-2 focus:ring-jamun"
        />
      </form>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        {/* New Capsule Button */}
        <Link to="/create-capsule" className="tc-btn tc-btn-primary max-sm:!w-[46px] max-sm:!px-0" aria-label="New capsule">
          <Plus size={20} strokeWidth={2.6} />
          <span className="hidden sm:inline">New capsule</span>
        </Link>

        <Notifications />

        {/* Profile Dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            className="block rounded-full transition-transform duration-300 ease-spring hover:scale-105"
            aria-expanded={showDropdown}
            aria-label={`Account of ${name}`}
            onClick={() => setShowDropdown((open) => !open)}
          >
            <Avatar id={user?.id} name={name} size={46} />
          </button>

          <AnimatePresence>
            {showDropdown && (
              <Motion.div {...POPOVER} className="absolute right-0 top-[60px] z-30 w-64 origin-top-right rounded-[30px] bg-white p-2.5 shadow-lift">
                <div className="mb-2 rounded-[22px] bg-mist px-4 py-3">
                  <p className="truncate font-bold">{name}</p>
                  {user?.email && <p className="truncate text-sm text-muted">{user.email}</p>}
                </div>
                <Link to="/dashboard/settings" className={row} onClick={() => setShowDropdown(false)}>
                  <Settings size={19} aria-hidden="true" /> Settings
                </Link>
                <button type="button" className={row} onClick={handleLogout}>
                  <LogOut size={19} aria-hidden="true" /> Logout
                </button>
              </Motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default Header;
