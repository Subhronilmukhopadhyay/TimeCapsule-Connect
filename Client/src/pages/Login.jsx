import React, { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CircleAlert } from "lucide-react";
import AuthLayout from "../components/Auth/AuthLayout";
import GoogleButton from "../components/Auth/GoogleButton";
import InputField from "../components/Form/form";
import { loginHandleSubmit } from "../services/loginHandleSubmit";
import { returnPath, returnQuery } from "../services/return-path";
import { useDispatch } from "react-redux";
import { login as authLogin } from "../store/slices/authSlice";
import family from "../assets/photos/family-retriever.webp";
import styles from "../styles/Auth.module.css";

const PHOTO = {
  src: family,
  alt: "A family of six gathered around their wet golden retriever in a sunny garden",
  focus: "31%",
  focusSmall: "50% 36%",
  title: "Bath day",
  opens: 2036,
};

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  // Kept separate from errorMessage so an OAuth failure renders beside the
  // Google button instead of under the password field.
  const [oauthError, setOauthError] = useState("");
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const next = returnPath(searchParams);

  // The OAuth callback sends failures back here as ?error=...
  useEffect(() => {
    const oauthError = searchParams.get('error');
    if (oauthError) {
      setOauthError(oauthError);
      searchParams.delete('error');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setIsSending(true);
    const result = await loginHandleSubmit(email, password);
    setIsSending(false);
    if (!result.success) {
      setErrorMessage(result.message);
      return;
    }
    dispatch(authLogin({ userData: result.user }));
    navigate(next);
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to continue your journey through time." photo={PHOTO}>
      <GoogleButton next={next} />
      {oauthError && (
        <p className={`${styles.error} ${styles.oauthError}`} role="alert">
          <CircleAlert size={20} aria-hidden="true" /> {oauthError}
        </p>
      )}

      <div className={styles.divider}>or with your email</div>

      <form onSubmit={handleSubmit} className={styles.form}>
        <InputField 
          label="Email" 
          type="email" 
          autoComplete="email"
          value={email} 
          onChange={(e) => setEmail(e.target.value)} 
        />
        <InputField 
          label="Password" 
          type="password" 
          autoComplete="current-password"
          value={password} 
          onChange={(e) => setPassword(e.target.value)} 
        />

        {errorMessage && (
          <p className={styles.error} role="alert">
            <CircleAlert size={20} aria-hidden="true" /> {errorMessage}
          </p>
        )}

        <button type="submit" className={`tc-btn tc-btn-primary tc-btn-lg ${styles.submit}`} disabled={isSending}>
          {isSending ? "One moment..." : "Log in"}
        </button>
      </form>

      <p className={styles.other}>
        Don&apos;t have an account? <Link to={`/register${returnQuery(next)}`}>Sign up</Link>
      </p>
      <p className={styles.policy}>
        By continuing, you agree to our <Link to="/privacy-policy">Privacy Policy</Link> and{" "}
        <Link to="/security-policy">Security Policy</Link>
      </p>
    </AuthLayout>
  );
}

export default Login;
