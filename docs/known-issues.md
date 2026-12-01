# Known issues

## Recoverable hydration warning in phone emulation (React #418)

**What:** In automated browser tests, after completing an order in the same browser tab, the next full page load
sometimes logs `Minified React error #418` (server HTML didn't match the first client render). React recovers
by re-rendering, and the final page was verified to be identical to the server's HTML. It was not seen in 60 fresh page loads
(home, Arabic home, order and privacy pages) or in development mode.

**Also seen:** once on GitHub's CI machine, on the admin sign-in page during the admin test (1 December 2026).
It did not reproduce here in 24 throttled sign-ins (CPU slowed up to 6×). The admin and order tests tolerate
this one warning; any other console error still fails them.

**Impact:** none visible. It costs one extra render on that page.

**Next step:** check real devices after launch. If it shows up there, bisect by removing client components from the
locale layout one at a time (Toaster, theme toggle, language switch) in a production build.
