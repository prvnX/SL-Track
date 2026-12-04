const cheerio = require('cheerio');

/**
 * Reads the Sri Lanka Post tracking HTML.
 *
 * A successful lookup contains a table whose header row includes
 * ID, Identification No, Event, Data/Time (or Date/Time), and Location.
 * An unknown barcode contains text like "No tracking information is available".
 * The search form, including its validation-code image, is present on every
 * page, so that form is only treated as an access restriction when the
 * response has neither tracking rows nor a no-results message.
 */

function cleanText(value) {
  return String(value || '')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function rowCells($, row) {
  return $(row)
    .find('td, th')
    .toArray()
    .map((cell) => cleanText($(cell).text()));
}

function headerIndexes(headers) {
  const normalized = headers.map((header) => header.toLowerCase());
  const event = normalized.findIndex((header) => header.includes('event'));
  const dateTime = normalized.findIndex(
    (header) => header.includes('time') || header.includes('date')
  );
  const location = normalized.findIndex((header) => header.includes('location'));
  const id = normalized.findIndex((header) => header === 'id' || header.startsWith('id '));

  if (event === -1 || dateTime === -1 || location === -1) {
    return null;
  }

  return { id, event, dateTime, location };
}

function parseEvents($) {
  const events = [];

  $('table').each((_, table) => {
    const rows = $(table).find('tr').toArray();
    let columns = null;
    let headerIndex = -1;

    for (let index = 0; index < rows.length; index += 1) {
      const found = headerIndexes(rowCells($, rows[index]));
      if (found) {
        columns = found;
        headerIndex = index;
        break;
      }
    }

    if (!columns) {
      return;
    }

    for (let index = headerIndex + 1; index < rows.length; index += 1) {
      const cells = rowCells($, rows[index]);
      const event = cells[columns.event] || '';
      const dateTime = cells[columns.dateTime] || '';
      const location = cells[columns.location] || '';

      if (!event || !dateTime) {
        continue;
      }

      const idText = columns.id >= 0 ? cells[columns.id] : '';
      const idNumber = Number.parseInt(idText, 10);

      events.push({
        id: Number.isFinite(idNumber) ? idNumber : events.length + 1,
        event,
        dateTime,
        location,
      });
    }
  });

  return events;
}

function parseTrackingHtml(html) {
  if (typeof html !== 'string' || !html.trim()) {
    return { outcome: 'unexpected' };
  }

  const $ = cheerio.load(html);
  const text = cleanText($('body').text() || $.root().text());
  const events = parseEvents($);

  if (events.length > 0) {
    return { outcome: 'events', events };
  }

  if (/item tracking details/i.test(text) || /no tracking information/i.test(text)) {
    return { outcome: 'not_found' };
  }

  if (
    /captcha|validation code|access denied|forbidden|attention required|cf-browser-verification/i.test(
      text
    )
  ) {
    return { outcome: 'restricted' };
  }

  return { outcome: 'unexpected' };
}

module.exports = {
  parseTrackingHtml,
};
