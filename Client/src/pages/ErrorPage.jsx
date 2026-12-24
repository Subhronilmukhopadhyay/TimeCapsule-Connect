import { Link, useRouteError } from 'react-router-dom';
import { describeError } from '../services/errors';
import Message from '../components/Message/Message';

/** Shown when a page could not be opened, for example because the server is out of reach. */
const ErrorPage = () => {
  const error = useRouteError();
  console.error(error);
  const text = error?.isAxiosError
    ? describeError(error).message
    : 'Something went wrong while showing this page.';

  return (
    <Message title="This page could not be opened" text={text}>
      <button type="button" onClick={() => window.location.reload()}>Try again</button>
      <Link to="/">Go to the home page</Link>
    </Message>
  );
};

export default ErrorPage;
