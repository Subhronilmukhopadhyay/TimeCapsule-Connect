// src/pages/Dashboard.jsx
import { useState } from 'react';
import Sidebar from '../components/Dashboard/Sidebar.jsx';
import Dock from '../components/Dashboard/Dock.jsx';
import Header from '../components/Dashboard/Header.jsx';
import Backdrop from '../components/Shared/Backdrop.jsx';
import { Outlet } from 'react-router-dom';

const SIDEBAR_KEY = 'tc-sidebar';

/** As it was left last time; otherwise open where there is room for it. */
const wasOpen = () => {
  const saved = localStorage.getItem(SIDEBAR_KEY);
  return saved ? saved === 'open' : window.innerWidth >= 1280;
};

const Dashboard = () => {
  const [isOpen, setIsOpen] = useState(wasOpen);

  const toggle = () => {
    localStorage.setItem(SIDEBAR_KEY, isOpen ? 'closed' : 'open');
    setIsOpen(!isOpen);
  };

  return (
    <div className="relative min-h-screen">
      <Backdrop />
      <Sidebar isOpen={isOpen} onToggle={toggle} />

      <div
        className={`px-3 pb-32 pt-3 transition-[padding] duration-500 ease-spring sm:px-5 side:pb-12 side:pr-6 side:pt-5 ${
          isOpen ? 'side:pl-[294px]' : 'side:pl-[124px]'
        }`}
      >
        <Header />
        <main className="mx-auto max-w-[1360px] pt-6 md:pt-7">
          <Outlet />
        </main>
      </div>

      <Dock />
    </div>
  );
};

export default Dashboard;
