// src/components/Form/InputField/InputField.jsx
import React, { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import styles from "./InputField.module.css";

function InputField({ label, type, value, onChange, placeholder, ...rest }) {
  const id = useId();
  const [isShown, setIsShown] = useState(false);
  const isPassword = type === "password";

  return (
    <div className={styles.inputGroup}>
      <label className={styles.label} htmlFor={id}>{label}</label>
      <div className={styles.box}>
        <input 
          id={id}
          className={`tc-field ${isPassword ? styles.withButton : ""}`}
          type={isPassword && isShown ? "text" : type} 
          value={value} 
          onChange={onChange} 
          placeholder={placeholder}
          required
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            className={styles.reveal}
            onClick={() => setIsShown((shown) => !shown)}
            aria-label={isShown ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
            aria-pressed={isShown}
          >
            {isShown ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        )}
      </div>
    </div>
  );
}

export default InputField;
