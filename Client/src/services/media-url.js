/** Files that were uploaded from this page can be shown from the computer itself. */
const localCopies = new Map();

export const rememberLocalCopy = (url, localUrl) => localCopies.set(url, localUrl);

const driveId = (url) => (url.match(/\/d\/([^/?]+)/) || url.match(/[?&]id=([^&]+)/))?.[1];

/**
 * The address to show a media block from. The stored address is never changed.
 *
 * Google Drive only shows pictures through its thumbnail address. Videos, audio
 * and files need the address of the file itself: a thumbnail is always a picture.
 */
export const mediaSrc = ({ type, url }) => {
  if (!url) return url;
  if (localCopies.has(url)) return localCopies.get(url);

  const id = url.startsWith('https://drive.google.com/') && driveId(url);
  if (!id) return url;
  return type === 'image'
    ? `https://drive.google.com/thumbnail?id=${id}&sz=w1600`
    : `https://drive.google.com/uc?id=${id}&export=download`;
};
