import React from 'react';
import { EyeOff, Globe } from 'lucide-react';
import styles from '../Modals.module.css';

const AUDIENCES = [
  {
    id: 'everyone',
    icon: Globe,
    title: 'Everyone',
    text: 'Once it opens, anyone who is signed in can find and read it. Until then they can see its title.',
  },
  {
    id: 'invited',
    icon: EyeOff,
    title: 'Only you and your collaborators',
    text: 'The people who have edited it live with you. Nobody else can find or open it.',
  },
];

const Option = ({ id, icon, title, text, isChosen, onChoose }) => {
  const Icon = icon;
  return (
    <label className={styles.audienceOption}>
      <span className={styles.audienceIcon} data-audience={id}><Icon size={20} strokeWidth={2.3} aria-hidden="true" /></span>
      <span className={styles.audienceText}>
        <strong>{title}</strong>
        {text}
      </span>
      <input type="radio" name="audience" value={id} checked={isChosen} onChange={() => onChoose(id)} required />
    </label>
  );
};

/** Nothing is chosen beforehand, because it cannot be changed while the capsule is locked. */
const AudiencePicker = ({ audience, onAudience }) => (
  <fieldset className={styles.audience}>
    <legend>Who can open it?</legend>
    {AUDIENCES.map((option) => (
      <Option key={option.id} {...option} isChosen={audience === option.id} onChoose={onAudience} />
    ))}
  </fieldset>
);

export default React.memo(AudiencePicker);
