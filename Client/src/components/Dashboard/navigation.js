import { Bookmark, Compass, House, MapPin, Package, Settings, Users } from 'lucide-react';

/** The pages behind the sidebar and, on a phone, the dock. Each has its own colour. */
export const NAV_ITEMS = [
  { name: 'Dashboard', short: 'Home', icon: House, path: '/dashboard', color: 'var(--tc-fill-marigold)' },
  { name: 'My Capsules', short: 'Mine', icon: Package, path: '/dashboard/my-capsules', color: 'var(--tc-fill-gulal)' },
  { name: 'Explore', short: 'Explore', icon: Compass, path: '/dashboard/explore', color: 'var(--tc-fill-peacock)' },
  { name: 'Here', short: 'Here', icon: MapPin, path: '/dashboard/here', color: 'var(--tc-fill-tangerine)' },
  { name: 'Shared with me', short: 'Shared', icon: Users, path: '/dashboard/shared-with-me', color: 'var(--tc-fill-neel)' },
  { name: 'Bookmarks', short: 'Saved', icon: Bookmark, path: '/dashboard/bookmarks', color: 'var(--tc-fill-orchid)' },
  { name: 'Settings', icon: Settings, path: '/dashboard/settings', color: 'var(--tc-fill-jamun)' },
];
