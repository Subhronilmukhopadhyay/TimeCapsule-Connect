const escapeHtml = (text) =>
  text.replace(/[&<>"]/g, (letter) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[letter]);

/** All styles of this site as text, so the file looks the same without the site. */
const allStyles = () =>
  [...document.styleSheets]
    .flatMap((sheet) => {
      try {
        return [...sheet.cssRules].map((rule) => rule.cssText);
      } catch {
        return []; // styles from another site cannot be read
      }
    })
    .join('\n')
    .replaceAll('</', '<\\/');

/** Saves the shown capsule as a web page that opens in any browser. Media stays online. */
export const downloadPage = (title, pageElement, { isDark = false } = {}) => {
  const copy = pageElement.cloneNode(true);
  copy.querySelectorAll('button').forEach((button) => button.remove());
  [copy, ...copy.querySelectorAll('[contenteditable]')].forEach((node) => node.removeAttribute('contenteditable'));

  const html = `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(title)}</title><style>${allStyles()}</style></head>
<body style="background:${isDark ? '#150f2e' : '#f6f3ff'};color:${isDark ? '#fff' : '#150f2e'};padding:40px 24px"><h1 style="max-width:820px;margin:0 auto 28px;font-size:44px;font-weight:800;line-height:1.1;letter-spacing:-0.03em">${escapeHtml(title)}</h1>${copy.outerHTML}</body>
</html>`;

  const url = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${title.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'capsule'}.html`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
};
