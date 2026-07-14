# Sienwys Public Design System

## Direction

The public experience is paced like a short documentary: a visual hook, context, selected chapters, field craft, practical capabilities, proof, and a closing frame. Media carries the atmosphere; type, rules, and negative space create rhythm without decorative effects.

## Colour

- Ink `#0b0d0e`: primary cinematic background.
- Charcoal `#171b1c`: secondary dark scene.
- Paper `#f1f1ec`: neutral editorial scene.
- Mist `#dce4e1`: cool light scene for tonal contrast.
- Copper `#c86f43`: actions, chapter numbers, and small labels.
- Bone, ash, borders, focus, and hover values remain CSS tokens so each scene can switch contrast safely.

Light and dark scenes redefine the shared text and border variables. Components therefore remain consistent without maintaining a second theme.

## Typography

- Display: Iowan Old Style, Baskerville, Times New Roman, then serif.
- Body: Aptos, Inter, Segoe UI, then system sans.

Display type is reserved for page openings, scene statements, and quotations. Functional headings and controls remain in the body family. Sizes change at fixed breakpoints, line lengths are constrained, and all public letter spacing is zero.

## Composition

- `container-page`: normal reading and interface width.
- `container-wide`: image-led stories and galleries.
- `scene-ink`, `scene-charcoal`, `scene-paper`, `scene-mist`: narrative pacing bands.
- `ProjectFeature`: alternating, numbered project chapter.
- `archive-grid`: varied but predictable project rhythm.
- `ServiceStoryRow`: outcome-led capability index.
- `SectionHeading`, `QuoteFeature`, `ClientStrip`, `ClosingScene`: recurring editorial moments.

Cards are unframed image-and-caption units. Panels are reserved for forms and genuinely contained tools.

## Media And Motion

Images use stable aspect ratios and responsive `next/image` sizes. Uploaded local media and HTTPS CMS media are supported. Direct video files use native controls; external video providers use lazy iframes. Only one hero video can autoplay, and it must be muted, inline, and backed by a poster.

Motion is limited to a quick entrance settle, image scale on hover, navigation changes, and lightbox transitions. Reduced-motion users receive near-instant transitions and no ambient hero video; reduced-data preferences also suppress ambient video.

## Accessibility

The public shell includes a skip link, visible focus styles, active-route state, mobile focus containment, Escape handling, scroll locking, semantic headings, 44px minimum controls, retained form values, announced errors, and a focus-managed lightbox with captions, arrow navigation, and focus return.
