// pages/ViewCapsule.jsx
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Calendar,
  Download,
  Heart,
  Moon,
  Printer,
  RotateCcw,
  Share2,
  Sun,
  User,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import ReadOnlyCapsule from '../components/Create-capsule/Content/ReadOnlyCapsule';
import Message from '../components/Message/Message';
import { loadViewCapsule, markCapsule, openAtPlace } from '../services/capsule-storage';
import { formatDay, formatOpeningDay } from '../services/dates';
import { downloadPage } from '../services/download';
import { PAGE_WIDTH } from '../services/media-layout';
import styles from '../styles/View-Capsule.module.css';

const ZOOM_KEY = 'viewCapsuleZoomLevel';
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;

/** How far the page is enlarged; remembered between visits. */
const useZoom = () => {
  const [zoom, setZoom] = useState(() => {
    const saved = Number.parseFloat(localStorage.getItem(ZOOM_KEY));
    return saved >= MIN_ZOOM && saved <= MAX_ZOOM ? saved : 1;
  });
  useEffect(() => localStorage.setItem(ZOOM_KEY, String(zoom)), [zoom]);

  const zoomBy = useCallback(
    (step) => setZoom((now) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round((now + step) * 100) / 100))),
    []
  );
  const reset = useCallback(() => setZoom(1), []);

  useEffect(() => {
    const onKey = (event) => {
      if (!event.ctrlKey && !event.metaKey) return;
      const action = { '=': () => zoomBy(0.1), '+': () => zoomBy(0.1), '-': () => zoomBy(-0.1), 0: reset }[event.key];
      if (!action) return;
      event.preventDefault();
      action();
    };
    // Not passive, because the browser would zoom the whole page as well.
    const onWheel = (event) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      zoomBy(event.deltaY < 0 ? 0.05 : -0.05);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('wheel', onWheel);
    };
  }, [zoomBy, reset]);

  return { zoom, zoomBy, reset };
};

const ReadingProgress = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(height > 0 ? Math.min((window.scrollY / height) * 100, 100) : 0);
    };
    window.addEventListener('scroll', update);
    update();
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <div className={styles.progressContainer}>
      <div className={styles.progressBar} style={{ width: `${progress}%` }} />
    </div>
  );
};

const ActionButton = ({ title, icon, children, className = '', ...rest }) => {
  const Icon = icon;
  return (
    <button type="button" className={`${styles.actionButton} ${className}`} title={title} aria-label={title} {...rest}>
      <Icon size={18} />
      {children}
    </button>
  );
};

/** Shown instead of the content of a capsule that is not open yet. */
const ClosedCapsule = ({ capsule, onOpened }) => {
  const [error, setError] = useState('');
  const [isChecking, setIsChecking] = useState(false);
  const dashboard = <Link to="/dashboard">Go to the dashboard</Link>;

  if (capsule.closed === 'date') {
    const place = capsule.unlockLocation ? `, at ${capsule.unlockLocation}` : '';
    return (
      <Message title={capsule.title} text={`This capsule is locked. It opens on ${formatOpeningDay(capsule.unlockDate)}${place}.`}>
        {dashboard}
      </Message>
    );
  }

  const openHere = () => {
    setError('');
    if (!navigator.geolocation) {
      setError('This browser cannot tell where you are.');
      return;
    }
    setIsChecking(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          onOpened(await openAtPlace(capsule.id, coords));
        } catch (problem) {
          setError(problem.message);
          setIsChecking(false);
        }
      },
      () => {
        setError('Your location could not be read. Allow it for this site in the browser, then try again.');
        setIsChecking(false);
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  return (
    <Message
      title={capsule.title}
      text={error || `This capsule can only be opened at ${capsule.unlockLocation || 'a certain place'}. Go there, then open it with your location.`}
    >
      <button type="button" onClick={openHere} disabled={isChecking}>
        {isChecking ? 'Checking...' : 'I am here'}
      </button>
      {dashboard}
    </Message>
  );
};

const Reader = ({ capsule, setCapsule }) => {
  const navigate = useNavigate();
  const { zoom, zoomBy, reset } = useZoom();
  const [darkMode, setDarkMode] = useState(false);
  const [notice, setNotice] = useState('');
  const areaRef = useRef(null);
  const [pageWidth, setPageWidth] = useState(PAGE_WIDTH);
  const { id, title, author, createdAt, content, likes, isLiked, isBookmarked } = capsule;

  // The page keeps its layout when it is enlarged, so it needs a fixed width.
  useLayoutEffect(() => {
    const measure = () => setPageWidth(Math.min(PAGE_WIDTH, areaRef.current.clientWidth));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const mark = async (name, on) => {
    const before = { likes, isLiked, isBookmarked };
    setCapsule((now) => ({
      ...now,
      ...(name === 'like' ? { isLiked: on, likes: now.likes + (on ? 1 : -1) } : { isBookmarked: on }),
    }));
    try {
      await markCapsule(id, name, on);
    } catch (problem) {
      setCapsule((now) => ({ ...now, ...before }));
      setNotice(problem.message);
    }
  };

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      navigator.share({ title, url }).catch(() => {}); // the person closed the menu
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setNotice('Link copied');
    } catch {
      window.prompt('Copy this link:', url);
    }
  };

  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/dashboard'));

  return (
    <div className={`${styles.viewCapsulePage} ${darkMode ? styles.darkMode : ''}`}>
      <ReadingProgress />

      <header className={styles.viewHeader}>
        <div className={styles.headerTop}>
          <button type="button" className={styles.backButton} onClick={goBack}>
            <ArrowLeft size={20} />
            <span>Back</span>
          </button>

          <div className={styles.headerActions}>
            <ActionButton
              icon={Heart}
              title={isLiked ? 'Remove like' : 'Like'}
              aria-pressed={isLiked}
              className={isLiked ? styles.liked : ''}
              onClick={() => mark('like', !isLiked)}
            >
              {likes > 0 && <span className={styles.likes}>{likes}</span>}
            </ActionButton>
            <ActionButton
              icon={Bookmark}
              title={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
              aria-pressed={isBookmarked}
              className={isBookmarked ? styles.bookmarked : ''}
              onClick={() => mark('bookmark', !isBookmarked)}
            />
            <div className={styles.zoomControls}>
              <ActionButton icon={ZoomOut} title="Zoom out (Ctrl -)" disabled={zoom <= MIN_ZOOM} onClick={() => zoomBy(-0.1)} />
              <span className={styles.zoomLevel}>{Math.round(zoom * 100)}%</span>
              <ActionButton icon={ZoomIn} title="Zoom in (Ctrl +)" disabled={zoom >= MAX_ZOOM} onClick={() => zoomBy(0.1)} />
              <ActionButton icon={RotateCcw} title="Normal size (Ctrl 0)" onClick={reset} />
            </div>
            <ActionButton icon={Share2} title="Share" onClick={share} />
            <ActionButton
              icon={Download}
              title="Download as a web page"
              onClick={() => downloadPage(title, areaRef.current.querySelector('[data-slate-editor]'))}
            />
            <ActionButton icon={Printer} title="Print" onClick={() => window.print()} />
            <ActionButton
              icon={darkMode ? Sun : Moon}
              title={darkMode ? 'Light mode' : 'Dark mode'}
              onClick={() => setDarkMode((on) => !on)}
            />
          </div>
        </div>

        <div className={styles.headerContent}>
          <div className={styles.titleSection}>
            <h1 className={styles.capsuleTitle}>{title || 'Untitled Capsule'}</h1>
            <div className={styles.capsuleMeta}>
              {author && (
                <div className={styles.metaItem}>
                  <User size={16} />
                  <span>By {author}</span>
                </div>
              )}
              {createdAt && (
                <div className={styles.metaItem}>
                  <Calendar size={16} />
                  <span>{formatDay(createdAt)}</span>
                </div>
              )}
            </div>
          </div>
          {capsule.isOwner && capsule.inMaking && (
            <Link className={styles.editLink} to={`/create-capsule/${id}`}>Edit this draft</Link>
          )}
        </div>
      </header>

      <main className={styles.viewContent} ref={areaRef}>
        <div className={styles.zoomedPage} style={{ width: pageWidth, zoom }}>
          <ReadOnlyCapsule content={content} className={darkMode ? styles.darkPage : ''} />
        </div>
      </main>

      {notice && <div className={styles.notice} role="status">{notice}</div>}
    </div>
  );
};

const LoadedCapsule = ({ id }) => {
  const [capsule, setCapsule] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    setError(null);
    loadViewCapsule(id).then(setCapsule, setError);
  }, [id]);
  useEffect(load, [load]);

  if (error) {
    return (
      <Message title="This capsule could not be opened" text={error.message}>
        {error.final ? null : <button type="button" onClick={load}>Try again</button>}
        <Link to="/dashboard">Go to the dashboard</Link>
      </Message>
    );
  }
  if (!capsule) {
    return (
      <div className={styles.loadingContainer} role="status">
        <BookOpen size={32} />
        <p>Loading capsule...</p>
      </div>
    );
  }
  if (capsule.closed) return <ClosedCapsule capsule={capsule} onOpened={setCapsule} />;
  return <Reader capsule={capsule} setCapsule={setCapsule} />;
};

const ViewCapsule = () => {
  const { id } = useParams();
  return <LoadedCapsule key={id} id={id} />;
};

export default ViewCapsule;
