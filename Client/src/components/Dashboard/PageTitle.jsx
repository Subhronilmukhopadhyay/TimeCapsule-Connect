/** The heading of a page, with a line below it that says what is here. */
const PageTitle = ({ title, children }) => (
  <div className="mb-7 px-1">
    <h1 className="tc-title break-words text-[clamp(1.75rem,3.6vw,2.7rem)]">{title}</h1>
    {children && <p className="mt-2.5 max-w-[62ch] text-[1.06rem] leading-relaxed text-soft">{children}</p>}
  </div>
);

export default PageTitle;
