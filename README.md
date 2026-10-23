# Getting Started

The **Download PDF** button (or the browser's Print command) uses a dedicated
résumé layout. Choose **A4**, **portrait**, **100% scale**, and turn off the
browser's headers and footers. The stylesheet supplies 15 mm page margins;
background graphics are optional. The current content fits two pages and prints
the same way from light/dark themes and desktop/mobile views.

Print content reuses `src/resume.json`. The print rules live in `src/App.scss`;
small print-only labels, skill groups, and textual certifications are rendered
alongside the existing sections in `src/App.js`.
