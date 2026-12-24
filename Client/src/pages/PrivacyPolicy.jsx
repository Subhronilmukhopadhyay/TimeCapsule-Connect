import React from 'react';
import PolicyLayout, { PolicySection } from '../components/Policy/PolicyLayout';

const PrivacyPolicy = () => {
  return (
    <PolicyLayout
      title="Privacy Policy"
      date={<>Effective Date: <strong>July 19, 2025</strong></>}
      intro={
        <>
          At <strong>TimeCapsule Connect</strong>, we respect your privacy and are committed to protecting your personal data.
          This Privacy Policy describes how we collect, use, and protect your information when you use our platform.
        </>
      }
    >
      <PolicySection title="Information We Collect">
        <ul>
          <li>Personal identifiers: Name, email address, login credentials.</li>
          <li>Capsule content: Text, images, and media you upload.</li>
          <li>Usage data: IP address, browser type, session logs.</li>
        </ul>
      </PolicySection>

      <PolicySection title="How We Use Your Data">
        <ul>
          <li>To provide and personalize your experience.</li>
          <li>To ensure data integrity and secure access.</li>
          <li>To analyze usage trends and improve the platform.</li>
        </ul>
      </PolicySection>

      <PolicySection title="Data Sharing">
        <p>
          We do not sell your data. We only share information with trusted service providers who help us operate the service,
          or when legally required.
        </p>
      </PolicySection>

      <PolicySection title="Your Rights">
        <ul>
          <li>Request access to your data.</li>
          <li>Request correction or deletion of your data.</li>
          <li>Withdraw consent for data use at any time.</li>
        </ul>
      </PolicySection>

      <PolicySection title="Security">
        <p>
          We implement encryption, access control, and data sanitization to protect your information. While no system is 100% secure,
          we strive to use best practices across the board.
        </p>
      </PolicySection>

      <PolicySection title="Changes to This Policy">
        <p>
          We may update this policy periodically. We’ll notify you via email or in-app notifications whenever major changes occur.
        </p>
      </PolicySection>

      <PolicySection title="Contact Us">
        <p>
          Have questions? Contact us at:{' '}
          <a href="mailto:support@timecapsuleconnect.com">support@timecapsuleconnect.com</a>
        </p>
      </PolicySection>
    </PolicyLayout>
  );
};

export default PrivacyPolicy;
