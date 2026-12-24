import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CircleAlert } from "lucide-react";
import AuthLayout from "../components/Auth/AuthLayout";
import GoogleButton from "../components/Auth/GoogleButton";
import InputField from "../components/Form/form";
import { registerHandleSubmit } from "../services/registerHandleSubmit";
import { returnPath, returnQuery } from "../services/return-path";
import { useDispatch } from "react-redux";
import { login as authLogin } from "../store/slices/authSlice";
import kite from "../assets/photos/family-kite.webp";
import styles from "../styles/Auth.module.css";

const PHOTO = {
  src: kite,
  alt: "Two parents and their daughter getting a rainbow kite ready in a field, with their poodle beside them",
  focus: "69%",
  focusSmall: "50% 34%",
  title: "Kite season",
  opens: 2041,
  // The first one reaches the ground, where the poodle is.
  windows: [
    { left: 0, width: 0.32, top: 0.17, height: 0.83 },
    { left: 0.32, width: 0.43, top: 0, height: 0.94 },
    { left: 0.75, width: 0.25, top: 0.13, height: 0.72 },
  ],
};

function Register() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNo, setPhoneNo] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = returnPath(searchParams);
  const dispatch = useDispatch();
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setError("");
    setIsSending(true);
    const result = await registerHandleSubmit({
      name, username, email, phoneNo, password, confirmPassword, dateOfBirth,
    });
    setIsSending(false);
    if (!result.success) {
      setError(result.message);
      return;
    }
    // Signing up also signs in.
    dispatch(authLogin({ userData: result.user }));
    navigate(next);
  };

  return (
    <AuthLayout title="Create your account" subtitle="Join us on your journey through time." photo={PHOTO} wide>
      <GoogleButton next={next} />

      <div className={styles.divider}>or sign up with email</div>

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.pair}>
          <InputField 
            label="Name" 
            type="text" 
            autoComplete="name"
            value={name} 
            onChange={(e) => setName(e.target.value)} 
          />
          <InputField 
            label="Username" 
            type="text" 
            autoComplete="username"
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
          />
        </div>
        <InputField 
          label="Email" 
          type="email" 
          autoComplete="email"
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
        />
        <div className={styles.pair}>
          <InputField 
            label="Phone number" 
            type="tel" 
            autoComplete="tel"
            value={phoneNo} 
            onChange={(e) => setPhoneNo(e.target.value)} 
          />
          <InputField 
            label="Date of birth" 
            type="date" 
            autoComplete="bday"
            data-empty={!dateOfBirth}
            value={dateOfBirth} 
            max={new Date().toISOString().slice(0, 10)}
            onChange={(e) => setDateOfBirth(e.target.value)} 
          />
          <InputField 
            label="Password" 
            type="password" 
            autoComplete="new-password"
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
          />
          <InputField 
            label="Confirm password" 
            type="password" 
            autoComplete="new-password"
            value={confirmPassword} 
            onChange={(e) => setConfirmPassword(e.target.value)} 
          />
        </div>

        {error && (
          <p className={styles.error} role="alert">
            <CircleAlert size={20} aria-hidden="true" /> {error}
          </p>
        )}

        <button type="submit" className={`tc-btn tc-btn-primary tc-btn-lg ${styles.submit}`} disabled={isSending}>
          {isSending ? "One moment..." : "Create account"}
        </button>
      </form>

      <p className={styles.other}>
        Already have an account? <Link to={`/login${returnQuery(next)}`}>Log in</Link>
      </p>
    </AuthLayout>
  );
}

export default Register;
