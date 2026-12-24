# Changelog

All notable changes to this project are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.2.0] - 2026-12-24

> **Upgrading:** the server needs Node 20.19 or newer, and still older than 24. Run
> `npm install` in `Client/` and in `server/`, and `npm run migrate` in `server/`,
> which can be done before or after deploying. Everybody has to sign in once more.
>
> Accounts that were linked to Google before this version keep their password,
> because it could also be one that was chosen in Settings later. To remove the
> passwords of all linked accounts, run
> `UPDATE userlogin SET password = NULL WHERE google_id IS NOT NULL;`. Those people
> can still sign in with Google, and choose a new password in Settings.

### Added

- Links to the site show a title, a text and a picture when they are shared, for
  example on LinkedIn, and search engines can find the public pages.

### Security

- Nobody can prepare an account for somebody else any more. Signing up does not
  check who an email address belongs to, so a stranger could sign up with yours,
  and their password kept working after you signed in with Google. Now the first
  sign-in with Google removes that password and signs out everyone who used it.
- Changing the password signs out all other devices, and an account that was
  deleted is signed out everywhere at once.
- Packages with known security problems were updated, and 17 that nothing used
  were removed. `npm audit` no longer finds any.

### Fixed

- Opening a link to a capsule while signed out leads to that capsule after signing
  in or signing up, also with Google, instead of to the dashboard.
- Deleting an account also moves the files of its capsules to the trash in Google
  Drive, unless another capsule still uses them.
- Signing in with Google for the first time no longer fails on databases that
  require a phone number or a date of birth, which Google does not provide.
  Signing up without a phone number works there too.

### Changed

- The editor works better by touch: on an iPad its tools are large enough for a
  finger, in two rows if needed, and Safari no longer zooms in on small text fields.
- With the keyboard of an iPad or an iPhone open, the editor and its windows end
  above it. Before, the title bar was pushed off the screen and the text went on
  behind the keyboard.
- The formatting bar also appears when text is selected by touch, below the text,
  because the device's own menu is above it.
- On an iPad and an iPhone the date fields no longer stick out and say what to do
  while they are empty, and the lock window stays within the screen when a place is
  asked for.
- A phone held sideways gets the navigation bar at the bottom, and the lock window,
  the login page and the editor leave more room for what matters.
- With reduced motion turned on, the example on the landing page shows its text.

## [2.1.0] - 2026-12-24

> **Upgrading:** run `npm install` in `Client/`. Two fonts were added and
> `lottie-react` was removed.
>
> Deploy the client and the server together: lists are now sent a page at a time,
> and locking a capsule needs a choice of who can open it. Capsules of older
> versions are updated by themselves when the server starts; until that is done
> they are missing from Explore and from search. Run `npm run migrate` in
> `server/` to make searching for people quick. It adds the `pg_trgm` extension
> and an index, and can be run before or after deploying.

### Changed

- A new, colourful look for every page. Before signing in there are photos of
  families, dogs and celebrations; their sources are listed in
  [`CREDITS.md`](Client/src/assets/photos/CREDITS.md).
- The landing page says what the app does today: drafts are private, whoever
  locks a capsule chooses who can open it, and each file can have 2 GB.
- The Security page describes only what the app does, and says where its
  protection ends. Problems are now reported through GitHub Issues, because the
  domain of the old email address does not exist.
- Lists and search stay quick with millions of capsules. The server only reads the
  capsules it shows, and longer lists load while scrolling.
- Search looks at titles, places and names of people, by the beginnings of words:
  "birth" finds "Birthday", but "day" no longer does.
- Explore shows what opens within three days. Capsules near you moved to "Here".
- The side panels of the editor open as drawers on screens up to 1240 px wide,
  so that the page keeps its full width.
- The toolbar of a picture stays in sight while a tall picture is scrolled, and
  fits on phones.
- The dark mode of the reading page is easier to read, and printing always uses
  the light page.

### Added

- "Here": the capsules tied to the place where you are, your own and other
  people's, within 500 m or 10 km, opened or still locked.
- Locking a capsule asks who can open it: everyone who is signed in, or only you
  and your collaborators. Others cannot find a private capsule. Capsules locked
  before this stay for everyone.
- A page for every person with the capsules they have opened for everyone.
- Buttons to read a capsule and, for those who may change it, to write in it.
- Removing a picture, video, audio clip or file from a capsule also moves it to
  the trash in Google Drive, unless another capsule still uses it. Undo brings
  it back. Uploads that were never saved are cleaned up after about an hour.
- Ideas for a first capsule on an empty dashboard. Choosing one opens the editor
  with its title filled in.
- A countdown on the page of a locked capsule, and on its card a bar that shows
  how much of the wait is over.
- Filters on "My capsules" and "Shared with me", quick choices for the unlock
  date, more text colours, and a button that shows the password while typing.
- A navigation bar at the bottom of the dashboard on phones.

## [2.0.0] - 2026-12-24

> **Upgrading:** this release changes who may open a capsule and how live
> editing is hosted, so deploy the client and the server together.
>
> - Run `npm install` in both `Client/` and `server/`.
> - Live editing now runs inside the API server. The separate `y-websocket`
>   server on port 1234 is no longer used and can be stopped.
> - `TRUST_PROXY` and `RATE_LIMIT_MAX` are new optional settings; see
>   [`server/.env.example`](server/.env.example).
>
> There is no new SQL migration.

### Changed

- **Breaking:** drafts are private. Other signed-in people can open or edit a
  draft only while its owner has live editing turned on.
- **Breaking:** a locked capsule is closed to everyone, including its owner,
  until it opens. After that any signed-in person can read it.
- **Breaking:** a capsule locked to a place can only be read after opening it
  once within 500 m of that place. Choosing a place is now optional.
- **Breaking:** live editing is served by the API server, which checks who may
  join, instead of by a separate `y-websocket` process.
- Unlock dates start at midnight in the time zone of the person who locks the
  capsule.
- The activity list says what each person did: words written, pictures added,
  moved or resized, title changes.
- Request limits count per signed-in person rather than per network address.

### Added

- Saving shows its state, retries, and asks what to keep when a capsule was
  changed in another tab.
- Pictures can be dragged to a new place in the text or put anywhere on the page.
- Working likes, bookmarks, download, print and share on the reading page.
- Dashboard search, bookmarks, and notifications about your own capsules.
- Settings for name and password, and account deletion. Uploaded files stay in
  Google Drive.
- The editor fits phones and tablets.
- Local development setup: `dev.sh`, `docker-compose.yml` and `local/`.

### Fixed

- The editor no longer flickers or rebuilds itself while loading or connecting.
- Resizing moves only the side that is dragged, and moving a picture leaves the
  text where it is.
- One person with several tabs, or after a reload, counts as one collaborator.
- Text is kept when live editing is turned on or off or the connection drops.
- My Capsules and Shared with Me show the right capsules, and Explore no longer
  repeats failed requests without end.
- Videos, audio and files play and download on the reading page.
- Locking works when Google Maps cannot load, and keeps the creation date.
- Sign-up and login say what is wrong instead of a general error.

### Removed

- The Messages menu entry and the notification settings, which did nothing.

## [1.2.0] - 2026-08-17

> **Upgrading requires a database migration.** The password login and
> registration endpoints now read the `google_id` column, so they will fail
> against an unmigrated database. Run this from `server/` **before** deploying —
> the migration only adds columns, so the previous release keeps working against
> a migrated database:
>
> ```bash
> npm run migrate
> ```
>
> Google sign-in additionally needs `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
> `GOOGLE_REDIRECT_URI`, `SERVER_URL` and `CLIENT_URL` in `server/.env` — see
> [`server/.env.example`](server/.env.example). Without them the rest of the app
> is unaffected; the Google button just reports that it is not configured.

### Added

- **Google sign-in**, with automatic account merging. Signing in with Google
  using an email that already has a password account links the two instead of
  creating a duplicate, so existing capsules stay accessible from either method.
  Merging is case-insensitive on email and only accepts Google-verified
  addresses, so an unverified address cannot claim an existing account.
- Google sign-up button on the registration page.
- Editor: drag-and-drop and paste-to-insert for media, image/video/audio/file
  captions, per-block text alignment, code blocks, horizontal rules, and a live
  word and character count in a status bar.
- Editor: markdown shortcuts — `# ` for headings, `- ` and `1. ` for lists,
  `> ` for quotes — plus hotkeys for headings, lists, alignment and links.
- Landing page: FAQ and closing call-to-action sections, a mobile navigation
  menu, and a multi-column footer.
- Test suites for the editor (`npm test` in `Client/`) and for the Google
  account-merge logic (`npm test` in `server/`).
- `npm run migrate` in `server/`, which applies `db/migrations/*.sql` through the
  `pg` driver — no local `psql` install required.
- `server/.env.example` documenting every environment variable.

### Changed

- Media resizing rebuilt: dragging now previews locally and commits once on
  release, so a resize is a single undo step instead of one per mouse movement.
  Width is stored as a percentage of the writing column rather than pixels, so a
  capsule opened years later on a different screen keeps its composed layout.
  Height follows the natural aspect ratio, so media can no longer be squashed.
- Media size, alignment and captions are now honoured in the preview modal and
  on the read-only capsule view, not just while editing.
- Landing page rebuilt with all artwork drawn in CSS and inline SVG.
- Session cookies are issued through a single shared helper across register,
  login, logout and Google sign-in.
- `Client/src/services/editor-utils.jsx` renamed to `.js` (it contained no JSX).
  Imports are extensionless and unaffected.

### Fixed

- **Map: replaced the deprecated `google.maps.places.Autocomplete`** (deprecated
  1 March 2025) with `PlaceAutocompleteElement`, removing the deprecation
  warning.
- Map: the Google Maps API key was being passed as the map's `mapId`, which
  prevented `AdvancedMarkerElement` from rendering. Now uses `VITE_MAP_ID`.
- Map: local map styles were being sent alongside a `mapId`, where they are
  ignored with a console warning.
- Locking a capsule that had never been saved always failed — the lock modal
  called a `createCapsule` function that does not exist on the editor context.
- Locking a capsule redirected to `/my-capsules`, which does not exist; the
  route is `/dashboard/my-capsules`.
- **Editor: media blocks were not declared void**, so Slate treated images and
  video as editable text. This is what made the caret snag on media, deleting
  behave unpredictably, and typing next to media corrupt the document.
- Editor: a media block at the very start or end of a capsule left no way to
  type above or below it.
- Editor: block formatting was applied to text nodes rather than blocks, so
  headings, quotes and alignment silently failed to apply.
- Editor: list shortcuts were normalized away before the list could be wrapped,
  so `- ` and `1. ` produced a plain paragraph.
- Editor: block formatting applied across a selection containing media
  corrupted the media node.
- Editor: the toolbar's Insert Link, Insert Image and Insert Video buttons had
  no click handlers and did nothing.
- Landing page: every image referenced a `/images/` path that does not exist in
  the repository, so the hero rendered white text on a blank background and all
  feature icons were broken.
- Registration and login now match email case-insensitively, preventing
  `Ada@example.com` and `ada@example.com` from becoming two accounts.
- Login no longer returns the password hash in its response body.
- Logout now clears the session cookie with attributes matching how it was set.
- Registration set a session cookie with `SameSite=None` without `Secure` in
  development, which browsers reject.
- Attempting a password login on a Google-only account no longer errors
  opaquely; it explains to use Google sign-in.
- Removed a duplicate `loadViewCapsule` in `pages/viewCapsule.jsx` that
  referenced `api` without importing it and would have thrown if called.

### Compatibility

- Media in capsules saved before this release stored width as raw CSS. Those
  values are still read correctly, so existing capsules render as they were
  composed. No data migration is needed for capsule content.
- The server requires **Node 18–22**. On Node 24 and later, `jsonwebtoken`
  fails to load because its transitive `buffer-equal-constant-time` dependency
  uses `SlowBuffer`, which Node removed. This is pre-existing and unrelated to
  the changes in this release; it is now recorded in `engines`.

## [1.1.0] - 2025-08-19

Google Drive upload fixes and production hardening. See the git history between
`v1.0.0` and `v1.1.0` for detail.

## [1.0.0] - 2025-07-19

First stable release.

## [0.2.0-beta] - 2025-06-10

Beta release.

## [0.1.0-alpha] - 2025-05-02

Initial alpha.

[2.2.0]: https://github.com/Subhronilmukhopadhyay/TimeCapsule-Connect/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/Subhronilmukhopadhyay/TimeCapsule-Connect/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/Subhronilmukhopadhyay/TimeCapsule-Connect/compare/v1.2.0...v2.0.0
[1.2.0]: https://github.com/Subhronilmukhopadhyay/TimeCapsule-Connect/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/Subhronilmukhopadhyay/TimeCapsule-Connect/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/Subhronilmukhopadhyay/TimeCapsule-Connect/compare/v0.2.0-beta...v1.0.0
[0.2.0-beta]: https://github.com/Subhronilmukhopadhyay/TimeCapsule-Connect/compare/v0.1.0-alpha...v0.2.0-beta
[0.1.0-alpha]: https://github.com/Subhronilmukhopadhyay/TimeCapsule-Connect/releases/tag/v0.1.0-alpha
