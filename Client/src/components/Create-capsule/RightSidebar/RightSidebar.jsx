import React from 'react';
import Collaborators from './sidebar-components/CollaboratorsList';
import Activity from './sidebar-components/ActivityFeed';
import styles from './RightSidebar.module.css';

const RightSidebar = ({ isOpen }) => (
  <aside className={`${styles.rightSidebar} ${isOpen ? styles.open : ''}`} aria-label="People and activity">
    <Collaborators />
    <Activity />
  </aside>
);

export default RightSidebar;
