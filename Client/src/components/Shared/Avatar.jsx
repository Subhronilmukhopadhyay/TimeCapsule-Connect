import { colorOf, initialsOf } from '../../services/people';

/** A person as their initials, in their own colour. */
const Avatar = ({ id, name, size = 36, className = '', ...rest }) => (
  <span
    className={`inline-grid flex-none place-items-center rounded-full font-bold text-white ${className}`}
    style={{
      width: size,
      height: size,
      fontSize: size * 0.38,
      background: colorOf(id ?? name),
      boxShadow: 'inset 0 1.5px 0 rgb(255 255 255 / 0.35), inset 0 -3px 6px rgb(21 15 46 / 0.18)',
    }}
    aria-hidden="true"
    {...rest}
  >
    {initialsOf(name)}
  </span>
);

export default Avatar;
