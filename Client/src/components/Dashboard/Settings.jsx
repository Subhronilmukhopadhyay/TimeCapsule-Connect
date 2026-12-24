import { useState } from 'react';
import { motion as Motion } from 'framer-motion';
import ProfileSettings from './Settings/ProfileSettings'
import DeleteAccount from './Settings/DeleteAccount';
import PageTitle from './PageTitle';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="mx-auto max-w-4xl">
      <PageTitle title="Settings" />

      {/* Tab Selector */}
      <div className="mb-6 flex w-fit max-w-full gap-1 rounded-full border border-white/90 bg-white/75 p-1.5 shadow-card">
        {['profile', 'delete account'].map((tab) => (
          <button
            key={tab}
            type="button"
            aria-pressed={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className={`relative h-11 rounded-full px-5 font-bold transition-colors first-letter:uppercase ${
              activeTab === tab ? 'text-white' : 'text-soft hover:text-ink'
            }`}
          >
            {activeTab === tab && (
              <Motion.span layoutId="settings-tab" className="absolute inset-0 rounded-full bg-ink" transition={{ type: 'spring', stiffness: 460, damping: 38 }} />
            )}
            <span className="relative block first-letter:uppercase">{tab}</span>
          </button>
        ))}
      </div>

      {/* Tab Panel */}
      {activeTab === 'profile' && <ProfileSettings />}
      {activeTab === 'delete account' && <DeleteAccount />}
    </div>
  );
};

export default Settings;
