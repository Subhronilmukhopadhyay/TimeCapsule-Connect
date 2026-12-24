import React from 'react';
import { Lock } from 'lucide-react';
import Reveal from '../Shared/Reveal';
import holi from '../../assets/photos/holi-family.webp';
import collie from '../../assets/photos/collie-leaping.webp';
import confetti from '../../assets/photos/confetti-party.webp';
import grandmother from '../../assets/photos/grandmother-and-baby.webp';
import waves from '../../assets/photos/dogs-in-the-waves.webp';
import sparklers from '../../assets/photos/sparklers.webp';
import running from '../../assets/photos/boy-and-dog-running.webp';
import friends from '../../assets/photos/friends-laughing.webp';
import mother from '../../assets/photos/mother-and-daughter.webp';
import picnic from '../../assets/photos/picnic-with-dog.webp';
import piggyback from '../../assets/photos/piggyback-on-the-beach.webp';
import dancing from '../../assets/photos/dancing-with-the-dog.webp';
import styles from './Moments.module.css';

/** `focus` is the part of the photo that has to stay in the window. */
const MOMENTS = [
  { src: holi, title: 'Holi morning', opens: 2036, shape: 'wide', focus: '50% 42%', tint: 'gulal', alt: 'A family of five covered in Holi colours, laughing with their arms up' },
  { src: collie, title: 'The perfect catch', opens: 2031, shape: 'round', focus: '32% 50%', tint: 'peacock', alt: 'A border collie leaping after a ball on the grass' },
  { src: confetti, title: 'Birthday confetti', opens: 2034, shape: 'tall', focus: '79% 50%', tint: 'marigold', alt: 'A girl throwing confetti in the air at a birthday party' },
  { src: waves, title: 'Waves, with the dogs', opens: 2030, shape: 'wide', focus: '50% 60%', tint: 'neel', alt: 'Two children and two dogs splashing in the sea at sunset' },
  { src: grandmother, title: "On grandma's lap", opens: 2042, shape: 'tall', focus: '61% 50%', tint: 'jamun', alt: 'A smiling baby on the lap of their grandmother' },
  { src: sparklers, title: 'Diwali on the balcony', opens: 2035, shape: 'wide', focus: '60% 60%', tint: 'marigold', alt: 'A family lighting sparklers on a balcony with lanterns' },
  { src: dancing, title: 'May I have this dance?', opens: 2032, shape: 'round', focus: '66% 45%', tint: 'gulal', alt: 'A golden retriever standing on its hind legs to dance with a girl' },
  { src: mother, title: "Mum's laugh", opens: 2040, shape: 'round', focus: '30% 40%', tint: 'peacock', alt: 'A mother and her daughter laughing outdoors' },
  { src: running, title: 'Racing home', opens: 2033, shape: 'tall', focus: '47% 50%', tint: 'neel', alt: 'A boy running across a garden with a small dog jumping beside him' },
  { src: friends, title: 'Nobody remembers the joke', opens: 2037, shape: 'wide', focus: '55% 55%', tint: 'jamun', alt: 'Four people in bright traditional clothes laughing together' },
  { src: picnic, title: 'Sunday picnic', opens: 2031, shape: 'round', focus: '52% 60%', tint: 'marigold', alt: 'A woman and a boy sharing a picnic blanket with a spaniel at sunset' },
  { src: piggyback, title: 'Piggyback race', opens: 2038, shape: 'wide', focus: '55% 60%', tint: 'gulal', alt: 'Two fathers racing along a beach with their children on their backs and a poodle beside them' },
];

const Strip = ({ copy = false }) => (
  <ul className={styles.strip} aria-hidden={copy || undefined}>
    {MOMENTS.map(({ src, title, opens, shape, focus, tint, alt }) => (
      <li className={`${styles.pill} ${styles[shape]} ${styles[tint]}`} key={title}>
        <img src={src} alt={copy ? '' : alt} style={{ objectPosition: focus }} loading="lazy" decoding="async" />
        <span className={styles.caption}>{title}</span>
        <span className={`${styles.half} ${styles.one}`} aria-hidden="true" />
        <span className={`${styles.half} ${styles.two}`} aria-hidden="true" />
        <span className={styles.seal} aria-hidden="true">
          <Lock size={22} strokeWidth={2.4} />
          Opens in {opens}
        </span>
      </li>
    ))}
  </ul>
);

const Moments = () => (
  <section className={styles.moments} id="moments">
    <Reveal as="header" className={styles.head}>
      <h2 className="tc-title">Happy things, <span className="tc-day-text">kept for later</span></h2>
      <p>
        A Holi morning, the dog&rsquo;s best jump, the way she laughed at her own joke. Put a day
        like that in a capsule and meet it again in ten years.
      </p>
    </Reveal>

    <div className={styles.window}>
      <div className={styles.track}>
        <Strip />
        <Strip copy />
      </div>
    </div>
  </section>
);

export default Moments;
