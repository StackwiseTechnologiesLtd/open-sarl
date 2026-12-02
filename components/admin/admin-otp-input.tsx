"use client";

import { useCallback, useEffect, useId, useRef } from "react";

export const ADMIN_OTP_LENGTH = 6;

type AdminOtpInputProps = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  labelId: string;
  hintId?: string;
  error?: boolean;
};

export function AdminOtpInput({ value, onChange, disabled, labelId, hintId, error }: AdminOtpInputProps) {
  const autofillId = useId();
  const cellRefs = useRef<(HTMLInputElement | null)[]>([]);

  const digits = Array.from({ length: ADMIN_OTP_LENGTH }, (_, i) => value[i] ?? "");

  const focusCell = useCallback((index: number) => {
    const el = cellRefs.current[Math.max(0, Math.min(ADMIN_OTP_LENGTH - 1, index))];
    el?.focus();
    el?.select();
  }, []);

  useEffect(() => {
    if (!disabled) focusCell(0);
  }, [disabled, focusCell]);

  const applyDigits = useCallback(
    (raw: string, focusIndex?: number) => {
      const next = raw.replace(/\D/g, "").slice(0, ADMIN_OTP_LENGTH);
      onChange(next);
      if (focusIndex !== undefined) focusCell(focusIndex);
      else if (next.length < ADMIN_OTP_LENGTH) focusCell(next.length);
      else focusCell(ADMIN_OTP_LENGTH - 1);
    },
    [focusCell, onChange],
  );

  const handlePaste = (event: React.ClipboardEvent) => {
    const text = event.clipboardData.getData("text");
    if (!text.replace(/\D/g, "")) return;
    event.preventDefault();
    applyDigits(text);
  };

  const handleCellChange = (index: number, input: string) => {
    const stripped = input.replace(/\D/g, "");
    if (stripped.length === 0) {
      const arr = digits.slice();
      arr[index] = "";
      onChange(arr.join("").trimEnd());
      return;
    }
    if (stripped.length > 1) {
      const merged = `${digits.slice(0, index).join("")}${stripped}`.replace(/\D/g, "");
      applyDigits(merged, Math.min(merged.length, ADMIN_OTP_LENGTH - 1));
      return;
    }
    const next = digits.slice();
    next[index] = stripped[0]!;
    onChange(next.join(""));
    if (index < ADMIN_OTP_LENGTH - 1) focusCell(index + 1);
  };

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      focusCell(index - 1);
      return;
    }
    if (event.key === "ArrowRight" && index < ADMIN_OTP_LENGTH - 1) {
      event.preventDefault();
      focusCell(index + 1);
      return;
    }
    if (event.key === "Backspace") {
      if (digits[index]) return;
      if (index > 0) {
        event.preventDefault();
        const next = digits.slice();
        next[index - 1] = "";
        onChange(next.join("").trimEnd());
        focusCell(index - 1);
      }
    }
  };

  return (
    <div
      className={`admin-otp${error ? " admin-otp--error" : ""}`}
      role="group"
      aria-labelledby={labelId}
      aria-describedby={hintId}
      onPaste={handlePaste}
    >
      <input
        id={autofillId}
        className="admin-otp-autofill"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        value={value}
        onChange={(e) => applyDigits(e.target.value)}
        disabled={disabled}
        tabIndex={-1}
        aria-hidden
      />
      <div className="admin-otp-cells" aria-hidden>
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(el) => {
              cellRefs.current[index] = el;
            }}
            className="admin-otp-cell"
            type="text"
            inputMode="numeric"
            pattern="[0-9]"
            maxLength={index === 0 ? ADMIN_OTP_LENGTH : 1}
            autoComplete={index === 0 ? "one-time-code" : "off"}
            disabled={disabled}
            value={digit}
            aria-label={`${index + 1} / ${ADMIN_OTP_LENGTH}`}
            onChange={(e) => handleCellChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onFocus={(e) => e.currentTarget.select()}
          />
        ))}
      </div>
    </div>
  );
}