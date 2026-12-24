// components/create-capsule/LeftSidebar.jsx
import React from 'react';
import TextFormatting from './sidebar-components/TextFormatting';
import FontStyle from './sidebar-components/FontStyle';
import Colors from './sidebar-components/Colors';
import MediaInsert from './sidebar-components/MediaInsert';
import styles from './LeftSidebar.module.css';

const LeftSidebar = ({ isOpen }) => {
  return (
    <aside className={`${styles.leftSidebar} ${isOpen ? styles.open : ''}`} aria-label="Fonts, colors and media">
      <MediaInsert />
      <TextFormatting />
      <FontStyle />
      <Colors />
    </aside>
  );
};

export default LeftSidebar;
