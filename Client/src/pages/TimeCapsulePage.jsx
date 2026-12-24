// pages/CreateCapsule.jsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useBlocker, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { AnimatePresence } from 'framer-motion';
import { Slate } from 'slate-react';

import { EditorProvider, useEditor } from '../services/EditorContext';
import { formatOpeningDay } from '../services/dates';
import useKeyboardRoom from '../services/useKeyboardRoom';

// Capsule UI Components
import Message from '../components/Message/Message';
import Backdrop from '../components/Shared/Backdrop';
import { LogoMark } from '../components/Shared/Logo';
import NavBar from '../components/Create-capsule/Navbar/Navbar';
import SaveNotice from '../components/Create-capsule/SaveNotice/SaveNotice';
import LeftSidebar from '../components/Create-capsule/SidebarLeft/SidebarLeft';
import ContentArea from '../components/Create-capsule/ContentArea/ContentArea';
import RightSidebar from '../components/Create-capsule/RightSidebar/RightSidebar';
import FloatingToolbar from '../components/Create-capsule/FloatingToolbar/FloatingToolbar';
import PreviewModal from '../components/Create-capsule/modals/PreviewModal';
import LockModal from '../components/Create-capsule/modals/LockModal';
import styles from '../styles/Create-Capsule.module.css';

/** Saves before moving to another page of the app, and asks when that fails. */
const LeaveGuard = () => {
  const { hasUnsaved, saveNow } = useEditor();
  const blocker = useBlocker(({ nextLocation }) => !nextLocation.state?.editorKey && hasUnsaved());

  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    saveNow().then(() => {
      if (!hasUnsaved() || window.confirm('Some of your changes are not saved yet. Leave anyway?')) {
        blocker.proceed();
      } else {
        blocker.reset();
      }
    });
  }, [blocker, hasUnsaved, saveNow]);

  return null;
};

/** Explains why a capsule could not be opened for editing. */
const OpeningProblem = ({ error, capsuleId, onRetry }) => {
  const reading = <Link to={`/view-capsule/${capsuleId}`}>Open the reading page</Link>;
  const dashboard = <Link to="/dashboard">Go to the dashboard</Link>;

  switch (error.code) {
    case 'locked': {
      const { unlockDate } = error.details ?? {};
      return (
        <Message
          art="sealed"
          title="This capsule is locked"
          text={unlockDate ? `It opens on ${formatOpeningDay(unlockDate)}.` : 'It cannot be changed any more.'}
        >
          {dashboard}
          {reading}
        </Message>
      );
    }
    case 'place':
      return <Message title="This capsule opens at a place" text={`${error.message}.`}>{reading}{dashboard}</Message>;
    case 'not-allowed':
      return <Message title="You cannot edit this capsule" text={error.message}>{dashboard}{reading}</Message>;
    case 'not-found':
      return <Message title="Capsule not found" text={error.message}>{dashboard}</Message>;
    default:
      return (
        <Message title="The capsule could not be opened" text={error.message}>
          <button type="button" onClick={onRetry}>Try again</button>
          {dashboard}
        </Message>
      );
  }
};

/**
 * Renders the main capsule creation UI.
 * Integrates the Slate editor, NavBar, toolbars, sidebars, and modals.
 */
const CreateCapsuleContent = () => {
  const { opening, doc, capsuleId, handleContentChange, reopen } = useEditor();
  const [modal, setModal] = useState(null); // 'preview' | 'lock'
  const pageRef = useKeyboardRoom();
  const [drawer, setDrawer] = useState(null); // 'tools' | 'people', on small screens

  const closeModal = useCallback(() => setModal(null), []);
  const closeDrawer = useCallback(() => setDrawer(null), []);
  const toggleDrawer = (name) => setDrawer((open) => (open === name ? null : name));

  if (opening.state === 'loading') {
    return (
      <div className={styles.loadingContainer} role="status">
        <Backdrop />
        <LogoMark size={76} />
        Loading capsule...
      </div>
    );
  }
  if (opening.state === 'failed') {
    return <OpeningProblem error={opening.error} capsuleId={capsuleId} onRetry={reopen} />;
  }

  return (
    <Slate
      key={doc.key}
      editor={doc.editor}
      initialValue={doc.initialValue}
      onValueChange={handleContentChange}
    >
      <LeaveGuard />
      <Backdrop />
      <div className={styles.createCapsulePage} ref={pageRef}>
        <NavBar
          onPreview={() => setModal('preview')}
          onLock={() => setModal('lock')}
          onToggleTools={() => toggleDrawer('tools')}
          onTogglePeople={() => toggleDrawer('people')}
        />
        <SaveNotice />

        {/* Main layout: left sidebar, content editor, right sidebar */}
        <div className={styles.mainContainer}>
          <LeftSidebar isOpen={drawer === 'tools'} />
          <ContentArea />
          <RightSidebar isOpen={drawer === 'people'} />
          {drawer && <div className={styles.drawerBackdrop} onClick={closeDrawer} />}
        </div>

        {/* Floating formatting toolbar */}
        <FloatingToolbar />

        {/* Conditional modals */}
        <AnimatePresence>
          {modal === 'preview' && <PreviewModal key="preview" onClose={closeModal} />}
          {modal === 'lock' && <LockModal key="lock" onClose={closeModal} />}
        </AnimatePresence>
      </div>
    </Slate>
  );
};

/**
 * Entry point component for the Create Capsule page.
 *
 * Every capsule gets its own editor. The one exception is a new capsule that has
 * just been saved for the first time: its address changes, but the page keeps
 * the same `editorKey` and carries on without reloading anything.
 */
const CreateCapsule = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const editorKey = location.state?.editorKey ?? location.key;

  // The signed-in account, hydrated into the store from /me by the route loader.
  const authUser = useSelector((state) => state.auth.userData);
  const userId = String(authUser?.id);
  const userName = authUser?.name || authUser?.username || 'Unknown user';
  const currentUser = useMemo(() => ({ id: userId, name: userName }), [userId, userName]);

  const handleCreated = (newId) =>
    navigate(`/create-capsule/${newId}`, { replace: true, state: { editorKey } });

  return (
    <EditorProvider
      key={editorKey}
      initialId={id}
      initialTitle={location.state?.title}
      currentUser={currentUser}
      onCreated={handleCreated}
    >
      <CreateCapsuleContent />
    </EditorProvider>
  );
};

export default CreateCapsule;
