
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  Dumbbell,
  ArrowRight,
  UserRound,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import api from "@/lib/axios";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Membership", href: "/membership" },
  { name: "Trainers", href: "/trainers" },
  {name : "Franchise Locations", href : "/franchise-locations"},
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);
  const [isMemberLoggedIn, setIsMemberLoggedIn] = useState(false);
  const [isAuthChecked, setIsAuthChecked] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const checkMemberStatus = async () => {
      try {
        const response = await api.get("/api/auth/member-status");

        if (isMounted) {
          setIsMemberLoggedIn(
            response.data?.isMemberLoggedIn === true
          );
        }
      } catch (error) {
        console.error("Member status check failed:", error);

        if (isMounted) {
          setIsMemberLoggedIn(false);
        }
      } finally {
        if (isMounted) {
          setIsAuthChecked(true);
        }
      }
    };

    setIsAuthChecked(false);
    checkMemberStatus();

    return () => {
      isMounted = false;
    };
  }, [pathname]);

  const closeMenu = () => setIsOpen(false);

  return (
    <nav className="relative z-50 border-b border-white/10 bg-[#080f1c] px-5 py-5 text-white sm:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between">

        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenu}
          className="flex items-center gap-2 text-2xl font-black tracking-tight"
        >
          <Dumbbell size={27} className="text-emerald-400" />
          ZEN<span className="text-emerald-400">GYM.</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 text-sm font-medium text-slate-300 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition duration-300 hover:text-emerald-400"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-5 md:flex">
          {isAuthChecked &&
            (isMemberLoggedIn ? (
              <Link
                href="/member-dashboard"
                aria-label="Member Profile"
                title="Profile"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-white transition hover:border-emerald-400 hover:text-emerald-400"
              >
                <UserRound size={21} />
              </Link>
            ) : (
              <Link
                href="/signup"
                className="group flex items-center gap-2 rounded-lg bg-emerald-400 px-5 py-3 text-sm font-bold text-black transition hover:bg-emerald-300"
              >
                Join Now
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            ))}
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? "Close menu" : "Open menu"}
          aria-expanded={isOpen}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white transition hover:border-emerald-400/50 hover:text-emerald-400 md:hidden"
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="absolute left-0 right-0 top-full overflow-hidden border-b border-white/10 bg-[#080f1c] shadow-2xl md:hidden"
          >
            <div className="space-y-2 px-5 py-6 sm:px-8">

              {/* Navigation Links */}
              {navLinks.map((link, index) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.06 }}
                >
                  <Link
                    href={link.href}
                    onClick={closeMenu}
                    className="flex items-center justify-between rounded-xl px-4 py-3.5 text-sm font-semibold text-slate-300 transition hover:bg-emerald-400/10 hover:text-emerald-400"
                  >
                    {link.name}
                    <ArrowRight size={16} />
                  </Link>
                </motion.div>
              ))}

              {/* Mobile Actions */}
              {isAuthChecked && (
                <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-5">
                  {isMemberLoggedIn ? (
                    <Link
                      href="/member-dashboard"
                      onClick={closeMenu}
                      className="col-span-2 flex items-center justify-center gap-2 rounded-xl border border-white/10 py-3.5 text-sm font-semibold transition hover:border-emerald-400 hover:text-emerald-400"
                    >
                      <UserRound size={18} />
                      My Profile
                    </Link>
                  ) : (
                    <>
                      {/* <Link
                        href="/login"
                        onClick={closeMenu}
                        className="rounded-xl border border-white/10 py-3.5 text-center text-sm font-semibold transition hover:border-emerald-400 hover:text-emerald-400"
                      >
                        Login
                      </Link> */}

                      <Link
                        href="/signup"
                        onClick={closeMenu}
                        className="flex items-center justify-center gap-2 rounded-xl bg-emerald-400 py-3.5 text-sm font-bold text-black transition hover:bg-emerald-300"
                      >
                        Join Now
                        <ArrowRight size={16} />
                      </Link>
                    </>
                  )}
                </div>
              )}

              <p className="pt-3 text-center text-[10px] font-semibold tracking-[3px] text-slate-600">
                FITNESS REDEFINED
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
