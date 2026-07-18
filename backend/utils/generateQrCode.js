const QRCode = require('qrcode');

// Encodes the registration id as a QR code data URL. In a real check-in flow,
// an admin scanner would decode this and hit /api/registrations/:id/checkin.
async function generateQrCode(registrationId) {
  const payload = JSON.stringify({ registrationId: String(registrationId), type: 'vertex-event-ticket' });
  return QRCode.toDataURL(payload, { margin: 1, width: 240 });
}

module.exports = generateQrCode;
