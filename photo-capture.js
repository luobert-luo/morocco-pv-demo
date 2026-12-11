'use strict';

const PHOTO_LONG_EDGE = 1600;
let camera = null;
let fallbackPhotoTarget = '';

function photoControls(key, allowed) {
  const sampleAction = key === 'bill' ? 'sample-bill' : 'sample-photo';
  const sampleLabel = t(key === 'bill' ? 'bill.use_sample' : 'survey.use_sample');
  return `<div class="photo-controls">
    <div class="actions">
      ${allowed ? button(h(sensorText('camera')), 'open-camera', {value: key, primary: true}) +
        picker(sensorText('gallery'), key) :
        ['camera', 'gallery'].map(label => `<button type="button" disabled>${h(sensorText(label))}</button>`).join('')}
    </div>
    ${allowed ? `<p class="muted">${h(sensorText('photoHelp'))}</p>
      <div class="camera-fallback" ${fallbackPhotoTarget === key ? '' : 'hidden'}>
        <p class="sensor-message" role="status">${h(sensorText('cameraFallback'))}</p>
        ${picker(sensorText('native'), key, true)}
      </div>` : ''}
    <div class="actions">
      ${button(sampleLabel, sampleAction)}
      ${key !== 'bill' && ['photo', 'sample'].includes(state.photos[key]?.kind) ?
        button(h(c('remove')), 'remove-photo') : ''}
    </div>
    ${allowed ? `<label class="photo-stamp"><input type="checkbox" data-photo-stamp
      ${state.photoStamp ? 'checked' : ''}>
      <span>${h(sensorText('stamp'))}<small class="muted">${h(sensorText('stampHelp'))}</small></span>
    </label>` : ''}
    ${fileError ? `<p class="error" role="alert">${h(c('fileError'))}</p>` : ''}
  </div>`;
}

function photoAllowed(key) {
  return key === 'bill' ? state.step === 4 && state.consent.bills :
    state.step === 3 && key === surveyId() && state.consent.photos;
}

function photoAnnotation(timestamp) {
  const location = state.surveyLocation;
  const heading = orientationSession?.photoHeading;
  const gps = state.consent.location && location?.source === 'gps' &&
    timestamp >= location.timestamp && timestamp - location.timestamp <= 300000;
  const liveHeading = Number.isFinite(heading?.value) && timestamp >= heading.timestamp &&
    timestamp - heading.timestamp <= 30000;
  return [
    ...(gps ? [`GPS  ${location.lat.toFixed(5)}°, ${location.lon.toFixed(5)}°  ±${Math.round(location.accuracy)} m`] : []),
    ...(liveHeading ? [`▷  ${wrapHeading(Math.round(heading.value))}°`] : [])
  ];
}

function frameCanvas(source, width, height) {
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, PHOTO_LONG_EDGE / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  canvas.getContext('2d', {alpha: false}).drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function stampCanvas(context, width, height, lines) {
  if (!lines.length || width < 100 || height < 60) return;
  const font = Math.max(7, Math.min(27, width * 0.030, height / 9));
  const pad = font * 0.6;
  const lineHeight = font * 1.35;
  context.font = `600 ${font}px sans-serif`;
  context.direction = 'ltr';
  context.textBaseline = 'top';
  const box = Math.min(width - 2 * pad, Math.max(...lines.map(line => context.measureText(line).width)) + 2 * pad);
  const top = height - lineHeight * lines.length - pad * 2.5;
  context.fillStyle = '#112921e8';
  context.fillRect(pad, top, box, height - top - pad);
  context.fillStyle = '#ffffff';
  lines.forEach((line, index) => context.fillText(line, 2 * pad, top + pad + lineHeight * index, box - 2 * pad));
}

function encodedPhoto(frame) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', {alpha: false});
  for (const factor of [1, 0.75, 0.52, 0.35]) {
    canvas.width = Math.max(1, Math.round(frame.width * factor));
    canvas.height = Math.max(1, Math.round(frame.height * factor));
    context.drawImage(frame, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.76, 0.58]) {
      const result = canvas.toDataURL('image/jpeg', quality);
      if (result.startsWith('data:image/jpeg;') && result.length <= 300000) return result;
    }
  }
  throw new Error('Compressed image too large');
}

function storePhoto(key, src, annotation) {
  const previous = key === 'bill' ? state.billPhoto : state.photos[key];
  const previousConfirmation = state.billConfirmed;
  const entry = {kind: 'photo', src, annotation};
  if (key === 'bill') {
    state.billPhoto = entry;
    state.billConfirmed = false;
  } else state.photos[key] = entry;
  if (save()) return;
  if (key === 'bill') {
    state.billPhoto = previous;
    state.billConfirmed = previousConfirmation;
  } else if (previous) state.photos[key] = previous;
  else delete state.photos[key];
  throw new Error('Image storage full');
}

async function handleFile(inputControl) {
  const file = inputControl.files?.[0];
  const key = inputControl.dataset.file;
  if (!file || !photoAllowed(key)) return;
  const version = ++fileVersion;
  const annotation = state.photoStamp ? photoAnnotation(Date.now()) : [];
  let url;
  try {
    if (file.size > 20 * 1024 * 1024) throw new Error('Image too large');
    url = URL.createObjectURL(file);
    const image = new Image();
    image.src = url;
    await image.decode();
    if (version !== fileVersion || !photoAllowed(key)) return;
    const frame = frameCanvas(image, image.naturalWidth, image.naturalHeight);
    storePhoto(key, encodedPhoto(frame), annotation);
    fileError = false;
    fallbackPhotoTarget = '';
  } catch {
    if (version !== fileVersion || !photoAllowed(key)) return;
    fileError = true;
  } finally {
    if (url) URL.revokeObjectURL(url);
  }
  render();
  refreshBillFields();
}

function closeCamera() {
  const session = camera;
  if (!session) return;
  camera = null;
  clearTimeout(session.timer);
  const video = session.dialog.querySelector('video');
  if (session.frameCallback !== undefined) video.cancelVideoFrameCallback?.(session.frameCallback);
  session.stream?.getTracks().forEach(track => track.stop());
  video.srcObject = null;
  session.dialog.close();
  session.dialog.remove();
  if (session.opener?.isConnected && !document.hidden) session.opener.focus({preventScroll: true});
}

function cameraFallback(key) {
  closeCamera();
  fallbackPhotoTarget = key;
  const nativeInput = document.querySelector(`[data-file="${key}"][capture]`);
  if (!nativeInput) return;
  nativeInput.closest('.camera-fallback').hidden = false;
  // Some browsers require a fresh tap after waiting for a permission prompt.
  if (navigator.userActivation?.isActive) nativeInput.click();
  else nativeInput.focus();
}

function changeCameraView(stage) {
  const dialog = camera.dialog;
  dialog.dataset.stage = stage;
  for (const element of dialog.querySelectorAll('[data-camera-stage]')) {
    element.hidden = element.dataset.cameraStage !== stage;
  }
}

async function showLiveFrame(session) {
  const video = session.dialog.querySelector('video');
  await video.play();
  if (camera !== session) return;
  const ready = () => {
    if (camera !== session) return;
    session.frameCallback = undefined;
    clearTimeout(session.timer);
    changeCameraView('live');
    session.dialog.querySelector('[data-camera="shoot"]').focus();
  };
  if (video.requestVideoFrameCallback) session.frameCallback = video.requestVideoFrameCallback(ready);
  else requestAnimationFrame(ready);
}

async function openCamera(key) {
  if (!photoAllowed(key)) return;
  closeCamera();
  fileVersion++;
  fallbackPhotoTarget = '';
  const fallback = document.querySelector('.camera-fallback');
  if (fallback) fallback.hidden = true;
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia ||
      typeof window.HTMLDialogElement?.prototype.showModal !== 'function') return cameraFallback(key);
  const opener = document.activeElement;
  const dialog = document.createElement('dialog');
  dialog.className = 'camera-dialog';
  dialog.setAttribute('aria-labelledby', 'camera-title');
  const guideCopy = key === 'bill' ? sensorText('billGuide') : c('shot' + (state.surveyIndex + 1));
  dialog.innerHTML = `<div class="camera-shell">
    <header class="camera-header"><h2 id="camera-title">${h(sensorText('cameraPreview'))}</h2>
      <button type="button" data-camera="cancel">${h(sensorText('cancel'))}</button></header>
    <div class="camera-frame" data-guide="${key}">
      <video autoplay muted playsinline></video>
      <div class="viewfinder" aria-hidden="true" data-camera-stage="live" hidden>
        <i></i><i></i><i></i><i></i><span></span>
      </div>
      <p class="camera-opening" data-camera-stage="opening" role="status">${h(sensorText('opening'))}</p>
      <div class="camera-review" data-camera-stage="review" hidden></div>
    </div>
    <div class="camera-footer">
      <div data-camera-stage="live" hidden><p>${h(guideCopy)}</p>
        <button type="button" data-camera="shoot" class="shutter">${h(sensorText('camera'))}</button></div>
      <div data-camera-stage="review" hidden>
        <label class="photo-stamp"><input type="checkbox" data-camera-stamp ${state.photoStamp ? 'checked' : ''}>
          <span>${h(sensorText('stamp'))}</span></label>
        <p class="camera-stamp-status" hidden>${h(sensorText('stampEmpty'))}</p>
        <div class="actions"><button type="button" data-camera="retake">${h(sensorText('retake'))}</button>
          <button class="primary" type="button" data-camera="confirm">${h(sensorText('confirm'))}</button></div>
      </div>
    </div></div>`;
  const session = {dialog, key, opener, stamp: state.photoStamp};
  camera = session;
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeCamera();
  });
  dialog.addEventListener('click', cameraClick);
  dialog.addEventListener('change', event => {
    if (!event.target.hasAttribute('data-camera-stamp')) return;
    session.stamp = event.target.checked;
    updateReview();
  });
  document.body.append(dialog);
  dialog.showModal();
  changeCameraView('opening');
  session.timer = setTimeout(() => {
    if (camera === session) cameraFallback(key);
  }, 15000);
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {facingMode: {ideal: 'environment'}, width: {ideal: 1600}, height: {ideal: 1200}}, audio: false
    });
    if (camera !== session) {
      stream.getTracks().forEach(track => track.stop());
      return;
    }
    session.stream = stream;
    for (const track of stream.getVideoTracks()) {
      track.addEventListener('ended', () => {
        if (camera === session && !session.frame) cameraFallback(key);
      });
    }
    const video = dialog.querySelector('video');
    video.srcObject = stream;
    await showLiveFrame(session);
  } catch {
    if (camera === session) cameraFallback(key);
  }
}

function updateReview() {
  const {dialog, frame, annotation, stamp} = camera;
  const canvas = frameCanvas(frame, frame.width, frame.height);
  if (stamp) stampCanvas(canvas.getContext('2d'), canvas.width, canvas.height, annotation);
  dialog.querySelector('.camera-review').replaceChildren(canvas);
  dialog.querySelector('.camera-stamp-status').hidden = !stamp || annotation.length > 0;
}

function cameraClick(event) {
  const action = event.target.closest('[data-camera]')?.dataset.camera;
  if (!action || !camera) return;
  const {dialog, key} = camera;
  const video = dialog.querySelector('video');
  if (action === 'cancel') return closeCamera();
  if (action === 'shoot') {
    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || !video.videoWidth || !video.videoHeight) return;
    try {
      camera.annotation = photoAnnotation(Date.now());
      camera.frame = frameCanvas(video, video.videoWidth, video.videoHeight);
      video.pause();
      changeCameraView('review');
      updateReview();
      dialog.querySelector('[data-camera="confirm"]').focus();
    } catch {
      cameraFallback(key);
    }
  }
  if (action === 'retake') {
    camera.frame = null;
    if (!camera.stream?.active) return cameraFallback(key);
    const session = camera;
    changeCameraView('opening');
    session.timer = setTimeout(() => {
      if (camera === session) cameraFallback(key);
    }, 15000);
    showLiveFrame(session).catch(() => {
      if (camera === session) cameraFallback(key);
    });
  }
  if (action === 'confirm') {
    if (!photoAllowed(key) || !camera.frame) return closeCamera();
    const previousStamp = state.photoStamp;
    try {
      state.photoStamp = camera.stamp;
      storePhoto(key, encodedPhoto(camera.frame), camera.stamp ? camera.annotation : []);
      fileError = false;
    } catch {
      state.photoStamp = previousStamp;
      fileError = true;
    }
    closeCamera();
    render();
    refreshBillFields();
  }
}

window.addEventListener('pagehide', closeCamera);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) closeCamera();
});
