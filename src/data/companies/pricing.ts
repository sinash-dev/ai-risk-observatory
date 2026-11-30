/*
 * All copy for /pricing. Prices and operational statements are read from src/data/site.ts; nothing here
 * invents a refund, discount or contract term. Where a term is open the text says "ask us" or
 * "agreed in writing before we start".
 *
 * TODO(owner): the prices say nothing about which countries VAT applies to. Decide how to state it
 * (net or gross, which countries) before the site takes real enquiries.
 * TODO(owner): confirm what moves each "from" price (sections "moves" below) and which functions belong
 * to the Readiness Pack and which to Keep Current.
 */
import {
  API_ANNUAL_RANGE, API_PILOT_PRICE_FROM, ASSESSMENT_PRICE_FROM, ASSESSMENT_TYPICAL_DURATION, CURRENCY,
  DATA_HOSTING_NOTE, FOUNDING_PRICE_NOTE, NDA_NOTE, PAYMENT_NOTE, RESPONSE_TIME_NOTE, TRUSTKIT_MONTHLY_PRICE,
  TRUSTKIT_PACK_PRICE, VAT_NOTE, fmtEur,
} from '../site';
import type { ComparisonContent, DeliverableItem, FaqItem, HeroContent, PriceCardContent, ProcessStep, SituationItem, TocItem } from '../../components/companies/types';

/** Upper-case the first letter of a lower-case site.ts fragment so it can start a sentence. */
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const API_ANNUAL_TEXT = `${CURRENCY}${API_ANNUAL_RANGE}`;
const FOUNDING = `${FOUNDING_PRICE_NOTE}.`;
const VAT = `${cap(VAT_NOTE)}.`;
const PAYMENT = `${cap(PAYMENT_NOTE)}.`;
const RESPONSE = `${cap(RESPONSE_TIME_NOTE)}.`;
const NDA = `${cap(NDA_NOTE)}.`;
const HOSTING = `${cap(DATA_HOSTING_NOTE)}.`;

export const TRAIL = [{ label: 'For companies', to: '/for-companies' }, { label: 'Pricing' }];

export const TOC: TocItem[] = [
  { id: 'founding', label: 'Founding prices' },
  { id: 'offers', label: 'The three offers' },
  { id: 'compare', label: 'Compare' },
  { id: 'start', label: 'Where should I start?' },
  { id: 'moves', label: 'What moves a price' },
  { id: 'quote', label: 'How a quote works' },
  { id: 'pilot', label: 'How an API pilot works' },
  { id: 'payment', label: 'Payment and practicalities' },
  { id: 'faq', label: 'Questions' },
];

export const HERO: HeroContent = {
  title: 'Pricing',
  promise: 'Founding prices for the assessment, the AI Trust Kit and the Obligation Graph API, in euro, with what each one includes and what moves it.',
  subline: `${FOUNDING} ${VAT}`,
  primary: { subject: 'Pricing question', label: 'Ask about pricing', event: 'pricing-hero' },
  secondary: { label: 'Compare the prices', to: '#compare', event: 'pricing-hero-compare' },
};

/* ---------- 1. Founding prices ---------- */

export const FOUNDING_SECTION = {
  title: 'Founding prices',
  lead: `${FOUNDING} They are the first prices we publish, not a rate card for ever.`,
  body: [
    'The assessment is available now. The AI Trust Kit and the Obligation Graph API are in early access: we onboard people personally, so there is no checkout and no sign-up button on this site. The prices below are what we are asking from the first customers of each offer. They may change for later customers.',
    'What counts for you is the price in your written agreement. We write the scope and the price down before any work starts, so a change on this page later does not alter what you agreed.',
  ],
  glance: [
    { id: 'currency', title: 'Euro', body: `Every price on this page is in euro (${CURRENCY}).`, icon: 'globe' },
    { id: 'vat', title: 'VAT', body: `${VAT} Your quote shows how tax is treated for your company.`, icon: 'file' },
    { id: 'invoice', title: 'Invoice', body: `${PAYMENT} Nothing on this site takes a payment.`, icon: 'clipboard' },
    { id: 'from', title: '"From" means a starting point', body: 'A starting price is the least we would quote. The final price depends on the scope we agree with you, and the section on what moves a price says how.', icon: 'chart' },
  ] as DeliverableItem[],
};

/* ---------- 2. Three price cards ---------- */

export function priceCards(): PriceCardContent[] {
  return [
    {
      id: 'assessment',
      name: 'Cross-market Applicability Assessment',
      tagline: 'A written report on which AI rules may apply to your systems in your markets.',
      price: fmtEur(ASSESSMENT_PRICE_FROM),
      pricePrefix: 'from',
      unit: 'per system',
      priceNote: `${VAT} The final price depends on the number of systems and markets, set out in your written quote.`,
      availability: 'now',
      includes: [
        'A report per system and market: which duties may apply and what they mean for you, with each item linked to its official source.',
        'The review status of every graph item shown in the report. Items are still drafts, so the report says so.',
        'A comply once control plan: one set of controls that covers duties across markets.',
        'Gaps to close and a prioritised roadmap.',
        'A walkthrough call to go through the report with you.',
        'Not included: a legal opinion or lawyer review. Your own lawyer takes it from the report.',
      ],
      delivery: `We run your questionnaire answers through the Obligation Graph engine, then a person checks the inputs, the matches and the wording. Delivery is ${ASSESSMENT_TYPICAL_DURATION}. See [how the assessment works](/services/assessment).`,
      cta: { subject: 'Assessment request', label: 'Request an assessment', event: 'pricing-assessment' },
      secondary: { label: 'How the assessment works', to: '/services/assessment' },
    },
    {
      id: 'trust-kit',
      name: 'AI Trust Kit',
      tagline: 'A workspace that helps AI vendors answer customer due diligence with their own evidence.',
      price: fmtEur(TRUSTKIT_PACK_PRICE),
      pricePrefix: 'from',
      unit: 'one-off, Readiness Pack',
      priceNote: `Then **Keep Current at ${fmtEur(TRUSTKIT_MONTHLY_PRICE)} per month**. ${VAT} Early access: both plans are agreed with you personally.`,
      availability: 'early',
      featured: true,
      includes: [
        '**Readiness Pack, one-off:** the set-up of your workspace and trust page, so you can start with classification, a control plan and an evidence library.',
        '**Keep Current, monthly:** keeps your workspace current as the rules change, so you see what changed for each product and which documents are flagged outdated.',
        'The functions described on the [AI Trust Kit page](/trust-kit): code scan with an AI-BOM, questionnaire drafts that cite only your approved evidence, documents, and a trust page marked self-assessed.',
        'Which functions sit in the pack and which in the monthly plan is confirmed with you in writing when you start. This page does not split them.',
      ],
      delivery: 'You use the workspace yourself, and we onboard you personally during early access. Single sign-on and multi-factor sign-in are not available yet.',
      cta: { subject: 'AI Trust Kit early access', label: 'Join early access', event: 'pricing-trustkit' },
      secondary: { label: 'How the Trust Kit works', to: '/trust-kit' },
    },
    {
      id: 'api',
      name: 'Obligation Graph API',
      tagline: 'The rule data behind this site, as a licensed REST API for compliance software, consultancies and law firms.',
      priceNote: `**Pilot from ${fmtEur(API_PILOT_PRICE_FROM)}.** Annual licences are expected in the range ${API_ANNUAL_TEXT}, depending on use. ${VAT}`,
      availability: 'early',
      includes: [
        'JSON over REST with an OpenAPI 3.1 description, and a bearer key issued to you.',
        'Obligations, controls, a crosswalk between duties, change events and immutable versions, with a diff between any two versions.',
        'An applicability endpoint, exports as JSON, CSV and OSCAL, and RSS and JSON change feeds.',
        'The review status on every item. The current snapshot is all machine draft, and you should plan for that.',
        'Rate limits are set per licence. Uptime and support hours are agreed in the licence.',
      ],
      delivery: 'We start with a pilot agreed in writing, then move to a licence if it fits. The final list of endpoints is confirmed during onboarding. See [how the API works](/api).',
      cta: { subject: 'Obligation Graph API access', label: 'Ask about API access', event: 'pricing-api' },
      secondary: { label: 'How the API works', to: '/api' },
    },
  ];
}

/* ---------- Table copy (rows keep the site's co-table) ---------- */

export const PRICE_TABLE = {
  caption: 'Founding prices in euro',
  region: 'Founding prices table',
  intro: '"From" means the starting price. The final price depends on the scope we agree with you, in writing, before we start.',
  rows: {
    assessment: { name: 'Cross-market assessment', unit: 'from, per system', note: 'A structured assessment of the rules that may apply and the controls that meet them. Available now.' },
    readiness: { name: 'AI Trust Kit: Readiness Pack', unit: 'from, one-off', note: 'Set-up of your workspace and trust page. Early access.' },
    current: { name: 'AI Trust Kit: Keep Current', unit: 'per month', note: 'Keeps your workspace current as the rules change. Early access.' },
    api: { name: 'Obligation Graph API', unit: '', note: `Early access. Pilot from ${fmtEur(API_PILOT_PRICE_FROM)}; annual licence expected in the range ${API_ANNUAL_TEXT}, depending on use.` },
  },
};

/* ---------- 3. Comparison ---------- */

export const COMPARE = {
  title: 'Compare the offers',
  lead: 'The table above is only the price. This one sets the three offers side by side so you can see who each is for and what you give and get.',
  table: {
    caption: 'The three offers compared',
    cornerLabel: 'Compare',
    columns: ['Assessment', 'AI Trust Kit', 'Obligation Graph API'],
    rows: [
      { id: 'for', label: 'Who it is for', cells: [
        'A company that needs to know which AI rules may apply to its systems in its markets.',
        'An AI vendor that keeps answering customer security and AI due diligence.',
        'A compliance software vendor, consultancy or law firm that needs structured rule data.',
      ] },
      { id: 'avail', label: 'Availability', cells: [
        'Available now. We deliver it.',
        'Early access. We onboard you personally.',
        'Early access. We onboard you personally.',
      ] },
      { id: 'price', label: 'Founding price', cells: [
        `From ${fmtEur(ASSESSMENT_PRICE_FROM)} per system.`,
        `From ${fmtEur(TRUSTKIT_PACK_PRICE)} one-off, then ${fmtEur(TRUSTKIT_MONTHLY_PRICE)} per month for Keep Current.`,
        `On request. Pilot from ${fmtEur(API_PILOT_PRICE_FROM)}; annual licence expected in the range ${API_ANNUAL_TEXT}.`,
      ] },
      { id: 'get', label: 'What you get', cells: [
        'A written report, a comply once control plan, gaps to close, a prioritised roadmap and a walkthrough call.',
        'A workspace: classification, control plan, evidence library, code scan, questionnaire drafts, documents and a trust page.',
        'Data access: obligations, controls, applicability, version diffs, exports and change feeds.',
      ] },
      { id: 'give', label: 'What you provide', cells: [
        'Answers about your systems and markets.',
        'Your own evidence, and a person who approves it.',
        'A technical contact who builds against the API.',
      ] },
      { id: 'start', label: 'How it starts', cells: [
        'A request, then a written quote.',
        'A conversation, then onboarding by us.',
        'A fit call, then a written pilot scope.',
      ] },
      { id: 'legal', label: 'Legal opinion', cells: [
        'Not included. Your lawyer takes it from the report.',
        'Not included. The trust page says self-assessed, not a certification.',
        'Not included. It is data, not advice.',
      ] },
    ],
  } satisfies ComparisonContent,
};

/* ---------- 4. Where should I start? ---------- */

export const START_SECTION = {
  title: 'Where should I start?',
  lead: 'Find the sentence closest to your situation. For a longer guide, use the [chooser on the overview page](/for-companies#chooser).',
  items: [
    { id: 'which-rules', title: 'We do not know which AI rules apply to us', body: 'You build or use AI systems and sell in more than one market, and nobody has written down which duties may apply.\n\nStart with the [assessment](/services/assessment). It is the only offer that is available now.', icon: 'question' },
    { id: 'questionnaires', title: 'Customers keep sending us AI questionnaires', body: 'Each enterprise customer asks the same questions in a different file, and the answers live in different people\'s heads.\n\nLook at the [AI Trust Kit](/trust-kit). It is in early access, so expect a conversation first.', icon: 'chat' },
    { id: 'product', title: 'We build compliance software or advise others', body: 'You need structured obligations, controls and change history inside your own product or workflow.\n\nLook at the [Obligation Graph API](/api) and ask for a pilot.', icon: 'layers' },
    { id: 'not-sure', title: 'It could be more than one', body: 'Many situations touch two offers, for example a first assessment and later a workspace to keep the answers current.\n\nUse the [chooser on the overview page](/for-companies#chooser), or ask us which offer fits.', icon: 'route' },
  ] as SituationItem[],
  chooser: { label: 'Where should I start?', to: '/for-companies#chooser', event: 'pricing-chooser' },
  ask: { subject: 'Question about your offers', label: 'Ask us which offer fits', event: 'pricing-fit' },
};

/* ---------- 5a. What moves a "from" price ---------- */

export const MOVES_SECTION = {
  title: 'What moves a "from" price',
  lead: 'A starting price is where a small, simple request lands. These are the things we discuss with you that move the final figure. We state the result in your written quote, so you see it before any work starts.',
  items: [
    { id: 'assessment', title: `Assessment, from ${fmtEur(ASSESSMENT_PRICE_FROM)} per system`, icon: 'clipboard', body: [
      '- **Number of systems.** The price is per system, so three systems cost more than one.',
      '- **Number of markets.** Each market adds duties to check and to put into the control plan.',
      '- **What each system does.** A system with several distinct uses needs more checking than a single-purpose one.',
      '- **What you already have.** Existing documents and clear answers at intake mean less to check.',
      `Delivery time moves with the number of systems too: ${ASSESSMENT_TYPICAL_DURATION}.`,
    ].join('\n') },
    { id: 'trust-kit', title: `Trust Kit, from ${fmtEur(TRUSTKIT_PACK_PRICE)} one-off and ${fmtEur(TRUSTKIT_MONTHLY_PRICE)} per month`, icon: 'shield', body: [
      '- **Number of products** you set up in the workspace.',
      '- **What you bring along.** Importing a register you already built on this site, or existing evidence and questionnaires, can change how much set-up is needed.',
      '- **What we agree during early access.** We have not published a price per user or per product. Ask us if either matters to you.',
    ].join('\n') },
    { id: 'api', title: `API, pilot from ${fmtEur(API_PILOT_PRICE_FROM)} and annual licence of ${API_ANNUAL_TEXT} expected`, icon: 'key', body: [
      '- **Endpoints you need.** The full list is confirmed during onboarding.',
      '- **Rate limits.** They are set per licence.',
      '- **How you use the data.** Internal use differs from building it into a product you sell to your own customers.',
      '- **Length of the pilot and of the licence.**',
      'The range is a starting point for the conversation. The licence price is in the licence.',
    ].join('\n') },
  ] as DeliverableItem[],
};

/* ---------- 5b. How a quote works (assessment) ---------- */

export const QUOTE_SECTION = {
  title: 'How an assessment quote works',
  lead: `You pay nothing to get a quote. The steps below run from your first message to the start of the work. ${RESPONSE}`,
  steps: [
    {
      id: 'request', title: 'You describe your systems', who: 'you',
      what: 'You tell us which AI systems you want assessed, in which markets they are offered, and whether you build each one or use it from a supplier. A few lines per system are enough.',
      prepare: 'A list of the systems with one line each: what it does, who uses it and where. The markets. Any date by which you need the report.',
      duration: 'About 15 minutes of your time',
      output: 'A request that we can scope.',
      details: 'You do not need documents at this stage. Please leave out personal data and secrets in the first message. We ask for what we need once the scope is clear.',
    },
    {
      id: 'reply', title: 'We read it and reply', who: 'us',
      what: 'We read the request and reply either with questions or with the list of what we need to price it.',
      prepare: 'Nothing. Keep an eye on the reply address you gave.',
      duration: RESPONSE.replace(/\.$/, ''),
      output: 'Questions, or confirmation that we can quote.',
      details: 'If a system is far from what the assessment covers, we say so here and do not quote for it.',
    },
    {
      id: 'scope', title: 'We settle the scope together', who: 'together',
      what: 'We agree which systems and markets are in, whether each system counts as one or several, and what the report must cover. A short call is available if email is slow.',
      prepare: 'Answers to our questions, and the name of the person at your company who will check the report.',
      duration: 'A short email exchange or one call; it grows with the number of systems',
      output: 'A scope list that both sides accept.',
      details: NDA,
    },
    {
      id: 'quote', title: 'We write the quote', who: 'us',
      what: 'The quote states the scope, the price in euro, the delivery time, what we need from you and what is not included. The price starts at the "from" price per system and moves with the factors above. No legal opinion and no lawyer review are part of the assessment, and the quote says so.',
      prepare: 'Nothing. Read it with whoever signs off the budget.',
      duration: 'We name the date for the quote when we agree the scope',
      output: 'A written quote with a price and a scope.',
    },
    {
      id: 'accept', title: 'You accept in writing', who: 'you',
      what: `You accept the quote in writing. Payment terms and any change to the scope are written down before we start. ${PAYMENT}`,
      prepare: 'Any purchase order or approval your company needs, and the invoicing details.',
      duration: 'Depends on your own approvals',
      output: 'An agreed scope, price and payment terms in writing.',
      details: 'If you want a change after this point, for example another system, we write it down before we start work on it. We do not make promises on this page about refunds or what happens when you cancel; those are agreed in writing before we start.',
    },
    {
      id: 'start', title: 'The work starts', who: 'together',
      what: `Intake begins and delivery follows. Delivery is ${ASSESSMENT_TYPICAL_DURATION}. The steps from intake to the walkthrough call are on the [assessment page](/services/assessment).`,
      prepare: 'The intake answers for each system.',
      duration: cap(ASSESSMENT_TYPICAL_DURATION),
      output: 'The report and a walkthrough call.',
    },
  ] as ProcessStep[],
  sample: {
    title: 'Quote outline, Brightpath Talent AI',
    note: 'A made-up company and a made-up request, to show what a quote contains. It has no prices on purpose: the real figure depends on your scope, and every quote states it in euro. The outline shows the order of the points, not wording we promise.',
    facts: [
      { label: 'Systems in scope', value: 'Two: a CV screening assistant and an interview scheduling bot' },
      { label: 'Markets', value: 'Germany, France and New York' },
      { label: 'Your role per system', value: 'Builds and sells both systems' },
      { label: 'Price', value: 'Stated in euro, starting from the price per system, with the reason for any difference' },
      { label: 'Delivery', value: 'Stated per quote, as a number of weeks from intake' },
      { label: 'You provide', value: 'Intake answers, and the person who checks the report' },
      { label: 'Not included', value: 'Legal opinion, review by a lawyer' },
      { label: 'Payment', value: 'Terms agreed in writing' },
      { label: 'Changes to scope', value: 'Agreed in writing before work on them starts' },
    ],
  },
};

/* ---------- 5c. How a pilot works (API) ---------- */

export const PILOT_SECTION = {
  title: 'How an API pilot works',
  lead: `A pilot lets you test the data in your own use before you sign a licence. Pilots start from ${fmtEur(API_PILOT_PRICE_FROM)}; the annual licence is expected in the range ${API_ANNUAL_TEXT}. There is no self-serve key: each one is issued personally.`,
  steps: [
    {
      id: 'ask', title: 'You describe your use', who: 'you',
      what: 'You tell us what you want to build or run with the data: the product or service, who will use it, and which parts of the API you expect to need, such as applicability, controls or change feeds.',
      prepare: 'A paragraph on the use case. Whether the data is for internal use or goes into a product you sell. A rough idea of how many requests you expect.',
      duration: 'About 15 minutes of your time',
      output: 'A request we can judge for fit.',
    },
    {
      id: 'fit', title: 'We check the fit together', who: 'together',
      what: 'We show what the API offers today and what it does not. Everything in the current snapshot is machine draft, and we tell you the review status of the data you would use so that you can judge whether it is useful to you as it is.',
      prepare: 'A technical contact, and the questions you need answered to decide.',
      duration: 'One call; its length follows your questions',
      output: 'A shared view of whether the API fits.',
      details: 'We describe the interface as it is: REST and JSON with an OpenAPI 3.1 description, and a key sent as a bearer token. The final endpoints are confirmed during onboarding.',
    },
    {
      id: 'scope', title: 'We write the pilot scope', who: 'us',
      what: `We write down the endpoints in the pilot, the rate limits, the length of the pilot, what counts as a finished pilot and the price, starting from ${fmtEur(API_PILOT_PRICE_FROM)}. Data handling is agreed in writing too. ${HOSTING}`,
      prepare: 'Nothing. Read the scope with your technical and your commercial colleague.',
      duration: 'We name the date for the scope when we agree the fit',
      output: 'A written pilot scope.',
      details: NDA,
    },
    {
      id: 'sign', title: 'You accept in writing', who: 'you',
      what: `You accept the pilot scope in writing. We agree in writing, before the pilot starts, whether and how the pilot fee counts towards a later licence. ${PAYMENT}`,
      prepare: 'Your own approvals and invoicing details.',
      duration: 'Depends on your own approvals',
      output: 'A signed pilot scope and price.',
    },
    {
      id: 'key', title: 'We onboard you and issue a key', who: 'together',
      what: 'We issue your key personally and confirm the final list of endpoints with you. We also agree how you reach us during the pilot.',
      prepare: 'A place to keep the key secret, and an engineer who will use it.',
      duration: 'Early in the pilot',
      output: 'A working key and a confirmed endpoint list.',
    },
    {
      id: 'test', title: 'You test it in your own use', who: 'you',
      what: 'You build against the API and run your own cases: applicability from your own profiles, a diff between two versions, an export in the format you need. Versions are calendar-numbered and immutable, so you can repeat a result by naming the version you used.',
      prepare: 'Test profiles that stand for your real customers, and engineer time.',
      duration: 'The length set in the pilot scope',
      output: 'Your own evidence of whether the data fits.',
    },
    {
      id: 'decide', title: 'We review the pilot and you decide', who: 'together',
      what: `We go through the pilot with you. If it fits, we propose an annual licence, expected in the range ${API_ANNUAL_TEXT} depending on use, with rate limits, uptime and support hours agreed in the licence. If it does not fit, you stop.`,
      prepare: 'Your findings and the volumes you would need in production.',
      duration: 'One review; we agree the date in the pilot scope',
      output: 'A licence proposal in writing, or the end of the pilot on the terms of the scope.',
    },
  ] as ProcessStep[],
  sample: {
    title: 'Pilot scope outline, Northgate Compliance Software',
    note: 'A made-up company and a made-up pilot, to show what a pilot scope contains. It has no prices on purpose: every scope states the figure in euro. The outline shows which points are written down, not wording we promise.',
    facts: [
      { label: 'Use', value: 'Show applicable duties inside a vendor risk tool, for internal analysts' },
      { label: 'Endpoints in the pilot', value: 'Applicability, obligations, version diff; confirmed at onboarding' },
      { label: 'Rate limits', value: 'Set for the pilot, stated in the scope' },
      { label: 'Data status', value: 'Review status shown on every item; the snapshot is machine draft' },
      { label: 'Length', value: 'Stated in the scope, with a review date' },
      { label: 'Price', value: 'Stated in euro, starting from the pilot price' },
      { label: 'Pilot fee and licence', value: 'Whether the fee counts towards a licence is agreed in writing before the pilot starts' },
      { label: 'Data handling', value: 'Agreed in writing' },
    ],
  },
};

/* ---------- 5d. Payment and practicalities ---------- */

export const PAYMENT_SECTION = {
  title: 'Payment and practicalities',
  lead: 'What happens between a yes and an invoice, in a few short points.',
  items: [
    { id: 'invoice', title: 'Invoices and payment', icon: 'file', body: `${PAYMENT} We do not take payment through this site, and we do not ask for card details.` },
    { id: 'vat', title: 'Tax', icon: 'clipboard', body: `${VAT} Your quote shows how tax is treated for your company. If you are unsure, ask your tax adviser.` },
    { id: 'reply', title: 'Reply time', icon: 'clock', body: `${RESPONSE} If your matter is urgent, say so in your first message.` },
    { id: 'nda', title: 'Confidentiality', icon: 'lock', body: `${NDA} We suggest you send us a description, not real customer data, in the first message.` },
    { id: 'hosting', title: 'Where data is kept', icon: 'globe', body: `${HOSTING} The agreement for each offer says what we hold and for how long.` },
    { id: 'writing', title: 'Terms in writing', icon: 'book', body: 'Contract terms, refunds and scope changes are not set out on this page. We agree them with you in writing before we start. Ask us if you need to see them first.' },
  ] as DeliverableItem[],
};

/* ---------- 6. FAQ ---------- */

export const FAQ: FaqItem[] = [
  {
    id: 'vat', category: 'Payment and tax', q: 'Do the prices include VAT?',
    a: `${VAT} Whether VAT is added to your invoice depends on your company and its country, and your quote shows how we treat it. If you are unsure what applies to you, check with your tax adviser before you accept.`,
  },
  {
    id: 'currency', category: 'Payment and tax', q: 'Which currency do you charge in?',
    a: `Euro. ${PAYMENT} If you need to pay from another currency, ask us. We have not set a rule for it on this page, so we would agree it in writing.`,
  },
  {
    id: 'how-pay', category: 'Payment and tax', q: 'How do I pay?',
    a: `${PAYMENT} There is no online checkout, and this site takes no card details. After you accept a quote or a pilot scope in writing, we send an invoice on the terms we agreed.`,
  },
  {
    id: 'what-from', category: 'Prices', q: 'What does "from" mean in a price?',
    a: 'It means the starting price, the least we would quote. The final price depends on the scope we agree with you. For the assessment it moves with the number of systems and markets; for the API it moves with the endpoints, the rate limits and how you use the data. The section on what moves a price lists the factors, and your written quote states the result.',
  },
  {
    id: 'api-on-request', category: 'Prices', q: 'Why is the API price "on request"?',
    a: `The price depends on how you use the data, so a single figure would mislead. We publish the two numbers we can stand behind: a pilot from ${fmtEur(API_PILOT_PRICE_FROM)} and an annual licence expected in the range ${API_ANNUAL_TEXT}, depending on use. We fix the figure in the pilot scope and later in the licence.`,
  },
  {
    id: 'founding', category: 'Prices', q: 'What does "founding price" mean?',
    a: `${FOUNDING} The assessment is available now, and the Trust Kit and the API are in early access, so these are the first prices we are asking. They may change for later customers. The price in your written agreement is what counts for you.`,
  },
  {
    id: 'after-founding', category: 'Prices', q: 'What happens after the founding period?',
    a: 'We have not published later prices or an end date, and we will not invent them here. We confirm how long a founding price is valid when you get in touch. If you take a monthly plan or a licence, what happens at renewal is agreed in writing at the start. Ask us about it before you accept, so you see it in advance.',
  },
  {
    id: 'discounts', category: 'Prices', q: 'Do you offer discounts for startups or non-profits?',
    a: 'Ask us. We do not publish discounts on this page, and we do not want to promise one that we have not agreed. Tell us in your request who you are and what you need, and we will say whether we can adjust the scope or the price, in writing.',
  },
  {
    id: 'combine', category: 'Scope and changes', q: 'Can I combine offers?',
    a: 'Yes, you can ask for more than one. A common sequence is an assessment first and a workspace later to keep the answers current. Whether a fee for one offer counts towards another is not something this page promises, so we agree it in writing before we start.',
  },
  {
    id: 'refunds', category: 'Scope and changes', q: 'What about refunds or changes to the scope?',
    a: 'Both are agreed in writing before we start, so you know the terms before you commit. This page does not set a refund rule. If you want to change the scope after the quote, for example by adding a system, we write the change down and price it before any work on it begins.',
  },
  {
    id: 'contracts', category: 'Contracts', q: 'What contract do I sign?',
    a: 'Each offer has its own written agreement: a quote for the assessment, an early-access agreement for the Trust Kit, and a pilot scope and later a licence for the API. We do not set out standard terms on this page. Ask us if you want to see them before you decide.',
  },
  {
    id: 'nda', category: 'Contracts', q: 'Can we sign an NDA first?',
    a: `Yes. ${NDA} Do that before you send customer details, and send a plain description of your systems in your first message.`,
  },
  {
    id: 'data', category: 'Contracts', q: 'Where is our data kept?',
    a: `${HOSTING} The Trust Kit drafts answers with a language model from an external AI provider when live drafting is on, and the evidence excerpts needed for an answer are sent to it. Provider, region and retention are part of the written data handling agreement in early access.`,
  },
  {
    id: 'small-start', category: 'Starting small', q: 'Can we start with a small pilot?',
    a: `Yes, for each offer. For the assessment, start with one system, since the price is per system. For the API, start with a pilot from ${fmtEur(API_PILOT_PRICE_FROM)} before a licence. For the Trust Kit, the Readiness Pack is the one-off starting point, and Keep Current is the monthly plan after it.`,
  },
  {
    id: 'quote-steps', category: 'Starting small', q: 'How long does it take to get a quote?',
    a: `${RESPONSE} After that we agree the scope with you and name the date for the quote. The steps are in the section on how an assessment quote works. A request costs you nothing.`,
  },
  {
    id: 'legal-opinion', category: 'Fit', q: 'Does the assessment price include a legal opinion?',
    a: 'No. The assessment is structured information to prepare your decisions, built from drafts of graph data that a person checks. It is not legal advice and not a legal opinion. No lawyer review is included, so take the report to your own qualified lawyer for an opinion.',
  },
  {
    id: 'certification', category: 'Fit', q: 'Does paying for the Trust Kit give us a certification?',
    a: 'No. The Trust Kit produces self-assessed material, and the trust page says so in a banner: self-assessed, not a certification or legal opinion. Nothing on this site is a certification, and buying an offer does not make you certified.',
  },
  {
    id: 'which', category: 'Fit', q: 'I cannot tell which offer I need. Where do I begin?',
    a: 'Use the [chooser on the overview page](/for-companies#chooser) to see which offer matches your situation. If it is still unclear, ask us which offer fits and we will say which one to start with, and when none of them suits you.',
  },
];

/* ---------- 7. Closing band ---------- */

export const CTA = {
  title: 'Not sure what your budget needs to cover?',
  body: 'Tell us your systems, your markets and what you need to show to whom. We will say which offer to start with and what drives the price for you. A question costs you nothing.',
  subject: 'Pricing question',
  label: 'Ask about pricing',
  event: 'pricing-band',
  fallback: [
    { label: 'Where should I start?', to: '/for-companies#chooser' },
    { label: 'The assessment', to: '/services/assessment' },
    { label: 'The AI Trust Kit', to: '/trust-kit' },
    { label: 'The API', to: '/api' },
  ],
};

export const NLA_NEAR_OUTPUTS = 'Quotes and pilot scopes describe a service, not legal advice. The assessment gives structured information to prepare decisions and is not a legal opinion. Where you need one, ask a qualified lawyer.';
