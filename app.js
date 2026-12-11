'use strict';

const app = document.getElementById('app');
const STORAGE_KEY = 'morocco-pv.demo.v1';
const languages = { fr: 'Français', ar: 'العربية', zh: '中文', en: 'English' };
const screens = ['login', 'consent', 'interview', 'survey', 'bill', 'proposal', 'quote'];
const consentLabels = { ai_and_us_transfer: 'ai', marketing_recontact: 'marketing' };
const goalOptions = { save_money: 'a', backup: 'b', balanced: 'c' };
const billLabels = {
  supplier: 'supplier', contract_no: 'contract', meter_no: 'meter', period_start: 'start',
  period_end: 'end', energy_kwh: 'kwh', amount_mad: 'amount', supply_type: 'phase'
};
const sampleImages = Object.fromEntries(Object.entries(SAMPLE_SVG).map(([path, svg]) => [
  path,
  {
    original: sampleImageUrl(svg),
    en: sampleImageUrl(svg.replace(/<text x="90"[^>]*>示例<\/text><text x="190"[^>]*>Exemple<\/text><text x="290"[^>]*>مثال<\/text>/,
      '<text x="190" y="35">Sample</text>').replace('示例账单 · Facture exemple', 'Sample electricity bill'))
  }
]));
const quotationTotal = DEMO.quote.lines.reduce((total, row) => total + row.amount_mad, 0);

function initialState() {
  return {
    lang: 'zh', step: 0, question: 0, surveyIndex: 0, consent: {}, consentRecord: null,
    answers: {}, photos: {}, surveyNotes: {}, billPhoto: null, billEdits: {},
    billConfirmed: false, option: DEMO.proposal.default_option
  };
}

let storageFailed = false;
let state = initialState();
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  if (saved && Object.hasOwn(languages, saved.lang) && screens[saved.step]) {
    state = { ...state, ...saved };
  }
} catch {
  storageFailed = true;
}

let loginError = false;
let lastNav = -Infinity;
let fileError = false;
let fileVersion = 0;
const login = { username: '', password: '' };

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    storageFailed = false;
    return true;
  } catch {
    storageFailed = true;
    const message = document.getElementById('storage-message');
    if (message) message.hidden = false;
    return false;
  }
}

function local(value) {
  return value[state.lang];
}
function t(key) {
  return local(LABELS[key]);
}
function c(key) {
  return COPY[key][['zh', 'fr', 'ar', 'en'].indexOf(state.lang)];
}
function sampleImageUrl(svg) {
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
function sampleImage(path) {
  return state.lang === 'en' ? sampleImages[path].en : sampleImages[path].original;
}
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
}
const h = escapeHtml;
function ltr(value) {
  return `<bdi dir="ltr" class="measure">${h(value)}</bdi>`;
}
function number(value, decimals = 0) {
  const [whole, fraction] = Number(value).toFixed(decimals).split('.');
  return whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') + (fraction ? ',' + fraction : '');
}
function money(value) {
  return ltr(number(value, 2) + '\u00a0MAD');
}
function measurement(value, unit, decimals = 0) {
  return ltr(number(value, decimals) + '\u00a0' + unit);
}
function displayedDate(date, withTime = false) {
  return new Intl.DateTimeFormat(state.lang, {
    timeZone: DEMO.timezone, numberingSystem: 'latn',
    year: 'numeric', month: '2-digit', day: '2-digit',
    ...(withTime && { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  }).format(date).replace(/[\u061c\u200e\u200f]/g, '');
}
function button(label, action, options = {}) {
  const { primary = false, pressed, value } = options;
  return `<button type="button" data-action="${action}" ${primary ? 'class="primary"' : ''}
    ${value === undefined ? '' : `data-value="${h(value)}"`}
    ${pressed === undefined ? '' : `aria-pressed="${pressed}"`}>${label}</button>`;
}
function notice(copy) {
  return `<div class="notice">${copy}</div>`;
}
function badge(copy) {
  return `<span class="badge">${h(copy)}</span>`;
}
function details(title, content) {
  return `<details><summary>${h(title)}</summary>${content}</details>`;
}
function list(items) {
  return `<ul>${items.map(item => `<li>${item}</li>`).join('')}</ul>`;
}
function preview(src, alt) {
  return `<img class="preview" src="${h(src)}" alt="${h(alt)}">`;
}
function input(label, model, value, options = {}) {
  const { mode, type = 'text', direction = 'ltr', name = '' } = options;
  return `<label class="field">${label}<input type="${type}" data-model="${model}" data-name="${name}"
    ${mode ? `inputmode="${mode}"` : ''} value="${h(value)}" dir="${direction}" maxlength="180"
    autocomplete="off" spellcheck="false"></label>`;
}
function picker(label, target, capture = false) {
  return `<label class="file-button">${h(label)}<input type="file" aria-label="${h(label)}" data-file="${target}"
    accept="image/*" ${capture ? 'capture="environment"' : ''}></label>`;
}

function networkMarkup() {
  return `<p id="network" role="status" class="network ${navigator.onLine ? '' : 'offline'}">${h(
    navigator.onLine ? c('online') : t('common.offline')
  )}</p>`;
}
function render(top = false) {
  const screen = screens[state.step];
  document.documentElement.lang = state.lang;
  document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
  document.title = t('app.title');
  const ordinal = Math.min(state.step + 1, 6);
  const sections = [loginPage, consentPage, interviewPage, surveyPage, billPage, proposalPage, quotePage];
  const mainLabel = state.step === 0 ? t('login.submit') :
    state.step === 1 ? t('consent.confirm') :
    state.step === 2 && state.question === 8 ? t('interview.confirm') :
    state.step === 5 ? t('proposal.to_quote') : state.step === 6 ? t('common.restart') : t('common.next');
  app.innerHTML = `<header>
    <div class="topline"><span class="brand"><span class="sun" aria-hidden="true">☀</span>${t('banner.demo')}</span>
      <select id="language" aria-label="${h(t('login.language'))}">${Object.entries(languages).map(([id, name]) =>
    `<option value="${id}" lang="${id}" ${id === state.lang ? 'selected' : ''}>${name}</option>`).join('')}</select></div>
    ${networkMarkup()}</header>
    <main id="main" tabindex="-1">
      <div class="step-intro"><p class="progress">${t('step.progress').replace('{n}', ltr(ordinal))}</p>
        <div class="segments" aria-hidden="true">${Array.from({length: 6}, (_, i) =>
          i < ordinal ? '<span class="reached"></span>' : '<span></span>').join('')}</div>
        <h1>${t(screen + '.title')}</h1>
      </div>
      <div class="notice" role="status" id="storage-message" ${storageFailed ? '' : 'hidden'}>${h(c('storage'))}</div>
      ${sections[state.step]()}
    </main>
    <footer class="nav">${state.step ? button(t('common.back'), 'back') : ''}
      ${button(mainLabel, state.step === 6 ? 'restart' : 'next', {primary: true})}</footer>`;
  if (top) {
    document.getElementById('main').focus({preventScroll: true});
    window.scrollTo(0, 0);
  }
}

function loginPage() {
  return `<div class="sunrise"><h2>${t('app.title')}</h2><p>${t('login.demo_hint').replace('demo / demo', ltr('demo / demo'))}</p></div>
    <h2>${t('login.language')}</h2><div class="language-buttons">${Object.entries(languages).map(([id, name]) =>
      button(`<span lang="${id}" dir="${id === 'ar' ? 'rtl' : 'ltr'}">${name}</span>`, 'lang', {
        value: id, pressed: state.lang === id
      })).join('')}</div>
    <form id="login-form">
      ${input(t('login.username'), 'login', login.username, {name: 'username'})}
      ${input(t('login.password'), 'login', login.password, {name: 'password', type: 'password'})}
      <p id="login-error" class="error" role="alert">${loginError ? h(t('login.error')) : ''}</p>
      <button type="submit" hidden></button>
    </form>
    ${notice(t('login.no_real_data'))}`;
}

function consentPage() {
  const disclosure = ['controller', 'purpose', 'collection', 'recipients', 'retention', 'rights', 'transfer', 'cndp'];
  return `${notice('<strong>' + t('badge.sample_text') + '</strong>')}
    ${details(c('disclosure'), list(disclosure.map(key => h(c(key)))) +
      '<p>' + badge(t('badge.demo_data')) + ' ' + h(local(DEMO.customer.name)) +
      ' · ' + ltr(DEMO.customer.phone) + '</p>')}
    ${DEMO.consent.items.map(({ id, if_declined }) => `<label class="card check-row">
      <input type="checkbox" data-consent="${id}" ${state.consent[id] ? 'checked' : ''}>
      <span><strong>${t('consent.item.' + (consentLabels[id] || id))}</strong>
      <small>${h(local(if_declined))}</small></span></label>`).join('')}
    ${details(c('talk'), '<p>' + h(c('talkCopy')) + '</p>')}
    ${state.consentRecord ? `<p id="consent-stamp">${h(c('recorded'))} ${ltr(displayedDate(new Date(state.consentRecord.timestamp), true))}
      · ${ltr(state.consentRecord.version)}</p>` : ''}`;
}

function choiceLabel(key) {
  if (Object.hasOwn(goalOptions, key)) return t('interview.q1.' + goalOptions[key]);
  if (['h2', 'h4', 'h8'].includes(key)) return measurement(+key.slice(1), 'h');
  if (key === '40k_80k') return ltr('40\u202f000–80\u202f000\u00a0MAD');
  if (key === 'under_40k') return h(c(key)) + ' ' + ltr('40\u202f000\u00a0MAD');
  if (key === 'above_80k') return h(c(key)) + ' ' + ltr('80\u202f000\u00a0MAD');
  return h(c(key));
}
function exitChoices(keys, action, value) {
  return `<div class="choices">${keys.map(key => button(t('common.' + key), action,
    {value: key, pressed: value === key})).join('')}</div>`;
}
function selectQuestion(label, name, keys, value) {
  return `<label class="field">${h(label)}<select data-answer-part="${name}">
    <option value="">${h(c('choose'))}</option>
    ${keys.map(key => `<option value="${key}" ${value === key ? 'selected' : ''}>${h(c(key))}</option>`).join('')}
    </select></label>`;
}
function questionAnswerControls(question, value) {
  if (question.id === 'q2') {
    return input(ltr('MAD'), 'answer', value?.monthly_bill_mad, {name: 'monthly_bill_mad', mode: 'decimal'});
  }
  if (question.id === 'q3') {
    return input(h(c('frequency')), 'answer', value?.frequency_per_month, {name: 'frequency_per_month', mode: 'numeric'}) +
      input(h(c('duration')), 'answer', value?.typical_duration_hours, {name: 'typical_duration_hours', mode: 'decimal'});
  }
  if (question.id === 'q7') {
    return selectQuestion(c('timing'), 'timing', ['within_3_months', 'later'], value?.timing) +
      selectQuestion(c('future'), 'future_expansion', ['maybe_ev_charger', 'no_expansion'], value?.future_expansion);
  }
  const multi = ['q4', 'q8'].includes(question.id);
  return `<div class="choices ${['q1', 'q6'].includes(question.id) ? 'stack' : ''}">
    ${question.options.filter(key => key !== 'unknown').map(key => button(choiceLabel(key),
      multi ? 'multi-answer' : 'answer', {value: key, pressed: multi ? value?.includes(key) ?? false : value === key})).join('')}
    </div>`;
}

function summary() {
  const answers = state.answers;
  const pending = t('common.pending');
  const numberOrPending = (value, unit) => validNumber(value) ? measurement(Number(String(value).replace(',', '.')), unit,
    String(value).split(/[.,]/)[1]?.length > 0 ? Math.min(8, String(value).split(/[.,]/)[1].length) : 0) : pending;
  const pick = value => value ? choiceLabel(value) : pending;
  const many = values => values?.length ? values.map(choiceLabel).join(state.lang === 'ar' ? '، ' : ', ') : pending;
  const rows = [
    ['goal', pick(answers.q1?.value)],
    ['monthly', numberOrPending(answers.q2?.value?.monthly_bill_mad, 'MAD')],
    ['outages', answers.q3?.value ? `${h(c('frequency'))} ${numberOrPending(answers.q3.value.frequency_per_month, '')}
      · ${numberOrPending(answers.q3.value.typical_duration_hours, 'h')}` : pending],
    ['devices', many(answers.q4?.value)],
    ['backup', pick(answers.q5?.value)],
    ['budget', pick(answers.q6?.value)],
    ['plans', answers.q7?.value ? [pick(answers.q7.value.timing), pick(answers.q7.value.future_expansion)].join(' · ') : pending],
    ['constraints', many(answers.q8?.value)]
  ];
  return `<div class="card"><h2>${t('interview.summary')}</h2><p>${badge(t('badge.demo_data'))}</p><p>${rows.map(([label, value]) =>
    `<strong>${h(c(label))}</strong> ${value}`).join(state.lang === 'zh' ? '；' : state.lang === 'ar' ? '؛ ' : ' · ')}.</p></div>`;
}

function interviewPage() {
  const question = DEMO.interview.questions[state.question];
  if (!question) return summary() + `<div class="choices">${DEMO.interview.questions.map((q, index) =>
    button(h(c('question')) + ' ' + ltr(index + 1), 'question', {value: index})).join('')}</div>`;
  const answer = state.answers[question.id];
  return `<div class="card"><p class="muted">${h(c('question'))} ${ltr((state.question + 1) + ' / 8')}</p>
    <h2>${t('interview.' + question.id).replace('(MAD)', ltr('(MAD)'))}</h2>
    <p class="muted"><strong>${h(t('interview.why'))}</strong> · ${h(c('why' + (state.question + 1)))}</p>
    ${['q2', 'q6'].includes(question.id) ? badge(t('badge.demo_data')) : ''}
    ${questionAnswerControls(question, answer?.value)}
    ${exitChoices(DEMO.interview.exit_options, 'exit-answer', answer?.exit)}
    </div>
    ${state.question === 0 ? button(h(c('sampleAnswers')), 'sample-answers') : ''}`;
}

function surveyStatus(entry) {
  if (!entry) return c('unshot');
  if (entry.kind === 'sample') return c('sampleUsed');
  if (entry.kind === 'photo') return c('photographed');
  return entry.kind === 'needs_engineer' ? c('sentEngineer') : t('common.' + entry.kind);
}
function surveyPage() {
  const steps = DEMO.survey.steps;
  const step = steps[state.surveyIndex];
  const entry = state.photos[step.id];
  const example = sampleImage(step.sample_image);
  const canCapture = Boolean(state.consent.photos);
  const currentImage = entry?.kind === 'photo' ? entry.src : example;
  const missing = steps.some(item => item.required && !['photo','sample'].includes(state.photos[item.id]?.kind));
  return `${!canCapture ? notice(t('consent.warn.photos')) : ''}
    <p class="muted">${h(local(DEMO.survey.safety_note))} ${h(local(DEMO.survey.privacy_note))}</p>
    <div class="survey-list">${steps.map((item, index) => button(
      `<img src="${sampleImage(item.sample_image)}" alt=""><span>${t('survey.' + item.id)}<br>
      <span class="muted">${h(c(item.required ? 'required' : 'optional'))} · ${h(surveyStatus(state.photos[item.id]))}</span></span>`,
      'survey-select', {value: index, pressed: index === state.surveyIndex})).join('')}</div>
    <section class="card">
      <h2>${t('survey.' + step.id)}</h2>
      <p>${h(c('shot' + (state.surveyIndex + 1)))}</p>
      ${preview(currentImage, entry?.kind === 'photo' ? c('photographed') : c('how'))}
      <p class="muted">${h(!entry || !['sample','photo'].includes(entry.kind) ? c('how') : surveyStatus(entry))}</p>
      <div class="actions ${canCapture ? '' : 'stack'}">${canCapture ? picker(entry?.kind === 'photo' ? t('survey.retake') : t('survey.take'), step.id, true) : ''}
      ${button(t('survey.use_sample'), 'sample-photo')}
      ${entry && ['photo','sample'].includes(entry.kind) ? button(h(c('remove')), 'remove-photo') : ''}</div>
      ${canCapture ? `<p class="muted">${h(c('photoLocal'))} ${h(c('fallback'))}</p>` :
        input(h(c('manual')), 'survey-note', state.surveyNotes[step.id], {direction: 'auto'})}
      ${exitChoices([...DEMO.survey.exit_options, 'ask_later'], 'survey-exit', entry?.kind)}
      ${entry && !['sample','photo'].includes(entry.kind) ? `<p><strong>${h(surveyStatus(entry))} · ${t('common.pending')}</strong></p>` : ''}
      ${fileError ? `<p class="error" role="alert">${h(c('fileError'))}</p>` : ''}
    </section>
    ${missing ? notice(h(c('missingSurvey'))) : ''}`;
}

function originalBillValue(field) {
  if (field.type === 'decimal') return field.preset_value.toFixed(2);
  return String(field.preset_value);
}
function billValues() {
  return Object.fromEntries(DEMO.bill.fields.map(field => [field.id, state.billEdits[field.id] ?? originalBillValue(field)]));
}
function readableBillValue(field, original) {
  if (field.type === 'enum') return h(c(original));
  if (field.id === 'supplier') return h(c('supplier'));
  if (field.type === 'decimal') return money(Number(original));
  return ltr(original + (field.unit ? '\u00a0' + field.unit : ''));
}
function billRow(field, values) {
  const { id, type, unit, confidence_demo } = field;
  const label = t('bill.f.' + billLabels[id]).replace(/ \([^)]*\)$/, '') + (unit ? ' ' + ltr(unit) : '');
  const selected = values[id];
  const control = type === 'enum' ? `<label class="field">${label}<select data-bill="${id}">${['single_phase','three_phase'].map(
    key => `<option value="${key}" ${selected === key ? 'selected' : ''}>${h(c(key))}</option>`).join('')}</select></label>` :
    `<label class="field">${label}<input data-bill="${id}" type="text" value="${h(
      id === 'supplier' && !Object.hasOwn(state.billEdits, id) ? c('supplier') : selected
    )}" dir="${id === 'supplier' ? 'auto' : 'ltr'}" autocomplete="off" spellcheck="false" maxlength="150"
      ${['decimal','number'].includes(type) ? 'inputmode="decimal"' : ''}
      ${type === 'date' ? 'placeholder="YYYY-MM-DD"' : ''} aria-describedby="bill-error-${id}"></label>`;
  return `<div class="bill-row">${control}
    <p class="error" id="bill-error-${id}" role="alert"></p>
    <div class="field-meta">${h(c('confidence'))} ${ltr(confidence_demo.toFixed(2))}
      · <strong id="bill-status-${id}"></strong>
      ${type === 'enum' ? ' · <strong>' + t('bill.check') + '</strong>' : ''}</div>
    <div id="bill-original-${id}" hidden>${t('bill.original')} · ${readableBillValue(field, originalBillValue(field))}</div></div>`;
}
function billPage() {
  const values = billValues();
  const canUpload = Boolean(state.consent.bills);
  return `${canUpload ? '' : notice(t('consent.warn.bills')) + input(h(c('oralEnergy')) + ' ' + ltr('kWh'),
    'oral-energy', state.oralEnergy, {mode: 'decimal'})}
    <p>${h(c('sameBill'))} ${h(c('photoLocal'))}</p>
    <div class="actions ${canUpload ? '' : 'stack'}">${button(t('bill.use_sample'), 'sample-bill')}
      ${canUpload ? picker(t('bill.upload'), 'bill') : ''}</div>
    ${fileError ? `<p class="error" role="alert">${h(c('fileError'))}</p>` : ''}
    ${state.billPhoto ? `
      ${preview(state.billPhoto.kind === 'sample' ? sampleImage(DEMO.bill.sample_image) : state.billPhoto.src, t('bill.title'))}
      <section class="card"><h2>${t('bill.result')}</h2>
        ${notice(badge(t('badge.demo_data')) + '<p>' + t('badge.mock_ocr') + '</p>')}
        ${DEMO.bill.fields.map(field => billRow(field, values)).join('')}
        <div class="actions stack">${button(t('bill.confirm'), 'confirm-bill', {primary: true})}
        ${button(t('bill.restore'), 'restore-bill')}</div>
      </section>` : ''}`;
}
function refreshBillFields() {
  if (state.step !== 4 || !state.billPhoto) return;
  const errors = billErrors(billValues());
  for (const { id } of DEMO.bill.fields) {
    const edited = Object.hasOwn(state.billEdits, id);
    document.getElementById('bill-error-' + id).textContent = errors[id] ? c(errors[id]) : '';
    document.querySelector(`[data-bill="${id}"]`).setAttribute('aria-invalid', Boolean(errors[id]));
    document.getElementById('bill-status-' + id).textContent = t('bill.status.' +
      (state.billConfirmed ? 'confirmed' : edited ? 'edited' : 'pending'));
    document.getElementById('bill-original-' + id).hidden = !edited;
  }
}
function exampleNotice() {
  return notice(badge(t('badge.demo_data')) + '<p>' + t('badge.example_price') + '</p>');
}
function definitionList(rows) {
  return `<dl>${rows.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
}
function technicalCopy(copy) {
  return h(copy).replace(/\b11 (?:kW|كيلوواط)/g, ltr('11\u00a0kW'));
}
function proposalPage() {
  const selected = DEMO.proposal.options.find(option => option.id === state.option);
  const measures = [
    ['pv', measurement(selected.pv_kwp, 'kWp', 1)],
    ['battery', measurement(selected.battery_kwh, 'kWh', selected.battery_kwh ? 1 : 0)],
    ['generation', measurement(selected.annual_generation_kwh, 'kWh')],
    ['saving', money(selected.estimated_annual_saving_mad)],
    ['backup', measurement(selected.backup_hours_estimate, 'h', selected.backup_hours_estimate ? 1 : 0)]
  ];
  return `${exampleNotice()}<p><strong>${h(local(DEMO.proposal.status_label))}</strong></p>
    ${state.billConfirmed ? '' : notice(h(c('billUnconfirmed')))}
    ${summary()}
    <div class="choices stack">${DEMO.proposal.options.map(option => button(h(local(option.name)).replace(/\b[123]\b/g, match => ltr(match)),
      'option', {value: option.id, pressed: selected.id === option.id})).join('')}</div>
    <section class="card option-metrics">
      ${badge(t('badge.demo_data'))}
      ${definitionList(measures.map(([key, val]) => [t('proposal.' + key).replace(/ \([^)]*\)$/, ''), val]))}
      <p>${h(c('notComputed'))}</p>
    </section>
    ${details(t('proposal.assumptions'), list(DEMO.proposal.assumptions.map(value => technicalCopy(local(value)))))}
    ${details(t('proposal.limits'), list(DEMO.proposal.premises_limitations.map(value => technicalCopy(local(value)))))}`;
}
function quoteItem(row) {
  const text = h(local(row.item));
  return text.replace(/5[.,]0 (?:kWp|kWc|كيلوواط ذروة)/g, measurement(5, 'kWp', 1))
    .replace(/10 (?:kWh|كيلوواط ساعة)/g, measurement(10, 'kWh'));
}
function quotePage() {
  const quote = DEMO.quote;
  const headings = ['item','qty','unit_price','amount'].map(key => `<th scope="col">${t('quote.' + key).replace(/ \([^)]*\)$/, '')}
    ${['unit_price','amount'].includes(key) ? '<br>' + ltr('MAD') : ''}</th>`).join('');
  const rows = quote.lines.map(row => `<tr><td>${quoteItem(row)}</td>
    <td>${ltr(row.qty)}${row.unit === 'lot' ? ' ' + h(c('lot')) : ''}</td>
    <td>${ltr(number(row.unit_price_mad, 2))}</td><td>${ltr(number(row.amount_mad, 2))}</td></tr>`).join('');
  return `${exampleNotice()}<p><strong>${h(local(quote.quote_status))}</strong></p>
    ${quote.for_option === state.option ? '' : notice(t('quote.only_opt2'))}
    <div class="card">${definitionList([
      [t('quote.no'), ltr(quote.quote_no)],
      [t('quote.date'), ltr(displayedDate(new Date(quote.issue_date_demo + 'T12:00:00Z')))],
      [t('quote.valid'), ltr(quote.valid_days_placeholder) + ' ' + h(c('placeholderDays'))]
    ])}</div>
    <table class="quote-table"><thead><tr>${headings}</tr></thead><tbody>${rows}
      <tr><td colspan="3">${h(local(quote.tax_line.label))}</td><td>${h(c('unconfirmed'))}</td></tr></tbody></table>
    <div class="card total">${badge(t('badge.demo_data'))}<strong>${t('quote.total')}</strong>${money(quotationTotal)}</div>
    <p>${h(local(quote.not_sent_note))}</p>`;
}

function sync(top = false) {
  save();
  render(top);
  refreshBillFields();
}

function changeLanguage(lang) {
  if (lang === state.lang || !Object.hasOwn(languages, lang)) return;
  const opened = [...app.querySelectorAll('details')].map(item => item.open);
  const active = document.activeElement;
  state.lang = lang;
  sync();
  app.querySelectorAll('details').forEach((item, index) => { item.open = opened[index]; });
  if (active?.id === 'language') document.getElementById('language').focus();
  if (active?.dataset.action === 'lang') app.querySelector(`[data-action=lang][data-value=${lang}]`).focus();
}

function navigate(direction) {
  const now = performance.now();
  if (now - lastNav < 360) return;
  lastNav = now;
  fileVersion++;
  fileError = false;
  if (state.step === 0) {
    const account = DEMO.demo_account;
    loginError = login.username !== account.username || login.password !== account.password;
    if (loginError) {
      document.getElementById('login-error').textContent = t('login.error');
      return;
    }
    login.username = login.password = '';
  }
  if (state.step === 1 && direction > 0) {
    state.consentRecord = {
      choices: Object.fromEntries(DEMO.consent.items.map(({id}) => [id, Boolean(state.consent[id])])),
      lang: state.lang, version: DEMO.consent.text_version,
      timestamp: casablancaTimestamp(new Date()), timezone: DEMO.timezone
    };
    if (!state.consent.photos) {
      for (const [id, entry] of Object.entries(state.photos)) {
        if (entry.kind === 'photo') delete state.photos[id];
      }
    }
    if (!state.consent.bills && state.billPhoto?.kind === 'photo') {
      state.billPhoto = null;
      state.billConfirmed = false;
    }
  }
  if (state.step === 2 && state.question + direction >= 0 && state.question + direction <= 8) {
    state.question += direction;
  } else {
    state.step = Math.max(0, Math.min(6, state.step + direction));
  }
  sync(true);
}

function setAnswer(value) {
  const id = DEMO.interview.questions[state.question].id;
  state.answers[id] = value;
}
function answerPart(name, value) {
  const { id } = DEMO.interview.questions[state.question];
  setAnswer({value: { ...state.answers[id]?.value, [name]: value }});
  app.querySelectorAll('[data-action="exit-answer"]').forEach(item => item.setAttribute('aria-pressed', 'false'));
  save();
}

function surveyId() {
  return DEMO.survey.steps[state.surveyIndex].id;
}
const actions = {
  lang: changeLanguage,
  next: () => navigate(1),
  back: () => navigate(-1),
  question(value) {
    state.question = Number(value);
    sync(true);
  },
  answer(value) {
    setAnswer({value});
    sync();
  },
  'multi-answer'(value) {
    const id = DEMO.interview.questions[state.question].id;
    const previous = state.answers[id]?.value || [];
    const next = previous.includes(value) ? previous.filter(key => key !== value) :
      value === 'none' ? [value] : [...previous.filter(key => key !== 'none'), value];
    setAnswer({value: next});
    sync();
  },
  'exit-answer'(exit) {
    const id = DEMO.interview.questions[state.question].id;
    setAnswer(state.answers[id]?.exit === exit ? {} : {exit});
    sync();
  },
  'sample-answers'() {
    for (const { id, sample_answer } of DEMO.interview.questions) {
      if (!Object.hasOwn(state.answers, id)) state.answers[id] = {value: sample_answer};
    }
    sync();
  },
  'survey-select'(value) {
    state.surveyIndex = Number(value);
    fileError = false;
    sync();
    document.querySelector('.survey-list + section').scrollIntoView({block: 'start'});
  },
  'sample-photo'() {
    fileVersion++;
    fileError = false;
    state.photos[surveyId()] = {kind: 'sample'};
    sync();
  },
  'remove-photo'() {
    fileVersion++;
    delete state.photos[surveyId()];
    sync();
  },
  'survey-exit'(value) {
    fileVersion++;
    state.photos[surveyId()] = {kind: value};
    sync();
  },
  'sample-bill'() {
    fileVersion++;
    fileError = false;
    state.billPhoto = {kind: 'sample'};
    sync();
  },
  'confirm-bill'() {
    const errors = Object.keys(billErrors(billValues()));
    if (errors.length) {
      document.querySelector(`[data-bill="${errors[0]}"]`).focus();
      return;
    }
    state.billConfirmed = true;
    save();
    refreshBillFields();
  },
  'restore-bill'() {
    state.billEdits = {};
    state.billConfirmed = false;
    sync();
  },
  option(value) {
    state.option = value;
    sync();
  },
  restart() {
    if (!window.confirm(c('restartAsk'))) return;
    fileVersion++;
    fileError = false;
    loginError = false;
    state = initialState();
    try {
      localStorage.removeItem(STORAGE_KEY);
      storageFailed = false;
    } catch {
      storageFailed = true;
    }
    render(true);
  }
};

async function compressedPhoto(file) {
  if (file.size > 20 * 1024 * 1024) throw new Error('Image too large');
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 960 / Math.max(image.naturalWidth, image.naturalHeight));
    const context = canvas.getContext('2d', {alpha: false});
    for (const factor of [1, 0.65, 0.42]) {
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale * factor));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale * factor));
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const result = canvas.toDataURL('image/jpeg', 0.72);
      if (result.startsWith('data:image/jpeg;') && result.length <= 300_000) return result;
    }
    throw new Error('Compressed image too large');
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function handleFile(target) {
  const file = target.files?.[0];
  if (!file) return;
  const version = ++fileVersion;
  const key = target.dataset.file;
  const prior = key === 'bill' ? state.billPhoto : state.photos[key];
  try {
    const src = await compressedPhoto(file);
    if (version !== fileVersion) return;
    const entry = {kind: 'photo', src};
    if (key === 'bill') state.billPhoto = entry;
    else state.photos[key] = entry;
    if (!save()) {
      if (key === 'bill') state.billPhoto = prior;
      else if (prior) state.photos[key] = prior;
      else delete state.photos[key];
      throw new Error('Image storage full');
    }
    fileError = false;
  } catch {
    if (version !== fileVersion) return;
    fileError = true;
  }
  render();
  refreshBillFields();
}

app.addEventListener('click', event => {
  const control = event.target.closest('button[data-action]');
  if (control) actions[control.dataset.action](control.dataset.value);
});
app.addEventListener('submit', event => {
  event.preventDefault();
  if (state.step === 0) navigate(1);
});
app.addEventListener('change', event => {
  const target = event.target;
  if (target.id === 'language') changeLanguage(target.value);
  if (target.dataset.consent) {
    state.consent[target.dataset.consent] = target.checked;
    state.consentRecord = null;
    save();
    const stamp = document.getElementById('consent-stamp');
    if (stamp) stamp.hidden = true;
  }
  if (target.dataset.answerPart) answerPart(target.dataset.answerPart, target.value);
  if (target.dataset.file) handleFile(target);
});
app.addEventListener('input', event => {
  const target = event.target;
  const {model, name, bill} = target.dataset;
  if (bill) {
    state.billEdits[bill] = target.value;
    state.billConfirmed = false;
    save();
    refreshBillFields();
  }
  if (model === 'login') login[name] = target.value;
  if (model === 'answer') answerPart(name, target.value);
  if (model === 'survey-note') {
    state.surveyNotes[surveyId()] = target.value;
    save();
  }
  if (model === 'oral-energy') {
    state.oralEnergy = target.value;
    save();
  }
});
for (const event of ['online', 'offline']) {
  window.addEventListener(event, () => {
    const element = document.getElementById('network');
    if (element) element.outerHTML = networkMarkup();
  });
}
render();
refreshBillFields();
