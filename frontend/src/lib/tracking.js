export const DELIVERY_STAGES = [
  { key: 'ACCEPTED', label: 'Accepted', icon: 'PackageCheck' },
  { key: 'IN_TRANSIT', label: 'In Transit', icon: 'Send' },
  { key: 'AT_DELIVERY_OFFICE', label: 'At Delivery Office', icon: 'Building2' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', icon: 'Truck' },
  { key: 'DELIVERED', label: 'Delivered', icon: 'CheckCircle2' },
];

export function classifyEventStage(rawEventText) {
  const norm = String(rawEventText || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');

  if (
    norm.includes('item delivered') ||
    norm === 'delivered' ||
    norm.includes('delivered to recipient') ||
    norm.includes('successfully delivered')
  ) {
    return 'DELIVERED';
  }
  if (
    norm.includes('handed over to post man') ||
    norm.includes('handed over to postman') ||
    norm.includes('out for delivery') ||
    norm.includes('with delivery postman')
  ) {
    return 'OUT_FOR_DELIVERY';
  }
  if (
    norm.includes('receive item at delivery office') ||
    norm.includes('received at delivery office') ||
    norm.includes('arrived at delivery office')
  ) {
    return 'AT_DELIVERY_OFFICE';
  }
  if (
    norm.includes('send item to delivery office') ||
    norm.includes('sent to delivery office') ||
    norm.includes('dispatched to') ||
    norm.includes('in transit')
  ) {
    return 'IN_TRANSIT';
  }
  if (
    norm.includes('receive item from customer') ||
    norm.includes('received from customer') ||
    norm.includes('accepted at') ||
    norm.includes('item accepted')
  ) {
    return 'ACCEPTED';
  }
  return 'UNKNOWN';
}

export function sortEventsAscending(events) {
  return [...(events || [])].sort((a, b) => {
    const tA = new Date(String(a.dateTime || '').replace(' ', 'T')).getTime();
    const tB = new Date(String(b.dateTime || '').replace(' ', 'T')).getTime();
    if (!Number.isNaN(tA) && !Number.isNaN(tB) && tA !== tB) return tA - tB;
    return (a.id || 0) - (b.id || 0);
  });
}

export function formatDisplayDateTime(dateTimeStr) {
  if (!dateTimeStr) return '—';
  const parsed = new Date(String(dateTimeStr).replace(' ', 'T'));
  if (Number.isNaN(parsed.getTime())) return dateTimeStr;

  const datePart = parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timePart = parsed.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return `${datePart} · ${timePart}`;
}

const STAGE_META = {
  DELIVERED: {
    label: 'Delivered',
    subtitle: 'Your parcel has been delivered.',
    explanation: 'The item was handed over to the recipient.',
    theme: 'green',
    icon: 'CheckCircle2',
  },
  OUT_FOR_DELIVERY: {
    label: 'Out for Delivery',
    subtitle: 'A postman is carrying this item for delivery.',
    explanation: 'The parcel left the delivery office with a postman.',
    theme: 'blue',
    icon: 'Truck',
  },
  AT_DELIVERY_OFFICE: {
    label: 'At Delivery Office',
    subtitle: 'The parcel arrived at the local delivery office.',
    explanation: 'It is waiting at the destination post office.',
    theme: 'purple',
    icon: 'Building2',
  },
  IN_TRANSIT: {
    label: 'In Transit',
    subtitle: 'The parcel is moving through the postal network.',
    explanation: 'It has been sent toward the next office.',
    theme: 'orange',
    icon: 'Send',
  },
  ACCEPTED: {
    label: 'Accepted',
    subtitle: 'Sri Lanka Post accepted the item from the customer.',
    explanation: 'This is the first recorded scan for the shipment.',
    theme: 'neutral',
    icon: 'PackageCheck',
  },
};

export function detectTrackingStatus(events) {
  if (!Array.isArray(events) || events.length === 0) {
    return {
      stageKey: 'NO_UPDATES',
      label: 'No updates',
      subtitle: 'No tracking events yet',
      explanation: 'Enter a barcode to look up live Sri Lanka Post scans.',
      eventDescription: '—',
      location: '—',
      formattedDateTime: '—',
      theme: 'neutral',
      icon: 'HelpCircle',
      isDelivered: false,
    };
  }

  const sortedAsc = sortEventsAscending(events);
  const latest = sortedAsc[sortedAsc.length - 1];
  const stageKey = classifyEventStage(latest.event);
  const meta = STAGE_META[stageKey] || {
    label: latest.event || 'Update',
    subtitle: 'Latest scan from Sri Lanka Post',
    explanation: 'This event was recorded by the postal network.',
    theme: 'neutral',
    icon: 'Package',
  };

  return {
    stageKey,
    label: meta.label,
    subtitle: meta.subtitle,
    explanation: meta.explanation,
    eventDescription: latest.event || '—',
    location: latest.location || 'Unknown location',
    formattedDateTime: formatDisplayDateTime(latest.dateTime),
    theme: meta.theme,
    icon: meta.icon,
    isDelivered: stageKey === 'DELIVERED',
  };
}

export function highestReachedStage(events) {
  const order = DELIVERY_STAGES.map((stage) => stage.key);
  let highest = -1;
  for (const event of events || []) {
    const key = classifyEventStage(event.event);
    const index = order.indexOf(key);
    if (index > highest) highest = index;
  }
  return highest;
}

export function stageIconName(rawEventText) {
  const stage = classifyEventStage(rawEventText);
  const found = DELIVERY_STAGES.find((item) => item.key === stage);
  return found?.icon || 'Package';
}

export function stageThemeKey(rawEventText) {
  const stage = classifyEventStage(rawEventText);
  switch (stage) {
    case 'DELIVERED':
      return 'green';
    case 'OUT_FOR_DELIVERY':
      return 'blue';
    case 'AT_DELIVERY_OFFICE':
      return 'purple';
    case 'IN_TRANSIT':
      return 'orange';
    case 'ACCEPTED':
      return 'neutral';
    default:
      return 'neutral';
  }
}

export function normalizeBarcode(value) {
  return String(value || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 13);
}

export function isValidBarcode(value) {
  return /^[A-Z0-9]{1,13}$/.test(normalizeBarcode(value));
}

export function buildParcelState(events = []) {
  const status = detectTrackingStatus(events);
  return {
    events: Array.isArray(events) ? events : [],
    status: {
      stageKey: status.stageKey,
      label: status.label,
      location: status.location,
      formattedDateTime: status.formattedDateTime,
      eventDescription: status.eventDescription,
      theme: status.theme,
      icon: status.icon,
      isDelivered: status.isDelivered,
    },
    updatedAt: new Date().toISOString(),
  };
}
