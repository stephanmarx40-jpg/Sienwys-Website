# Public Experience Audit

## Existing Surface

- Public routes: home, portfolio archive and project stories, services archive and detail, prints archive and detail, marketing, about, clients, contact, quote, and confirmation.
- Shared public components: fixed navigation, hero, service/project/print cards, footer, lightbox gallery, video embed, enquiry forms, and form feedback.
- CMS-backed content: services, projects, project media, categories, prints, testimonials, clients, site settings, enquiries, and redirects.
- Preserved platform behaviour: Prisma/PostgreSQL access, mock fallback data, metadata, structured data, filters and URL state, quote/contact submissions, admin authentication, and CMS workflows.

## Baseline Findings

- The visual system was almost uniformly dark and relied heavily on bordered panels, equal card grids, and repeated hero compositions.
- Strong project data was presented like records rather than documentary chapters. Project pages also included a hard-coded deliverables claim unsupported by the schema.
- Motion was limited to a page-load image reveal and hover scaling. Reduced-motion handling already existed.
- Media used responsive `next/image`, a direct-file hero video fallback, iframe embeds, and a keyboard-closeable lightbox. Iframe loading and lightbox focus management needed improvement.
- Accessibility already included a skip link, visible focus outlines, mobile Escape handling, scroll locking, semantic forms, retained field values, and announced validation errors.
- The strongest missing public assets are genuine behind-the-scenes portraits, varied project imagery, project-specific poster frames, and real client logos. The redesign therefore uses the existing CMS media without inventing client work.

## Redesign Response

- Build one shared editorial system with alternating ink, paper, and cool-mist scenes; expressive serif display type; restrained copper accents; unframed media; numbered chapters; and fewer card surfaces.
- Recast public projects as stories while retaining internal model and route names.
- Use outcome-led service presentation, curated archive rhythms, a contextual client strip, and one strong testimonial rather than repetitive walls of equal modules.
- Improve gallery focus management, media captions, lazy video loading, sparse-content states, responsive layout, and reduced-motion/data behaviour.
