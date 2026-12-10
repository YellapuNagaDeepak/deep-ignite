"use client";

import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import styles from "../styles/auth.module.css";

type Props = Omit<React.ComponentProps<"input">, "type" | "className">;

/** A password field with a button to show or hide what was typed. */
export default function PasswordInput(props: Props) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;

  return (
    <div className={styles.passwordWrapper}>
      <input
        {...props}
        type={visible ? "text" : "password"}
        className={`${styles.input} ${styles.passwordInput}`}
        autoCapitalize="none"
        spellCheck={false}
      />
      <button
        type="button"
        className={styles.passwordToggle}
        onClick={() => setVisible(!visible)}
        aria-label={visible ? "Hide password" : "Show password"}
      >
        <Icon size={18} />
      </button>
    </div>
  );
}
