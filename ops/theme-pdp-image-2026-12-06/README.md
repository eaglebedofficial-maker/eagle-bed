# Product page photo fix (6 Dec 2026)

Owner report: on product pages the main photo looked small, with empty space beside it.

Cause: `assets/eb-cro-fixes-19nov.css` (19 Nov CRO fixes) capped `.eb3d-stage` at 280px tall on mobile.
With the box's 1:1 aspect ratio that shrank its width too. `eb3d.css` also inset the photo 6% inside a grey frame.

Fix (theme 214278144331 "Eagle Bed – alt text fix 2 Dec 2026", published 6 Dec on owner's yes):
- removed the 280px cap; the gallery box is now full width and square (354px wide on a 390px phone, was about 280px)
- photo fills the box (no inset frame or shadow), whole image shown (`object-fit: contain`) on a white background
- the same theme also carries the 2 Dec alt-text fix, which is now live as well

The previous live theme, 214043361611 "Eagle Bed SEO audit fixes 29 Nov - PUBLISH", is kept unpublished for rollback.
