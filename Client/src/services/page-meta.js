const SITE = 'https://timecapsule-connect-1.onrender.com';
const NAME = 'TimeCapsule Connect';
const HOME_TITLE = `${NAME}: Preserve your memories, unlock your legacy`;
const HOME_DESCRIPTION =
  'Seal photos, videos and words in a digital time capsule, together with the people you love, and open it on the date and at the place you choose.';

/** The pages anyone can read. Keep public/sitemap.xml in step with these. */
const PUBLIC_PAGES = {
  '/': { title: HOME_TITLE, description: HOME_DESCRIPTION },
  '/login': {
    title: `Log in | ${NAME}`,
    description: 'Log in to TimeCapsule Connect with your email or your Google account.',
  },
  '/register': {
    title: `Create an account | ${NAME}`,
    description: 'Create a TimeCapsule Connect account with your email or Google, and seal your first time capsule.',
  },
  '/privacy-policy': {
    title: `Privacy Policy | ${NAME}`,
    description: 'How TimeCapsule Connect collects, uses and protects your information.',
  },
  '/security-policy': {
    title: `Security Policy | ${NAME}`,
    description: 'How TimeCapsule Connect keeps your account and your capsules secure.',
  },
  '/terms-of-service': {
    title: `Terms of Service | ${NAME}`,
    description: 'The terms for using TimeCapsule Connect.',
  },
};

/** What search engines should know about a page. Everything not public stays out of their results. */
export const pageMeta = (pathname) => {
  const path = pathname.replace(/\/+$/, '') || '/';
  const page = Object.hasOwn(PUBLIC_PAGES, path) ? PUBLIC_PAGES[path] : null;
  return page
    ? { ...page, canonical: `${SITE}${path}`, robots: null }
    : { title: NAME, description: HOME_DESCRIPTION, canonical: null, robots: 'noindex' };
};

/** Finds or adds a tag in the head, or takes it out when it has no value. */
const setTag = (tag, key, name, attribute, value) => {
  let element = document.head.querySelector(`${tag}[${key}="${name}"]`);
  if (!value) {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement(tag);
    element.setAttribute(key, name);
    document.head.append(element);
  }
  element.setAttribute(attribute, value);
};

export const showPageMeta = (pathname) => {
  const { title, description, canonical, robots } = pageMeta(pathname);
  document.title = title;
  setTag('meta', 'name', 'description', 'content', description);
  setTag('link', 'rel', 'canonical', 'href', canonical);
  setTag('meta', 'name', 'robots', 'content', robots);
};
