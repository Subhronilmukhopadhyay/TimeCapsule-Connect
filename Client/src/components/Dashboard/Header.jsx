import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useEffect, useRef, useState } from 'react';
import useLogout from '../../services/logout';
import Notifications from './Notifications';

const Header = ({ isOpen }) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const user = useSelector((state) => state.auth.userData);
  const logout = useLogout();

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
    document.addEventListener('mousedown', onPress);
    return () => document.removeEventListener('mousedown', onPress);
  }, [showDropdown]);

  return (
    <header
      className={`flex items-center justify-between bg-white shadow-sm p-4 fixed top-0 transition-all duration-300 z-20 h-14 rounded-l-sm ${
        isOpen ? 'left-64' : 'left-16'
      } right-0 ml-0.5`}
    >
      {/* Search */}
      <form role="search" onSubmit={handleSearch} className="flex items-center min-w-0 flex-1 md:flex-none md:w-1/3 pl-1 md:pl-0">
        <input
          key={params.get('q')}
          type="search"
          name="q"
          defaultValue={params.get('q') ?? ''}
          placeholder="Search..."
          aria-label="Search capsules"
          className="w-full max-w-[200px] p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </form>

      {/* Right Icons */}
      <div className="flex items-center space-x-3 sm:space-x-4 relative ml-2">

      {/* New Capsule Button */}
      <Link
        to="/create-capsule"
        className="bg-blue-500 hover:bg-blue-600 text-white text-sm px-3 py-1.5 rounded-lg whitespace-nowrap transition-all duration-200"
      >
        + New<span className="hidden sm:inline"> Capsule</span>
      </Link>


        <Notifications />

        {/* Profile Dropdown */}
        <div className="relative pr-2 pl-2" ref={menuRef}>
          <button
            type="button"
            className="font-medium cursor-pointer hover:underline max-w-20 sm:max-w-32 truncate block"
            aria-expanded={showDropdown}
            onClick={() => setShowDropdown((open) => !open)}
          >
            {user?.name || user?.username}
          </button>

          {showDropdown && (
            <div className="absolute right-0 top-10 bg-white shadow-lg rounded-lg p-2 z-30">
              <Link
                to="/dashboard/settings"
                className="block px-4 py-2 hover:bg-gray-100"
                onClick={() => setShowDropdown(false)}
              >
                Settings
              </Link>
              <button
                type="button"
                className="block w-full text-left px-4 py-2 hover:bg-gray-100 cursor-pointer"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
