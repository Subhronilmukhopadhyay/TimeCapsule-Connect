import { useId } from 'react';
import { lookOf } from '../../services/capsule-look';
import styles from './CapsuleArt.module.css';

const LID = 'M-42 0V-46a42 42 0 0 1 84 0V0Z';
const BASE = 'M-42 0V46a42 42 0 0 0 84 0V0Z';

const CONFETTI = ['#ffae1f', '#ff6a3d', '#f02d7d', '#7b3ff2', '#2f6bff', '#00b8a0', '#ffffff'];

const Photo = ({ id }) => (
  <g>
    <rect x="-23" y="-21" width="46" height="42" rx="7" fill="#fff" />
    <rect x="-18.5" y="-16.5" width="37" height="27" rx="4" fill={`url(#${id}-sky)`} />
    <circle cx="9" cy="-8" r="4.2" fill="#fff" opacity=".92" />
    <path d="M-18.5 7l9-10 8 8 6-5 14 10v-3.5a4 4 0 0 1-4 4h-29a4 4 0 0 1-4-4Z" fill="#150f2e" opacity=".34" />
  </g>
);

const Note = () => (
  <g>
    <rect x="-17" y="-21" width="34" height="42" rx="6" fill="#fff" />
    <path d="M-10-11h20M-10-3h20M-10 5h12" stroke="#7b3ff2" strokeWidth="3.4" strokeLinecap="round" opacity=".62" />
  </g>
);

const Heart = ({ fill }) => (
  <path d="M0 14C-22-1-17-15-8.5-15-4-15-1-12 0-9 1-12 4-15 8.5-15 17-15 22-1 0 14Z" fill={fill} />
);

const Star = ({ fill }) => (
  <path
    d="M0-14 4.2-4.9 14-3.9 6.7 2.7 8.8 12.3 0 7.3-8.8 12.3-6.7 2.7-14-3.9-4.2-4.9Z"
    fill={fill}
    stroke={fill}
    strokeWidth="4"
    strokeLinejoin="round"
  />
);

const Paw = ({ fill }) => (
  <g fill={fill}>
    <ellipse cx="-10" cy="-4" rx="3.8" ry="5.2" transform="rotate(-22 -10 -4)" />
    <ellipse cx="-3.8" cy="-10" rx="3.8" ry="5.4" />
    <ellipse cx="3.8" cy="-10" rx="3.8" ry="5.4" />
    <ellipse cx="10" cy="-4" rx="3.8" ry="5.2" transform="rotate(22 10 -4)" />
    <path d="M0-1.5c5.5 0 9.5 5 9.5 9 0 3.6-3 4.8-9.5 4.8S-9.5 11.1-9.5 7.5c0-4 4-9 9.5-9Z" />
  </g>
);

/** Places something and lets it drift on its own. */
const Drift = ({ at, turn = 0, scale = 1, order = 0, children }) => (
  <g transform={`translate(${at}) rotate(${turn}) scale(${scale})`}>
    <g className={styles.drift} style={{ '--order': order }}>{children}</g>
  </g>
);

const Confetti = ({ spots }) =>
  spots.map(([x, y, turn, round], index) => {
    const fill = CONFETTI[index % CONFETTI.length];
    return round ? (
      <circle key={`${x},${y}`} cx={x} cy={y} r="3.6" fill={fill} />
    ) : (
      <rect key={`${x},${y}`} x={x - 5} y={y - 2.5} width="10" height="5" rx="2.2" fill={fill} transform={`rotate(${turn} ${x} ${y})`} />
    );
  });

/**
 * The capsule: "making" (still being filled), "sealed" or "open". Its colours
 * come from `look`, so that a capsule without a picture still has a face.
 */
const CapsuleArt = ({ state = 'sealed', look = lookOf('0'), lively = false, className = '' }) => {
  const id = useId().replace(/[^\w-]/g, '');

  const lid = (
    <>
      <path d={LID} fill={`url(#${id}-glass)`} />
      {state === 'sealed' && (
        <g clipPath={`url(#${id}-lid)`}>
          <g transform="translate(-12 -30) rotate(-34) scale(.78)"><Photo id={id} /></g>
          <g transform="translate(20 -56) rotate(-20) scale(.72)"><Heart fill="#f02d7d" /></g>
          <g transform="translate(24 -20) rotate(-26) scale(.7)"><Star fill="#ffae1f" /></g>
          <g transform="translate(-14 -68) rotate(-30) scale(.62)"><Paw fill="#7b3ff2" /></g>
        </g>
      )}
      <path d={LID} fill={`url(#${id}-round)`} opacity=".62" />
      <path d={LID} fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="1.8" />
      <path d="M-27-8v-38a27 27 0 0 1 13-23" fill="none" stroke="#fff" strokeOpacity=".92" strokeWidth="6.5" strokeLinecap="round" />
    </>
  );

  const base = (
    <>
      <path d={BASE} fill={`url(#${id}-body)`} />
      <path d={BASE} fill={`url(#${id}-round)`} />
      <path d="M-27 12v32" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="6.5" strokeLinecap="round" />
      <circle cx="-25.5" cy="57" r="3.3" fill="#fff" opacity=".7" />
    </>
  );

  /* Looking into an open half: its rim. */
  const rim = (inside) => <ellipse rx="42" ry="8" fill={inside} stroke="#fff" strokeOpacity=".75" strokeWidth="1.8" />;

  return (
    <svg viewBox="0 0 320 240" className={`${styles.art} ${lively ? styles.lively : ''} ${className}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={look.body[0]} />
          <stop offset="1" stopColor={look.body[1]} />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#fff" stopOpacity=".72" />
          <stop offset="1" stopColor={look.glass} stopOpacity=".58" />
        </linearGradient>
        <linearGradient id={`${id}-round`} x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#150f2e" stopOpacity=".3" />
          <stop offset=".16" stopColor="#150f2e" stopOpacity=".04" />
          <stop offset=".34" stopColor="#fff" stopOpacity=".34" />
          <stop offset=".52" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#150f2e" stopOpacity=".42" />
        </linearGradient>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="1" y2="1">
          <stop stopColor={look.sky[0]} />
          <stop offset="1" stopColor={look.sky[2]} />
        </linearGradient>
        <radialGradient id={`${id}-light`}>
          <stop stopColor="#fff" stopOpacity=".95" />
          <stop offset=".45" stopColor="#fff3d0" stopOpacity=".5" />
          <stop offset="1" stopColor="#fff3d0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-shadow`}>
          <stop stopColor="#150f2e" stopOpacity=".4" />
          <stop offset="1" stopColor="#150f2e" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-lid`}>
          <path d={LID} />
        </clipPath>
      </defs>

      <ellipse className={styles.shadow} cx="160" cy="222" rx="92" ry="13" fill={`url(#${id}-shadow)`} />

      {state === 'sealed' && (
        <g className={styles.bob}>
          <g transform="translate(160 114) rotate(34) scale(1.12)">
            <g className={styles.base}>{base}</g>
            <g className={styles.lid}>{lid}</g>
            <rect className={styles.band} x="-45" y="-6.5" width="90" height="13" rx="6.5" fill="#fff" />
            <rect className={styles.band} x="-45" y="-6.5" width="90" height="13" rx="6.5" fill={`url(#${id}-round)`} opacity=".7" />
          </g>
          <g transform="translate(160 114)">
            <circle r="19" fill="#150f2e" />
            <circle r="19" fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="2.5" />
            <rect x="-7.5" y="-2" width="15" height="11" rx="3" fill="#fff" />
            <path d="M-4.5-2v-3a4.5 4.5 0 0 1 9 0v3" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
          </g>
        </g>
      )}

      {state === 'making' && (
        <>
          <g transform="translate(150 142) rotate(-6)">
            <g className={styles.base}>
              {rim('#150f2e')}
              <ellipse rx="42" ry="8" fill="#150f2e" opacity=".5" />
              {base}
              <path d="M-42 0a42 8 0 0 0 84 0" fill="none" stroke="#fff" strokeOpacity=".8" strokeWidth="2" />
            </g>
          </g>
          <g className={styles.bob}>
            <g transform="translate(242 112) rotate(48) scale(.92)">
              <g className={styles.lid}>{lid}</g>
            </g>
          </g>
          <Drift at="120 74" turn={-14} order={0}><Photo id={id} /></Drift>
          <Drift at="172 62" turn={10} scale={0.94} order={1}><Note /></Drift>
          <Drift at="82 116" turn={-10} scale={0.9} order={2}><Heart fill="#f02d7d" /></Drift>
          <Drift at="146 24" turn={8} scale={0.78} order={3}><Star fill="#ffae1f" /></Drift>
          <Drift at="82 40" turn={-18} scale={0.86} order={1}><Paw fill="#7b3ff2" /></Drift>
          <Confetti spots={[[56, 84, 30], [112, 30, -24], [206, 34, 40, true], [62, 150, 0, true], [196, 96, -30]]} />
        </>
      )}

      {state === 'open' && (
        <>
          <circle cx="160" cy="112" r="112" fill={`url(#${id}-light)`} />
          <g transform="translate(160 114) rotate(58)">
            <g transform="translate(4 58) rotate(-6)">
              <g className={styles.base}>{base}{rim('#150f2e')}</g>
            </g>
            <g transform="translate(-4 -58) rotate(6)">
              <g className={styles.lid}>{rim(look.glass)}{lid}</g>
            </g>
          </g>
          <Drift at="152 104" turn={-8} scale={1.24} order={0}><Photo id={id} /></Drift>
          <Drift at="194 54" turn={14} scale={1.02} order={1}><Heart fill="#f02d7d" /></Drift>
          <Drift at="120 158" turn={-16} scale={0.92} order={2}><Star fill="#ffae1f" /></Drift>
          <Drift at="196 158" turn={12} scale={0.94} order={3}><Paw fill="#7b3ff2" /></Drift>
          <Drift at="118 48" turn={-10} scale={0.72} order={2}><Note /></Drift>
          <Confetti
            spots={[
              [154, 26, 24], [226, 24, -30, true], [92, 78, 40], [168, 204, -18], [240, 176, 36],
              [82, 26, 0, true], [150, 186, 0, true], [220, 96, 60], [98, 196, -40], [176, 78, 0, true],
            ]}
          />
        </>
      )}
    </svg>
  );
};

export default CapsuleArt;
