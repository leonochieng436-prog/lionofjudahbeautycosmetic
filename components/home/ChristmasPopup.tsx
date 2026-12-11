"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const SESSION_KEY = "loj-christmas-popup-shown";

export default function ChristmasPopup() {
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (sessionStorage.getItem(SESSION_KEY)) return;
    sessionStorage.setItem(SESSION_KEY, "true");
    setIsOpen(true);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="christmas-popup-title"
      onCancel={(event) => {
        event.preventDefault();
        setIsOpen(false);
      }}
      onClose={() => setIsOpen(false)}
      onClick={(event) => {
        if (event.target === event.currentTarget) setIsOpen(false);
      }}
      className="w-[94vw] max-w-5xl border-0 bg-transparent p-0 shadow-2xl backdrop:bg-black/75"
    >
      <div className="relative overflow-hidden bg-white">
        <h2 id="christmas-popup-title" className="sr-only">Christmas special offer</h2>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label="Close Christmas offer"
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/75 text-2xl leading-none text-white transition-colors hover:bg-brand-blue focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <span aria-hidden="true">&times;</span>
        </button>
        <Link
          href="/shop?category=deals"
          aria-label="Shop the Christmas deals"
          onClick={() => setIsOpen(false)}
          className="relative block aspect-[2/1] w-full"
        >
          <Image
            src="/images/chrismas-special.png"
            alt="Christmas special offer with beauty deals, gifts, and delivery"
            fill
            loading="eager"
            sizes="(max-width: 768px) 94vw, 1024px"
            className="object-cover"
          />
        </Link>
      </div>
    </dialog>
  );
}
