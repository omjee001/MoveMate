const form = document.getElementById('packing-form');
const result = document.getElementById('result');
const COLD_CLIMATE_DESTINATIONS = /\b(canada|alaska|sweden|norway|iceland)\b/;
const HOT_CLIMATE_DESTINATIONS = /\b(florida|dubai|singapore|thailand|thai|india)\b/;
const RAINY_DESTINATIONS = /\b(rain|seattle|london|kerala|vancouver)\b/;

function unique(items) {
  return [...new Set(items)];
}

function getSeason(monthNumber) {
  if ([12, 1, 2].includes(monthNumber)) return 'winter';
  if ([3, 4, 5].includes(monthNumber)) return 'spring';
  if ([6, 7, 8].includes(monthNumber)) return 'summer';
  return 'autumn';
}

function buildChecklist({ destination, destinationType, purpose, month }) {
  const destinationText = destination.toLowerCase();
  const parts = month.split('-');
  const parsedMonth = parts.length === 2 ? Number(parts[1]) : Number.NaN;
  const hasValidMonth = Number.isInteger(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12;
  const safeMonthNumber = hasValidMonth ? parsedMonth : 1;
  const season = getSeason(safeMonthNumber);

  const categories = {
    essentials: ['Toiletries', 'Medications', 'Reusable water bottle', 'Snacks'],
    clothing: ['Daily wear', 'Comfortable shoes', 'Sleepwear'],
    documents: ['ID card', 'Address proof', 'Emergency contacts'],
    electronics: ['Phone and charger', 'Power bank', 'Universal adapter']
  };

  if (destinationType === 'country') {
    categories.documents.push('Passport', 'Visa/entry documents', 'Travel insurance copy');
  }

  if (purpose === 'student') {
    categories.essentials.push('Study supplies', 'Backpack');
    categories.documents.push('Admission letter', 'Student ID', 'Academic records');
    categories.electronics.push('Laptop and charger');
  } else if (purpose === 'job') {
    categories.essentials.push('Office bag', 'Formal attire');
    categories.documents.push('Offer letter', 'Employment documents');
    categories.electronics.push('Work laptop and accessories');
  } else if (purpose === 'travel') {
    categories.essentials.push('Day bag', 'Travel pillow');
    categories.documents.push('Itinerary', 'Hotel reservations', 'Transport tickets');
    categories.electronics.push('Camera');
  }

  if (season === 'winter' || COLD_CLIMATE_DESTINATIONS.test(destinationText)) {
    categories.clothing.push('Winter jacket', 'Thermal wear', 'Gloves and beanie');
  }

  if (season === 'summer' || HOT_CLIMATE_DESTINATIONS.test(destinationText)) {
    categories.clothing.push('Light cotton clothes', 'Sunscreen', 'Sunglasses');
  }

  if (RAINY_DESTINATIONS.test(destinationText) || season === 'spring') {
    categories.clothing.push('Raincoat/Umbrella', 'Waterproof footwear');
  }

  Object.keys(categories).forEach((key) => {
    categories[key] = unique(categories[key]);
  });

  return { season, categories };
}

function renderChecklist(destination, purpose, season, categories) {
  result.textContent = '';
  const title = document.createElement('h2');
  title.textContent = `Checklist for ${destination} (${purpose}, ${season})`;
  result.appendChild(title);

  Object.entries(categories).forEach(([name, items]) => {
    const section = document.createElement('article');
    section.className = 'category';

    const heading = document.createElement('h3');
    heading.textContent = name.charAt(0).toUpperCase() + name.slice(1);

    const list = document.createElement('ul');

    items.forEach((item, index) => {
      const li = document.createElement('li');
      const id = `${name}-${index}`;
      const label = document.createElement('label');
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.id = id;
      label.htmlFor = id;
      label.append(checkbox, ` ${item}`);
      li.appendChild(label);
      list.appendChild(li);
    });

    section.append(heading, list);
    result.appendChild(section);
  });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const destination = String(formData.get('destination') || '').trim();
  const destinationType = String(formData.get('destinationType') || 'state');
  const purpose = String(formData.get('purpose') || 'travel');
  const month = String(formData.get('month') || '');

  if (!destination || !month) {
    result.textContent = 'Please provide destination and move month.';
    return;
  }

  const { season, categories } = buildChecklist({ destination, destinationType, purpose, month });
  renderChecklist(destination, purpose, season, categories);
});
