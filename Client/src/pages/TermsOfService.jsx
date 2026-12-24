import React from 'react';
import PolicyLayout, { PolicySection } from '../components/Policy/PolicyLayout';

const TermsOfService = () => {
  return (
    <PolicyLayout
      title="Terms of Service"
      date={<>Effective Date: <strong>July 19, 2025</strong></>}
      intro={
        <>
          By accessing or using TimeCapsule Connect, you agree to be bound by these Terms of Service.
          Please read them carefully.
        </>
      }
    >
      <PolicySection title="Acceptance of Terms">
        <p>
          By using the platform, you acknowledge that you have read, understood, and agree to comply with these terms.
          If you do not agree, please do not use the service.
        </p>
      </PolicySection>

      <PolicySection title="Eligibility">
        <p>
          You must be at least 13 years old to use this service. If you're under 18, you must have parental consent.
        </p>
      </PolicySection>

      <PolicySection title="User Responsibilities">
        <ul>
          <li>You are responsible for maintaining the confidentiality of your login credentials.</li>
          <li>You must not upload content that violates any laws or rights of others.</li>
          <li>All capsules should be respectful, appropriate, and non-malicious.</li>
        </ul>
      </PolicySection>

      <PolicySection title="Intellectual Property">
        <p>
          You retain full ownership of the content you upload. By using our service, you grant us a limited license to
          store and process your content solely to deliver our service.
        </p>
      </PolicySection>

      <PolicySection title="Account Termination">
        <p>
          We reserve the right to suspend or delete accounts that violate these terms or harm the platform or its users.
        </p>
      </PolicySection>

      <PolicySection title="Changes to Terms">
        <p>
          We may update these terms at any time. We'll notify users of major changes via email or platform notifications.
        </p>
      </PolicySection>

      <PolicySection title="Disclaimer">
        <p>
          TimeCapsule Connect is provided "as is" without warranties of any kind. We do not guarantee uninterrupted or error-free access.
        </p>
      </PolicySection>

      <PolicySection title="Governing Law">
        <p>
          These terms are governed by the laws of your jurisdiction unless otherwise required by applicable law.
        </p>
      </PolicySection>

      <PolicySection title="Contact">
        <p>
          For questions about these terms, please contact us at:{' '}
          <a href="mailto:support@timecapsuleconnect.com">support@timecapsuleconnect.com</a>
        </p>
      </PolicySection>
    </PolicyLayout>
  );
};

export default TermsOfService;
