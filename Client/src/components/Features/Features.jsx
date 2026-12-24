import React from 'react';
import { CalendarHeart, FileText, MapPin, PenLine, Play, ShieldCheck, Users } from 'lucide-react';
import CapsuleArt from '../Shared/CapsuleArt';
import Countdown from '../Shared/Countdown';
import Reveal from '../Shared/Reveal';
import { lookNamed } from '../../services/capsule-look';
import collie from '../../assets/photos/collie-leaping.webp';
import confetti from '../../assets/photos/confetti-party.webp';
import sparklers from '../../assets/photos/sparklers.webp';
import styles from './Features.module.css';

/* Each card shows the thing it talks about, in small. The demos are drawings, so
   they are hidden from screen readers; the text says it all. */

const WRITERS = [
  { name: 'Asha', text: 'The cake fell. We ate it anyway.', tint: '#d9186a' },
  { name: 'Ben', text: 'Grandpa sang all six verses.', tint: '#a34a00' },
  { name: 'Meera', text: 'And the dog got the last slice!', tint: '#6b2fd9' },
];

const TogetherDemo = () => (
  <div className={styles.paper}>
    {WRITERS.map(({ name, text, tint }, index) => (
      <p className={styles.typed} style={{ '--tint': tint, '--order': index, '--length': text.length }} key={name}>
        <span className={styles.typedText}>{text}</span>
        <span className={styles.caret}>
          <span className={styles.caretName}>{name}</span>
        </span>
      </p>
    ))}
  </div>
);

const TimeDemo = () => (
  <div className={styles.timeDemo}>
    <span className={styles.dateTile}>
      <span>Mar 2032</span>
      <strong>14</strong>
    </span>
    <Countdown to="2032-03-14T00:00:00" />
  </div>
);

const PlaceDemo = () => (
  <div className={styles.map}>
    <svg viewBox="0 0 420 240" preserveAspectRatio="xMidYMid slice">
      <rect width="420" height="240" fill="#c9f3ea" />
      <path d="M-10 190C70 150 90 230 180 196S310 120 440 150v100H-10Z" fill="#8fd6ff" />
      <path d="M20-10 120 90 60 170M120 90l130-30 60-80M250 60l60 90 120-20M250 60l-40 130M-10 60l80 10" fill="none" stroke="#fff" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="150" y="96" width="74" height="52" rx="16" fill="#7edc9f" />
      <rect x="330" y="26" width="64" height="56" rx="16" fill="#7edc9f" />
      <rect x="20" y="104" width="34" height="34" rx="10" fill="#fff" opacity=".7" />
      <rect x="150" y="18" width="42" height="30" rx="10" fill="#fff" opacity=".7" />
      <rect x="268" y="16" width="30" height="30" rx="10" fill="#fff" opacity=".7" />
    </svg>
    <span className={styles.radius} />
    <span className={styles.pin}><MapPin size={24} strokeWidth={2.4} /></span>
    <span className={styles.mapNote}>Opens within 500 m</span>
  </div>
);

const MediaDemo = () => (
  <div className={styles.media}>
    <img className={styles.mediaOne} src={confetti} alt="" loading="lazy" />
    <img className={styles.mediaTwo} src={collie} alt="" loading="lazy" />
    <span className={styles.mediaThree}>
      <img src={sparklers} alt="" loading="lazy" />
      <span className={styles.play}><Play size={20} fill="currentColor" /></span>
    </span>
    <span className={styles.wave}>
      {[8, 16, 26, 14, 32, 20, 38, 24, 12, 30, 18, 34, 14, 22, 10].map((height, index) => (
        <i key={index} style={{ height, '--order': index }} />
      ))}
    </span>
    <span className={styles.file}><FileText size={18} /> letter.pdf</span>
  </div>
);

const WriteDemo = () => (
  <div className={styles.keys}>
    <p><kbd>#</kbd><kbd>space</kbd><strong>The day we moved in</strong></p>
    <p><kbd>-</kbd><kbd>space</kbd><span className={styles.bullet}>Pizza on the floor</span></p>
    <p><kbd>&gt;</kbd><kbd>space</kbd><em>&ldquo;Whose dog is this?&rdquo;</em></p>
  </div>
);

const FEATURES = [
  {
    title: 'Real-time collaboration',
    description:
      'Invite family or friends and write together on the same capsule. Every keystroke syncs live, with no version conflicts to untangle.',
    tint: 'neel',
    icon: Users,
    demo: <TogetherDemo />,
  },
  {
    title: 'Time-locked by design',
    description:
      'Pick the exact date your capsule opens. Until then it stays sealed, even for you. Anticipation is part of the gift.',
    tint: 'marigold',
    icon: CalendarHeart,
    demo: <TimeDemo />,
  },
  {
    title: 'Unlock at a place',
    description:
      'Add a location and the capsule only opens when someone is standing there. Return to the spot to relive the moment.',
    tint: 'peacock',
    icon: MapPin,
    demo: <PlaceDemo />,
  },
  {
    title: 'Rich media, properly handled',
    description:
      'Drop in photos, video, audio and documents up to 2 GB each. Resize and align them inline, and an upload picks itself up when your connection drops.',
    tint: 'gulal',
    icon: Play,
    demo: <MediaDemo />,
  },
  {
    title: 'A writing surface that behaves',
    description:
      'Headings, lists, quotes, code and links with markdown shortcuts and keyboard hotkeys. The editor gets out of your way.',
    tint: 'jamun',
    icon: PenLine,
    demo: <WriteDemo />,
  },
  {
    title: 'Yours, and kept safe',
    description:
      'A draft is yours alone until you turn on live editing. Once sealed, a capsule is closed to everyone, and that includes you.',
    tint: 'ink',
    icon: ShieldCheck,
    demo: <CapsuleArt state="sealed" look={lookNamed('lagoon')} lively className={styles.safeArt} />,
  },
];

const Features = () => {
  return (
    <section className={styles.features} id="features">
      <Reveal as="header" className={styles.head}>
        <h2 className="tc-title">Everything a memory needs to survive the years</h2>
        <p>
          Built for the long wait: collaborative while you write, locked while you wait,
          and intact when it finally opens.
        </p>
      </Reveal>

      <div className={styles.bento}>
        {FEATURES.map((feature, index) => (
          <Reveal as="article" className={`${styles.card} ${styles[feature.tint]}`} delay={(index % 2) * 0.08} key={feature.title} data-capsule="">
            <div className={styles.demo} aria-hidden="true">{feature.demo}</div>
            <div className={styles.text}>
              <h3><feature.icon size={22} strokeWidth={2.3} aria-hidden="true" /> {feature.title}</h3>
              <p>{feature.description}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
};

export default Features;
