"use client";

import React, { useId, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

export const HamburgerSideBar = () => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const pressedOutsideRef = useRef(false);
  const [isOpen, setIsOpen] = useState(false);
  const drawerId = useId();

  const menuItems = [
    { name: "Home", href: "/" },
    { name: "Experience", href: "#experience" },
    { name: "Projects", href: "#projects" },
  ];

  const openMenu = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    setIsOpen(true);
    dialog.showModal();
    closeBtnRef.current?.focus({ preventScroll: true });
  };

  const closeMenu = () => {
    dialogRef.current?.close();
  };

  // Light dismiss por puntero: exigir press y release fuera del panel
  // (un arrastre de selección que termina fuera no debe cerrar).
  const isOutside = (e: React.PointerEvent<HTMLDialogElement>) => {
    const rect = dialogRef.current?.getBoundingClientRect();
    if (!rect) return false;
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  return (
    <div className="lg:hidden">
      {/* Botón Flotante */}
      <button
        type="button"
        onClick={openMenu}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={drawerId}
        aria-label="Toggle Menu"
        className="fixed top-6 right-6 z-60 p-3 bg-gray-800/40 backdrop-blur-md border border-white/10 rounded-full text-white shadow-xl hover:bg-gray-700/50 transition-all active:scale-95"
      >
        <Menu size={24} />
      </button>

      {/* Drawer: <dialog> modal nativo (inert, foco atrapado, Esc y
          retorno de foco al trigger los da el navegador) */}
      <dialog
        ref={dialogRef}
        id={drawerId}
        aria-label="Menu"
        onClose={() => setIsOpen(false)}
        onPointerDown={(e) => {
          pressedOutsideRef.current = isOutside(e);
        }}
        onPointerUp={(e) => {
          if (pressedOutsideRef.current && isOutside(e)) closeMenu();
        }}
        className="mobile-drawer fixed inset-y-0 right-0 left-auto m-0 h-[100svh] max-h-none w-[min(20em,80dvw,100dvw-24px)] max-w-none border-l border-white/10 bg-gray-900/40 p-0 text-white backdrop-blur-xl"
      >
        <button
          ref={closeBtnRef}
          type="button"
          onClick={closeMenu}
          aria-label="Close Menu"
          className="absolute top-6 right-6 p-3 rounded-full text-white/90 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X size={24} />
        </button>
        <nav className="flex flex-col mt-24 px-8 space-y-8">
          {menuItems.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={closeMenu}
              className="text-xl font-medium text-white/90 hover:text-white transition-colors"
            >
              {item.name}
            </Link>
          ))}
        </nav>
      </dialog>
    </div>
  );
};
