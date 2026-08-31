"use client"

import { useState, useRef, useEffect } from "react";

function ModalDialog() {
  const [isOpen, setIsOpen] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    dialogRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        closeDialog();
      }

      if (e.key === "Tab") {
        const focusableEls = dialogRef.current?.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusableEls || focusableEls.length === 0) return;

        const first = focusableEls[0] as HTMLElement;
        const last = focusableEls[focusableEls.length - 1] as HTMLElement;

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  function closeDialog() {
    setIsOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <>
      <button ref={triggerRef} type="button" onClick={() => setIsOpen(true)}>
        Delete
      </button>

      {isOpen && (
        <div
          ref={dialogRef}
          role="dialog"
          id="dialog1"
          aria-modal="true"
          aria-labelledby="dialog1_label"
          tabIndex={-1}
        >
          <span id="dialog1_label">Delete</span>
          <button type="button" onClick={closeDialog} aria-label="Close">X</button>
          <p>Are you sure you want to delete this file?</p>
          <button type="button" onClick={closeDialog}>Cancel</button>
          <button type="button" onClick={closeDialog}>Delete</button>
        </div>
      )}
    </>
  );
}

export default ModalDialog;