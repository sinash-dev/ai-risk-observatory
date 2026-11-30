# For companies kit

Import everything from `src/components/companies` (the index also loads `companies.css`). Copy lives in plain `.ts` data files typed with `types.ts`; no JSX in data.

## Rich text
Any `Rich` field accepts: blank line = new paragraph, `- ` lines = bullet list, `**bold**`, `` `code` ``, and links `[label](/internal)`, `[label](#anchor)`, `[label](https://example.org)`. Anything else (mailto:, javascript:) renders as plain label. `RichText` renders it (`inline` for table cells).

## Page shell
```tsx
<OfferPage trail={[{ label: 'For companies', to: '/for-companies' }, { label: 'Assessment' }]} toc={TOC}>
  <OfferHero {...HERO} />
  <OfferSection id="process" title="How it works" lead="Short lead with [a link](/basics).">
    <ProcessTimeline steps={STEPS} idPrefix="proc" />
  </OfferSection>
  ...
  <CtaBand title="Request an assessment" body="..." subject="Assessment request" label="Request" event="assessment-band"
    fallback={[{ label: 'See pricing', to: '/pricing' }]} />
</OfferPage>
```
`toc` is `{id,label}[]` matching the `OfferSection` ids (right rail from 1200 px, chip bar below). Components inside a section use h3; `OfferSection` emits the h2.

## Components
- `OfferHero` `{title, promise, subline?, availability?: 'now'|'early', primary?: {subject,label,event}, secondary?: {label,to,event?}, canContact?}`. The only h1. Primary button is omitted without a contact route; secondary (`#anchor` or internal path) always shows.
- `SoundsLikeYou` `{items: {id,title,body,icon?}[], heading?}`.
- `StoryCard` `{story: {id,title,company,tagline?,facts?,chapters:{id,label,body}[]}}`. Always carries the illustrative badge.
- `ProcessTimeline` `{steps: ProcessStep[], idPrefix?, defaultExpanded?, label?}`. Step: `{id,title,who:'you'|'us'|'together',what,prepare,duration,output,details?}`. Collapsed steps still show title, who, duration, output. Anchors `#<idPrefix>-<id>` open the step.
- `SampleOutputFrame` `{title, icon?, draft?, note?, noteTitle?, children}`. Always shows "Example output" and the illustrative badge; `draft` adds "Draft – not yet reviewed" (use for graph-derived content); `note` is the "How to read this" slot. Body scrolls inside its own region, so put wide tables and SVG straight in.
- `DeliverablesList` `{items: {id,title,body,icon?}[]}`.
- `ComparisonTable` `{table: {caption,columns,rows:{label,cells}[],highlightColumn?}}`. Stacks into cards below ~700 px container width.
- `PriceCard` `{card: PriceCardContent, canContact?}` inside `PriceGrid`. Pass already formatted prices (`fmtEur(...)`).
- `FaqAccordion` `{items: {id,q,a,category}[]}`. Anchors `#faq-<id>` (deep links clear filters and open the item).
- `CtaBand` `{id?, title, body?, subject, label, event, fallback?: LinkSpec[], as?: 'h2'|'h3', canContact?, showNewsletter?}`. Without a contact route it shows `fallback` links as plain buttons. Do not title it "Get in touch".
- `OnThisPage`, `NotLegalAdvice` (children override the wording), `IllustrativeBadge`, `GraphMissingNote`, `AvailabilityBadge`, `DraftBadge`, `Icon`.

## Rules the kit cannot check for you
Events are `<page>-<purpose>` (the `cta-` prefix is added). Rule facts and graph counts come from the graph adapter at run time, never from copy. No exclamation marks.
