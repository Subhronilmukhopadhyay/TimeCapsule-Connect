import React from 'react';
import PolicyLayout, { PolicySection } from '../components/Policy/PolicyLayout';

/** Says only what the code does. Whoever changes that behaviour has to change this page too. */
const SecurityPage = () => {
  return (
    <PolicyLayout
      title="Information Security"
      date={<>Last Updated: <strong>December 24, 2026</strong></>}
      intro={
        <>
          This page says what TimeCapsule Connect does today to protect your account and your capsules, and where that
          protection ends.
        </>
      }
    >
      <PolicySection title="Your Account">
        <ul>
          <li>We store your password only as a bcrypt hash, never as readable text. New passwords need at least 8 characters.</li>
          <li>If you sign in with Google, we never see your Google password. We ask Google only for your basic profile: name, email address, and picture.</li>
          <li>After 10 failed sign-in attempts for one email address from the same network, sign-in is blocked there for up to 15 minutes.</li>
          <li>If you leave without signing out, your sign-in ends by itself within an hour.</li>
          <li>If you sign up with an email address and a password, we do not check that the address is yours. When someone signs in with Google using the same address, the account becomes theirs: the old password stops working, and everyone who used it is signed out.</li>
          <li>If your account has a password, you need it to change the password or delete the account.</li>
          <li>When you change your password, your other devices are signed out.</li>
          <li>Other people see your name. Your email address is shown only to you.</li>
        </ul>
      </PolicySection>

      <PolicySection title="Who Can Open a Capsule">
        <ul>
          <li>Only you can open your draft. While live editing is on, anyone who is signed in and has the link can read and change it.</li>
          <li>When you lock a capsule, you choose who can open it: everyone who is signed in, or only you and the people who joined its live editing. Capsules locked before this choice existed are for everyone.</li>
          <li>Until the unlock date, the app shows nobody what is inside, not even you, and nobody can change it.</li>
          <li>If a locked capsule is for everyone, others can already see its title, your name, its unlock date, and its place.</li>
          <li>If a capsule is tied to a place, each reader has to be within 500 metres of it once. Our server compares the location and does not save it.</li>
        </ul>
      </PolicySection>

      <PolicySection title="Pictures and Other Files">
        <ul>
          <li>The files you add are stored in Google Drive. The app gives their addresses only to people who may open the capsule.</li>
          <li><strong>Anyone who has the direct address of a file can open it without signing in, even while the capsule is locked.</strong> Do not add files that have to stay secret.</li>
          <li>We do not check files for viruses. Open files only from people you trust.</li>
        </ul>
      </PolicySection>

      <PolicySection title="Your Connection">
        <ul>
          <li>The site uses HTTPS, so what you send and receive is encrypted on the way.</li>
          <li>The cookie that keeps you signed in cannot be read by scripts and is sent only over HTTPS.</li>
          <li>Other websites cannot make changes in your name. Every change needs a code that only this site receives.</li>
          <li>What people write is treated as text. Pages do not run it as code, and the database does not run it as a command.</li>
          <li>The number of requests one person or network can make in 15 minutes is limited.</li>
        </ul>
      </PolicySection>

      <PolicySection title="Deleting and Downloading">
        <ul>
          <li>You can delete a draft or a capsule that has unlocked. A locked capsule stays until its unlock date, unless you delete your account.</li>
          <li>When you delete a capsule, its files go to the trash in Google Drive, unless another capsule uses them. Google deletes them for good after 30 days. Until then, their direct addresses can still work.</li>
          <li>Deleting your account removes your profile and all your capsules, including locked ones. Their files go to the trash in the same way, within about 15 minutes. What you added to other people’s capsules stays.</li>
          <li>You can download a capsule as a web page while you are reading it. Its pictures and files stay online. You cannot download everything at once.</li>
        </ul>
      </PolicySection>

      <PolicySection title="Where the Protection Ends">
        <ul>
          <li>The app does not encrypt capsules before storing them. The people who run the site could read them, even while they are locked.</li>
          <li>The place of a capsule is checked with the location that the reader’s device reports. Someone who fakes it can open the capsule from elsewhere.</li>
          <li>The app makes no backups of its own. Keep a copy of anything you cannot replace.</li>
        </ul>
      </PolicySection>

      <PolicySection title="Reporting a Problem">
        <p>
          If you find a security problem, tell us on the{' '}
          <a href="https://github.com/Subhronilmukhopadhyay/TimeCapsule-Connect/issues" target="_blank" rel="noopener noreferrer">
            issues page of the project on GitHub
          </a>
          . Everyone can read that page, so leave out passwords, personal details, and the exact steps, and ask how to send
          the rest privately.
        </p>
      </PolicySection>
    </PolicyLayout>
  );
};

export default SecurityPage;
