import { Globe, Package, Users } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useLoad } from '../../services/useLoad';
import Avatar from '../Shared/Avatar';
import CapsuleFeed from './CapsuleFeed';
import PageTitle from './PageTitle';
import SectionTitle from './SectionTitle';

/** Says nothing when there is nobody, or when only this part of the search fails. */
const People = ({ query }) => {
  const { data } = useLoad(`/view/capsule/people?q=${encodeURIComponent(query)}`);
  if (!data?.length) return null;

  return (
    <section>
      <SectionTitle icon={Users} title="People" color="var(--tc-fill-neel)" />
      <ul className="flex flex-wrap gap-3">
        {data.map(({ id, name }) => (
          <li key={id} className="max-w-full">
            <Link
              to={`/dashboard/people/${id}`}
              className="flex items-center gap-3 rounded-full border border-white/95 bg-white/80 p-2 pr-5 font-bold shadow-card transition-[translate,background-color] duration-300 ease-spring hover:-translate-y-0.5 hover:bg-white"
            >
              <Avatar id={id} name={name} size={42} />
              <span className="truncate">{name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

const Search = () => {
  const [params] = useSearchParams();
  const query = params.get('q') ?? '';

  return (
    <>
      <PageTitle title={`Search: ${query}`}>
        Looks for words in titles and places, and for names of people. The beginning of a word is enough.
      </PageTitle>
      <div className="space-y-12">
        <People query={query} />
        <section>
          <SectionTitle icon={Package} title="Yours" color="var(--tc-fill-gulal)" />
          <CapsuleFeed path="/view/capsule/search" params={{ q: query, whose: 'mine' }} empty="None of your capsules has these words." compact />
        </section>
        <section>
          <SectionTitle icon={Globe} title="Everyone’s" color="var(--tc-fill-peacock)" />
          <CapsuleFeed path="/view/capsule/search" params={{ q: query, whose: 'everyone' }} empty="No opened capsule has these words." scroll />
        </section>
      </div>
    </>
  );
};

export default Search;
