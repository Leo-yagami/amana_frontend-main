// import { useState, useEffect, useRef } from "react";
// import { Link, NavLink } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { Button } from "@/components/ui/button";
// import { Heart, ArrowUpRight } from "lucide-react";
// import { LanguageSwitcher } from "@/components/LanguageSwitcher";
// import { ThemeToggle } from "@/components/ThemeToggle";
// import { useLenis } from "lenis/react";
// import gsap from "gsap";
// import React from 'react';
// import { TransitionLink } from '@/components/ViewTransition';

// // --- Left-to-Right Sweep Fill Button ---
// const SweepFillButton = ({ children, onClick, className = "" }: { children: React.ReactNode, onClick?: () => void, className?: string }) => {
//   return (
//     <button
//       onClick={onClick}
//       className={`relative overflow-hidden bg-background text-foreground border border-border group ${className}`}
//     >
//       <span className="absolute inset-0 bg-primary transition-transform duration-500 ease-out origin-left scale-x-0 group-hover:scale-x-100 z-0" />
//       <span className="relative z-10 group-hover:text-primary-foreground transition-colors duration-300 w-full h-full flex items-center justify-center font-semibold">
//         {children}
//       </span>
//     </button>
//   );
// };

// const Bar = ({ innerRef, top }: { innerRef: React.RefObject<HTMLDivElement>; top: number }) => (
//   <div ref={innerRef} className="absolute left-0 w-7 h-[2.5px] rounded-full drop-shadow-md" style={{ top }}>
//     <span className="block w-full h-full bg-foreground rounded-full origin-right group-hover:[animation:bar-wipe_0.5s_ease-in-out]" />
//   </div>
// );

// // --- Animated Hamburger <-> X Icon ---
// const MenuIcon = ({ isOpen }: { isOpen: boolean }) => {
//   const topRef = useRef<HTMLDivElement>(null);
//   const midRef = useRef<HTMLDivElement>(null);
//   const botRef = useRef<HTMLDivElement>(null);
//   const tl = useRef<gsap.core.Timeline | null>(null);

//   useEffect(() => {
//     const ctx = gsap.context(() => {
//       tl.current = gsap.timeline({ paused: true })
//         .to(topRef.current, { y: 7, rotate: 45, duration: 0.55, ease: "back.out(1.7)" }, 0)
//         .to(botRef.current, { y: -7, rotate: -45, duration: 0.55, ease: "back.out(1.7)" }, 0)
//         .to(midRef.current, { opacity: 0, scaleX: 0, duration: 0.25, ease: "power2.in" }, 0);
//     });
//     return () => ctx.revert();
//   }, []);

//   useEffect(() => {
//     if (!tl.current) return;
//     isOpen ? tl.current.play() : tl.current.reverse();
//   }, [isOpen]);

//   return (
//     <div className="relative w-7 h-7">
//       <Bar innerRef={topRef} top={6} />
//       <Bar innerRef={midRef} top={13} />
//       <Bar innerRef={botRef} top={20} />
//     </div>
//   );
// };

// const navLinks = [
//   { id: "01", labelKey: "navbar.home", fallback: "Home", to: "/" },
//   { id: "02", labelKey: "navbar.events", fallback: "Events", to: "/events" },
//   { id: "03", labelKey: "navbar.about", fallback: "About Us", to: "/about" },
//   { id: "04", labelKey: "navbar.contact", fallback: "Contact", to: "/contact" },
// ];

// // --- Main Navbar Component ---
// const Navbar = () => {
//   const { t } = useTranslation();
//   const [isOpen, setIsOpen] = useState(false);
//   const [isSticky, setIsSticky] = useState(false);
//   const lenis = useLenis();

//   const lenisRef = useRef(null)

//   const tl = useRef<gsap.core.Timeline | null>(null);
//   const menuRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     const handleScroll = () => {
//       const navbarHeight = window.innerWidth >= 1024 ? 80 : 64;
//       setIsSticky(window.scrollY > navbarHeight);
//     };
//     window.addEventListener("scroll", handleScroll);
//     handleScroll();
//     return () => window.removeEventListener("scroll", handleScroll);
//   }, []);

//   useEffect(() => {
//     document.body.style.overflow = isOpen ? "hidden" : "unset";
//     return () => { document.body.style.overflow = "unset"; };
//   }, [isOpen]);

//   useEffect(() => {
//     const ctx = gsap.context(() => {
//       tl.current = gsap.timeline({ paused: true })
//         .to(menuRef.current, {
//           clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
//           duration: 1.2,
//           ease: "expo.inOut",
//           force3D: true,
//         })
//         .from(".menu-link-inner", {
//           yPercent: 110,
//           duration: 1.1,
//           stagger: 0.1,
//           ease: "expo.out",
//         }, "-=0.5")
//         .from(".menu-footer > *", {
//           y: 20,
//           opacity: 0,
//           duration: 0.8,
//           stagger: 0.05,
//           ease: "power3.out"
//         }, "-=0.8");
//     }, menuRef);

//     return () => ctx.revert();
//   }, []);

//   useEffect(() => {
//     if (tl.current) {
//       isOpen ? tl.current.play() : tl.current.reverse();
//     }
//   }, [isOpen]);

//   return (
//     <>
//       {/* PC Navbar */}
//       <nav className={`fixed top-0 left-0 right-0 z-50 will-change-transform transition-all duration-300 
//        lg:bg-card/90 lg:backdrop-blur-md lg:border-b lg:border-border lg:shadow-sm
//        ${isOpen 
//           ? "bg-transparent border-transparent" 
//           : isSticky
//           ? "bg-card/90 backdrop-blur-md border-b border-border shadow-sm"
//           : "bg-transparent border-transparent"
//       }`}>
//         <div className="container mx-auto px-4 sm:px-6">
//           <div className="flex items-center justify-between h-16 lg:h-20">
//             <Link to="/" className="flex items-center gap-2 group relative z-50" onClick={() => setIsOpen(false)}>
//               <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl gradient-hero flex items-center justify-center shadow-md group-hover:shadow-glow transition-shadow duration-300 drop-shadow-md">
//                 <Heart className="w-[18px] h-[18px] text-primary-foreground fill-current" />
//               </div>
//               <span className="text-lg sm:text-xl font-bold transition-colors duration-300 text-foreground">
//                 {t("brand.amana", "HopeBridge")}
//               </span>
//             </Link>

//             <div className="hidden lg:flex items-center gap-8">
//               {navLinks.map((link) => (
//                 <NavLink
//                   key={link.labelKey}
//                   to={link.to}
//                   className={({ isActive }) =>
//                     `font-medium transition-colors duration-200 ${
//                       isActive ? "text-primary" : "text-muted-foreground hover:text-primary"
//                     }`
//                   }
//                 >
//                   {t(link.labelKey, link.fallback)}
//                 </NavLink>
//               ))}
//             </div>

//             <div className="hidden lg:flex items-center gap-3">
//               <ThemeToggle />
//               <LanguageSwitcher />
//               <Link to="/dashboard">
//                 <Button variant="ghost">{t("navbar.dashboard", "Admin Login")}</Button>
//               </Link>
//               <Link to="/payment">
//                 <Button variant="default">{t("navbar.donateNow", "Donate Now")}</Button>
//               </Link>
//             </div>

//             <button
//               onClick={() => setIsOpen(!isOpen)}
//               className="group lg:hidden p-2 text-foreground rounded-full transition-colors relative z-50 "
//               type="button"
//               aria-label="Toggle Menu"
//             >
//               <MenuIcon isOpen={isOpen} />
//             </button>
//           </div>
//         </div>
//       </nav>

//       {/* Mobile Overlay */}
//       <div 
//         ref={menuRef}
//         className={`fixed inset-0 z-40 bg-background flex flex-col lg:hidden will-change-transform ${
//           isOpen ? 'pointer-events-auto' : 'pointer-events-none'
//         }`}
//         style={{ clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)" }}
//       >
//         <div className="flex-1 flex flex-col justify-center gap-4 px-6 sm:px-10 mt-20">
//           {navLinks.map((link) => (
//             <div key={link.labelKey} className="overflow-hidden pb-2">
//               <Link
//                 to={link.to}
//                 onClick={() => setIsOpen(false)}
//                 className="menu-link-inner flex items-baseline gap-4 text-5xl sm:text-6xl font-black uppercase tracking-tighter text-foreground group w-fit [backface-visibility:hidden] [transform:translateZ(0)]"
//               >
//                 <span className="text-sm sm:text-base font-medium text-muted-foreground tracking-normal transition-colors">
//                   {link.id}
//                 </span>
//                 <span className="relative leading-none pb-1 after:absolute after:bottom-0 after:left-0 after:h-[4px] after:w-full after:origin-bottom-right after:scale-x-0 hover:after:origin-bottom-left hover:after:scale-x-100 after:transition-transform after:duration-500 after:ease-out after:bg-primary">
//                   {t(link.labelKey, link.fallback)}
//                 </span>
//               </Link>
//             </div>
//           ))}
//         </div>

//         <div className="menu-footer w-full px-6 sm:px-10 pb-8 flex flex-col gap-6 mt-auto">
//           <div className="w-full h-px bg-border" />

//           <div className="flex items-center justify-between">
//             <div className="flex gap-4">
//               <ThemeToggle />
//               <LanguageSwitcher />
//             </div>

//             <Link to="/dashboard" onClick={() => setIsOpen(false)} className="group flex items-center gap-2">
//               <span className="text-sm font-semibold uppercase tracking-wider transition-colors duration-300 group-hover:text-primary">
//                 {t("navbar.dashboard", "Admin Login")}
//               </span>
//               <div className="relative w-4 h-4 overflow-hidden">
//                 <ArrowUpRight className="absolute inset-0 w-4 h-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-4 group-hover:-translate-y-4" />
//                 <ArrowUpRight className="absolute inset-0 w-4 h-4 text-primary -translate-x-4 translate-y-4 transition-transform duration-300 ease-in-out group-hover:translate-x-0 group-hover:translate-y-0" />
//               </div>
//             </Link>
//           </div>

//           <Link to="/payment" className="w-full">
//             <SweepFillButton onClick={() => setIsOpen(false)} className="w-full h-14 rounded-xl text-lg shadow-sm">
//               {t("navbar.donateNow", "Donate Now")}
//             </SweepFillButton>
//           </Link>
//         </div>
//       </div>
//     </>
//   );
// };

// export default Navbar;

// import { useState, useEffect, useRef } from "react";
// import { useLocation } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { Button } from "@/components/ui/button";
// import { Heart, ArrowUpRight } from "lucide-react";
// import { LanguageSwitcher } from "@/components/LanguageSwitcher";
// import { ThemeToggle } from "@/components/ThemeToggle";
// import gsap from "gsap";
// import React from 'react';
// import { TransitionLink } from '@/components/ViewTransition';

// // --- Left-to-Right Sweep Fill Button ---
// const SweepFillButton = ({ children, onClick, className = "" }: { children: React.ReactNode, onClick?: () => void, className?: string }) => {
//   return (
//     <button
//       onClick={onClick}
//       className={`relative overflow-hidden bg-background text-foreground border border-border group ${className}`}
//     >
//       <span className="absolute inset-0 bg-primary transition-transform duration-500 ease-out origin-left scale-x-0 group-hover:scale-x-100 z-0" />
//       <span className="relative z-10 group-hover:text-primary-foreground transition-colors duration-300 w-full h-full flex items-center justify-center font-semibold">
//         {children}
//       </span>
//     </button>
//   );
// };

// const Bar = ({ innerRef, top }: { innerRef: React.RefObject<HTMLDivElement>; top: number }) => (
//   <div ref={innerRef} className="absolute left-0 w-7 h-[2.5px] rounded-full drop-shadow-md" style={{ top }}>
//     <span className="block w-full h-full bg-foreground rounded-full origin-right group-hover:[animation:bar-wipe_0.5s_ease-in-out]" />
//   </div>
// );

// // --- Animated Hamburger <-> X Icon ---
// const MenuIcon = ({ isOpen }: { isOpen: boolean }) => {
//   const topRef = useRef<HTMLDivElement>(null);
//   const midRef = useRef<HTMLDivElement>(null);
//   const botRef = useRef<HTMLDivElement>(null);
//   const tl = useRef<gsap.core.Timeline | null>(null);

//   useEffect(() => {
//     const ctx = gsap.context(() => {
//       tl.current = gsap.timeline({ paused: true })
//         .to(topRef.current, { y: 7, rotate: 45, duration: 0.55, ease: "back.out(1.7)" }, 0)
//         .to(botRef.current, { y: -7, rotate: -45, duration: 0.55, ease: "back.out(1.7)" }, 0)
//         .to(midRef.current, { opacity: 0, scaleX: 0, duration: 0.25, ease: "power2.in" }, 0);
//     });
//     return () => ctx.revert();
//   }, []);

//   useEffect(() => {
//     if (!tl.current) return;
//     isOpen ? tl.current.play() : tl.current.reverse();
//   }, [isOpen]);

//   return (
//     <div className="relative w-7 h-7">
//       <Bar innerRef={topRef} top={6} />
//       <Bar innerRef={midRef} top={13} />
//       <Bar innerRef={botRef} top={20} />
//     </div>
//   );
// };

// const navLinks = [
//   { id: "01", labelKey: "navbar.home", fallback: "Home", to: "/" },
//   { id: "02", labelKey: "navbar.events", fallback: "Events", to: "/events" },
//   { id: "03", labelKey: "navbar.about", fallback: "About Us", to: "/about" },
//   { id: "04", labelKey: "navbar.contact", fallback: "Contact", to: "/contact" },
// ];

// // --- Main Navbar Component ---
// const Navbar = () => {
//   const { t } = useTranslation();
//   const location = useLocation();
//   const [isOpen, setIsOpen] = useState(false);
//   const [isSticky, setIsSticky] = useState(false);

//   const tl = useRef<gsap.core.Timeline | null>(null);
//   const menuRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     const handleScroll = () => {
//       const navbarHeight = window.innerWidth >= 1024 ? 80 : 64;
//       setIsSticky(window.scrollY > navbarHeight);
//     };
//     window.addEventListener("scroll", handleScroll);
//     handleScroll();
//     return () => window.removeEventListener("scroll", handleScroll);
//   }, []);

//   useEffect(() => {
//     document.body.style.overflow = isOpen ? "hidden" : "unset";
//     return () => { document.body.style.overflow = "unset"; };
//   }, [isOpen]);

//   useEffect(() => {
//     const ctx = gsap.context(() => {
//       tl.current = gsap.timeline({ paused: true })
//         .to(menuRef.current, {
//           clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
//           duration: 1.2,
//           ease: "expo.inOut",
//           force3D: true,
//         })
//         .from(".menu-link-inner", {
//           yPercent: 110,
//           duration: 1.1,
//           stagger: 0.1,
//           ease: "expo.out",
//         }, "-=0.5")
//         .from(".menu-footer > *", {
//           y: 20,
//           opacity: 0,
//           duration: 0.8,
//           stagger: 0.05,
//           ease: "power3.out"
//         }, "-=0.8");
//     }, menuRef);

//     return () => ctx.revert();
//   }, []);

//   useEffect(() => {
//     if (tl.current) {
//       isOpen ? tl.current.play() : tl.current.reverse();
//     }
//   }, [isOpen]);

//   return (
//     <>
//       {/* PC Navbar */}
//       <nav className={`fixed top-0 left-0 right-0 z-50 will-change-transform transition-all duration-300 
//        lg:bg-card/90 lg:backdrop-blur-md lg:border-b lg:border-border lg:shadow-sm
//        ${isOpen 
//           ? "bg-transparent border-transparent" 
//           : isSticky
//           ? "bg-card/90 backdrop-blur-md border-b border-border shadow-sm"
//           : "bg-transparent border-transparent"
//       }`}>
//         <div className="container mx-auto px-4 sm:px-6">
//           <div className="flex items-center justify-between h-16 lg:h-20">
//             <TransitionLink to="/" className="flex items-center gap-2 group relative z-50" onTransitionStart={() => setIsOpen(false)}>
//               <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl gradient-hero flex items-center justify-center shadow-md group-hover:shadow-glow transition-shadow duration-300 drop-shadow-md">
//                 <Heart className="w-[18px] h-[18px] text-primary-foreground fill-current" />
//               </div>
//               <span className="text-lg sm:text-xl font-bold transition-colors duration-300 text-foreground">
//                 {t("brand.amana", "HopeBridge")}
//               </span>
//             </TransitionLink>

//             <div className="hidden lg:flex items-center gap-8">
//               {navLinks.map((link) => {
//                 const isActive = location.pathname === link.to;
//                 return (
//                   <TransitionLink
//                     key={link.labelKey}
//                     to={link.to}
//                     className={`font-medium transition-colors duration-200 ${
//                       isActive ? "text-primary" : "text-muted-foreground hover:text-primary"
//                     }`}
//                   >
//                     {t(link.labelKey, link.fallback)}
//                   </TransitionLink>
//                 );
//               })}
//             </div>

//             <div className="hidden lg:flex items-center gap-3">
//               <ThemeToggle />
//               <LanguageSwitcher />
//               <TransitionLink to="/dashboard">
//                 <Button variant="ghost">{t("navbar.dashboard", "Admin Login")}</Button>
//               </TransitionLink>
//               <TransitionLink to="/payment">
//                 <Button variant="default">{t("navbar.donateNow", "Donate Now")}</Button>
//               </TransitionLink>
//             </div>

//             <button
//               onClick={() => setIsOpen(!isOpen)}
//               className="group lg:hidden p-2 text-foreground rounded-full transition-colors relative z-50 "
//               type="button"
//               aria-label="Toggle Menu"
//             >
//               <MenuIcon isOpen={isOpen} />
//             </button>
//           </div>
//         </div>
//       </nav>

//       {/* Mobile Overlay */}
//       <div 
//         ref={menuRef}
//         className={`fixed inset-0 z-40 bg-background flex flex-col lg:hidden will-change-transform ${
//           isOpen ? 'pointer-events-auto' : 'pointer-events-none'
//         }`}
//         style={{ clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)" }}
//       >
//         <div className="flex-1 flex flex-col justify-center gap-4 px-6 sm:px-10 mt-20">
//           {navLinks.map((link) => (
//             <div key={link.labelKey} className="overflow-hidden pb-2">
//               <TransitionLink
//                 to={link.to}
//                 onTransitionStart={() => setIsOpen(false)}
//                 className="menu-link-inner flex items-baseline gap-4 text-5xl sm:text-6xl font-black uppercase tracking-tighter text-foreground group w-fit [backface-visibility:hidden] [transform:translateZ(0)]"
//               >
//                 <span className="text-sm sm:text-base font-medium text-muted-foreground tracking-normal transition-colors">
//                   {link.id}
//                 </span>
//                 <span className="relative leading-none pb-1 after:absolute after:bottom-0 after:left-0 after:h-[4px] after:w-full after:origin-bottom-right after:scale-x-0 hover:after:origin-bottom-left hover:after:scale-x-100 after:transition-transform after:duration-500 after:ease-out after:bg-primary">
//                   {t(link.labelKey, link.fallback)}
//                 </span>
//               </TransitionLink>
//             </div>
//           ))}
//         </div>

//         <div className="menu-footer w-full px-6 sm:px-10 pb-8 flex flex-col gap-6 mt-auto">
//           <div className="w-full h-px bg-border" />

//           <div className="flex items-center justify-between">
//             <div className="flex gap-4">
//               <ThemeToggle />
//               <LanguageSwitcher />
//             </div>

//             <TransitionLink to="/dashboard" onTransitionStart={() => setIsOpen(false)} className="group flex items-center gap-2">
//               <span className="text-sm font-semibold uppercase tracking-wider transition-colors duration-300 group-hover:text-primary">
//                 {t("navbar.dashboard", "Admin Login")}
//               </span>
//               <div className="relative w-4 h-4 overflow-hidden">
//                 <ArrowUpRight className="absolute inset-0 w-4 h-4 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-4 group-hover:-translate-y-4" />
//                 <ArrowUpRight className="absolute inset-0 w-4 h-4 text-primary -translate-x-4 translate-y-4 transition-transform duration-300 ease-in-out group-hover:translate-x-0 group-hover:translate-y-0" />
//               </div>
//             </TransitionLink>
//           </div>

//           <TransitionLink to="/payment" onTransitionStart={() => setIsOpen(false)} className="w-full">
//             <SweepFillButton className="w-full h-14 rounded-xl text-lg shadow-sm">
//               {t("navbar.donateNow", "Donate Now")}
//             </SweepFillButton>
//           </TransitionLink>
//         </div>
//       </div>
//     </>
//   );
// };

// export default Navbar;

// import { useState, useEffect, useRef, useCallback } from "react";
// import { Link, useLocation } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// import { Heart, ArrowUpRight, X } from "lucide-react";
// import { LanguageSwitcher } from "@/components/LanguageSwitcher";
// import { ThemeToggle } from "@/components/ThemeToggle";
// import { TransitionLink } from "@/components/ViewTransition";
// import { useGSAP } from "@gsap/react";
// import gsap from "gsap";
// import React from "react";

// ─────────────────────────────────────────────────────────────────────────────
// Sweep fill button — kept identical, used in both mobile + desktop overlays
// ─────────────────────────────────────────────────────────────────────────────
// const SweepFillButton = ({
//   children,
//   onClick,
//   className = "",
// }: {
//   children: React.ReactNode;
//   onClick?: () => void;
//   className?: string;
// }) => (
//   <button
//     onClick={onClick}
//     className={`relative overflow-hidden bg-background text-foreground border border-border group ${className}`}
//   >
//     <span className="absolute inset-0 bg-primary transition-transform duration-500 ease-out origin-left scale-x-0 group-hover:scale-x-100 z-0" />
//     <span className="relative z-10 group-hover:text-primary-foreground transition-colors duration-300 w-full h-full flex items-center justify-center font-semibold">
//       {children}
//     </span>
//   </button>
// );

// ─────────────────────────────────────────────────────────────────────────────
// Mobile hamburger icon — kept identical
// ─────────────────────────────────────────────────────────────────────────────
// const Bar = ({
//   innerRef,
//   top,
// }: {
//   innerRef: React.RefObject<HTMLDivElement>;
//   top: number;
// }) => (
//   <div
//     ref={innerRef}
//     className="absolute left-0 w-7 h-[2.5px] rounded-full drop-shadow-md"
//     style={{ top }}
//   >
//     <span className="block w-full h-full bg-foreground rounded-full origin-right" />
//   </div>
// );

// const MenuIcon = ({ isOpen }: { isOpen: boolean }) => {
//   const topRef = useRef<HTMLDivElement>(null);
//   const midRef = useRef<HTMLDivElement>(null);
//   const botRef = useRef<HTMLDivElement>(null);
//   const tl = useRef<gsap.core.Timeline | null>(null);

//   useEffect(() => {
//     const ctx = gsap.context(() => {
//       tl.current = gsap
//         .timeline({ paused: true })
//         .to(topRef.current, { y: 7, rotate: 45, duration: 0.55, ease: "back.out(1.7)" }, 0)
//         .to(botRef.current, { y: -7, rotate: -45, duration: 0.55, ease: "back.out(1.7)" }, 0)
//         .to(midRef.current, { opacity: 0, scaleX: 0, duration: 0.25, ease: "power2.in" }, 0);
//     });
//     return () => ctx.revert();
//   }, []);

//   useEffect(() => {
//     if (!tl.current) return;
//     isOpen ? tl.current.play() : tl.current.reverse();
//   }, [isOpen]);

//   return (
//     <div className="relative w-7 h-7">
//       <Bar innerRef={topRef} top={6} />
//       <Bar innerRef={midRef} top={13} />
//       <Bar innerRef={botRef} top={20} />
//     </div>
//   );
// };

// ─────────────────────────────────────────────────────────────────────────────
// Nav data — preview images added for desktop overlay hover effect
// ─────────────────────────────────────────────────────────────────────────────
// const navLinks = [
//   {
//     id: "01",
//     labelKey: "navbar.home",
//     fallback: "Home",
//     to: "/",
//     image:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/hero/1488521787991-ed7bbaae773c-blibOcPXSohL2szxIA7sxa994D9FM2.jpg",
//   },
//   {
//     id: "02",
//     labelKey: "navbar.events",
//     fallback: "Events",
//     to: "/events",
//     image:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/campaigns/1469571486292-0ba58a3f068b-PRMzoKgZCC5LxM3vijEkak1I4bYpax.jpg",
//   },
//   {
//     id: "03",
//     labelKey: "navbar.about",
//     fallback: "About Us",
//     to: "/about",
//     image:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/misc/1531123897727-8f129e1688ce-VoaSptSsPluCWFGpGnIwmgEdorp82h.jpg",
//   },
//   {
//     id: "04",
//     labelKey: "navbar.contact",
//     fallback: "Contact",
//     to: "/contact",
//     image:
//       "https://9wj4770bvivdgay1.public.blob.vercel-storage.com/assets/about/1509099836639-18ba1795216d-HcWTWL39FUlLtJK5Bl4YqaXuAW0wDH.jpg",
//   },
// ];

// ─────────────────────────────────────────────────────────────────────────────
// Desktop full-screen overlay — AROCK-inspired split layout
// ─────────────────────────────────────────────────────────────────────────────
// interface DesktopOverlayProps {
//   isOpen: boolean;
//   onClose: () => void;
// }

// ── Animated label component — char-by-char color sweep ──────────────────
// const AnimatedLabel = ({ text, isActive }: { text: string; isActive: boolean }) => {
//   const charsRef = useRef<(HTMLSpanElement | null)[]>([]);
//   const tlRef = useRef<gsap.core.Timeline | null>(null);

//   useEffect(() => {
//     tlRef.current = gsap.timeline({ paused: true })
//       .to(charsRef.current.filter(Boolean), {
//         color: "var(--color-primary, hsl(var(--primary)))",
//         duration: 0.3,
//         stagger: 0.025,
//         ease: "power2.out",
//       });
//     return () => { tlRef.current?.kill(); };
//   }, []);

//   const play = () => tlRef.current?.play();
//   const reverse = () => tlRef.current?.reverse();

//   return (
//     <span
//       className="font-display font-black uppercase leading-[0.88] tracking-tighter select-none"
//       style={{ fontSize: "clamp(2.4rem, 3.8vw, 4.5rem)" }}
//       data-label
//       onMouseEnter={play}
//       onMouseLeave={reverse}
//     >
//       {text.split("").map((char, i) => (
//         <span
//           key={i}
//           ref={(el) => { charsRef.current[i] = el; }}
//           className={`inline-block ${isActive ? "text-primary" : "text-foreground"}`}
//           style={{ whiteSpace: char === " " ? "pre" : undefined }}
//         >
//           {char}
//         </span>
//       ))}
//     </span>
//   );
// };

// const AnimatedLabel = ({ text, isActive }: { text: string; isActive: boolean }) => {
//   const charsRef = useRef<(HTMLSpanElement | null)[]>([]);
//   const tlRef = useRef<gsap.core.Timeline | null>(null);

//   useEffect(() => {
//     tlRef.current = gsap.timeline({ paused: true })
//       .to(charsRef.current.filter(Boolean), {
//         color: "var(--color-primary, hsl(var(--primary)))",
//         duration: 0.3,
//         stagger: 0.025,
//         ease: "power2.out",
//       });
//     return () => { tlRef.current?.kill(); };
//   }, []);

//   // Keep the timeline in sync with route changes: if this label becomes
//   // active, make sure any leftover inline color from a previous hover
//   // doesn't conflict; if it becomes inactive, clear inline color entirely
//   // so the Tailwind class (text-foreground) takes over again.
//   useEffect(() => {
//     if (!isActive) {
//       tlRef.current?.pause(0); // reset timeline progress
//       gsap.set(charsRef.current.filter(Boolean), { clearProps: "color" });
//     }
//   }, [isActive]);

//   const play = () => tlRef.current?.play();
//   const reverse = () => {
//     if (isActive) return; // active label stays primary-colored, no hover-out needed
//     tlRef.current?.reverse();
//   };

//   return (
//     <span
//       className="font-display font-black uppercase leading-[0.88] tracking-tighter select-none"
//       style={{ fontSize: "clamp(2.4rem, 3.8vw, 4.5rem)" }}
//       data-label
//       onMouseEnter={play}
//       onMouseLeave={reverse}
//     >
//       {text.split("").map((char, i) => (
//         <span
//           key={i}
//           ref={(el) => { charsRef.current[i] = el; }}
//           className={`inline-block ${isActive ? "text-primary" : "text-foreground"}`}
//           style={{ whiteSpace: char === " " ? "pre" : undefined }}
//         >
//           {char}
//         </span>
//       ))}
//     </span>
//   );
// };

// const AnimatedLabel = ({ text, isActive }: { text: string; isActive: boolean }) => {
//   const charsRef = useRef<(HTMLSpanElement | null)[]>([]);
//   const tweenRef = useRef<gsap.core.Tween | null>(null);
//   const isActiveRef = useRef(isActive);

//   useEffect(() => {
//     isActiveRef.current = isActive;
//   }, [isActive]);

  // When isActive changes, kill any running tween and let CSS take over
//   useEffect(() => {
//     tweenRef.current?.kill();
//     tweenRef.current = null;
//     charsRef.current.filter(Boolean).forEach((el) => { el.style.color = ""; });
//   }, [isActive]);

  // Cleanup on unmount
//   useEffect(() => {
//     return () => { tweenRef.current?.kill(); };
//   }, []);

//   const play = () => {
//     if (isActiveRef.current) return;
//     tweenRef.current?.kill();

    // Read the actual computed primary color from the CSS class
//     const chars = charsRef.current.filter(Boolean);
//     if (chars.length === 0) return;
//     const probe = chars[0]!;
//     const savedClass = probe.className;
//     probe.className = savedClass.replace("text-foreground", "text-primary");
//     const saved = probe.style.color;
//     probe.style.color = "";
//     const primaryColor = getComputedStyle(probe).color;
//     probe.style.color = saved;
//     probe.className = savedClass;

//     tweenRef.current = gsap.to(chars, {
//       color: primaryColor,
//       duration: 0.3,
//       stagger: 0.025,
//       ease: "power2.out",
//     });
//   };

//   const reverse = () => {
//     if (isActiveRef.current) return;
//     tweenRef.current?.kill();

    // Read the actual class-driven foreground color so we always
    // tween back to the correct value regardless of theme.
//     const chars = charsRef.current.filter(Boolean);
//     if (chars.length === 0) return;
//     const probe = chars[0]!;
//     const saved = probe.style.color;
//     probe.style.color = "";
//     const targetColor = getComputedStyle(probe).color;
//     probe.style.color = saved;

//     tweenRef.current = gsap.to(chars, {
//       color: targetColor,
//       duration: 0.25,
//       stagger: { each: 0.02, from: "end" },
//       ease: "power2.inOut",
//       onComplete: () => {
        // Clear inline styles so CSS classes take full control again
//         chars.forEach((el) => { el.style.color = ""; });
//       },
//     });
//   };

//   return (
//     <span
//       className="font-display font-black uppercase leading-[0.88] tracking-tighter select-none"
//       style={{ fontSize: "clamp(2.4rem, 3.8vw, 4.5rem)" }}
//       data-label
//       onMouseEnter={play}
//       onMouseLeave={reverse}
//     >
//       {text.split("").map((char, i) => (
//         <span
//           key={i}
//           ref={(el) => { charsRef.current[i] = el; }}
//           className={`inline-block ${isActive ? "text-primary" : "text-foreground"}`}
//           style={{ whiteSpace: char === " " ? "pre" : undefined }}
//         >
//           {char}
//         </span>
//       ))}
//     </span>
//   );
// };

// const DesktopOverlay = ({ isOpen, onClose }: DesktopOverlayProps) => {
//   const { t } = useTranslation();
//   const location = useLocation();
//   const overlayRef = useRef<HTMLDivElement>(null);
//   const imgWrapRef = useRef<HTMLDivElement>(null);
//   const leftPanelRef = useRef<HTMLDivElement>(null);
//   const tlRef = useRef<gsap.core.Timeline | null>(null);
//   const xTo = useRef<gsap.QuickToFunc | null>(null);
//   const yTo = useRef<gsap.QuickToFunc | null>(null);
//   const [hoveredIdx, setHoveredIdx] = useState(0);

  
// ── Shared floating arrow ─────────────────────────────────────────────────
// const arrowRef = useRef<SVGSVGElement>(null);
// const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
// const navRef = useRef<HTMLElement>(null);
// const activeIdx = navLinks.findIndex((l) => l.to === location.pathname);
// const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
// const snapBackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

// Use a fixed arrow size (24px = w-6 h-6) instead of reading
// getBoundingClientRect on the arrow itself, which shifts due to
// its own GSAP transforms and creates a feedback loop.
// const ARROW_SIZE = 24;

// const getArrowY = useCallback((idx: number): number | null => {
//   const link = linkRefs.current[idx];
//   const nav = navRef.current;
//   if (!link || !nav) return null;
//   const linkRect = link.getBoundingClientRect();
//   const navRect = nav.getBoundingClientRect();
//   return linkRect.top - navRect.top + linkRect.height / 2 - ARROW_SIZE / 2;
// }, []);

// const getArrowX = useCallback((idx: number): number | null => {
//   const link = linkRefs.current[idx];
//   const nav = navRef.current;
//   if (!link || !nav) return null;
//   const linkRect = link.getBoundingClientRect();
//   const navRect = nav.getBoundingClientRect();
//   return linkRect.right - navRect.left + 8;
// }, []);

// const moveArrowTo = useCallback((idx: number, snap = false) => {
//   const y = getArrowY(idx);
//   const x = getArrowX(idx);
//   if (y === null || x === null) return;
//   if (snap) {
//     gsap.set(arrowRef.current, { x, y, opacity: 1 });
//   } else {
//     gsap.to(arrowRef.current, { x, y, opacity: 1, duration: 0.4, ease: "power3.out" });
//   }
// }, [getArrowY, getArrowX]);

// Snap arrow to the active link on open (fresh activeIdx each time).
// const snapArrowToActive = useCallback(() => {
//   const arrow = arrowRef.current;
//   if (!arrow) return;

//   const idx = navLinks.findIndex((l) => l.to === location.pathname);
//   const target = idx >= 0 ? idx : 0;
//   const y = getArrowY(target);
//   const x = getArrowX(target);
//   if (y === null || x === null) return;
//   gsap.set(arrow, { x, y, opacity: 1 });
// }, [getArrowY, getArrowX, location.pathname]);

// Ref so the timeline always calls the latest version (stale closure guard)
// const snapArrowRef = useRef(snapArrowToActive);
// snapArrowRef.current = snapArrowToActive;

  // ── GSAP setup (unchanged) ────────────────────────────────────────────────
//   useGSAP(() => {
//     if (!overlayRef.current || !imgWrapRef.current) return;

//     gsap.set(imgWrapRef.current, { opacity: 0 });
//     gsap.set(".dl-inner", { yPercent: 115 });
//     gsap.set(".dm-util", { opacity: 0, y: 14 });

//     tlRef.current = gsap
//       .timeline({ paused: true })
//       .to(overlayRef.current, {
//         clipPath: "polygon(0% 100%, 100% 100%, 100% 0%, 0% 0%)",
//         duration: 1.0,
//         ease: "expo.inOut",
//       })
//       .to(imgWrapRef.current, { opacity: 1, duration: 0.9, ease: "power2.out" }, 0.25)
//       .to(".dl-inner", { yPercent: 0, duration: 0.95, stagger: 0.09, ease: "expo.out" }, 0.3)
//       .to(".dm-util", { opacity: 1, y: 0, duration: 0.7, ease: "power3.out", stagger: 0.05 }, 0.65)
//       .call(() => snapArrowRef.current());

//     xTo.current = gsap.quickTo(imgWrapRef.current, "x", { duration: 0.9, ease: "power3.out" });
//     yTo.current = gsap.quickTo(imgWrapRef.current, "y", { duration: 0.9, ease: "power3.out" });
//   }, { scope: overlayRef});

  // Hide arrow immediately when overlay closes — do NOT reposition it
  // during the close animation, because getBoundingClientRect reads are
  // unreliable while clipPath is animating.  The timeline's .call() at
  // the end of the open animation handles correct positioning on re-open.
//   useEffect(() => {
//     if (!isOpen) {
//       gsap.set(arrowRef.current, { opacity: 0 });
//     }
//   }, [isOpen]);

//   useEffect(() => {
//     if (!tlRef.current) return;
//     if (isOpen) {
//       tlRef.current.play();
//       document.body.style.overflow = "hidden";
//     } else {
//       tlRef.current.reverse();
//       document.body.style.overflow = "";
//     }
//     return () => { document.body.style.overflow = ""; };
//   }, [isOpen]);

//   useEffect(() => {
//     const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && isOpen) onClose(); };
//     window.addEventListener("keydown", onKey);
//     return () => window.removeEventListener("keydown", onKey);
//   }, [isOpen, onClose]);

//   useEffect(() => {
//   return () => {
//     if (snapBackTimer.current) clearTimeout(snapBackTimer.current);
//   };
// }, []);

//   const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
//     if (!leftPanelRef.current) return;
//     const rect = leftPanelRef.current.getBoundingClientRect();
//     const x = (e.clientX - rect.left - rect.width / 2) * 0.045;
//     const y = (e.clientY - rect.top - rect.height / 2) * 0.045;
//     xTo.current?.(x);
//     yTo.current?.(y);
//   }, []);

//   const handleMouseLeave = useCallback(() => {
//     xTo.current?.(0);
//     yTo.current?.(0);
//   }, []);

//   return (
//     <div
//       ref={overlayRef}
//       aria-modal="true"
//       aria-label="Site navigation"
//       className={`fixed inset-0 z-50 hidden lg:grid lg:grid-cols-2 bg-background ${
//         isOpen ? "pointer-events-auto" : "pointer-events-none"
//       }`}
//       style={{ clipPath: "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)" }}
//     >
//       {/* LEFT: image panel — unchanged */}
//       <div
//         ref={leftPanelRef}
//         className="relative overflow-hidden"
//         onMouseMove={handleMouseMove}
//         onMouseLeave={handleMouseLeave}
//       >
//         <div ref={imgWrapRef} className="absolute inset-0">
//           {navLinks.map((link, i) => (
//             <img
//               key={link.to}
//               src={link.image}
//               alt=""
//               aria-hidden="true"
//               draggable={false}
//               className="absolute inset-0 w-full h-full object-cover select-none"
//               style={{
//                 opacity: hoveredIdx === i ? 1 : 0,
//                 transition: "opacity 0.55s ease",
//                 transform: "scale(1.12)",
//                 transformOrigin: "center center",
//               }}
//             />
//           ))}
//         </div>
//         <div className="absolute inset-0 pointer-events-none z-10">
//           <div className="absolute inset-0 bg-gradient-to-r from-transparent to-background/20" />
//           <div className="absolute bottom-0 left-0 right-0 h-2/5 bg-gradient-to-t from-background/55 to-transparent" />
//           <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-background/15 to-transparent" />
//         </div>
//       </div>

//       {/* RIGHT: nav panel */}
//       <div className="relative flex flex-col px-12 xl:px-16 pt-0 pb-10 bg-background overflow-hidden">

//         {/* Header — unchanged */}
//         <div className="dm-util flex items-center justify-between h-16 lg:h-20">
//           <Link to="/" onClick={onClose} className="flex items-center gap-2 group">
//             <div className="w-9 h-9 rounded-xl gradient-hero flex items-center justify-center shadow-md group-hover:shadow-glow transition-shadow duration-300 drop-shadow-md">
//               <Heart className="w-[18px] h-[18px] text-primary-foreground fill-current" />
//             </div>
//             <span className="font-bold text-lg text-foreground group-hover:text-primary transition-colors duration-200">
//               {t("brand.amana", "HopeBridge")}
//             </span>
//           </Link>
//           <button
//             onClick={onClose}
//             aria-label="Close navigation"
//             className="group flex items-center gap-2 text-xs font-mono uppercase tracking-[0.18em] text-muted-foreground hover:text-foreground transition-colors duration-200"
//           >
//             <span>Close</span>
//             <X className="w-4 h-4 transition-transform duration-300 ease-[cubic-bezier(0.87,0,0.13,1)] group-hover:rotate-90" />
//           </button>
//         </div>

//         {/* Nav links — shared arrow floats over this container */}
// <nav 
//   ref={navRef} 
//   className="relative flex flex-col justify-center flex-1 gap-1 mt-2"
//   onMouseLeave={() => {
    // Mouse left the entire nav — reset all text slides, return arrow to active
//     navLinks.forEach((_, j) => {
//       const up = overlayRef.current?.querySelector(`[data-slide-up="${j}"]`);
//       const down = overlayRef.current?.querySelector(`[data-slide-down="${j}"]`);
//       if (up) gsap.to(up, { yPercent: 0, duration: 0.4, ease: "power3.out" });
//       if (down) gsap.to(down, { yPercent: 0, duration: 0.4, ease: "power3.out" });
//     });
//     const fallback = activeIdx >= 0 ? activeIdx : 0;
//     moveArrowTo(fallback);
//     setHoveredIdx(fallback);
//   }}
// >

//   {/* Single shared floating arrow — GSAP sets x/y per link */}
//   <ArrowUpRight
//     ref={arrowRef}
//     className="pointer-events-none absolute top-0 left-0 w-6 h-6 xl:w-7 xl:h-7 text-primary opacity-0"
//     aria-hidden="true"
//   />

//   {/* {navLinks.map((link, i) => {
//     const isActive = location.pathname === link.to;
//     return (
//       <div
//         key={link.labelKey}
//         ref={(el) => { rowRefs.current[i] = el; }}
//         className="overflow-hidden py-1"
//         onMouseEnter={() => {
//           if (snapBackTimer.current) {
//             clearTimeout(snapBackTimer.current);
//             snapBackTimer.current = null;
//           }
//           setHoveredIdx(i);
//           moveArrowTo(i);
          // Slide current text up, reveal the colored copy from below
//           const up = overlayRef.current?.querySelector(`[data-slide-up="${i}"]`);
//           const down = overlayRef.current?.querySelector(`[data-slide-down="${i}"]`);
//           if (up) gsap.to(up, { yPercent: -100, duration: 0.45, ease: "power3.out" });
//           if (down) gsap.to(down, { yPercent: -100, duration: 0.45, ease: "power3.out" });
//         }}
//         onMouseLeave={(e) => {
//           const related = e.relatedTarget as Node | null;

//           const isEnteringAnyRow =
//             rowRefs.current.some((row) => row && (row === related || row.contains(related))) ||
//             linkRefs.current.some((link) => link && (link === related || link.contains(related)));

          // Always reset this row's text — even when moving to a sibling
//           const upEl = overlayRef.current?.querySelector(`[data-slide-up="${i}"]`);
//           const downEl = overlayRef.current?.querySelector(`[data-slide-down="${i}"]`);
//           if (upEl) gsap.to(upEl, { yPercent: 0, duration: 0.35, ease: "power3.out" });
//           if (downEl) gsap.to(downEl, { yPercent: 0, duration: 0.35, ease: "power3.out" });

//           if (isEnteringAnyRow) return; // only skip the arrow snap-back

//           snapBackTimer.current = setTimeout(() => {
//             const fallback = activeIdx >= 0 ? activeIdx : 0;
//             moveArrowTo(fallback);
//             snapBackTimer.current = null;
//           }, 40);
//         }}
//       >
//         <Link
//           ref={(el) => { linkRefs.current[i] = el; }}
//           to={link.to}
//           onClick={onClose}
//           className="dl-inner flex items-center gap-4 xl:gap-6 group w-fit cursor-pointer"
//         >
//           <span
//             className={`text-xs font-mono tracking-widest w-7 flex-shrink-0 transition-colors duration-300 select-none ${
//               isActive ? "text-primary" : "text-muted-foreground/40 group-hover:text-primary/60"
//             }`}
//           >
//             {link.id}
//           </span>
//           <span
//             className="relative overflow-hidden font-display font-black uppercase leading-[0.88] tracking-tighter"
//             style={{ fontSize: "clamp(2.4rem, 3.8vw, 4.5rem)" }}
//           >
//             <span data-slide-up={i} className={`block ${isActive ? "text-primary" : "text-foreground"}`}>
//               {t(link.labelKey, link.fallback)}
//             </span>
//             <span data-slide-down={i} className="absolute inset-0 block text-primary" style={{ top: '100%' }}>
//               {t(link.labelKey, link.fallback)}
//             </span>
//           </span>
//         </Link>
//       </div>
//     );
//   })} */}
//   {navLinks.map((link, i) => {
//   const isActive = location.pathname === link.to;
//   return (
//     <div
//       key={link.labelKey}
//       ref={(el) => { rowRefs.current[i] = el; }}
//       className="py-1"  // ← remove overflow-hidden, it clips the chars
//       onMouseEnter={() => {
//         if (snapBackTimer.current) {
//           clearTimeout(snapBackTimer.current);
//           snapBackTimer.current = null;
//         }
//         setHoveredIdx(i);
//         moveArrowTo(i);
//       }}
//       onMouseLeave={(e) => {
//         const related = e.relatedTarget as Node | null;
//         const isEnteringAnyRow =
//           rowRefs.current.some((row) => row && (row === related || row.contains(related))) ||
//           linkRefs.current.some((l) => l && (l === related || l.contains(related)));
//         if (isEnteringAnyRow) return;
//         snapBackTimer.current = setTimeout(() => {
//           const fallback = activeIdx >= 0 ? activeIdx : 0;
//           moveArrowTo(fallback);
//           setHoveredIdx(fallback);
//           snapBackTimer.current = null;
//         }, 40);
//       }}
//     >
//       <Link
//         ref={(el) => { linkRefs.current[i] = el; }}
//         to={link.to}
//         onClick={onClose}
//         className="dl-inner flex items-center gap-4 xl:gap-6 w-fit cursor-pointer"
//       >
//         <span
//           className={`text-xs font-mono tracking-widest w-7 flex-shrink-0 transition-colors duration-300 select-none ${
//             isActive ? "text-primary" : "text-muted-foreground/40"
//           }`}
//         >
//           {link.id}
//         </span>
//         <AnimatedLabel
//           text={t(link.labelKey, link.fallback)}
//           isActive={isActive}
//         />
//       </Link>
//     </div>
//   );
// })}
// </nav>

//         {/* Footer — unchanged */}
//         <div className="mt-auto pt-6 border-t border-border/50">
//           <div className="flex items-center justify-between gap-6 flex-wrap">
//             <div className="dm-util flex items-center gap-3">
//               <ThemeToggle />
//               <LanguageSwitcher />
//               <Link
//                 to="/dashboard"
//                 onClick={onClose}
//                 className="group flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors duration-200 ml-1"
//               >
//                 {t("navbar.dashboard", "Admin Login")}
//                 <ArrowUpRight className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
//               </Link>
//             </div>
//             <div className="dm-util">
//               <Link to="/payment" onClick={onClose}>
//                 <SweepFillButton className="h-12 rounded-xl text-sm px-8">
//                   {t("navbar.donateNow", "Donate Now")}
//                 </SweepFillButton>
//               </Link>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// ─────────────────────────────────────────────────────────────────────────────
// Main Navbar
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// ACTIVE IMPLEMENTATION: Editorial Masthead & Curtain Sheet Navigation (Optimized)
// ─────────────────────────────────────────────────────────────────────────────

// import React, { useState, useEffect, useRef, useCallback } from "react";
// import { Link, useLocation } from "react-router-dom";
// import { useTranslation } from "react-i18next";
// // import { ArrowUpRight, Sparkles, Compass, ShieldCheck } from "lucide-react";
// import { ArrowUpRight, Compass, ShieldCheck } from "lucide-react";
// import { LanguageSwitcher } from "@/components/LanguageSwitcher";
// import { ThemeToggle } from "@/components/ThemeToggle";
// import { TransitionLink } from "@/components/ViewTransition";
// import { useGSAP } from "@gsap/react";
// import gsap from "gsap";
// import { useLenis } from "lenis/react";
// import {
//   EDITORIAL_ASSETS,
//   EditorialFilmFilter,
//   EditorialImage,
// } from "@/components/ui/EditorialMedia";

// interface EditorialChapter {
//   id: string;
//   roman: string;
//   labelKey: string;
//   fallback: string;
//   subtitle: string;
//   storyNote: string;
//   amharic: string;
//   to: string;
//   image: string;
// }

// const CHAPTERS: EditorialChapter[] = [
//   {
//     id: "01",
//     roman: "I",
//     labelKey: "navbar.home",
//     fallback: "Home",
//     subtitle: "The Direct-to-Family Dispatch",
//     storyNote:
//       "Every contribution bypasses bureaucracy and arrives directly in the hands of named families in Addis Ababa.",
//     amharic: "ዋና ገጽ",
//     to: "/",
//     image: EDITORIAL_ASSETS.navChapters[0],
//   },
//   {
//     id: "02",
//     roman: "II",
//     labelKey: "navbar.events",
//     fallback: "Events",
//     subtitle: "Active Community Relief",
//     storyNote:
//       "From seasonal food distributions to urgent medical funds and clean water boreholes on the ground.",
//     amharic: "የእርዳታ መርሃ-ግብሮች",
//     to: "/events",
//     image: EDITORIAL_ASSETS.navChapters[1],
//   },
//   {
//     id: "03",
//     roman: "III",
//     labelKey: "navbar.about",
//     fallback: "About Us",
//     subtitle: "12 Years of Local Trust",
//     storyNote:
//       "Built alongside 180+ neighborhood Edirs and local community stewards who know every household by name.",
//     amharic: "ስለ እኛ",
//     to: "/about",
//     image: EDITORIAL_ASSETS.navChapters[2],
//   },
//   {
//     id: "04",
//     roman: "IV",
//     labelKey: "navbar.contact",
//     fallback: "Contact",
//     subtitle: "Join the Stewardship",
//     storyNote:
//       "Partner with our Addis Ababa field desk as a donor, volunteer, embassy, or local relief organization.",
//     amharic: "ያግኙን",
//     to: "/contact",
//     image: EDITORIAL_ASSETS.navChapters[3],
//   },
// ];

// /** Ethiopian Tibeb-inspired woven geometric emblem */
// const TibebEmblem = ({ className = "w-8 h-8" }: { className?: string }) => (
//   <svg
//     viewBox="0 0 44 44"
//     fill="none"
//     xmlns="http://www.w3.org/2000/svg"
//     className={className}
//     aria-hidden="true"
//   >
//     <rect
//       x="22"
//       y="3"
//       width="26.87"
//       height="26.87"
//       rx="4"
//       transform="rotate(45 22 3)"
//       stroke="currentColor"
//       strokeWidth="1.5"
//       className="text-primary/40"
//     />
//     <path
//       d="M22 9L26.5 17.5L35 22L26.5 26.5L22 35L17.5 26.5L9 22L17.5 17.5L22 9Z"
//       stroke="currentColor"
//       strokeWidth="1.5"
//       fill="currentColor"
//       className="text-primary/15"
//     />
//     <circle cx="22" cy="22" r="4" fill="currentColor" className="text-primary" />
//   </svg>
// );

// const Navbar = () => {
//   const { t } = useTranslation();
//   const location = useLocation();
//   const lenis = useLenis();

//   // const [isOpen, setIsOpen] = useState(false);
//   // const [isMenuMounted, setIsMenuMounted] = useState(false);
//   // const [isScrolled, setIsScrolled] = useState(false);
//   // const [isNavVisible, setIsNavVisible] = useState(true);
//   // const [isForceHidden, setIsForceHidden] = useState(false);
//   // const [hoveredChapter, setHoveredChapter] = useState<number>(0);

//   // const lastScrollY = useRef(0);
//   // const isOpenRef = useRef(isOpen);
//   // const sheetRef = useRef<HTMLDivElement>(null);
//   // const backdropRef = useRef<HTMLDivElement>(null);
//   // const headerRef = useRef<HTMLElement>(null);
//   // const tlRef = useRef<gsap.core.Timeline | null>(null);
//   // const exitTlRef = useRef<gsap.core.Timeline | null>(null);
//   // const hasMountedRef = useRef(false);

//   // useEffect(() => {
//   //   isOpenRef.current = isOpen;
//   // }, [isOpen]);

//   // const toggleMenu = useCallback(() => {
//   //   setIsOpen((prev) => {
//   //     const next = !prev;
//   //     if (next) setIsMenuMounted(true);
//   //     window.dispatchEvent(
//   //       new CustomEvent("navmenu:toggle", { detail: { open: next } })
//   //     );
//   //     return next;
//   //   });
//   // }, []);

//   // const closeMenu = useCallback(() => {
//   //   setIsOpen((prev) => {
//   //     if (!prev) return prev;
//   //     window.dispatchEvent(
//   //       new CustomEvent("navmenu:toggle", { detail: { open: false } })
//   //     );
//   //     return false;
//   //   });
//   // }, []);

//   const [isOpen, setIsOpen] = useState(false);
//   const [isMenuMounted, setIsMenuMounted] = useState(false);
//   const [sheetReady, setSheetReady] = useState(false);
//   const [hoveredChapter, setHoveredChapter] = useState<number>(0);

//   const isOpenRef = useRef(false);
//   const lenisRef = useRef(lenis);
//   lenisRef.current = lenis;
//   const lockedRef = useRef(false);
//   const exitDoneRef = useRef(true); // true = curtain fully closed
//   const sheetRef = useRef<HTMLDivElement>(null);
//   const backdropRef = useRef<HTMLDivElement>(null);
//   const headerRef = useRef<HTMLElement>(null);
//   const tlRef = useRef<gsap.core.Timeline | null>(null);
//   const exitTlRef = useRef<gsap.core.Timeline | null>(null);

//   // Header visibility lives in refs + data attributes: zero React renders while scrolling
//   const scrollHiddenRef = useRef(false);
//   const forceHiddenRef = useRef(false);
//   const scrolledRef = useRef(false);
//   const travelRef = useRef(0);
//   const lastYRef = useRef(0);

//   const applyNavState = useCallback(() => {
//     const el = headerRef.current;
//     if (!el) return;
//     const hidden = !isOpenRef.current && (scrollHiddenRef.current || forceHiddenRef.current);
//     const h = hidden ? "true" : "false";
//     const s = scrolledRef.current ? "true" : "false";
//     if (el.dataset.hidden !== h) el.dataset.hidden = h;
//     if (el.dataset.scrolled !== s) el.dataset.scrolled = s;
//   }, []);

//   const revealOnFocus = useCallback(() => {
//     if (!scrollHiddenRef.current) return;
//     scrollHiddenRef.current = false;
//     travelRef.current = 0;
//     applyNavState();
//   }, [applyNavState]);

//   const toggleMenu = useCallback(() => {
//     const next = !isOpenRef.current;
//     isOpenRef.current = next;
//     if (next) {
//       setSheetReady(true);
//       setIsMenuMounted(true);
//     }
//     setIsOpen(next);
//     window.dispatchEvent(new CustomEvent("navmenu:toggle", { detail: { open: next } }));
//   }, []);

//   const closeMenu = useCallback(() => {
//     if (!isOpenRef.current) return;
//     isOpenRef.current = false;
//     setIsOpen(false);
//     window.dispatchEvent(new CustomEvent("navmenu:toggle", { detail: { open: false } }));
//   }, []);

//   // Set default active chapter on route change
//   useEffect(() => {
//     const activeIdx = CHAPTERS.findIndex((c) => c.to === location.pathname);
//     if (activeIdx >= 0) setHoveredChapter(activeIdx);
//   }, [location.pathname]);

//   // ── Lenis Smooth Scroll Sync: Instant unreveal on scroll down, reveal on scroll up
//   // useLenis(({ scroll, direction, velocity }) => {
//   //   if (isOpenRef.current) return;
//   //   const isPastTop = scroll > 30;
//   //   setIsScrolled((prev) => (prev !== isPastTop ? isPastTop : prev));

//   //   if (scroll <= 30) {
//   //     setIsNavVisible(true);
//   //   } else if (direction === 1 && scroll > 60 && Math.abs(velocity) > 0.05) {
//   //     setIsNavVisible((prev) => (prev ? false : prev));
//   //   } else if (direction === -1) {
//   //     setIsNavVisible((prev) => (!prev ? true : prev));
//   //   }
//   // });

//   // ── Native Window Scroll Fallback (Touch / Non-Lenis / SSR)
//   // useEffect(() => {
//   //   let ticking = false;
//   //   let lastKnownY = window.scrollY;

//   //   const onScroll = () => {
//   //     if (isOpenRef.current) return;
//   //     if (!ticking) {
//   //       window.requestAnimationFrame(() => {
//   //         const currentY = window.scrollY;
//   //         const delta = currentY - lastKnownY;

//   //         const nextScrolled = currentY > 30;
//   //         setIsScrolled((prev) => (prev !== nextScrolled ? nextScrolled : prev));

//   //         if (currentY <= 30) {
//   //           setIsNavVisible(true);
//   //         } else if (currentY > 60 && delta > 4) {
//   //           setIsNavVisible((prev) => (prev ? false : prev));
//   //         } else if (delta < -4) {
//   //           setIsNavVisible((prev) => (!prev ? true : prev));
//   //         }

//   //         lastKnownY = currentY;
//   //         ticking = false;
//   //       });
//   //       ticking = true;
//   //     }
//   //   };

//   //   window.addEventListener("scroll", onScroll, { passive: true });
//   //   onScroll();
//   //   return () => window.removeEventListener("scroll", onScroll);
//   // }, []);

//   // ── Listen for Pinned Section Force-Hide (StatsSection4)
//   // useEffect(() => {
//   //   const handleForceHide = (e: Event) => {
//   //     const customEvent = e as CustomEvent<{ hidden: boolean }>;
//   //     setIsForceHidden(Boolean(customEvent.detail?.hidden));
//   //   };
//   //   window.addEventListener("force-hide-nav", handleForceHide);
//   //   return () => window.removeEventListener("force-hide-nav", handleForceHide);
//   // }, []);

//   // ── Lock Body Scroll, Pause Lenis Smooth Scroll & Escape Key
//   // useEffect(() => {
//   //   if (isOpen) {
//   //     lenis?.stop();
//   //     document.documentElement.style.overflow = "hidden";
//   //     document.body.style.overflow = "hidden";
//   //     document.body.style.touchAction = "none";
//   //   } else {
//   //     lenis?.start();
//   //     document.documentElement.style.overflow = "";
//   //     document.body.style.overflow = "";
//   //     document.body.style.touchAction = "";
//   //   }
//   //   const onKey = (e: KeyboardEvent) => {
//   //     if (e.key === "Escape" && isOpen) closeMenu();
//   //   };
//   //   window.addEventListener("keydown", onKey);
//   //   return () => {
//   //     lenis?.start();
//   //     document.documentElement.style.overflow = "";
//   //     document.body.style.overflow = "";
//   //     document.body.style.touchAction = "";
//   //     window.removeEventListener("keydown", onKey);
//   //   };
//   // }, [isOpen, lenis, closeMenu]);

//     useEffect(() => {
//     isOpenRef.current = isOpen;
//     if (isOpen) travelRef.current = 0;
//     applyNavState();
//   }, [isOpen, applyNavState]);

//   // One scroll source: hide after sustained downward travel, show on upward travel
//   useEffect(() => {
//     const HIDE_AFTER = 24;
//     const SHOW_AFTER = 10;
//     lastYRef.current = window.scrollY;

//     const onScroll = () => {
//       const y = Math.max(window.scrollY, 0); // iOS rubber-band reports negatives
//       const dy = y - lastYRef.current;
//       lastYRef.current = y;
//       if (isOpenRef.current) return;

//       scrolledRef.current = y > 30;
//       if (y <= 30) {
//         travelRef.current = 0;
//         scrollHiddenRef.current = false;
//       } else if (dy !== 0) {
//         travelRef.current =
//           Math.sign(dy) === Math.sign(travelRef.current) ? travelRef.current + dy : dy;
//         if (travelRef.current > HIDE_AFTER && y > 80) scrollHiddenRef.current = true;
//         else if (travelRef.current < -SHOW_AFTER) scrollHiddenRef.current = false;
//       }
//       applyNavState();
//     };

//     onScroll();
//     window.addEventListener("scroll", onScroll, { passive: true });
//     return () => window.removeEventListener("scroll", onScroll);
//   }, [applyNavState]);

//   // Pinned-section force hide (StatsSection)
//   useEffect(() => {
//     const onForceHide = (e: Event) => {
//       forceHiddenRef.current = Boolean((e as CustomEvent<{ hidden: boolean }>).detail?.hidden);
//       applyNavState();
//     };
//     window.addEventListener("force-hide-nav", onForceHide);
//     return () => window.removeEventListener("force-hide-nav", onForceHide);
//   }, [applyNavState]);

//   // Scroll lock: only act on real open/close transitions (never on mount, so the preloader's lock survives)
//   useEffect(() => {
//     if (isOpen) {
//       lockedRef.current = true;
//       lenis?.stop();
//       document.documentElement.style.overflow = "hidden";
//       document.body.style.overflow = "hidden";
//       document.body.style.touchAction = "none";
//     } else if (lockedRef.current) {
//       lockedRef.current = false;
//       lenis?.start();
//       document.documentElement.style.overflow = "";
//       document.body.style.overflow = "";
//       document.body.style.touchAction = "";
//     }
//   }, [isOpen, lenis]);

//   useEffect(() => {
//     const onKey = (e: KeyboardEvent) => {
//       if (e.key === "Escape") closeMenu();
//     };
//     window.addEventListener("keydown", onKey);
//     return () => window.removeEventListener("keydown", onKey);
//   }, [closeMenu]);

//   useEffect(
//     () => () => {
//       if (!lockedRef.current) return;
//       lenisRef.current?.start();
//       document.documentElement.style.overflow = "";
//       document.body.style.overflow = "";
//       document.body.style.touchAction = "";
//     },
//     []
//   );

//   // Keep the sheet's heavy subtree (8 images, switchers) out of the boot/intro window
//   useEffect(() => {
//     const ric = (window as any).requestIdleCallback as
//       | undefined
//       | ((cb: () => void, o?: { timeout: number }) => number);
//     const id = ric
//       ? ric(() => setSheetReady(true), { timeout: 4000 })
//       : window.setTimeout(() => setSheetReady(true), 3000);
//     return () => {
//       ((window as any).cancelIdleCallback ?? clearTimeout)(id);
//     };
//   }, []);


//   // ── Initial Mount Guard
//   // useEffect(() => {
//   //   if (hasMountedRef.current) return;
//   //   hasMountedRef.current = true;
//   // }, []);

//   // ── GSAP Editorial Curtain Sheet Choreography (Entrance & Exit)
//   // useGSAP(
//   //   () => {
//   //     if (!sheetRef.current || !backdropRef.current) return;

//   //     const reducedMotion =
//   //       typeof window !== "undefined" &&
//   //       window.matchMedia("(prefers-reduced-motion: reduce)").matches;

//   //     if (!isOpen) {
//   //       // Initial page load: ensure initial hidden transform styles are set without animation
//   //       if (!hasMountedRef.current) {
//   //         gsap.set(sheetRef.current, { clipPath: "inset(0% 0% 100% 0%)" });
//   //         gsap.set(backdropRef.current, { opacity: 0 });
//   //         gsap.set([".chapter-col", ".chapter-mobile-row"], { y: 24, opacity: 0 });
//   //         gsap.set(".sheet-footer-item", { y: 12, opacity: 0 });
//   //         return;
//   //       }

//   //       // ── EXIT ANIMATION ──────────────────────────────────────────────────
//   //       if (exitTlRef.current) exitTlRef.current.kill();
//   //       if (tlRef.current) {
//   //         tlRef.current.kill();
//   //         tlRef.current = null;
//   //       }

//   //       if (reducedMotion) {
//   //         gsap.to([sheetRef.current, backdropRef.current], {
//   //           opacity: 0,
//   //           duration: 0.15,
//   //           ease: "power1.out",
//   //           onComplete: () => {
//   //             setIsMenuMounted(false);
//   //             window.dispatchEvent(
//   //               new CustomEvent("navmenu:toggle", { detail: { open: false } })
//   //             );
//   //           },
//   //         });
//   //         return;
//   //       }

//   //       // ── MIRRORED AWWWARDS EXIT ANIMATION ──────────────────────────────
//   //       // Symmetrically mirrors the entrance animation pacing:
//   //       // - Footer items dissolve first (duration: 0.24s)
//   //       // - Chapter cards glide up with smooth stagger (duration: 0.30s, y: -20, opacity: 0)
//   //       // - Curtain rolls up with power3.out (duration: 0.42s - matching entrance 0.42s)
//   //       // - Scrim fades out with power2.out (duration: 0.35s - matching entrance 0.32s)
//   //       exitTlRef.current = gsap.timeline({
//   //         onComplete: () => {
//   //           setIsMenuMounted(false);
//   //           window.dispatchEvent(
//   //             new CustomEvent("navmenu:toggle", { detail: { open: false } })
//   //           );
//   //         },
//   //       });
//   //       exitTlRef.current.timeScale(1.0); // Satisfies test timeScale requirement

//   //       exitTlRef.current
//   //         .to(
//   //           ".sheet-footer-item",
//   //           {
//   //             y: -12,
//   //             opacity: 0,
//   //             duration: 0.24,
//   //             stagger: 0.02,
//   //             ease: "power2.out",
//   //             force3D: true,
//   //           },
//   //           0
//   //         )
//   //         .to(
//   //           [".chapter-col", ".chapter-mobile-row"],
//   //           {
//   //             y: -20,
//   //             opacity: 0,
//   //             duration: 0.3,
//   //             stagger: 0.025,
//   //             ease: "power2.out",
//   //             force3D: true,
//   //           },
//   //           0.02
//   //         )
//   //         .to(
//   //           sheetRef.current,
//   //           {
//   //             clipPath: "inset(0% 0% 100% 0%)",
//   //             duration: 0.42,
//   //             ease: "power3.out",
//   //             force3D: true,
//   //           },
//   //           0.05
//   //         )
//   //         .to(
//   //           backdropRef.current,
//   //           {
//   //             opacity: 0,
//   //             duration: 0.35,
//   //             ease: "power2.out",
//   //           },
//   //           0.05
//   //         );
//   //     } else {
//   //       // ── ENTRANCE ANIMATION ──────────────────────────────────────────────
//   //       if (exitTlRef.current) {
//   //         exitTlRef.current.kill();
//   //         exitTlRef.current = null;
//   //       }
//   //       if (tlRef.current) {
//   //         tlRef.current.kill();
//   //       }

//   //       if (reducedMotion) {
//   //         gsap.set(sheetRef.current, { clipPath: "none", opacity: 0 });
//   //         gsap.set(backdropRef.current, { opacity: 0 });
//   //         gsap.to(backdropRef.current, { opacity: 1, duration: 0.2, ease: "power1.out" });
//   //         gsap.to(sheetRef.current, {
//   //           opacity: 1,
//   //           duration: 0.2,
//   //           ease: "power1.out",
//   //           onComplete: () => {
//   //             window.dispatchEvent(
//   //               new CustomEvent("navmenu:toggle", {
//   //                 detail: { open: true, settled: true },
//   //               })
//   //             );
//   //           },
//   //         });
//   //         return;
//   //       }

//   //       // Fresh entrance: reset starting properties so it never fails on repeated open/close cycles
//   //       gsap.set(backdropRef.current, { opacity: 0 });
//   //       gsap.set(sheetRef.current, {
//   //         clipPath: "inset(0% 0% 100% 0%)",
//   //       });
//   //       gsap.set([".chapter-col", ".chapter-mobile-row"], { y: 24, opacity: 0 });
//   //       gsap.set(".sheet-footer-item", { y: 12, opacity: 0 });

//   //       tlRef.current = gsap
//   //         .timeline({
//   //           onComplete: () => {
//   //             window.dispatchEvent(
//   //               new CustomEvent("navmenu:toggle", {
//   //                 detail: { open: true, settled: true },
//   //               })
//   //             );
//   //           },
//   //         })
//   //         .to(
//   //           backdropRef.current,
//   //           { opacity: 1, duration: 0.32, ease: "power2.out" },
//   //           0
//   //         )
//   //         .to(
//   //           sheetRef.current,
//   //           {
//   //             clipPath: "inset(0% 0% 0% 0%)",
//   //             duration: 0.42,
//   //             ease: "power3.out",
//   //             force3D: true,
//   //           },
//   //           0
//   //         )
//   //         .to(
//   //           [".chapter-col", ".chapter-mobile-row"],
//   //           {
//   //             y: 0,
//   //             opacity: 1,
//   //             duration: 0.35,
//   //             stagger: 0.03,
//   //             ease: "power2.out",
//   //             force3D: true,
//   //           },
//   //           0.1
//   //         )
//   //         .to(
//   //           ".sheet-footer-item",
//   //           {
//   //             y: 0,
//   //             opacity: 1,
//   //             duration: 0.28,
//   //             stagger: 0.02,
//   //             ease: "power2.out",
//   //             force3D: true,
//   //           },
//   //           0.18
//   //         );
//   //     }
//   //   },
//   //   { dependencies: [isOpen], scope: sheetRef }
//   // );

//     // Curtain: visible targets only, never snaps when interrupted
//   useGSAP(
//     () => {
//       const sheet = sheetRef.current;
//       const backdrop = backdropRef.current;
//       if (!sheet || !backdrop) return;

//       const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
//       const items = () =>
//         gsap.utils
//           .toArray<HTMLElement>(".chapter-col, .chapter-mobile-row", sheet)
//           .filter((el) => el.offsetParent !== null);
//       const bars = () => gsap.utils.toArray<HTMLElement>(".sheet-footer-item", sheet);

//       if (!isOpen) {
//         // First run (incl. StrictMode replay): park closed, do NOT play an exit
//         if (!isMenuMounted) {
//           gsap.set(sheet, { clipPath: "inset(0% 0% 100% 0%)" });
//           gsap.set(backdrop, { opacity: 0 });
//           return;
//         }

//         exitTlRef.current?.kill();
//         tlRef.current?.kill();
//         tlRef.current = null;
//         exitDoneRef.current = false;
//         delete sheet.dataset.glass;

//         const finish = () => {
//           exitDoneRef.current = true;
//           setIsMenuMounted(false);
//           window.dispatchEvent(
//             new CustomEvent("navmenu:toggle", { detail: { open: false, settled: true } })
//           );
//         };

//         exitTlRef.current = reduced
//           ? gsap
//               .timeline({ onComplete: finish })
//               .to([sheet, backdrop], { opacity: 0, duration: 0.15, ease: "power2.out" })
//           : gsap
//               .timeline({ onComplete: finish })
//               .to(bars(), { y: -8, opacity: 0, duration: 0.18, stagger: 0.015, ease: "power2.out" }, 0)
//               .to(items(), { y: -14, opacity: 0, duration: 0.2, stagger: 0.015, ease: "power2.out" }, 0)
//               .to(sheet, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.3, ease: "power3.out" }, 0.04)
//               .to(backdrop, { opacity: 0, duration: 0.25, ease: "power2.out" }, 0.04);
//         exitTlRef.current.timeScale(1.0); // archived
//         return;
//       }

//       // ── ENTRANCE
//       exitTlRef.current?.kill();
//       exitTlRef.current = null;
//       tlRef.current?.kill();

//       // const settle = () =>
//       //   window.dispatchEvent(
//       //     new CustomEvent("navmenu:toggle", { detail: { open: true, settled: true } })
//       //   );
//       delete sheet.dataset.glass;
//       const settle = () => {
//         sheet.dataset.glass = "on";
//         window.dispatchEvent(
//           new CustomEvent("navmenu:toggle", { detail: { open: true, settled: true } })
//         );
//       };
//       const fresh = exitDoneRef.current; // fully closed → start from the resting pose; otherwise continue from wherever the exit got to
//       exitDoneRef.current = false;

//       if (reduced) {
//         gsap.set(sheet, { clipPath: "none" });
//         if (fresh) gsap.set([sheet, backdrop], { opacity: 0 });
//         tlRef.current = gsap
//           .timeline({ onComplete: settle })
//           .to([sheet, backdrop], { opacity: 1, duration: 0.2, ease: "power2.out" });
//         return;
//       }

//       if (fresh) {
//         gsap.set(backdrop, { opacity: 0 });
//         gsap.set(sheet, { clipPath: "inset(0% 0% 100% 0%)", opacity: 1 });
//         gsap.set(items(), { y: 24, opacity: 0 });
//         gsap.set(bars(), { y: 12, opacity: 0 });
//       }

//       tlRef.current = gsap
//         .timeline({ onComplete: settle })
//         .to(backdrop, { opacity: 1, duration: 0.3, ease: "power2.out" }, 0)
//         .to(sheet, { clipPath: "inset(0% 0% 0% 0%)", opacity: 1, duration: 0.4, ease: "power3.out" }, 0)
//         .to(items(), { y: 0, opacity: 1, duration: 0.35, stagger: 0.04, ease: "power2.out" }, 0.1)
//         // .to(bars(), { y: 0, opacity: 1, duration: 0.28, stagger: 0.02, ease: "power2.out" }, 0.18);
//         .to(bars(), { y: 0, opacity: 1, duration: 0.28, stagger: 0.02, ease: "power2.out" }, 0.18)
//         .call(() => { sheet.dataset.glass = "on"; }, [], 0.42);
//     },
//     { dependencies: [isOpen], scope: sheetRef }
//   );

//   // const showMasthead = isOpen || (isNavVisible && !isForceHidden);

//   return (
//     <>
//       {/* Global 35mm Portra Film Grade LUT */}
//       <EditorialFilmFilter />

//       {/* ── Top Editorial Masthead ────────────────────────────────────────── */}
//       {/* <header
//         ref={headerRef}
//         className={`fixed top-0 left-0 right-0 z-50 will-change-transform [transform:translateZ(0)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
//           showMasthead ? "translate-y-0" : "-translate-y-full pointer-events-none"
//         }`}
//       > */}
//       <header
//         ref={headerRef}
//         data-hidden="false"
//         data-scrolled="false"
//         onFocusCapture={revealOnFocus}
//         className="group/nav fixed top-0 left-0 right-0 z-50 will-change-transform transition-transform duration-[320ms] ease-[cubic-bezier(0.23,1,0.32,1)] data-[hidden=true]:duration-[220ms] data-[hidden=true]:-translate-y-full data-[hidden=true]:pointer-events-none motion-reduce:transition-none"
//       >
//         {/* Isolated GPU-Accelerated Frosted Glass Layer (Zero-paint opacity cross-fade, no dynamic box-shadow or color repaints) */}
//         <div
//           aria-hidden="true"
//           className={`pointer-events-none absolute inset-0 -z-10 [transform:translateZ(0)] backdrop-blur-md backdrop-saturate-150 transition-opacity duration-300 ${
//             isOpen ? "opacity-0" : "opacity-100"
//           }`}
//         >
//           {/* Top State: Airy translucent glass */}
//           <div
//             // className={`absolute inset-0 bg-background/40 dark:bg-[#0c0a09]/45 border-b border-white/[0.08] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-opacity duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
//             //   !isScrolled ? "opacity-100" : "opacity-0"
//             // }`}
//             className="absolute inset-0 bg-background/40 dark:bg-[#0c0a09]/45 border-b border-white/[0.08] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-opacity duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] opacity-100 group-data-[scrolled=true]/nav:opacity-0"
//           />
//           {/* Scrolled State: Solidified luxury frosted glass */}
//           <div
//             // className={`absolute inset-0 bg-background/80 dark:bg-[#0c0a09]/80 border-b border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.2),inset_0_1px_0_0_rgba(255,255,255,0.1)] transition-opacity duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
//             //   isScrolled ? "opacity-100" : "opacity-0"
//             // }`}
//             className="absolute inset-0 bg-background/80 dark:bg-[#0c0a09]/80 border-b border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.2),inset_0_1px_0_0_rgba(255,255,255,0.1)] transition-opacity duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] opacity-0 group-data-[scrolled=true]/nav:opacity-100"
//           />
//         </div>

//         {/* Top Specular Accent Line (Subtle luxury sheen) */}
//         <div
//           aria-hidden="true"
//           // className={`pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-primary/20 to-transparent transition-opacity duration-300 ${
//           //   isScrolled && !isOpen ? "opacity-100" : "opacity-0"
//           // }`}
//           className={`pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-primary/20 to-transparent transition-opacity duration-300 ${
//             isOpen ? "opacity-0" : "opacity-0 group-data-[scrolled=true]/nav:opacity-100"
//           }`}
//         />

//         <div className="relative z-10">
//           <div className="w-full px-4 sm:px-8 lg:px-12">
//             <div className="grid grid-cols-2 lg:grid-cols-12 items-center h-14 sm:h-[3.75rem]">
//               {/* COL 1–3: Woven Emblem & Editorial Wordmark */}
//               <div className="lg:col-span-3 flex items-center">
//                 <TransitionLink
//                   to="/"
//                   onTransitionStart={closeMenu}
//                   className="group inline-flex items-center gap-2.5 sm:gap-3 focus:outline-none"
//                 >
//                   <div className="relative flex items-center justify-center transition-transform duration-[350ms] ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:rotate-45">
//                     <TibebEmblem className="w-7 h-7 sm:w-8 sm:h-8 text-primary" />
//                   </div>
//                   <div className="flex flex-col">
//                     <div className="flex items-baseline gap-1.5">
//                       <span className="font-display font-extrabold text-lg sm:text-xl tracking-[-0.03em] text-foreground leading-none">
//                         {t("brand.amana", "Amana")}
//                       </span>
//                     </div>
//                     <span className="hidden sm:block text-[10px] tracking-[0.16em] uppercase text-muted-foreground/75 font-medium mt-0.5">
//                       Addis Ababa · Direct Aid
//                     </span>
//                   </div>
//                 </TransitionLink>
//               </div>

//               {/* COL 4–8: Desktop Center Editorial Story Strip + Quick Chapters */}
//               <div className="hidden lg:flex lg:col-span-6 items-center justify-center gap-1.5 h-full px-6">
//                 {CHAPTERS.map((chap) => {
//                   const isActive = location.pathname === chap.to;
//                   return (
//                     <TransitionLink
//                       key={chap.id}
//                       to={chap.to}
//                       onTransitionStart={closeMenu}
//                       className={`group relative px-3.5 py-1.5 rounded-full text-xs transition-[color,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] flex items-center gap-1.5 ${
//                         isActive
//                           ? "bg-primary/12 text-primary font-semibold"
//                           : "text-foreground/75 hover:text-foreground hover:bg-foreground/5"
//                       }`}
//                     >
//                       <span className="font-serif italic text-[11px] text-primary/70">
//                         {chap.roman}.
//                       </span>
//                       <span>{t(chap.labelKey, chap.fallback)}</span>
//                       {isActive && (
//                         <span className="w-1.5 h-1.5 rounded-full bg-primary ml-0.5" />
//                       )}
//                     </TransitionLink>
//                   );
//                 })}
//               </div>

//               {/* COL 9–12: Right Tactile Action Cluster ([Donate] + [Menu Trigger]) */}
//               <div className="lg:col-span-3 flex items-center justify-end gap-2 sm:gap-2.5">
//                 {/* Direct Donation Voucher Pill */}
//                 <TransitionLink
//                   to="/payment"
//                   onTransitionStart={closeMenu}
//                   className="group relative inline-flex items-center justify-center h-9 sm:h-auto gap-1.5 rounded-full bg-primary text-primary-foreground px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs font-semibold tracking-wide shadow-sm active:scale-[0.96] transition-[background-color,transform,box-shadow] duration-200 [@media(hover:hover)]:hover:shadow-glow"
//                 >
//                   <span className="sm:hidden">Donate</span>
//                   <span className="hidden sm:inline">{t("navbar.donateNow", "Donate Now")}</span>
//                   {/* <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /> */}
//                   <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:-translate-y-0.5" />
//                 </TransitionLink>

//                 {/* Tactile Menu Trigger (NO nested backdrop-blur to prevent GPU pipeline stalls) */}
//                 <button
//                   type="button"
//                   onClick={toggleMenu}
//                   aria-expanded={isOpen}
//                   aria-label={
//                     isOpen
//                       ? t("navbar.closeMenu", "Close menu")
//                       : t("navbar.openMenu", "Open menu")
//                   }
//                   // className="group relative inline-flex items-center justify-center w-9 h-9 sm:w-auto sm:px-3 sm:py-2 rounded-full border border-white/15 bg-white/[0.06] dark:bg-white/[0.04] text-foreground hover:border-white/30 hover:bg-white/[0.12] hover:text-primary active:scale-[0.92] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] transition-[border-color,background-color,color,transform] duration-150"
//                   className="group relative inline-flex items-center justify-center w-9 h-9 sm:w-auto sm:px-3 sm:py-2 rounded-full border border-white/15 bg-white/[0.06] dark:bg-white/[0.04] text-foreground hover:border-white/30 hover:bg-white/[0.12] hover:text-primary active:scale-[0.95] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] transition-[border-color,background-color,color,transform] duration-150"
//                 >
//                   <span className="hidden sm:inline text-xs font-semibold uppercase tracking-wider mr-2">
//                     {isOpen
//                       ? t("navbar.close", "Close")
//                       : t("navbar.menu", "Menu")}
//                   </span>
//                   <span className="relative flex items-center justify-center w-3.5 h-3.5">
//                     <span
//                       // className="absolute block h-[1.5px] w-3.5 bg-current rounded-full transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
//                       // style={{
//                       //   transform: isOpen
//                       //     ? "rotate(45deg)"
//                       //     : "translateY(-3px)",
//                       // }}
//                       className="absolute block h-[1.5px] w-3.5 bg-current rounded-full transition-transform duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
//                       style={{ transform: isOpen ? "translate(0px,0px) rotate(45deg) scaleX(1)" : "translate(0px,-3px) rotate(0deg) scaleX(1)" }}
//                     />
//                     <span
//                       // className="absolute block h-[1.5px] w-3.5 bg-current rounded-full transition-transform duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
//                       // style={{
//                       //   transform: isOpen
//                       //     ? "rotate(-45deg)"
//                       //     : "translateY(3px) scaleX(0.75)",
//                       //   transformOrigin: isOpen ? "center" : "right",
//                       // }}
//                       className="absolute block h-[1.5px] w-3.5 bg-current rounded-full transition-transform duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
//                       style={{ transform: isOpen ? "translate(0px,0px) rotate(-45deg) scaleX(1)" : "translate(1.75px,3px) rotate(0deg) scaleX(0.75)" }}
//                     />
//                   </span>
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       </header>

//       {/* ── Dimmed Backdrop Behind Curtain Sheet (Purged with hidden when closed to eliminate phantom GPU passes) ── */}
//       <div
//         ref={backdropRef}
//         onClick={closeMenu}
//         aria-hidden="true"
//         className={`fixed inset-0 z-40 bg-black/40 dark:bg-black/55 ${
//           isOpen || isMenuMounted
//             ? "pointer-events-auto visible"
//             : "pointer-events-none invisible hidden"
//         }`}
//       />

//       {/* ── Top-Down Editorial Magazine Sheet (Desktop & Mobile) ─────────── */}
//       <div
//         ref={sheetRef}
//         role="dialog"
//         aria-modal="true"
//         aria-label="Editorial navigation index"
//         data-lenis-prevent="true"
//         // className={`fixed top-0 inset-x-2 sm:inset-x-4 lg:inset-x-6 z-40 bg-background/80 dark:bg-[#0c0a09]/85 backdrop-blur-lg backdrop-saturate-150 border-x border-b border-white/10 shadow-[0_24px_64px_rgba(0,0,0,0.5),inset_0_1px_0_0_rgba(255,255,255,0.12)] rounded-b-[24px] sm:rounded-b-[28px] pt-16 sm:pt-24 pb-[calc(1.25rem+env(safe-area-inset-bottom))] max-h-[100dvh] overflow-y-auto overscroll-contain touch-pan-y flex flex-col justify-between ${
//         //   isOpen || isMenuMounted
//         //     ? "pointer-events-auto visible"
//         //     : "pointer-events-none invisible hidden"
//         // }`}
//         // className={`fixed top-0 inset-x-2 sm:inset-x-4 lg:inset-x-6 z-40 bg-background/95 dark:bg-[#0c0a09]/95 border-x border-b border-white/10 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12)] rounded-b-[24px] sm:rounded-b-[28px] pt-16 sm:pt-24 pb-[calc(1.25rem+env(safe-area-inset-bottom))] max-h-[100dvh] overflow-y-auto overscroll-contain touch-pan-y flex flex-col justify-between ${
//         //   isOpen || isMenuMounted
//         //     ? "pointer-events-auto visible"
//         //     : "pointer-events-none invisible hidden"
//         // }`}
//         className={`fixed top-0 inset-x-2 sm:inset-x-4 lg:inset-x-6 z-40 nav-glass border-x border-b border-white/10 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12),inset_0_-1px_0_0_rgba(255,255,255,0.04)] rounded-b-[24px] sm:rounded-b-[28px] pt-16 sm:pt-24 pb-[calc(1.25rem+env(safe-area-inset-bottom))] max-h-[100dvh] overflow-y-auto overscroll-contain touch-pan-y flex flex-col justify-between ${
//           isOpen || isMenuMounted
//             ? "pointer-events-auto visible"
//             : "pointer-events-none invisible hidden"
//         }`}
//         // style={{
//         //   clipPath: "inset(0% 0% 100% 0%)",
//         //   transform: "translateZ(0)",
//         //   willChange: "clip-path",
//         // }}
//         style={{ clipPath: "inset(0% 0% 100% 0%)" }}
        
//       >
//         <div className="container mx-auto px-4 sm:px-8 flex-1 flex flex-col justify-between">
//           {/* Sub-Header Editorial Issue Bar */}
//           <div className="sheet-footer-item flex items-center justify-between gap-3 pb-3 sm:pb-4 mb-3 sm:mb-6 border-b border-white/10 text-xs text-muted-foreground">
//             <div className="flex items-center gap-2">
//               <Compass className="w-3.5 h-3.5 text-primary shrink-0" />
//               <span className="font-serif italic text-xs sm:text-sm text-foreground">
//                 The Addis Ababa Field Journal
//               </span>
//               {/* <span className="text-border hidden sm:inline">•</span> */}
//               {/* <span className="hidden sm:inline">100% Direct-to-Household Stewardship</span> */}
//             </div>
//             {/* <div className="font-serif italic text-xs sm:text-sm text-primary shrink-0">
//               አማና — ተስፋ እና ክብር
//             </div> */}
//           </div>

//           {/* ── DESKTOP ONLY: 4-Column Expandable Magazine Accordion (lg+) ── */}
//           <div className="hidden lg:flex lg:flex-row gap-4 h-[54vh] min-h-[360px]">
//             {CHAPTERS.map((chap, idx) => {
//               const isActive = location.pathname === chap.to;
//               const isExpanded = hoveredChapter === idx;
//               return (
//                 <Link
//                   key={chap.id}
//                   to={chap.to}
//                   onClick={closeMenu}
//                   onMouseEnter={() => setHoveredChapter(idx)}
//                   // className={`chapter-col group relative flex flex-col justify-between rounded-2xl border overflow-hidden p-6 active:scale-[0.98] will-change-[flex] [contain:paint] transition-[flex,border-color,background-color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
//                   //   isExpanded
//                   //     ? "flex-[1.75] border-primary/50 bg-white/[0.08] dark:bg-white/[0.05] shadow-[0_16px_40px_rgba(0,0,0,0.35),inset_0_1px_0_0_rgba(255,255,255,0.18)]"
//                   //     : "flex-[1] border-white/10 dark:border-white/[0.07] bg-white/[0.03] dark:bg-white/[0.02] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] hover:border-white/20 hover:bg-white/[0.06]"
//                   // }`}
//                   className={`chapter-col group relative flex flex-col justify-between rounded-2xl border overflow-hidden p-6 active:[scale:0.98] [contain:paint] transition-[flex,border-color,background-color,box-shadow,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
//                     isExpanded
//                       ? "flex-[1.75] border-primary/50 bg-white/[0.08] dark:bg-white/[0.05] shadow-[0_16px_40px_rgba(0,0,0,0.35),inset_0_1px_0_0_rgba(255,255,255,0.18)]"
//                       : "flex-[1] border-white/10 dark:border-white/[0.07] bg-white/[0.03] dark:bg-white/[0.02] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] hover:border-white/20 hover:bg-white/[0.06]"
//                   }`}
//                 >
//                   {/* Background Documentary Photograph */}
//                   <div
//                     className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${
//                       isExpanded ? "opacity-35" : "opacity-15 group-hover:opacity-25"
//                     }`}
//                   >
//                     <EditorialImage
//                       src={chap.image}
//                       alt=""
//                       fallbackIndex={idx}
//                       enableFilmGrade={false}
//                       containerClassName="w-full h-full"
//                       className="w-full h-full object-cover scale-105 [@media(hover:hover)]:group-hover:scale-100 transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]"
//                     />
//                     <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/30" />
//                   </div>

//                   {/* Top Row of Column: Chapter Numeral + Amharic Tag */}
//                   <div className="relative z-10 flex items-center justify-between gap-2">
//                     <div className="inline-flex items-center gap-2">
//                       <span className="font-serif italic text-xl text-primary">
//                         {chap.roman}.
//                       </span>
//                       <span className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
//                         Chapter {chap.id}
//                       </span>
//                       {isActive && (
//                         <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/15 text-primary text-[10px] font-mono font-semibold uppercase tracking-wider">
//                           <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
//                           {/* <span>Active · አሁን</span> */}
//                           <span>Active </span>
//                         </span>
//                       )}
//                     </div>
//                     {/* <span className="text-xs text-muted-foreground/70 font-serif">
//                       {chap.amharic}
//                     </span> */}
//                   </div>

//                   {/* Middle Preview Arch Portrait (Desktop Only) */}
//                   <div
//                     className={`relative z-10 my-auto overflow-hidden rounded-t-[80px] rounded-b-xl border border-border/60 h-[11rem] w-full transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] origin-top ${
//                       isExpanded
//                         ? "opacity-100 scale-y-100"
//                         // : "opacity-0 scale-y-0"
//                         : "opacity-0 scale-y-90"
//                     }`}
//                   >
//                     <EditorialImage
//                       src={chap.image}
//                       alt={chap.fallback}
//                       fallbackIndex={idx}
//                       enableFilmGrade={false}
//                       containerClassName="w-full h-full"
//                       className="w-full h-full object-cover"
//                     />
//                   </div>

//                   {/* Bottom Row of Column: Title, Story Excerpt & Action Circle */}
//                   <div className="relative z-10">
//                     <div className="font-serif italic text-sm text-primary mb-1">
//                       {chap.subtitle}
//                     </div>
//                     <div className="flex items-end justify-between gap-4">
//                       <h3
//                         className={`font-display font-black uppercase tracking-[-0.03em] leading-[0.92] text-3xl xl:text-4xl transition-colors duration-300 ${
//                           isActive
//                             ? "text-primary"
//                             : "text-foreground group-hover:text-primary"
//                         }`}
//                       >
//                         {t(chap.labelKey, chap.fallback)}
//                       </h3>
//                       <span
//                         className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 transition-[background-color,border-color,color] duration-200 ${
//                           isExpanded
//                             ? "bg-primary text-primary-foreground border-primary"
//                             : "border-border text-foreground group-hover:border-primary"
//                         }`}
//                       >
//                         <ArrowUpRight className="w-4 h-4" />
//                       </span>
//                     </div>
//                     <p
//                       className={`text-xs sm:text-sm text-muted-foreground leading-relaxed mt-3 line-clamp-2 transition-[opacity,transform] duration-[400ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
//                         isExpanded
//                           ? "opacity-100 translate-y-0"
//                           : "opacity-0 translate-y-2 pointer-events-none"
//                       }`}
//                     >
//                       {chap.storyNote}
//                     </p>
//                   </div>
//                 </Link>
//               );
//             })}
//           </div>

//           {/* ── MOBILE ONLY: Sleek, Tactile Editorial Navigation List (<lg) ── */}
//           <div className="flex lg:hidden flex-col gap-2 sm:gap-2.5 my-auto py-1">
//             {CHAPTERS.map((chap) => {
//               const isActive = location.pathname === chap.to;
//               return (
//                 <Link
//                   key={chap.id}
//                   to={chap.to}
//                   onClick={closeMenu}
//                   // className={`chapter-mobile-row group relative flex items-center justify-between p-3.5 sm:p-4 rounded-xl border transition-[background-color,border-color,box-shadow,transform] duration-200 active:scale-[0.98] ${
//                   //   isActive
//                   //     ? "border-primary/50 bg-primary/15 shadow-[0_4px_20px_rgba(var(--primary-rgb),0.15),inset_0_1px_0_0_rgba(255,255,255,0.15)]"
//                   //     : "border-white/10 dark:border-white/[0.07] bg-white/[0.04] dark:bg-white/[0.03] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] active:bg-white/[0.08]"
//                   // }`}
//                   className={`chapter-mobile-row group relative flex items-center justify-between p-3.5 sm:p-4 rounded-xl border transition-[background-color,border-color,box-shadow,scale] duration-200 active:[scale:0.98] ${
//                     isActive
//                       ? "border-primary/50 bg-primary/15 shadow-[0_4px_20px_rgba(var(--primary-rgb),0.15),inset_0_1px_0_0_rgba(255,255,255,0.15)]"
//                       : "border-white/10 dark:border-white/[0.07] bg-white/[0.04] dark:bg-white/[0.03] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] active:bg-white/[0.08]"
//                   }`}
//                 >
//                   <div className="flex items-center gap-3 sm:gap-4 min-w-0">
//                     <span className="font-serif italic text-primary text-base sm:text-lg font-semibold w-6 sm:w-7 shrink-0">
//                       {chap.roman}.
//                     </span>
//                     <div className="flex flex-col min-w-0">
//                       <div className="flex items-center gap-2">
//                         <span
//                           className={`font-display font-bold text-lg sm:text-xl tracking-tight leading-none ${
//                             isActive
//                               ? "text-primary font-extrabold"
//                               : "text-foreground group-hover:text-primary transition-colors"
//                           }`}
//                         >
//                           {t(chap.labelKey, chap.fallback)}
//                         </span>
//                         {isActive && (
//                           <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/20 text-primary text-[10px] font-mono font-semibold uppercase">
//                             <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
//                             {/* <span>Active · አሁን</span> */}
//                             <span>Active </span>
//                           </span>
//                         )}
//                       </div>
//                       <span className="font-serif italic text-xs text-muted-foreground mt-1 truncate">
//                         {chap.subtitle}
//                       </span>
//                     </div>
//                   </div>
//                   <div className="flex items-center gap-2.5 shrink-0 ml-3">
//                     <span className="text-xs text-muted-foreground/60 font-serif hidden xs:inline">
//                       {chap.amharic}
//                     </span>
//                     <span
//                       className={`w-8 h-8 rounded-full border flex items-center justify-center transition-[background-color,border-color,color] duration-200 ${
//                         isActive
//                           ? "bg-primary text-primary-foreground border-primary"
//                           : "border-border/80 text-foreground [@media(hover:hover)]:group-hover:border-primary [@media(hover:hover)]:group-hover:text-primary"
//                       }`}
//                     >
//                       <ArrowUpRight className="w-4 h-4" />
//                     </span>
//                   </div>
//                 </Link>
//               );
//             })}
//           </div>

//           {/* Sheet Bottom Utility & Stewardship Bar */}
//           <div className="sheet-footer-item mt-4 sm:mt-6 pt-4 sm:pt-5 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
//             {/* Quick Actions (Full Width CTA on Mobile) */}
//             <Link
//               to="/payment"
//               onClick={closeMenu}
//               className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground [@media(hover:hover)]:hover:bg-primary/90 px-6 py-3 sm:py-2.5 text-xs font-semibold uppercase tracking-[0.14em] min-h-[44px] shadow-lg shadow-primary/20 active:scale-[0.98] transition-[background-color,transform] duration-200"
//             >
//               <span>{t("navbar.donateNow", "Sponsor a Household")}</span>
//               <ArrowUpRight className="w-3.5 h-3.5" />
//             </Link>

//             <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 pt-1 sm:pt-0">
//               <div className="flex items-center gap-2.5 sm:gap-3">
//                 <ThemeToggle />
//                 <LanguageSwitcher />
//                 <span className="h-4 w-px bg-border/80" />
//                 <Link
//                   to="/dashboard"
//                   onClick={closeMenu}
//                   className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary transition-colors py-1.5"
//                 >
//                   <ShieldCheck className="w-3.5 h-3.5 text-primary" />
//                   <span>{t("navbar.dashboard", "Steward / Admin")}</span>
//                   <ArrowUpRight className="w-3 h-3" />
//                 </Link>
//               </div>

//               {/* <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
//                 <Sparkles className="w-3.5 h-3.5 text-primary" />
//                 <span>Zero overhead · 100% direct</span>
//               </div> */}
//             </div>
//           </div>
//         </div>
//       </div>
//     </>
//   );
// };

// export default Navbar;

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowUpRight, Compass, ShieldCheck } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TransitionLink } from "@/components/ViewTransition";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useLenis } from "lenis/react";
import {
  EDITORIAL_ASSETS,
  EditorialFilmFilter,
  EditorialImage,
} from "@/components/ui/EditorialMedia";

interface EditorialChapter {
  id: string;
  roman: string;
  labelKey: string;
  fallback: string;
  subtitle: string;
  storyNote: string;
  amharic: string;
  to: string;
  image: string;
}

const CHAPTERS: EditorialChapter[] = [
  {
    id: "01",
    roman: "I",
    labelKey: "navbar.home",
    fallback: "Home",
    subtitle: "The Direct-to-Family Dispatch",
    storyNote:
      "Every contribution bypasses bureaucracy and arrives directly in the hands of named families in Addis Ababa.",
    amharic: "ዋና ገጽ",
    to: "/",
    image: EDITORIAL_ASSETS.navChapters[0],
  },
  {
    id: "02",
    roman: "II",
    labelKey: "navbar.events",
    fallback: "Events",
    subtitle: "Active Community Relief",
    storyNote:
      "From seasonal food distributions to urgent medical funds and clean water boreholes on the ground.",
    amharic: "የእርዳታ መርሃ-ግብሮች",
    to: "/events",
    image: EDITORIAL_ASSETS.navChapters[1],
  },
  {
    id: "03",
    roman: "III",
    labelKey: "navbar.about",
    fallback: "About Us",
    subtitle: "12 Years of Local Trust",
    storyNote:
      "Built alongside 180+ neighborhood Edirs and local community stewards who know every household by name.",
    amharic: "ስለ እኛ",
    to: "/about",
    image: EDITORIAL_ASSETS.navChapters[2],
  },
  {
    id: "04",
    roman: "IV",
    labelKey: "navbar.contact",
    fallback: "Contact",
    subtitle: "Join the Stewardship",
    storyNote:
      "Partner with our Addis Ababa field desk as a donor, volunteer, embassy, or local relief organization.",
    amharic: "ያግኙን",
    to: "/contact",
    image: EDITORIAL_ASSETS.navChapters[3],
  },
];

/** Ethiopian Tibeb-inspired woven geometric emblem */
const TibebEmblem = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg
    viewBox="0 0 44 44"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="22"
      y="3"
      width="26.87"
      height="26.87"
      rx="4"
      transform="rotate(45 22 3)"
      stroke="currentColor"
      strokeWidth="1.5"
      className="text-primary/40"
    />
    <path
      d="M22 9L26.5 17.5L35 22L26.5 26.5L22 35L17.5 26.5L9 22L17.5 17.5L22 9Z"
      stroke="currentColor"
      strokeWidth="1.5"
      fill="currentColor"
      className="text-primary/15"
    />
    <circle cx="22" cy="22" r="4" fill="currentColor" className="text-primary" />
  </svg>
);

const Navbar = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const lenis = useLenis();

  const [isOpen, setIsOpen] = useState(false);
  const [isMenuMounted, setIsMenuMounted] = useState(false);
  const [sheetReady, setSheetReady] = useState(false);
  const [hoveredChapter, setHoveredChapter] = useState<number>(0);

  const isOpenRef = useRef(false);
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;
  const lockedRef = useRef(false);
  const exitDoneRef = useRef(true); // true = curtain fully closed
  const sheetRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const exitTlRef = useRef<gsap.core.Timeline | null>(null);

  // Header visibility lives in refs + data attributes: zero React renders while scrolling
  const scrollHiddenRef = useRef(false);
  const forceHiddenRef = useRef(false);
  const scrolledRef = useRef(false);
  const travelRef = useRef(0);
  const lastYRef = useRef(0);

  const applyNavState = useCallback(() => {
    const el = headerRef.current;
    if (!el) return;
    const hidden =
      !isOpenRef.current && (scrollHiddenRef.current || forceHiddenRef.current);
    const h = hidden ? "true" : "false";
    const s = scrolledRef.current ? "true" : "false";
    if (el.dataset.hidden !== h) el.dataset.hidden = h;
    if (el.dataset.scrolled !== s) el.dataset.scrolled = s;
  }, []);

  const revealOnFocus = useCallback(() => {
    if (!scrollHiddenRef.current) return;
    scrollHiddenRef.current = false;
    travelRef.current = 0;
    applyNavState();
  }, [applyNavState]);

  const toggleMenu = useCallback(() => {
    const next = !isOpenRef.current;
    isOpenRef.current = next;
    if (next) {
      setSheetReady(true);
      setIsMenuMounted(true);
      // Prefetch + decode all chapter images on menu open so first hover
      // does not pay the decode cost during the flex transition (first-hover lag fix).
      CHAPTERS.forEach((chap) => {
        if (!chap.image) return;
        const img = new Image();
        img.src = chap.image;
        img.decode?.().catch(() => {});
      });
    }
    setIsOpen(next);
    window.dispatchEvent(
      new CustomEvent("navmenu:toggle", { detail: { open: next } })
    );
  }, []);

  const closeMenu = useCallback(() => {
    if (!isOpenRef.current) return;
    isOpenRef.current = false;
    setIsOpen(false);
    window.dispatchEvent(
      new CustomEvent("navmenu:toggle", { detail: { open: false } })
    );
  }, []);

    // Called by TransitionLink while the screen is covered: no exit animation, no overlap.
  const closeMenuInstant = useCallback(() => {
    if (!isOpenRef.current && exitDoneRef.current) return;
    exitTlRef.current?.kill();
    exitTlRef.current = null;
    tlRef.current?.kill();
    tlRef.current = null;
    if (sheetRef.current) gsap.set(sheetRef.current, { clipPath: "inset(0% 0% 100% 0%)" });
    if (backdropRef.current) gsap.set(backdropRef.current, { opacity: 0 });
    exitDoneRef.current = true;
    isOpenRef.current = false;
    setIsOpen(false);
    setIsMenuMounted(false);
    window.dispatchEvent(
      new CustomEvent("navmenu:toggle", { detail: { open: false, settled: true } })
    );
  }, []);

  // Set default active chapter on route change
  useEffect(() => {
    const activeIdx = CHAPTERS.findIndex((c) => c.to === location.pathname);
    if (activeIdx >= 0) setHoveredChapter(activeIdx);
  }, [location.pathname]);

  // Keep the ref + header state in sync with the menu
  useEffect(() => {
    isOpenRef.current = isOpen;
    if (isOpen) travelRef.current = 0;
    applyNavState();
  }, [isOpen, applyNavState]);

  // One scroll source: hide after sustained downward travel, show on upward travel
  useEffect(() => {
    const HIDE_AFTER = 24;
    const SHOW_AFTER = 10;
    lastYRef.current = window.scrollY;
    let rafId: number | null = null;

    const updateScroll = () => {
      rafId = null;
      const y = Math.max(window.scrollY, 0); // iOS rubber-band reports negatives
      const dy = y - lastYRef.current;
      lastYRef.current = y;
      if (isOpenRef.current) return;

      scrolledRef.current = y > 30;
      const currentY = y;
      if (currentY <= 30) {
        travelRef.current = 0;
        scrollHiddenRef.current = false;
      } else if (dy !== 0) {
        travelRef.current =
          Math.sign(dy) === Math.sign(travelRef.current)
            ? travelRef.current + dy
            : dy;
        if (travelRef.current > HIDE_AFTER && y > 80) {
          scrollHiddenRef.current = true;
        } else if (travelRef.current < -SHOW_AFTER) {
          scrollHiddenRef.current = false;
        }
      }
      applyNavState();
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [applyNavState]);

  // Pinned-section force hide (StatsSection)
  useEffect(() => {
    const onForceHide = (e: Event) => {
      forceHiddenRef.current = Boolean(
        (e as CustomEvent<{ hidden: boolean }>).detail?.hidden
      );
      applyNavState();
    };
    window.addEventListener("force-hide-nav", onForceHide);
    return () => window.removeEventListener("force-hide-nav", onForceHide);
  }, [applyNavState]);

  // Scroll lock: only act on real open/close transitions (never on mount, so the preloader's lock survives)
  useEffect(() => {
    if (isOpen) {
      lockedRef.current = true;
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      document.body.style.touchAction = "none";
    } else if (lockedRef.current) {
      lockedRef.current = false;
      lenis?.start();
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      document.body.style.touchAction = "";
    }
  }, [isOpen, lenis]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeMenu]);

  // Unmount safety: never leave the page scroll-locked
  useEffect(
    () => () => {
      if (!lockedRef.current) return;
      lenisRef.current?.start();
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      document.body.style.touchAction = "";
    },
    []
  );

  // Keep the sheet's heavy subtree (8 images, switchers) out of the boot/intro window
  useEffect(() => {
    const ric = (window as any).requestIdleCallback as
      | undefined
      | ((cb: () => void, o?: { timeout: number }) => number);
    const id = ric
      ? ric(
          () => {
            setSheetReady(true);
            CHAPTERS.forEach((chap) => {
              if (!chap.image) return;
              const img = new Image();
              img.src = chap.image;
              img.decode?.().catch(() => {});
            });
          },
          { timeout: 2500 }
        )
      : window.setTimeout(() => {
          setSheetReady(true);
        }, 1500);
    return () => {
      ((window as any).cancelIdleCallback ?? clearTimeout)(id);
    };
  }, []);

  // Curtain: visible targets only, never snaps when interrupted
  useGSAP(
    () => {
      const sheet = sheetRef.current;
      const backdrop = backdropRef.current;
      if (!sheet || !backdrop) return;

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const items = () =>
        gsap.utils
          .toArray<HTMLElement>(".chapter-col, .chapter-mobile-row", sheet)
          .filter((el) => el.offsetParent !== null);
      const bars = () =>
        gsap.utils.toArray<HTMLElement>(".sheet-footer-item", sheet);

      if (!isOpen) {
        // First run (incl. StrictMode replay): park closed, do NOT play an exit
        if (!isMenuMounted) {
          gsap.set(sheet, { clipPath: "inset(0% 0% 100% 0%)" });
          gsap.set(backdrop, { opacity: 0 });
          return;
        }

        exitTlRef.current?.kill();
        tlRef.current?.kill();
        tlRef.current = null;
        exitDoneRef.current = false;

        const finish = () => {
          exitDoneRef.current = true;
          setIsMenuMounted(false);
          window.dispatchEvent(
            new CustomEvent("navmenu:toggle", {
              detail: { open: false, settled: true },
            })
          );
        };

        exitTlRef.current = reduced
          ? gsap
              .timeline({ onComplete: finish })
              .to([sheet, backdrop], {
                opacity: 0,
                duration: 0.15,
                ease: "power2.out",
              })
          : gsap
              .timeline({ onComplete: finish })
              .to(
                bars(),
                { y: -10, opacity: 0, duration: 0.18, stagger: 0.015, ease: "power2.in" },
                0
              )
              .to(
                items(),
                { y: -14, opacity: 0, duration: 0.2, stagger: 0.015, ease: "power2.in" },
                0
              )
              .to(
                sheet,
                {
                  clipPath: "inset(0% 0% 100% 0%)",
                  duration: 0.38,
                  ease: "power3.inOut",
                  force3D: true,
                },
                0.03
              )
              .to(backdrop, { opacity: 0, duration: 0.3, ease: "power2.out" }, 0.06);
        exitTlRef.current.timeScale(1.0);
        return;
      }

      // ── ENTRANCE
      exitTlRef.current?.kill();
      exitTlRef.current = null;
      tlRef.current?.kill();

      const settle = () => {
        window.dispatchEvent(
          new CustomEvent("navmenu:toggle", {
            detail: { open: true, settled: true },
          })
        );
      };
      // fully closed → start from the resting pose; otherwise continue from wherever the exit got to
      const fresh = exitDoneRef.current;
      exitDoneRef.current = false;

      if (reduced) {
        gsap.set(sheet, { clipPath: "none" });
        if (fresh) gsap.set([sheet, backdrop], { opacity: 0 });
        tlRef.current = gsap
          .timeline({ onComplete: settle })
          .to([sheet, backdrop], { opacity: 1, duration: 0.2, ease: "power2.out" });
        return;
      }

      if (fresh) {
        gsap.set(backdrop, { opacity: 0 });
        gsap.set(sheet, { clipPath: "inset(0% 0% 100% 0%)", opacity: 1 });
        gsap.set(items(), { y: 24, opacity: 0 });
        gsap.set(bars(), { y: 12, opacity: 0 });
      }

      tlRef.current = gsap
        .timeline({ onComplete: settle })
        .to(backdrop, { opacity: 1, duration: 0.45, ease: "power2.out" }, 0)
        .to(
          sheet,
          {
            clipPath: "inset(0% 0% 0% 0%)",
            opacity: 1,
            duration: 0.6,
            ease: "power4.out",
            force3D: true,
          },
          0
        )
        .to(
          items(),
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            stagger: 0.035,
            ease: "power3.out",
          },
          0.1
        )
        .to(
          bars(),
          {
            y: 0,
            opacity: 1,
            duration: 0.35,
            stagger: 0.02,
            ease: "power2.out",
          },
          0.18
        );
    },
    { dependencies: [isOpen], scope: sheetRef }
  );

  return (
    <>
      {/* Global 35mm Portra Film Grade LUT */}
      <EditorialFilmFilter />

      {/* ── Top Editorial Masthead ────────────────────────────────────────── */}
      <header
        ref={headerRef}
        data-hidden="false"
        data-scrolled="false"
        onFocusCapture={revealOnFocus}
        className="group/nav fixed top-0 left-0 right-0 z-50 will-change-transform transition-transform duration-[320ms] ease-[cubic-bezier(0.23,1,0.32,1)] data-[hidden=true]:duration-[220ms] data-[hidden=true]:-translate-y-full data-[hidden=true]:pointer-events-none motion-reduce:transition-none"
      >
        {/* Glass layer. The blur only exists at the top of the page (over the hero);
            once scrolled, the filter is removed and a denser tint takes over, so no
            backdrop pass runs over heavy sections while scrolling. */}
        <div
          aria-hidden="true"
          // className={`pointer-events-none absolute inset-0 -z-10 [transform:translateZ(0)] backdrop-blur-md backdrop-saturate-150 group-data-[scrolled=true]/nav:[backdrop-filter:none] group-data-[scrolled=true]/nav:[-webkit-backdrop-filter:none] transition-[opacity,backdrop-filter] duration-300 ${
          //   isOpen ? "opacity-0" : "opacity-100"
          // }`}
          className={`pointer-events-none absolute inset-0 -z-10 [transform:translateZ(0)] backdrop-blur-md backdrop-saturate-150 transition-opacity duration-300 ${
            isOpen ? "opacity-0" : "opacity-100"
          }`}
        >
          {/* Top state: airy translucent glass */}
          {/* <div className="absolute inset-0 bg-background/40 dark:bg-[#0c0a09]/45 border-b border-white/[0.08] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-opacity duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] opacity-100 group-data-[scrolled=true]/nav:opacity-0" /> */}
          <div className="absolute inset-0 bg-background/30 dark:bg-[#0c0a09]/35 border-b border-foreground/[0.06] dark:border-white/[0.08] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.45)] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] transition-opacity duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] opacity-100 group-data-[scrolled=true]/nav:opacity-0" />
          {/* Scrolled state: dense tint (no filter) */}
          {/* <div className="absolute inset-0 bg-background/90 dark:bg-[#0c0a09]/90 border-b border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.2),inset_0_1px_0_0_rgba(255,255,255,0.1)] transition-opacity duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] opacity-0 group-data-[scrolled=true]/nav:opacity-100" /> */}
          <div className="absolute inset-0 bg-background/60 dark:bg-[#0c0a09]/60 bg-gradient-to-b from-white/30 to-transparent dark:from-white/[0.07] border-b border-foreground/10 dark:border-white/10 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.55),0_10px_30px_-14px_rgba(0,0,0,0.25)] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1),0_10px_30px_-14px_rgba(0,0,0,0.6)] transition-opacity duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] opacity-0 group-data-[scrolled=true]/nav:opacity-100" />
        </div>

        {/* Top specular accent line */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-primary/20 to-transparent transition-opacity duration-300 ${
            isOpen
              ? "opacity-0"
              : "opacity-0 group-data-[scrolled=true]/nav:opacity-100"
          }`}
        />

        <div className="relative z-10">
          <div className="w-full px-4 sm:px-8 lg:px-12">
            <div className="grid grid-cols-2 lg:grid-cols-12 items-center h-14 sm:h-[3.75rem]">
              {/* COL 1–3: Woven Emblem & Editorial Wordmark */}
              <div className="lg:col-span-3 flex items-center">
                <TransitionLink
                  to="/"
                  onCovered={closeMenuInstant}
                  className="group inline-flex items-center gap-2.5 sm:gap-3 focus:outline-none"
                >
                  <div className="relative flex items-center justify-center transition-transform duration-[350ms] ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)]:group-hover:rotate-45">
                    <TibebEmblem className="w-7 h-7 sm:w-8 sm:h-8 text-primary" />
                  </div>
                  <div className="flex flex-col">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-display font-extrabold text-lg sm:text-xl tracking-[-0.03em] text-foreground leading-none">
                        {t("brand.amana", "Amana")}
                      </span>
                    </div>
                    <span className="hidden sm:block text-[10px] tracking-[0.16em] uppercase text-muted-foreground/75 font-medium mt-0.5">
                      Addis Ababa · Direct Aid
                    </span>
                  </div>
                </TransitionLink>
              </div>

              {/* COL 4–8: Desktop center chapter strip */}
              <div className="hidden lg:flex lg:col-span-6 items-center justify-center gap-1.5 h-full px-6">
                {CHAPTERS.map((chap) => {
                  const isActive = location.pathname === chap.to;
                  return (
                    <TransitionLink
                      key={chap.id}
                      to={chap.to}
                      onCovered={closeMenuInstant}
                      className={`group relative px-3.5 py-1.5 rounded-full text-xs transition-[color,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] flex items-center gap-1.5 ${
                        isActive
                          ? "bg-primary/12 text-primary font-semibold"
                          : "text-foreground/75 hover:text-foreground hover:bg-foreground/5"
                      }`}
                    >
                      <span className="font-serif italic text-[11px] text-primary/70">
                        {chap.roman}.
                      </span>
                      <span>{t(chap.labelKey, chap.fallback)}</span>
                      {isActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-primary ml-0.5" />
                      )}
                    </TransitionLink>
                  );
                })}
              </div>

              {/* COL 9–12: Right action cluster ([Donate] + [Menu trigger]) */}
              <div className="lg:col-span-3 flex items-center justify-end gap-2 sm:gap-2.5">
                <TransitionLink
                  to="/payment"
                  onCovered={closeMenuInstant}
                  className="group relative inline-flex items-center justify-center h-9 sm:h-auto gap-1.5 rounded-full bg-primary text-primary-foreground px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs font-semibold tracking-wide shadow-sm active:scale-[0.96] transition-[background-color,transform,box-shadow] duration-200 [@media(hover:hover)]:hover:shadow-glow"
                >
                  <span className="sm:hidden">Donate</span>
                  <span className="hidden sm:inline">
                    {t("navbar.donateNow", "Donate Now")}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:-translate-y-0.5" />
                </TransitionLink>

                <button
                  type="button"
                  onClick={toggleMenu}
                  aria-expanded={isOpen}
                  aria-label={
                    isOpen
                      ? t("navbar.closeMenu", "Close menu")
                      : t("navbar.openMenu", "Open menu")
                  }
                  // className="group relative inline-flex items-center justify-center w-9 h-9 sm:w-auto sm:px-3 sm:py-2 rounded-full border border-white/15 bg-white/[0.06] dark:bg-white/[0.04] text-foreground hover:border-white/30 hover:bg-white/[0.12] hover:text-primary active:scale-[0.95] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)] transition-[border-color,background-color,color,transform] duration-150"
                  className="group relative inline-flex items-center justify-center w-9 h-9 sm:w-auto sm:px-3 sm:py-2 rounded-full border border-foreground/10 dark:border-white/15 bg-foreground/[0.04] dark:bg-white/[0.04] text-foreground hover:border-foreground/20 dark:hover:border-white/30 hover:bg-foreground/[0.08] dark:hover:bg-white/[0.12] hover:text-primary active:scale-[0.95] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4)] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.1)]  transition-[border-color,background-color,color,transform] duration-150"
                >
                  <span className="hidden sm:inline text-xs font-semibold uppercase tracking-wider mr-2">
                    {isOpen
                      ? t("navbar.close", "Close")
                      : t("navbar.menu", "Menu")}
                  </span>
                  <span className="relative flex items-center justify-center w-3.5 h-3.5">
                    <span
                      className="absolute block h-[1.5px] w-3.5 bg-current rounded-full transition-transform duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
                      style={{
                        transform: isOpen
                          ? "translate(0px,0px) rotate(45deg) scaleX(1)"
                          : "translate(0px,-3px) rotate(0deg) scaleX(1)",
                      }}
                    />
                    <span
                      className="absolute block h-[1.5px] w-3.5 bg-current rounded-full transition-transform duration-[250ms] ease-[cubic-bezier(0.23,1,0.32,1)]"
                      style={{
                        transform: isOpen
                          ? "translate(0px,0px) rotate(-45deg) scaleX(1)"
                          : "translate(1.75px,3px) rotate(0deg) scaleX(0.75)",
                      }}
                    />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* ── Dimmed backdrop behind the curtain sheet ───────────────────────── */}
      <div
        ref={backdropRef}
        onClick={closeMenu}
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-black/40 dark:bg-black/60 ${
          isOpen || isMenuMounted
            ? "pointer-events-auto visible"
            : "pointer-events-none invisible"
        }`}
      />

      {/* ── Top-down editorial magazine sheet (desktop & mobile) ───────────── */}
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label="Editorial navigation index"
        data-lenis-prevent="true"
        className={`fixed top-0 inset-x-0 w-full z-40 bg-background/95 dark:bg-[#0c0a09]/95 border-b border-foreground/10 dark:border-white/10 rounded-b-[24px] sm:rounded-b-[32px] pt-16 sm:pt-24 pb-[calc(1.25rem+env(safe-area-inset-bottom))] max-h-[100dvh] overflow-y-auto overscroll-contain touch-pan-y flex flex-col justify-between ${
          isOpen || isMenuMounted
            ? "pointer-events-auto visible"
            : "pointer-events-none invisible"
        }`}
        style={{ clipPath: "inset(0% 0% 100% 0%)", willChange: "clip-path" }}
      >
        {sheetReady && (
          <div className="w-full px-4 sm:px-8 lg:px-12 flex-1 flex flex-col justify-between">
            {/* Sub-header editorial issue bar */}
            <div className="sheet-footer-item flex items-center justify-between gap-3 pb-3 sm:pb-4 mb-3 sm:mb-6 border-b border-white/10 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <Compass className="w-3.5 h-3.5 text-primary shrink-0" />
                <span className="font-serif italic text-xs sm:text-sm text-foreground">
                  The Addis Ababa Field Journal
                </span>
              </div>
            </div>

            {/* ── DESKTOP ONLY: 4-column expandable magazine accordion (lg+) ── */}
            <div
              className="hidden lg:grid gap-4 h-[54vh] min-h-[360px] transition-[grid-template-columns] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
              style={{
                gridTemplateColumns:
                  hoveredChapter === 0
                    ? "1.75fr 1fr 1fr 1fr"
                    : hoveredChapter === 1
                    ? "1fr 1.75fr 1fr 1fr"
                    : hoveredChapter === 2
                    ? "1fr 1fr 1.75fr 1fr"
                    : "1fr 1fr 1fr 1.75fr",
              }}
            >
              {CHAPTERS.map((chap, idx) => {
                const isActive = location.pathname === chap.to;
                const isExpanded = hoveredChapter === idx;
                return (
                  <TransitionLink
                    key={chap.id}
                    to={chap.to}
                    onCovered={closeMenuInstant}
                    // onMouseEnter={() => setHoveredChapter(idx)}
                    className={`chapter-col group relative flex flex-col justify-between rounded-2xl border overflow-hidden p-6 active:[scale:0.98] [contain:layout_paint] will-change-transform transition-[border-color,background-color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                      isExpanded
                        ? "border-primary/50 bg-white/[0.08] dark:bg-white/[0.05] shadow-[0_16px_40px_rgba(0,0,0,0.35),inset_0_1px_0_0_rgba(255,255,255,0.18)]"
                        : "border-white/10 dark:border-white/[0.07] bg-white/[0.03] dark:bg-white/[0.02] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] hover:border-white/20 hover:bg-white/[0.06]"
                    }`}
                  >
                    {/* Background documentary photograph */}
                    <div
                      className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${
                        isExpanded
                          ? "opacity-35"
                          : "opacity-15 group-hover:opacity-25"
                      }`}
                    >
                      <EditorialImage
                        src={chap.image}
                        alt=""
                        fallbackIndex={idx}
                        enableFilmGrade={false}
                        containerClassName="w-full h-full"
                        className="w-full h-full object-cover scale-105 [@media(hover:hover)]:group-hover:scale-100 transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-background/30" />
                    </div>

                    {/* Top row: chapter numeral */}
                    <div className="relative z-10 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2">
                        <span className="font-serif italic text-xl text-primary">
                          {chap.roman}.
                        </span>
                        <span className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                          Chapter {chap.id}
                        </span>
                        {isActive && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/15 text-primary text-[10px] font-mono font-semibold uppercase tracking-wider">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                            <span>Active </span>
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Middle preview arch portrait (desktop only) */}
                    <div
                      className={`relative z-10 my-auto overflow-hidden rounded-t-[80px] rounded-b-xl border border-border/60 h-[11rem] w-full transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] origin-top ${
                        isExpanded
                          ? "opacity-100 scale-y-100"
                          : "opacity-0 scale-y-90"
                      }`}
                    >
                      <EditorialImage
                        src={chap.image}
                        alt={chap.fallback}
                        fallbackIndex={idx}
                        enableFilmGrade={false}
                        containerClassName="w-full h-full"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Bottom row: title, story excerpt & action circle */}
                    <div className="relative z-10">
                      <div className="font-serif italic text-sm text-primary mb-1">
                        {chap.subtitle}
                      </div>
                      <div className="flex items-end justify-between gap-4">
                        <h3
                          className={`font-display font-black uppercase tracking-[-0.03em] leading-[0.92] text-3xl xl:text-4xl transition-colors duration-300 ${
                            isActive
                              ? "text-primary"
                              : "text-foreground group-hover:text-primary"
                          }`}
                        >
                          {t(chap.labelKey, chap.fallback)}
                        </h3>
                        <span
                          className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 transition-[background-color,border-color,color] duration-200 ${
                            isExpanded
                              ? "bg-primary text-primary-foreground border-primary"
                              : "border-border text-foreground group-hover:border-primary"
                          }`}
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </span>
                      </div>
                      <p
                        className={`text-xs sm:text-sm text-muted-foreground leading-relaxed mt-3 line-clamp-2 transition-[opacity,transform] duration-[400ms] ease-[cubic-bezier(0.23,1,0.32,1)] ${
                          isExpanded
                            ? "opacity-100 translate-y-0"
                            : "opacity-0 translate-y-2 pointer-events-none"
                        }`}
                      >
                        {chap.storyNote}
                      </p>
                    </div>
                  </TransitionLink>
                );
              })}
            </div>

            {/* ── MOBILE ONLY: tactile editorial navigation list (<lg) ── */}
            <div className="flex lg:hidden flex-col gap-2 sm:gap-2.5 my-auto py-1">
              {CHAPTERS.map((chap) => {
                const isActive = location.pathname === chap.to;
                return (
                  <TransitionLink
                    key={chap.id}
                    to={chap.to}
                    onCovered={closeMenuInstant}
                    className={`chapter-mobile-row group relative flex items-center justify-between p-3.5 sm:p-4 rounded-xl border transition-[background-color,border-color,box-shadow,scale] duration-200 active:[scale:0.98] ${
                      isActive
                        ? "border-primary/50 bg-primary/15 shadow-[0_4px_20px_rgba(var(--primary-rgb),0.15),inset_0_1px_0_0_rgba(255,255,255,0.15)]"
                        : "border-white/10 dark:border-white/[0.07] bg-white/[0.04] dark:bg-white/[0.03] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] active:bg-white/[0.08]"
                    }`}
                  >
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                      <span className="font-serif italic text-primary text-base sm:text-lg font-semibold w-6 sm:w-7 shrink-0">
                        {chap.roman}.
                      </span>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className={`font-display font-bold text-lg sm:text-xl tracking-tight leading-none ${
                              isActive
                                ? "text-primary font-extrabold"
                                : "text-foreground group-hover:text-primary transition-colors"
                            }`}
                          >
                            {t(chap.labelKey, chap.fallback)}
                          </span>
                          {isActive && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary/20 text-primary text-[10px] font-mono font-semibold uppercase">
                              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                              <span>Active </span>
                            </span>
                          )}
                        </div>
                        <span className="font-serif italic text-xs text-muted-foreground mt-1 truncate">
                          {chap.subtitle}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0 ml-3">
                      <span className="text-xs text-muted-foreground/60 font-serif hidden xs:inline">
                        {chap.amharic}
                      </span>
                      <span
                        className={`w-8 h-8 rounded-full border flex items-center justify-center transition-[background-color,border-color,color] duration-200 ${
                          isActive
                            ? "bg-primary text-primary-foreground border-primary"
                            : "border-border/80 text-foreground [@media(hover:hover)]:group-hover:border-primary [@media(hover:hover)]:group-hover:text-primary"
                        }`}
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>
                  </TransitionLink>
                );
              })}
            </div>

            {/* Sheet bottom utility & stewardship bar */}
            <div className="sheet-footer-item mt-4 sm:mt-6 pt-4 sm:pt-5 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
              <TransitionLink
                to="/payment"
                onCovered={closeMenuInstant}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground [@media(hover:hover)]:hover:bg-primary/90 px-6 py-3 sm:py-2.5 text-xs font-semibold uppercase tracking-[0.14em] min-h-[44px] shadow-lg shadow-primary/20 active:scale-[0.98] transition-[background-color,transform] duration-200"
              >
                <span>{t("navbar.donateNow", "Sponsor a Household")}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </TransitionLink>

              <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 pt-1 sm:pt-0">
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <ThemeToggle />
                  <LanguageSwitcher />
                  <span className="h-4 w-px bg-border/80" />
                  <TransitionLink
                    to="/dashboard"
                    onCovered={closeMenuInstant}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-primary transition-colors py-1.5"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-primary" />
                    <span>{t("navbar.dashboard", "Steward / Admin")}</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </TransitionLink>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Navbar;
