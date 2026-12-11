'use strict';

const radians = Math.PI / 180;

function wrapHeading(angle) {
  return ((angle % 360) + 360) % 360;
}

function orientationReading(event) {
  const { alpha, beta, gamma, webkitCompassHeading, webkitCompassAccuracy } = event;
  const hasTilt = Number.isFinite(beta) && Number.isFinite(gamma);
  const forward = Number.isFinite(beta) ? Math.cos(beta * radians) : 1;
  const flipped = forward < 0 ? 180 : 0;
  const absolute = (event.absolute || event.type === 'deviceorientationabsolute') && Number.isFinite(alpha);
  const webkit = Number.isFinite(webkitCompassHeading) && webkitCompassHeading >= 0 && !(webkitCompassAccuracy < 0);
  let heading = null;
  if (Math.abs(forward) >= 0.15) {
    // Project the phone's physical top edge onto the horizontal plane.
    if (webkit) heading = wrapHeading(webkitCompassHeading);
    else if (absolute) heading = wrapHeading(-alpha + flipped);
  }
  const tilt = hasTilt ? Math.acos(Math.min(1, Math.abs(forward * Math.cos(gamma * radians)))) / radians : null;
  const yaw = absolute ? alpha : heading !== null ? flipped - heading : null;
  // The rear lens points along the negative Z axis, distinct from the top
  // edge used for roof bearings. A near-vertical lens has no stable azimuth.
  let photoHeading = null;
  if (hasTilt && yaw !== null) {
    const x = -Math.sin(gamma * radians);
    const y = Math.sin(beta * radians) * Math.cos(gamma * radians);
    if (Math.hypot(x, y) >= 0.25) {
      photoHeading = wrapHeading(Math.atan2(x, y) / radians - yaw);
    }
  }
  return {heading, photoHeading, tilt: tilt === null ? null : Math.round(tilt * 10) / 10};
}

function circularMean(samples) {
  if (!samples.length) return null;
  let north = 0;
  let east = 0;
  for (const value of samples) {
    north += Math.cos(value * radians);
    east += Math.sin(value * radians);
  }
  // Widely opposed readings provide no useful average direction.
  return Math.hypot(north, east) / samples.length < 0.25
    ? null : wrapHeading(Math.round(Math.atan2(east, north) / radians));
}

function decimalValue(value, min, max) {
  const normalized = String(value).trim().replace(/[٠-٩۰-۹]/g, digit =>
    String(digit.charCodeAt(0) & 15)).replace(/[٫,]/g, '.').replace('−', '-');
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(normalized)) return null;
  const number = Number(normalized);
  return number >= min && number <= max ? number : null;
}

function coordinate(value, limit) {
  return decimalValue(value, -limit, limit);
}

function bearing(heading) {
  const cardinals = ['north', 'east', 'south', 'west'];
  const nearest = Math.round(heading / 90);
  const difference = heading - nearest * 90;
  return [cardinals[nearest % 4],
    cardinals[(nearest + (difference < 0 ? 3 : 1)) % 4], Math.abs(difference)];
}
