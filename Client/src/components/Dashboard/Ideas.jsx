import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import confetti from '../../assets/photos/confetti-party.webp';
import dancing from '../../assets/photos/dancing-with-the-dog.webp';
import grandmother from '../../assets/photos/grandmother-and-baby.webp';
import sunset from '../../assets/photos/girl-retriever-sunset.webp';

/** `focus` is the part of the photo that has to stay in sight. */
const IDEAS = [
  { title: 'A letter to future me', src: sunset, focus: '50% 40%' },
  { title: 'The dog, on an ordinary day', src: dancing, focus: '66% 45%' },
  { title: 'The birthday party', src: confetti, focus: '79% 50%' },
  { title: 'Grandma’s stories', src: grandmother, focus: '61% 50%' },
];

/** For someone without capsules: each idea opens a new one that already has its title. */
const Ideas = () => (
  <section>
    <h2 className="tc-title mb-5 px-1 text-[1.35rem]">Ideas to start with</h2>
    <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
      {IDEAS.map(({ title, src, focus }) => (
        <li key={title}>
          <Link
            to="/create-capsule"
            state={{ title }}
            className="group relative isolate flex aspect-[4/5] items-end gap-3 overflow-hidden rounded-[36px] p-4 text-white shadow-card transition-[translate,box-shadow] duration-300 ease-spring hover:-translate-y-1.5 hover:shadow-lift sm:rounded-[44px] sm:p-6"
          >
            <img
              src={src}
              alt=""
              style={{ objectPosition: focus }}
              className="absolute inset-0 -z-20 size-full object-cover transition-transform duration-700 ease-spring group-hover:scale-105"
            />
            <span className="absolute inset-0 -z-10 rounded-[inherit] bg-[linear-gradient(180deg,rgb(21_15_46/0)_38%,rgb(21_15_46/0.86))] shadow-[inset_0_0_0_2px_rgb(255_255_255/0.4)]" />
            <span className="flex-1 text-[1.05rem] font-bold leading-snug sm:text-[1.25rem]">{title}</span>
            <span className="hidden size-11 flex-none place-items-center rounded-full bg-white text-ink transition-transform duration-300 ease-spring group-hover:rotate-90 sm:grid">
              <Plus size={21} strokeWidth={2.6} aria-hidden="true" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  </section>
);

export default Ideas;
