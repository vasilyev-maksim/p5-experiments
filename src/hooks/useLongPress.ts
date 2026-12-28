import { useEffect, useRef, type ButtonHTMLAttributes } from "react";

const isActivationKey = (key: string) => key === "Enter" || key === " ";

export function useLongPress(
  timeout: number,
  onClick: () => void,
  onLongPress: () => void,
  onLongPressRelease?: () => void,
) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const longPressedRef = useRef(false);

  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  const press = () => {
    if (timeoutRef.current !== undefined) return;

    longPressedRef.current = false;
    timeoutRef.current = setTimeout(() => {
      longPressedRef.current = true;
      onLongPress();
    }, timeout);
  };

  const release = () => {
    if (timeoutRef.current === undefined) return;

    clearTimeout(timeoutRef.current);
    timeoutRef.current = undefined;
    if (longPressedRef.current) onLongPressRelease?.();
  };

  return {
    onClick: () => {
      if (!longPressedRef.current) onClick();
      longPressedRef.current = false;
    },
    onPointerDown: (e) => {
      if (e.button === 0) press();
    },
    onPointerUp: release,
    onPointerLeave: release,
    onPointerCancel: release,
    onBlur: release,
    onContextMenu: (e) => {
      // prevent the context menu on mobile from opening on a long tap
      if (timeoutRef.current !== undefined) e.preventDefault();
    },
    onKeyDown: (e) => {
      if (!isActivationKey(e.key)) return;
      // otherwise "Enter" press would fire click right on `keydown`, should wait until `keyup`
      if (e.key === "Enter") e.preventDefault();
      if (!e.repeat) press();
    },
    onKeyUp: (e) => {
      if (!isActivationKey(e.key)) return;

      const wasPressed = timeoutRef.current !== undefined;
      release();
      // for "Space" press the browser fires click itself
      if (e.key === "Enter" && wasPressed) e.currentTarget.click();
    },
  } satisfies ButtonHTMLAttributes<HTMLButtonElement>;
}
