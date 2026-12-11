'use strict';

let locationRequest = 0;
let locationStatus = '';
let manualLocationOpen = false;
let orientationSession = null;
let orientationStatus = '';

function sensorButton(key, action, primary = false) {
  return button(h(sensorText(key)), action, {primary});
}

function sensorInput(key, model, value, name = '', mode = 'decimal') {
  return input(h(sensorText(key)), model, value, {name, mode});
}

function locationPanel() {
  const location = state.surveyLocation;
  const coordinates = location?.source && definitionList([
    [sensorText('latitude'), ltr(location.lat.toFixed(6) + '°')],
    [sensorText('longitude'), ltr(location.lon.toFixed(6) + '°')],
    [sensorText('accuracy'), location.accuracy === null ? h(sensorText('manual')) :
      measurement(location.accuracy, 'm', 1)],
    [sensorText('time'), ltr(displayedDate(new Date(location.timestamp), true))]
  ]);
  return `<section class="card sensor-panel" id="survey-location">
    <h2>${h(sensorText('location'))}</h2>
    <p class="sensor-privacy">${h(sensorText('localOnly'))}</p>
    <p class="muted">${h(sensorText(state.consent.location ? 'locationHelp' : 'geoConsent'))}</p>
    <p id="location-status" class="sensor-message" role="status">${h(
      locationStatus ? sensorText(locationStatus) : location?.skipped ? sensorText('skipped') : ''
    )}</p>
    ${coordinates || ''}
    ${location?.accuracy > 50 ? `<p class="sensor-message">${h(sensorText('geoWeak'))}</p>` : ''}
    ${state.consent.location ? `<div class="actions">
      ${sensorButton('getLocation', 'get-location', true)}
      ${sensorButton('manualLocation', 'manual-location')}
      ${sensorButton('skip', 'skip-location')}
    </div>
    <div id="manual-location" ${manualLocationOpen ? '' : 'hidden'}>
      <div class="coordinate-fields">
      ${sensorInput('latitude', 'location-draft', location?.lat, 'lat')}
      ${sensorInput('longitude', 'location-draft', location?.lon, 'lon')}
      </div>
      ${sensorButton('saveLocation', 'save-location')}
    </div>` : input(h(sensorText('municipality')), 'municipality', state.surveyMunicipality, {direction: 'auto'}) +
      sensorButton('skip', 'skip-location')}
  </section>`;
}

function updateLocationStatus(key) {
  locationStatus = key;
  const output = document.querySelector('#location-status');
  if (output) output.textContent = sensorText(key);
}

function recordLocation() {
  if (!state.consent.location) return;
  const request = ++locationRequest;
  if (!window.isSecureContext || !navigator.geolocation) return updateLocationStatus('geoUnsupported');
  updateLocationStatus('geoWaiting');
  const failure = ({code} = {}) => {
    if (request !== locationRequest) return;
    updateLocationStatus(({1: 'geoDenied', 2: 'geoUnavailable', 3: 'geoTimeout'})[code] || 'geoUnavailable');
  };
  try {
    navigator.geolocation.getCurrentPosition(({coords, timestamp}) => {
      if (request !== locationRequest) return;
      state.surveyLocation = {
        lat: coords.latitude, lon: coords.longitude, accuracy: coords.accuracy,
        timestamp, source: 'gps'
      };
      locationStatus = '';
      manualLocationOpen = false;
      save();
      const panel = document.getElementById('survey-location');
      const restoreFocus = document.activeElement?.dataset.action === 'get-location';
      if (panel) panel.outerHTML = locationPanel();
      if (restoreFocus) document.querySelector('[data-action="get-location"]')?.focus({preventScroll: true});
    }, failure, {enableHighAccuracy: true, maximumAge: 0, timeout: 10000});
  } catch {
    failure();
  }
}

function openManualLocation() {
  locationRequest++;
  if (locationStatus === 'geoWaiting') {
    locationStatus = '';
    document.querySelector('#location-status').textContent = '';
  }
  manualLocationOpen = true;
  document.querySelector('#manual-location').hidden = false;
  document.querySelector('[data-model="location-draft"][data-name="lat"]').focus();
}

function recordManualLocation() {
  if (!state.consent.location) return;
  const value = name => document.querySelector(`[data-model="location-draft"][data-name="${name}"]`).value;
  const lat = coordinate(value('lat'), 90);
  const lon = coordinate(value('lon'), 180);
  if (lat === null || lon === null) return updateLocationStatus('geoRange');
  locationRequest++;
  state.surveyLocation = {lat, lon, accuracy: null, timestamp: Date.now(), source: 'manual'};
  manualLocationOpen = false;
  locationStatus = '';
  sync();
}

function skipLocation() {
  locationRequest++;
  locationStatus = '';
  manualLocationOpen = false;
  state.surveyLocation = {skipped: true};
  state.surveyMunicipality = '';
  sync();
}

function clearPreciseLocation() {
  state.surveyLocation = null;
  for (const photo of [...Object.values(state.photos), state.billPhoto]) {
    if (photo?.annotation) photo.annotation = photo.annotation.filter(line => !line.startsWith('GPS'));
  }
}

function headingDescription(heading) {
  const degrees = wrapHeading(Math.round(heading));
  const [base, toward, difference] = bearing(degrees);
  const direction = difference ? sensorText('bearing')
    .replace('{a}', sensorText(base)).replace('{b}', sensorText(toward)).replace('{d}', difference)
    : sensorText(base);
  return `${ltr(degrees + '°')} <span>${h(direction)}</span>`;
}

function compassDial() {
  const ticks = Array.from({length: 36}, (_, i) =>
    `<path d="M64 14v${i % 3 ? 3 : 6}" transform="rotate(${i * 10} 64 64)"/>`).join('');
  const labels = [['north',64,32], ['east',99,68], ['south',64,104], ['west',29,68]];
  return `<svg class="sensor-dial" viewBox="0 0 128 128" aria-hidden="true">
    <circle cx="64" cy="64" r="57" fill="#f0f5ee" stroke="#a7bcb0"/>
    <g stroke="#6b8278">${ticks}</g>
    <g text-anchor="middle" fill="#23483d" font-size="10" font-weight="700">${labels.map(([key,x,y]) =>
      `<text x="${x}" y="${y}">${h(sensorText(key + 'Short'))}</text>`).join('')}</g>
    <g id="compass-needle" visibility="hidden">
      <path d="M64 34l8 34-8-5-8 5Z" fill="#a14023"/>
      <path d="M64 94l8-34-8 5-8-5Z" fill="#24594a"/>
    </g><circle cx="64" cy="64" r="4" fill="#23483d"/>
  </svg>`;
}

function tiltDial() {
  return `<svg class="sensor-dial" viewBox="0 0 128 128" aria-hidden="true">
    <circle cx="64" cy="64" r="57" fill="#f0f5ee" stroke="#a7bcb0"/>
    <path d="M25 93H105M34 93V23M34 43a50 50 0 0 1 50 50" fill="none" stroke="#91a89a" stroke-dasharray="3 3"/>
    <path id="tilt-line" d="M34 93h61" stroke="#a14023" stroke-width="4" stroke-linecap="round" visibility="hidden"/>
    <circle cx="34" cy="93" r="4" fill="#24594a"/>
    <text x="122" y="110" text-anchor="end" fill="#23483d" font-size="9">${h(sensorText('tiltFlat'))}</text>
    <text x="67" y="36" text-anchor="middle" fill="#23483d" font-size="9">${h(sensorText('tiltSurface'))}</text>
  </svg>`;
}

function measurementControl(key, value) {
  return `<div class="sensor-edit">
    ${sensorInput(key + 'Range', 'sensor-value', value, key)}
    <p class="error" id="${key}-error" role="alert"></p>
  </div>`;
}

function orientationPanels() {
  const roof = state.roofMeasurements;
  const samples = roof.headings;
  const average = circularMean(samples);
  return `<section class="card sensor-panel" id="roof-compass">
    <h2>${h(sensorText('compass'))}</h2>
    <p class="muted">${h(sensorText('headingHelp'))}</p>
    ${sensorButton('enable', 'enable-orientation', true)}
    <div class="sensor-live">${compassDial()}<div>
      <div class="sensor-reading" id="heading-reading"></div>
      <p class="muted" id="heading-reference" hidden>${h(sensorText('magnetic'))}</p>
      <p class="sensor-message" id="heading-status" role="status"></p>
    </div></div>
    <div class="actions">
      ${sensorButton('recordHeading', 'record-heading')}
      ${samples.length ? sensorButton('clearSamples', 'clear-headings') : ''}
    </div>
    ${samples.length ? `<div class="sensor-summary"><strong>${h(sensorText('samples'))} ${ltr(samples.length)}</strong>
      <p>${average === null ? h(sensorText('conflicting')) :
        h(sensorText('average')) + ' · ' + headingDescription(average)}</p></div>` : ''}
    ${measurementControl('heading', roof.heading)}
  </section>
  <section class="card sensor-panel" id="roof-tilt">
    <h2>${h(sensorText('tilt'))}</h2>
    <p class="muted">${h(sensorText('tiltHelp'))}</p>
    <div class="sensor-live">${tiltDial()}<div>
      <div class="sensor-reading" id="tilt-reading"></div>
      <p class="sensor-message" id="tilt-status" role="status"></p>
    </div></div>
    ${sensorButton('recordTilt', 'record-tilt')}
    ${measurementControl('tilt', roof.tilt)}
  </section>`;
}

function refreshOrientation() {
  if (!document.getElementById('heading-reading')) return;
  for (const key of ['heading', 'tilt']) {
    const reading = orientationSession?.[key]?.value;
    const hasReading = Number.isFinite(reading);
    document.getElementById(key + '-reading').innerHTML = hasReading ?
      (key === 'heading' ? headingDescription(reading) : ltr(reading.toFixed(1) + '°')) : '—';
    const status = document.getElementById(key + '-status');
    const message = hasReading ? '' : sensorText(orientationStatus ||
      (orientationSession ? (orientationSession.checked ? 'unsupported' : 'waiting') :
        ('DeviceOrientationEvent' in window && window.isSecureContext ? 'enable' : 'unsupported')));
    if (status.textContent !== message) status.textContent = message;
    document.querySelector(`[data-action="record-${key}"]`).disabled = !hasReading;
    const dial = document.getElementById(key === 'heading' ? 'compass-needle' : 'tilt-line');
    dial.setAttribute('visibility', hasReading ? 'visible' : 'hidden');
    if (hasReading) dial.setAttribute('transform', key === 'heading' ?
      `rotate(${reading} 64 64)` : `rotate(${-reading} 34 93)`);
  }
  document.getElementById('heading-reference').hidden = !Number.isFinite(orientationSession?.heading?.value);
  document.querySelector('[data-action="enable-orientation"]').disabled = orientationStatus === 'waiting' ||
    Boolean(orientationSession && !orientationSession.checked) ||
    !('DeviceOrientationEvent' in window && window.isSecureContext);
}

function stopOrientation() {
  if (orientationSession) {
    const {listener, timeout, frame} = orientationSession;
    if (listener) {
      window.removeEventListener('deviceorientation', listener);
      window.removeEventListener('deviceorientationabsolute', listener);
    }
    clearTimeout(timeout);
    cancelAnimationFrame(frame);
  }
  orientationSession = null;
  orientationStatus = '';
}

async function enableOrientation() {
  stopOrientation();
  const sensor = window.DeviceOrientationEvent;
  if (!sensor || !window.isSecureContext) {
    orientationStatus = 'unsupported';
    return refreshOrientation();
  }
  const session = {};
  orientationSession = session;
  orientationStatus = 'waiting';
  refreshOrientation();
  try {
    if (typeof sensor.requestPermission === 'function' && await sensor.requestPermission(true) !== 'granted') {
      throw new Error('Orientation permission denied');
    }
  } catch {
    if (orientationSession === session) {
      stopOrientation();
      orientationStatus = 'orientationDenied';
      refreshOrientation();
    }
    return;
  }
  if (orientationSession !== session) return;
  orientationStatus = '';
  session.listener = event => {
    const {heading, photoHeading, tilt} = orientationReading(event);
    const timestamp = Date.now();
    if (heading !== null || event.absolute || event.type === 'deviceorientationabsolute' ||
        Number.isFinite(event.webkitCompassHeading)) {
      session.heading = {value: heading, timestamp};
      session.photoHeading = {value: photoHeading, timestamp};
    }
    if (tilt !== null) session.tilt = {value: tilt, timestamp};
    if (!session.frame) session.frame = requestAnimationFrame(() => {
      session.frame = 0;
      refreshOrientation();
    });
  };
  window.addEventListener('deviceorientationabsolute', session.listener);
  window.addEventListener('deviceorientation', session.listener);
  session.timeout = setTimeout(() => {
    session.checked = true;
    refreshOrientation();
  }, 3500);
  refreshOrientation();
}

function recordHeading() {
  const reading = orientationSession?.heading?.value;
  if (!Number.isFinite(reading)) return;
  const roof = state.roofMeasurements;
  roof.headings = [...roof.headings, reading].slice(-20);
  roof.heading = circularMean(roof.headings);
  sync();
}

function clearHeadings() {
  state.roofMeasurements.headings = [];
  state.roofMeasurements.heading = null;
  sync();
}

function recordTilt() {
  const reading = orientationSession?.tilt?.value;
  if (!Number.isFinite(reading)) return;
  state.roofMeasurements.tilt = reading;
  sync();
}

function editRoofMeasurement(target) {
  const key = target.dataset.name;
  const value = target.value.trim() ? decimalValue(target.value, 0, key === 'heading' ? 359 : 90) : null;
  const invalid = Boolean(value === null && target.value.trim());
  target.setAttribute('aria-invalid', invalid);
  document.getElementById(key + '-error').textContent = invalid ? sensorText('rangeError') : '';
  if (!invalid) {
    state.roofMeasurements[key] = value;
    save();
  }
}

function resetSurveySensors() {
  stopOrientation();
  locationRequest++;
  locationStatus = '';
  manualLocationOpen = false;
}

window.addEventListener('pagehide', resetSurveySensors);
window.addEventListener('pageshow', () => refreshOrientation());
