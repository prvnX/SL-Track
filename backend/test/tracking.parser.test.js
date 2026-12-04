const test = require('node:test');
const assert = require('node:assert/strict');
const { parseTrackingHtml } = require('../src/utils/tracking.parser');

const successHtml = `
  <form method="POST" action="/track/index.php">
    <input name="barcode" maxlength="13">
    <img src="captcha.php">
    <label>Validation code:</label>
    <input name="input" id="captcha_code">
  </form>
  <h4 align="center"> Item Tracking Details</h4>
  <table>
    <tr>
      <td>ID</td>
      <td>Identification No:</td>
      <td>Event</td>
      <td>Data/Time</td>
      <td>Location</td>
    </tr>
    <tr>
      <td>1</td>
      <td>BG024866201LK</td>
      <td>Receive item from customer</td>
      <td>2026-11-30 15:16:38</td>
      <td>Neboda(KT)</td>
    </tr>
    <tr>
      <td>2</td>
      <td>BG024866201LK</td>
      <td>Send Item To Delivery Office</td>
      <td>2026-12-01 12:03:46</td>
      <td>Neboda(KT)</td>
    </tr>
  </table>
`;

const notFoundHtml = `
  <form>
    <label>Validation code:</label>
    <img src="captcha.php">
  </form>
  <div>No tracking information is available for ZZ000000000ZZ </div>
`;

const formOnlyHtml = `
  <form method="POST" action="/track/index.php">
    <td>Barcode</td>
    <input name="barcode">
    <td>Validation code:</td>
    <img src="captcha.php">
    <label>Enter the code above here :</label>
    <input name="input">
  </form>
`;

test('parses tracking rows and ignores the search form', () => {
  const parsed = parseTrackingHtml(successHtml);

  assert.equal(parsed.outcome, 'events');
  assert.deepEqual(parsed.events, [
    {
      id: 1,
      event: 'Receive item from customer',
      dateTime: '2026-11-30 15:16:38',
      location: 'Neboda(KT)',
    },
    {
      id: 2,
      event: 'Send Item To Delivery Office',
      dateTime: '2026-12-01 12:03:46',
      location: 'Neboda(KT)',
    },
  ]);
});

test('accepts a Date/Time header and extra whitespace', () => {
  const html = `
    <table>
      <tr>
        <th> ID </th>
        <th>Event</th>
        <th>Date/Time</th>
        <th>Location</th>
      </tr>
      <tr>
        <td> 3 </td>
        <td> Item delivered </td>
        <td> 2026-12-02   09:00:00 </td>
        <td> Colombo </td>
      </tr>
    </table>
  `;

  const parsed = parseTrackingHtml(html);
  assert.equal(parsed.outcome, 'events');
  assert.deepEqual(parsed.events[0], {
    id: 3,
    event: 'Item delivered',
    dateTime: '2026-12-02 09:00:00',
    location: 'Colombo',
  });
});

test('returns not found when the page says no tracking information', () => {
  assert.equal(parseTrackingHtml(notFoundHtml).outcome, 'not_found');
});

test('reports a validation-code page when no tracking result is present', () => {
  assert.equal(parseTrackingHtml(formOnlyHtml).outcome, 'restricted');
});

test('rejects empty or unrelated html', () => {
  assert.equal(parseTrackingHtml('').outcome, 'unexpected');
  assert.equal(parseTrackingHtml('<html><body>Hello</body></html>').outcome, 'unexpected');
});
