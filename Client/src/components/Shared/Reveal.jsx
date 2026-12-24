import { motion as Motion } from 'framer-motion';

/** Lets something rise into place the first time it is scrolled to. */
const Reveal = ({ as = 'div', delay = 0, children, ...rest }) => {
  const Tag = Motion[as];
  return (
    <Tag
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -70px' }}
      transition={{ duration: 0.7, delay, ease: [0.2, 0.9, 0.25, 1] }}
      {...rest}
    >
      {children}
    </Tag>
  );
};

export default Reveal;
