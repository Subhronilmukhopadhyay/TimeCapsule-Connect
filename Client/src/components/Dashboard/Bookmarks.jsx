import CapsuleFeed from './CapsuleFeed';
import PageTitle from './PageTitle';

const Bookmarks = () => (
  <>
    <PageTitle title="Bookmarks">The capsules you want to find again.</PageTitle>
    <CapsuleFeed path="/view/capsule/bookmarks" empty="No bookmarks yet. Use the bookmark button while reading a capsule." scroll />
  </>
);

export default Bookmarks;
