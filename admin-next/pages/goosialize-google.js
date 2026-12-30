(() => {
  'use strict';

  const TAG = window.__GRAV_PAGE_TAG;

  if (
    typeof TAG !== 'string' ||
    TAG === '' ||
    customElements.get(TAG)
  ) {
    return;
  }

  function apiUrl(path) {
    const server = String(
      window.__GRAV_API_SERVER_URL || ''
    ).replace(/\/+$/, '');

    const prefix = String(
      window.__GRAV_API_PREFIX || '/api/v1'
    )
      .replace(/^\/?/, '/')
      .replace(/\/+$/, '');

    const suffix =
      String(path || '').startsWith('/')
        ? String(path)
        : `/${String(path || '')}`;

    return `${server}${prefix}${suffix}`;
  }

  function apiHeaders() {
    const headers = {
      Accept: 'application/json',
    };

    if (window.__GRAV_API_TOKEN) {
      headers['X-API-Token'] =
        window.__GRAV_API_TOKEN;
    }

    return headers;
  }

  function element(
    tag,
    text = ''
  ) {
    const node =
      document.createElement(tag);

    if (text !== '') {
      node.textContent =
        String(text);
    }

    return node;
  }

  function formatInteger(value) {
    const number =
      Number(value || 0);

    return Number.isFinite(number)
      ? Math.round(number)
          .toLocaleString()
      : '0';
  }

  // Interior reference points derived from the exact bundled world.svg.
  // SHA-256: bd88701266cc1effb9cbdf95e18933ff5dd2abbb99e0ceb801506c9ad1c8f829.
  // The basemap and every pin share this native SVG coordinate system.
  const WORLD_MAP_WIDTH = 1009.6727;
  const WORLD_MAP_HEIGHT = 665.96301;
  const WORLD_COUNTRY_ANCHORS = Object.freeze({
    'AD': [479.31127, 331.46377],
    'AE': [625.74884, 395.62645],
    'AF': [658.32544, 363.3263],
    'AG': [301.49614, 414.58669],
    'AI': [297.96114, 411.2024],
    'AL': [531.54749, 338.58508],
    'AM': [599.90589, 338.72606],
    'AO': [523.7789, 499.6855],
    'AR': [296.003, 551.34031],
    'AS': [1006.02317, 503.27378],
    'AT': [516.4961, 311.34908],
    'AU': [846.14487, 529.60504],
    'AW': [278.40364, 427.64385],
    'AX': [531.19666, 250.60146],
    'AZ': [609.39087, 339.36762],
    'BA': [524.73894, 324.95091],
    'BB': [307.80558, 425.9465],
    'BD': [728.08976, 392.84054],
    'BE': [487.78238, 298.01046],
    'BF': [470.74321, 427.24805],
    'BG': [545.18139, 331.2266],
    'BH': [616.74097, 387.85408],
    'BI': [558.84823, 472.2886],
    'BJ': [481.52729, 434.4435],
    'BL': [298.54103, 412.19275],
    'BM': [293.19018, 367.59626],
    'BN': [796.29855, 450.50653],
    'BO': [293.69433, 508.84635],
    'BQ': [283.31918, 428.62755],
    'BR': [334.92751, 501.32237],
    'BS': [255.98812, 391.97714],
    'BT': [728.39115, 383.12824],
    'BV': [484.47722, 644.82907],
    'BW': [543.74306, 526.00189],
    'BY': [554.1102, 286.1104],
    'BZ': [225.87906, 414.91913],
    'CA': [154.61578, 259.07045],
    'CC': [746.66097, 497.0823],
    'CD': [540.01913, 466.5329],
    'CF': [532.43978, 443.1076],
    'CG': [519.41172, 462.64059],
    'CH': [498.01183, 313.8796],
    'CI': [459.32141, 441.58881],
    'CK': [26.45117, 523.48754],
    'CL': [271.96433, 577.3864],
    'CM': [508.39542, 450.62204],
    'CN': [750.85185, 354.17097],
    'CO': [271.83594, 452.53092],
    'CR': [238.90229, 434.61375],
    'CU': [260.5061, 403.9114],
    'CV': [408.60533, 420.46865],
    'CW': [281.50404, 428.8029],
    'CX': [771.41926, 492.32921],
    'CY': [568.0022, 358.535],
    'CZ': [517.21063, 301.19955],
    'DE': [503.78119, 293.16085],
    'DJ': [593.19201, 430.5947],
    'DK': [500.72895, 272.67852],
    'DM': [302.654, 419.15027],
    'DO': [277.10859, 408.84108],
    'DZ': [476.48012, 383.04045],
    'EC': [255.5155, 466.2811],
    'EE': [546.38592, 258.50356],
    'EG': [558.18637, 387.9132],
    'EH': [433.51229, 397.81435],
    'ER': [581.66487, 417.76881],
    'ES': [464.76104, 341.98394],
    'ET': [587.0137, 440.385],
    'FI': [548.46828, 236.78947],
    'FJ': [974.38059, 513.44387],
    'FK': [310.65027, 632.21675],
    'FM': [919.0033, 443.67585],
    'FO': [455.61548, 239.31184],
    'FR': [482.09535, 312.98132],
    'GA': [507.99782, 464.3081],
    'GB': [471.47232, 290.7299],
    'GD': [301.7729, 428.94214],
    'GE': [598.64293, 333.92885],
    'GF': [326.05105, 451.76299],
    'GG': [467.63613, 303.55165],
    'GH': [471.35199, 443.31575],
    'GI': [459.89264, 354.65252],
    'GL': [346.49124, 91.91533],
    'GM': [433.71541, 424.94602],
    'GN': [447.7436, 435.0234],
    'GO': [607.61614, 495.39141],
    'GP': [301.79436, 417.05855],
    'GQ': [504.3186, 458.51402],
    'GR': [535.53801, 341.64053],
    'GS': [371.17851, 643.9106],
    'GT': [220.50702, 420.55515],
    'GU': [881.03078, 425.22008],
    'GW': [432.31966, 428.32919],
    'GY': [310.63837, 455.4578],
    'HK': [795.16957, 398.63876],
    'HM': [681.32932, 638.53818],
    'HN': [230.48347, 421.37608],
    'HR': [521.55353, 318.8191],
    'HT': [272.14406, 408.14795],
    'HU': [527.94872, 314.20634],
    'ID': [792.99551, 465.31718],
    'IE': [453.76818, 286.9342],
    'IL': [572.71923, 372.1183],
    'IM': [462.10342, 282.0788],
    'IN': [697.78666, 398.5959],
    'IO': [678.10349, 483.346],
    'IQ': [594.10811, 364.93905],
    'IR': [626.7156, 367.38657],
    'IS': [423.39281, 223.39177],
    'IT': [509.07024, 329.22725],
    'JE': [468.93842, 304.5857],
    'JM': [258.26741, 411.44752],
    'JO': [577.39478, 372.9469],
    'JP': [863.12504, 354.82965],
    'JU': [594.86445, 511.22827],
    'KE': [580.21907, 461.7994],
    'KG': [684.73763, 334.63051],
    'KH': [769.60404, 426.98635],
    'KI': [33.18285, 457.82465],
    'KM': [596.5098, 495.85659],
    'KN': [298.71789, 413.7979],
    'KP': [829.57744, 340.64402],
    'KR': [834.05647, 354.33609],
    'KW': [607.62455, 377.13606],
    'KY': [246.82658, 407.98493],
    'KZ': [661.11964, 309.05728],
    'LA': [762.76018, 406.706],
    'LB': [576.2434, 361.14075],
    'LC': [303.74735, 423.88729],
    'LI': [501.68372, 313.45988],
    'LK': [701.81603, 443.045],
    'LR': [447.21586, 444.0243],
    'LS': [554.44463, 548.98348],
    'LT': [541.9127, 275.97409],
    'LU': [492.16109, 302.5349],
    'LV': [546.9998, 268.31583],
    'LY': [523.78615, 385.0169],
    'MA': [457.92034, 368.31383],
    'MC': [495.69271, 326.8283],
    'MD': [554.2602, 311.4799],
    'ME': [528.48844, 331.15535],
    'MF': [297.91141, 411.6188],
    'MG': [605.98097, 514.8019],
    'MH': [955.15732, 443.03853],
    'MK': [535.92468, 334.7859],
    'ML': [472.65784, 411.05725],
    'MM': [745.28624, 401.16277],
    'MN': [766.21968, 316.66543],
    'MO': [793.4743, 399.3215],
    'MP': [883.92287, 420.0759],
    'MQ': [303.56235, 421.44347],
    'MR': [443.96771, 409.60459],
    'MS': [300.37159, 415.58513],
    'MT': [515.43781, 355.534],
    'MU': [636.49076, 520.70465],
    'MV': [680.92272, 453.82356],
    'MW': [569.56557, 500.60024],
    'MX': [185.91195, 389.9114],
    'MY': [795.20566, 454.31322],
    'MZ': [582.04327, 503.77254],
    'NA': [522.96916, 521.39549],
    'NC': [938.09255, 522.874],
    'NE': [502.60941, 413.61567],
    'NF': [946.24919, 547.6629],
    'NG': [498.1307, 435.72746],
    'NI': [235.04083, 427.46696],
    'NL': [490.83717, 290.27115],
    'NO': [503.33023, 245.424],
    'NP': [705.4726, 378.6734],
    'NR': [943.3932, 464.35908],
    'NU': [1008.50748, 517.03389],
    'NZ': [949.21623, 605.38499],
    'OM': [636.68972, 399.3408],
    'PA': [246.74504, 439.7283],
    'PE': [270.95283, 500.04137],
    'PF': [55.38968, 512.87],
    'PG': [878.22693, 478.67065],
    'PH': [815.70387, 414.89705],
    'PK': [676.4886, 369.33461],
    'PL': [527.88242, 290.8985],
    'PM': [316.85506, 314.47705],
    'PN': [114.77323, 533.01225],
    'PR': [288.51525, 411.21801],
    'PS': [573.83098, 368.1183],
    'PT': [453.10009, 338.35938],
    'PW': [852.57652, 441.91271],
    'PY': [305.94236, 524.98193],
    'QA': [618.57909, 390.49695],
    'RE': [630.78321, 523.20774],
    'RO': [542.79862, 317.67566],
    'RS': [533.98078, 325.71745],
    'RU': [777.86558, 226.70597],
    'RW': [559.01049, 468.19817],
    'SA': [600.62725, 393.63745],
    'SB': [924.36459, 489.85405],
    'SC': [630.4931, 475.81083],
    'SD': [560.44024, 415.1066],
    'SE': [531.06157, 208.33777],
    'SG': [766.29251, 459.13456],
    'SH': [458.84858, 508.01159],
    'SI': [515.80443, 317.86796],
    'SJ': [514.37857, 87.1371],
    'SK': [527.40909, 307.54221],
    'SL': [441.8962, 438.93348],
    'SM': [509.83802, 326.1436],
    'SN': [433.2117, 420.13435],
    'SO': [598.79157, 453.73456],
    'SR': [317.15565, 451.11425],
    'SS': [559.03651, 443.03607],
    'ST': [493.44895, 462.2167],
    'SV': [224.35922, 423.75549],
    'SX': [297.92403, 411.73815],
    'SY': [583.12588, 358.03121],
    'SZ': [563.15192, 539.76801],
    'TC': [273.53563, 400.5571],
    'TD': [530.3219, 413.60975],
    'TF': [669.60218, 621.9454],
    'TG': [477.83156, 438.11595],
    'TH': [761.08259, 417.98071],
    'TJ': [669.72432, 346.70171],
    'TK': [1001.14985, 486.89691],
    'TL': [828.04753, 487.57783],
    'TM': [638.10793, 341.88507],
    'TN': [502.56822, 366.0142],
    'TO': [993.36635, 523.2916],
    'TR': [574.43852, 343.94595],
    'TT': [303.04078, 434.02959],
    'TV': [977.87355, 486.7299],
    'TW': [813.95548, 395.38307],
    'TZ': [571.03596, 478.50112],
    'UA': [563.09495, 304.1756],
    'UG': [567.78864, 457.29758],
    'UM-DQ': [25.78135, 463.9984],
    'UM-FQ': [989.99017, 462.3124],
    'UM-HQ': [989.50046, 460.698],
    'UM-JQ': [1009.43583, 415.60315],
    'UM-MQ': [987.42572, 380.85705],
    'UM-WQ': [942.55554, 408.04525],
    'US': [195.22627, 341.80371],
    'UY': [318.34944, 560.6452],
    'UZ': [655.15317, 336.57237],
    'VA': [509.78915, 333.89955],
    'VC': [303.13158, 425.68359],
    'VE': [291.68645, 443.64199],
    'VG': [293.53164, 410.6439],
    'VI': [293.08047, 412.61712],
    'VN': [770.76583, 401.3074],
    'VU': [943.31566, 506.31009],
    'WF': [985.28161, 503.16571],
    'WS': [1001.29779, 501.3009],
    'XK': [533.52321, 331.4069],
    'YE': [615.52385, 414.74702],
    'YT': [601.61714, 498.85653],
    'ZA': [542.29954, 551.44478],
    'ZM': [548.52662, 504.90238],
    'ZW': [557.11615, 516.56992],
  });

  function visitorCountryMap(rows) {
    const mapped = [];
    let unmapped = 0;
    for (const row of Array.isArray(rows) ? rows : []) {
      const country = String(row?.dimensions?.country ?? '').trim();
      const id = String(row?.dimensions?.countryId ?? '').trim().toUpperCase();
      const count = Number(row?.metrics?.activeUsers ?? NaN);
      if (!country || /^(?:\(not set\)|not set)$/i.test(country) ||
          !Number.isFinite(count) || count <= 0) continue;
      const point = /^[A-Z]{2}$/.test(id) &&
        Object.prototype.hasOwnProperty.call(WORLD_COUNTRY_ANCHORS, id)
        ? WORLD_COUNTRY_ANCHORS[id] : null;
      if (!point) {
        unmapped++;
        continue;
      }
      mapped.push({ id, country, count, point });
    }
    const wrap = element('div');
    wrap.className = 'goosialize-google-country-map';
    const note = element('p', mapped.length
      ? 'Country-level reference points • Active users • Not exact visitor locations.'
      : 'Map unavailable: no mappable country codes were reported for this period.');
    note.className = 'goosialize-google-location-note';

    if (mapped.length) {
      const svgElement = (tag, attributes) => {
        const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
        for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
        return node;
      };
      const svg = svgElement('svg', {
        viewBox: '0 0 ' + WORLD_MAP_WIDTH + ' ' + WORLD_MAP_HEIGHT,
        preserveAspectRatio: 'xMidYMid meet',
        class: 'goosialize-google-country-map-svg',
        role: 'group',
        'aria-label': 'Country-level active users map'
      });
      const image = svgElement('image', {
        x: 0, y: 0, width: WORLD_MAP_WIDTH, height: WORLD_MAP_HEIGHT,
        preserveAspectRatio: 'none',
        class: 'goosialize-google-country-map-image',
        'aria-hidden': 'true'
      });
      const markers = svgElement('g', { visibility: 'hidden' });
      const tooltip = element('div', 'Hover or focus a country pin.');
      tooltip.className = 'goosialize-google-map-tooltip';
      tooltip.setAttribute('aria-live', 'polite');
      image.addEventListener('load', () => markers.removeAttribute('visibility'));
      image.addEventListener('error', () => {
        markers.setAttribute('visibility', 'hidden');
        note.textContent = 'Map unavailable: the local map image could not be loaded.';
      });
      svg.append(image, markers);
      const maximum = Math.max(...mapped.map(item => item.count));
      const seen = new Set();
      mapped.sort((a, b) => b.count - a.count).forEach(({ id, country, count, point }) => {
        if (seen.has(id)) return;
        seen.add(id);
        const label = country + ': ' + formatInteger(count) + ' active users';
        const circle = svgElement('circle', {
          cx: point[0], cy: point[1],
          r: 4 + 5 * Math.sqrt(count / maximum),
          class: 'goosialize-google-country-pin',
          'data-country-id': id,
          'aria-label': label,
          tabindex: 0
        });
        const title = svgElement('title', {});
        title.textContent = label;
        circle.append(title);
        circle.addEventListener('mouseenter', () => { tooltip.textContent = label; });
        circle.addEventListener('focus', () => { tooltip.textContent = label; });
        circle.addEventListener('mouseleave', () => { tooltip.textContent = 'Hover or focus a country pin.'; });
        circle.addEventListener('blur', () => { tooltip.textContent = 'Hover or focus a country pin.'; });
        markers.append(circle);
      });
      wrap.append(svg, tooltip);
      image.setAttribute('href', '/user/plugins/goosialize-google/admin-next/assets/world.svg');
    }
    if (unmapped) note.append(document.createTextNode(
      ' ' + unmapped + ' location row(s) without a matching country code are not plotted.'
    ));
    wrap.append(note);
    return wrap;
  }

  function formatPercent(value) {
    const number =
      Number(value || 0);

    if (!Number.isFinite(number)) {
      return '0%';
    }

    return `${(
      number * 100
    ).toFixed(1)}%`;
  }

  function formatDecimal(
    value,
    digits = 1
  ) {
    const number =
      Number(value || 0);

    return Number.isFinite(number)
      ? number.toFixed(digits)
      : '0.0';
  }

  function formatDuration(value) {
    const seconds =
      Number(value || 0);

    if (!Number.isFinite(seconds)) {
      return '0s';
    }

    if (seconds < 60) {
      return `${Math.round(seconds)}s`;
    }

    const minutes =
      Math.floor(seconds / 60);

    const rest =
      Math.round(seconds % 60);

    return `${minutes}m ${rest}s`;
  }

  function formatGaDate(value) {
    const raw =
      String(value || '');

    if (!/^\d{8}$/.test(raw)) {
      return raw;
    }

    const date =
      new Date(
        Number(raw.slice(0, 4)),
        Number(raw.slice(4, 6)) - 1,
        Number(raw.slice(6, 8))
      );

    return date.toLocaleDateString(
      undefined,
      {
        day: '2-digit',
        month: 'short',
      }
    );
  }

  function formatSearchDevice(
    value
  ) {
    const raw =
      String(value || '')
        .trim();

    if (raw === '') {
      return '';
    }

    return (
      raw.charAt(0).toUpperCase()
      + raw.slice(1).toLowerCase()
    );
  }

  function formatSearchCountry(
    value
  ) {
    const raw =
      String(value || '')
        .trim()
        .toLowerCase();

    const countries = {
      grc: 'Greece',
      cyp: 'Cyprus',
      usa: 'United States',
      gbr: 'United Kingdom',
      deu: 'Germany',
      fra: 'France',
      ita: 'Italy',
      esp: 'Spain',
      nld: 'Netherlands',
      bel: 'Belgium',
      aut: 'Austria',
      che: 'Switzerland',
      swe: 'Sweden',
      nor: 'Norway',
      dnk: 'Denmark',
      fin: 'Finland',
      pol: 'Poland',
      rou: 'Romania',
      bgr: 'Bulgaria',
      tur: 'Türkiye',
      irl: 'Ireland',
      prt: 'Portugal',
      can: 'Canada',
      aus: 'Australia',
      ind: 'India',
      jpn: 'Japan',
    };

    return (
      countries[raw]
      || (
        raw === ''
          ? ''
          : raw.toUpperCase()
      )
    );
  }

  function formatSearchPage(
    value
  ) {
    const raw =
      String(value || '')
        .trim();

    if (raw === '') {
      return '';
    }

    let decoded = raw;

    try {
      decoded =
        decodeURIComponent(raw);
    } catch {
      decoded = raw;
    }

    try {
      const url =
        new URL(decoded);

      let pathname =
        url.pathname
        || '/';

      let search =
        url.search
        || '';

      try {
        pathname =
          decodeURIComponent(
            pathname
          );
      } catch {
        // Keep the browser-normalized pathname.
      }

      try {
        search =
          decodeURIComponent(
            search
          );
      } catch {
        // Keep the browser-normalized search.
      }

      const result =
        `${pathname}${search}`;

      return result || '/';
    } catch {
      try {
        return decodeURIComponent(
          decoded
        );
      } catch {
        return decoded;
      }
    }
  }

  const GOOGLE_METRIC_HELP = {
    'Clicks':
      'Visits from Google Search results to your site.',
    'Impressions':
      'How often your pages appeared in Google Search results.',
    'CTR':
      'Percentage of impressions that resulted in a click.',
    'Average position':
      'Average ranking position of your highest result in Google Search.',
    'Top queries':
      'Search terms that generated impressions or clicks for your site.',
    'Search pages':
      'Pages appearing most often in Google Search results.',
    'Search devices':
      'Devices used by people who saw or clicked your search results.',
    'Search countries':
      'Countries where your Google Search impressions and clicks originated.',

    'Active users':
      'Unique users who actively engaged with the site during the selected period.',
    'New users':
      'Users visiting the site for the first time during the selected period.',
    'Sessions':
      'Visits started on the site. One visitor may create multiple sessions.',
    'Views':
      'Total page and screen views recorded by Google Analytics.',
    'Engagement':
      'Percentage of sessions that were meaningfully engaged.',
    'Avg. session':
      'Average active time visitors spent during a session.',
    'Events':
      'Tracked interactions recorded by Google Analytics.',
    'Key events':
      'Important events marked as key events in Google Analytics.',
    'Top pages':
      'Pages receiving the most views during the selected period.',
    'Traffic channels':
      'How visitors arrived at the site, such as Direct or Organic Search.',
    'Devices':
      'Device categories visitors used to access the site.',
    'Operating systems':
      'Operating systems used by visitors.',
    'Top countries':
      'Countries with the most active visitors.',
    'Busiest days':
      'Days of the week with the highest number of sessions.',
    'Busiest hours':
      'Hours of the day with the highest number of sessions.',
    'Visitor locations':
      'Countries and cities reported by Google Analytics, ranked by active users. Map pins are country reference points, not exact visitor coordinates.',
    'Gender':
      'Available demographic gender groups reported by Google Analytics.',
    'Age':
      'Available demographic age groups reported by Google Analytics.'
  };

  function googleMetricHelp(label) {
    return (
      GOOGLE_METRIC_HELP[label]
      || `Information about ${label}.`
    );
  }

  function googleInfoIcon(
    help,
    label = 'Metric information'
  ) {
    const icon =
      element('span', 'i');

    icon.className =
      'goosialize-google-info-icon';

    icon.setAttribute(
      'role',
      'img'
    );

    icon.setAttribute(
      'aria-label',
      label
    );

    icon.title =
      String(help || '');

    return icon;
  }

  function googleMetricIcon(
    iconClass,
    tone,
    fallback
  ) {
    const box =
      element('div');

    box.style.display = 'flex';
    box.style.alignItems = 'center';
    box.style.justifyContent = 'center';
    box.style.width = '3rem';
    box.style.height = '3rem';
    box.style.flexShrink = '0';
    box.style.borderRadius = '0.75rem';

    const tones = {
      blue: [
        'color-mix(in srgb, #3b82f6 10%, transparent)',
        '#3b82f6',
      ],
      violet: [
        'color-mix(in srgb, #8b5cf6 10%, transparent)',
        '#8b5cf6',
      ],
      teal: [
        'color-mix(in srgb, #14b8a6 10%, transparent)',
        '#14b8a6',
      ],
      amber: [
        'color-mix(in srgb, #f59e0b 10%, transparent)',
        '#f59e0b',
      ],
      green: [
        'color-mix(in srgb, #22c55e 10%, transparent)',
        '#22c55e',
      ],
      pink: [
        'color-mix(in srgb, #ec4899 10%, transparent)',
        '#ec4899',
      ],
      orange: [
        'color-mix(in srgb, #f97316 10%, transparent)',
        '#f97316',
      ],
      cyan: [
        'color-mix(in srgb, #06b6d4 10%, transparent)',
        '#06b6d4',
      ],
    };

    const selected =
      tones[tone]
      || tones.violet;

    box.style.background =
      selected[0];

    box.style.color =
      selected[1];

    const icon =
      document.createElement('i');

    icon.className =
      `fa-solid ${iconClass}`;

    icon.setAttribute(
      'aria-hidden',
      'true'
    );

    icon.style.fontSize =
      '1.1rem';

    const fallbackNode =
      element(
        'span',
        fallback
      );

    fallbackNode.style.display =
      'none';

    fallbackNode.style.fontSize =
      '1rem';

    fallbackNode.style.fontWeight =
      '700';

    box.append(
      icon,
      fallbackNode
    );

    requestAnimationFrame(
      () => {
        const style =
          window.getComputedStyle(icon);

        const hasIcon =
          style
          && style.fontFamily
          && style.fontFamily
            .toLowerCase()
            .includes('awesome');

        if (!hasIcon) {
          icon.style.display =
            'none';

          fallbackNode.style.display =
            'inline';
        }
      }
    );

    return box;
  }

  function googleMetricCard(
    label,
    value,
    iconClass,
    tone,
    fallback
  ) {
    const article =
      element('article');

    article.style.display = 'flex';
    article.style.alignItems = 'center';
    article.style.gap = '0.875rem';
    article.style.padding = '0.7rem 0.9rem';
    article.style.border =
      '1px solid var(--border)';
    article.style.background =
      'var(--card)';
    article.style.borderRadius =
      '0.5rem';
    article.style.minWidth = '0';
    article.style.minHeight = '4.4rem';

    const content =
      element('div');

    content.style.minWidth =
      '0';

    const metric =
      element(
        'div',
        value
      );

    metric.style.fontSize =
      '1.75rem';

    metric.style.fontWeight =
      '600';

    metric.style.lineHeight =
      '1.2';

    metric.style.fontVariantNumeric =
      'tabular-nums';

    metric.style.color =
      'var(--foreground)';

    const caption =
      element(
        'div',
        label
      );

    caption.style.marginTop =
      '0.1rem';

    caption.style.fontSize =
      '0.72rem';

    caption.style.color =
      'var(--muted-foreground)';

    content.append(
      metric,
      caption
    );

    article.append(
      googleMetricIcon(
        iconClass,
        tone,
        fallback
      ),
      content
    );

    return article;
  }

  function ensureDashboardStyles() {
    const id =
      'goosialize-google-dashboard-styles';

    if (
      document.getElementById(id)
    ) {
      return;
    }

    const style =
      document.createElement('style');

    style.id = id;

    style.textContent = `
      .goosialize-google-detail-grid {
        display: grid;
        grid-template-columns:
          minmax(0, 1fr);
        gap: 1rem;
      }

      @media (min-width: 1280px) {
        .goosialize-google-detail-grid {
          grid-template-columns:
            repeat(
              2,
              minmax(0, 1fr)
            );
        }
      }

      .goosialize-google-detail-grid
      > .goosialize-google-full-width {
        grid-column: 1 / -1;
      }

      .goosialize-google-loading-panel {
        display: grid;
        gap: 0.55rem;
        padding: 0.8rem 0.9rem;
        border: 1px solid var(--border);
        border-radius: 0.5rem;
        background: var(--card);
        transition:
          opacity 180ms ease;
      }

      .goosialize-google-loading-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        font-size: 0.72rem;
      }

      .goosialize-google-loading-header strong {
        color: var(--primary);
        font-variant-numeric:
          tabular-nums;
      }

      .goosialize-google-loading-track {
        position: relative;
        width: 100%;
        height: 0.35rem;
        overflow: hidden;
        border-radius: 999px;
        background:
          color-mix(
            in srgb,
            var(--muted-foreground)
            13%,
            transparent
          );
      }

      .goosialize-google-loading-value {
        height: 100%;
        min-width: 0;
        border-radius: inherit;
        background: var(--primary);
        box-shadow:
          0 0 0.55rem
          color-mix(
            in srgb,
            var(--primary)
            45%,
            transparent
          );
        transition:
          width 240ms ease;
      }

      .goosialize-google-loading-value.is-indeterminate {
        width: 33%;
        animation:
          goosialize-google-loading-slide
          0.9s ease-in-out infinite;
      }

      .goosialize-google-loading-panel small {
        color: var(--muted-foreground);
        font-size: 0.64rem;
      }

      @keyframes goosialize-google-loading-slide {
        0% {
          transform:
            translateX(-120%);
        }

        100% {
          transform:
            translateX(320%);
        }
      }

      .goosialize-google-timing-grid {
        width: 100%;
      }

      @media (min-width: 900px) {
        .goosialize-google-timing-grid {
          grid-template-columns:
            repeat(
              2,
              minmax(0, 1fr)
            ) !important;
        }
      }

      .goosialize-google-search-chart
      .goosialize-google-links-chart-shell {
        height: 190px;
      }

      .goosialize-google-search-chart {
        min-height: 245px;
        padding-top: 0.85rem;
        padding-bottom: 0.85rem;
      }

      .goosialize-google-search-insight-layout {
        display: grid;
        grid-template-columns:
          minmax(0, 1fr);
        gap: 0.75rem;
        align-items: stretch;
      }

      @media (min-width: 1000px) {
        .goosialize-google-search-insight-layout {
          grid-template-columns:
            minmax(0, 1.55fr)
            minmax(280px, 0.75fr);
          grid-template-rows:
            repeat(2, minmax(0, auto));
        }

        .goosialize-google-search-insight-card.is-query {
          grid-column: 1;
          grid-row: 1 / span 2;
        }

        .goosialize-google-search-insight-card.is-compact {
          grid-column: 2;
        }
      }

      .goosialize-google-search-insight-card {
        min-height: 0;
      }

      .goosialize-google-search-insight-card.is-query {
        height: 100%;
      }

      .goosialize-google-search-insight-card.is-compact {
        align-self: stretch;
      }

      .goosialize-google-search-donut-layout {
        display: grid;
        grid-template-columns:
          108px minmax(0, 1fr);
        gap: 0.8rem;
        align-items: center;
        min-height: 108px;
      }

      .goosialize-google-search-donut {
        display: block;
        width: 104px;
        height: 104px;
      }

      .goosialize-google-search-donut-legend {
        display: grid;
        gap: 0.4rem;
        min-width: 0;
      }

      .goosialize-google-search-donut-legend > div {
        display: grid;
        grid-template-columns:
          0.55rem minmax(0, 1fr) auto;
        gap: 0.4rem;
        align-items: center;
        font-size: 0.66rem;
      }

      .goosialize-google-search-donut-legend i {
        width: 0.5rem;
        height: 0.5rem;
        border-radius: 999px;
      }

      .goosialize-google-search-donut-legend span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .goosialize-google-search-country-single {
        display: flex;
        min-height: 108px;
        flex-direction: column;
        justify-content: center;
        gap: 0.25rem;
      }

      .goosialize-google-search-country-single strong {
        font-size: 1.15rem;
        line-height: 1.15;
      }

      .goosialize-google-search-country-single span,
      .goosialize-google-search-country-single small {
        color: var(--muted-foreground);
        font-size: 0.66rem;
      }

      @media (max-width: 480px) {
        .goosialize-google-search-donut-layout {
          grid-template-columns:
            minmax(0, 1fr);
          justify-items: center;
        }

        .goosialize-google-search-donut-legend {
          width: 100%;
        }
      }

      .goosialize-google-search-pages-table table {
        table-layout: fixed;
      }

      .goosialize-google-search-pages-table
      th:first-child,
      .goosialize-google-search-pages-table
      td:first-child {
        width: auto;
      }

      .goosialize-google-search-pages-table
      th:not(:first-child),
      .goosialize-google-search-pages-table
      td:not(:first-child) {
        width: 6rem;
      }

      .goosialize-google-search-pages-table
      td:first-child {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }


      .goosialize-google-search-pages-table
      th:not(:first-child) {
        text-align: right;
      }

      .goosialize-google-search-pages-table
      th:first-child,
      .goosialize-google-search-pages-table
      td:first-child {
        vertical-align: middle;
      }

      .goosialize-google-search-pages-table
      td:not(:first-child) {
        vertical-align: middle;
        text-align: right;
      }


      .goosialize-google-search-pages-table
      td {
        padding-top: 0.45rem !important;
        padding-bottom: 0.45rem !important;
      }

      .goosialize-google-search-highlights {
        display: grid;
        grid-template-columns:
          minmax(0, 1fr);
        gap: 0.75rem;
      }

      @media (min-width: 720px) {
        .goosialize-google-search-highlights {
          grid-template-columns:
            repeat(
              2,
              minmax(0, 1fr)
            );
        }
      }

      @media (min-width: 1280px) {
        .goosialize-google-search-highlights {
          grid-template-columns:
            repeat(
              4,
              minmax(0, 1fr)
            );
        }
      }

      .goosialize-google-search-highlight {
        display: grid;
        min-width: 0;
        gap: 0.2rem;
        padding: 0.6rem 0.75rem;
        border: 1px solid var(--border);
        border-radius: 0.5rem;
        background: var(--card);
      }

      .goosialize-google-search-highlight small,
      .goosialize-google-search-highlight span {
        color: var(--muted-foreground);
        font-size: 0.64rem;
      }

      .goosialize-google-search-highlight-value {
        display: block;
        min-width: 0;
        overflow: hidden;
        color: var(--foreground);
        font-size: 0.76rem;
        font-weight: 600;
        line-height: 1.35;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .goosialize-google-info-icon {
        display: inline-flex;
        width: 0.9rem;
        height: 0.9rem;
        align-items: center;
        justify-content: center;
        margin-right: 0.35rem;
        border: 1px solid
          color-mix(
            in srgb,
            var(--muted-foreground)
            55%,
            transparent
          );
        border-radius: 999px;
        color: var(--muted-foreground);
        font-size: 0.58rem;
        font-style: normal;
        font-weight: 700;
        line-height: 1;
        cursor: help;
        vertical-align: middle;
      }

      .goosialize-google-kpi-info {
        position: absolute;
        top: 0.35rem;
        left: 0.4rem;
        z-index: 2;
        margin: 0;
      }

      .goosialize-google-period-row {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .goosialize-google-period-refresh {
        flex: 0 0 auto;
        width: 2.35rem;
        height: 2.35rem;
        min-height: 2.35rem;
        align-self: center;
      }

      .goosialize-google-refresh-button {
        display: inline-flex;
        width: 2.45rem;
        height: 2.45rem;
        align-items: center;
        justify-content: center;
        border: 1px solid var(--border);
        border-radius: 0.5rem;
        background: var(--card);
        color: var(--foreground);
        cursor: pointer;
      }

      .goosialize-google-refresh-button:not(:disabled):is(:hover, :focus-visible) {
        background: var(--muted);
        color: var(--foreground);
        border-color: var(--muted-foreground);
      }

      .goosialize-google-refresh-button:focus-visible,
      .goosialize-google-chart-toggle:focus-visible {
        outline: 2px solid var(--primary);
        outline-offset: 2px;
      }

      .goosialize-google-refresh-icon {
        display: inline-block;
        font-size: 1.05rem;
        line-height: 1;
      }

      @keyframes goosialize-google-refresh-rotate {
        to {
          transform: rotate(360deg);
        }
      }

      @keyframes goosialize-google-refresh-pulse {
        0%, 100% {
          opacity: 0.45;
        }

        50% {
          opacity: 1;
          filter:
            drop-shadow(
              0 0 0.42rem
              color-mix(
                in srgb,
                var(--primary)
                70%,
                transparent
              )
            );
        }
      }

      .goosialize-google-refresh-button.is-loading
      .goosialize-google-refresh-icon {
        color: var(--primary);
        animation:
          goosialize-google-refresh-rotate
          0.8s linear infinite,
          goosialize-google-refresh-pulse
          0.9s ease-in-out infinite;
      }

      .goosialize-google-day-bars {
        display: grid;
        grid-template-columns:
          repeat(7, minmax(0, 1fr));
        min-height: 150px;
        gap: 0.45rem;
        align-items: end;
      }

      .goosialize-google-day-column {
        display: grid;
        grid-template-rows:
          auto 105px auto;
        gap: 0.25rem;
        text-align: center;
      }

      .goosialize-google-day-column > div {
        display: flex;
        align-items: end;
        overflow: hidden;
        border-radius: 0.28rem;
        background:
          color-mix(
            in srgb,
            var(--muted-foreground)
            10%,
            transparent
          );
      }

      .goosialize-google-day-column > div span {
        display: block;
        width: 100%;
        border-radius: inherit;
        background:
          linear-gradient(
            to top,
            color-mix(
              in srgb,
              var(--primary)
              92%,
              transparent
            ),
            color-mix(
              in srgb,
              var(--primary)
              48%,
              transparent
            )
          );
      }

      .goosialize-google-day-column strong,
      .goosialize-google-day-column small {
        font-size: 0.65rem;
      }

      .goosialize-google-hour-donut-layout {
        display: grid;
        grid-template-columns:
          130px minmax(0, 1fr);
        gap: 0.85rem;
        align-items: center;
      }

      .goosialize-google-hour-donut {
        width: 125px;
        height: 125px;
      }

      .goosialize-google-hour-legend {
        display: grid;
        gap: 0.3rem;
      }

      .goosialize-google-hour-legend > div {
        display: grid;
        grid-template-columns:
          0.55rem minmax(0,1fr) auto;
        gap: 0.4rem;
        align-items: center;
        font-size: 0.66rem;
      }

      .goosialize-google-hour-legend i {
        width: 0.5rem;
        height: 0.5rem;
        border-radius: 999px;
      }

      .goosialize-google-geo-card {
        padding: 0.8rem 0.9rem;
        border: 1px solid var(--border);
        border-radius: 0.5rem;
        background: var(--card);
      }

      .goosialize-google-geo-card h3 {
        margin: 0 0 0.7rem;
        font-size: 0.82rem;
        font-weight: 600;
      }

      .goosialize-google-geo-body {
        display: grid;
        grid-template-columns:
          minmax(0, 1fr);
        gap: 1.25rem;
        align-items: start;
      }

      @media (min-width: 800px) {
        .goosialize-google-geo-body {
          grid-template-columns:
            repeat(2, minmax(0, 1fr));
        }
      }

      .goosialize-google-country-map {
        margin-bottom: 1rem;
        min-width: 0;
      }

      .goosialize-google-country-map-svg {
        display: block;
        width: 100%;
        height: auto;
        max-height: 23rem;
        overflow: visible;
      }

      .goosialize-google-country-map-image {
        filter: brightness(0) invert(0.52);
        opacity: 0.6;
      }

      .goosialize-google-country-pin {
        fill: var(--primary);
        stroke: var(--card);
        stroke-width: 1.5;
        vector-effect: non-scaling-stroke;
        cursor: help;
        outline: none;
      }

      .goosialize-google-country-pin:hover,
      .goosialize-google-country-pin:focus {
        stroke: var(--foreground);
        stroke-width: 2.5;
      }

      .goosialize-google-map-tooltip {
        min-height: 1.3rem;
        color: var(--foreground);
        font-size: 0.72rem;
        font-weight: 600;
        text-align: center;
      }

      .goosialize-google-location-list {
        min-width: 0;
      }

      .goosialize-google-location-list h4 {
        margin: 0 0 0.6rem;
        font-size: 0.72rem;
        font-weight: 600;
      }

      .goosialize-google-location-legend,
      .goosialize-google-location-row {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 0.75rem;
        align-items: baseline;
        font-size: 0.66rem;
        padding: 0.35rem 0;
      }

      .goosialize-google-location-legend {
        color: var(--muted-foreground);
        border-bottom: 1px solid var(--border);
      }

      .goosialize-google-location-row + .goosialize-google-location-row {
        border-top: 1px solid var(--border);
      }

      .goosialize-google-location-row span {
        overflow-wrap: anywhere;
      }

      .goosialize-google-location-row strong {
        text-align: right;
        font-variant-numeric: tabular-nums;
      }

      .goosialize-google-location-note {
        color: var(--muted-foreground);
        font-size: 0.66rem;
        line-height: 1.4;
      }

      .goosialize-google-kpi-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 205px), 1fr));
        gap: 0.75rem;
        margin-bottom: 1rem;
      }

      .goosialize-google-admin-insight-grid {
        display: grid;
        grid-template-columns:
          minmax(0, 1fr);
        gap: 0.75rem;
      }

      @media (min-width: 900px) {
        .goosialize-google-admin-insight-grid {
          grid-template-columns:
            repeat(
              2,
              minmax(0, 1fr)
            );
        }
      }

      @media (min-width: 1280px) {
        .goosialize-google-admin-insight-grid {
          grid-template-columns:
            repeat(
              4,
              minmax(0, 1fr)
            );
        }
      }

      .goosialize-google-insight-card {
        border: 1px solid var(--border);
        background: var(--card);
        border-radius: 0.5rem;
        padding: 0.8rem 0.9rem;
      }

      .goosialize-google-insight-card h3 {
        margin: 0 0 0.75rem;
        font-size: 0.82rem;
        font-weight: 600;
        color: var(--foreground);
      }

      .goosialize-google-insight-list {
        display: grid;
        gap: 0.65rem;
      }

      .goosialize-google-insight-row > div:first-child {
        display: flex;
        justify-content: space-between;
        gap: 0.75rem;
        font-size: 0.72rem;
      }

      .goosialize-google-insight-track {
        height: 0.28rem;
        margin-top: 0.3rem;
        overflow: hidden;
        border-radius: 999px;
        background:
          color-mix(
            in srgb,
            var(--muted-foreground)
            12%,
            transparent
          );
      }

      .goosialize-google-insight-track span {
        display: block;
        height: 100%;
        border-radius: inherit;
        background: var(--primary);
      }

      .goosialize-google-insight-row small {
        display: block;
        margin-top: 0.18rem;
        font-size: 0.62rem;
        color: var(--muted-foreground);
      }

      .goosialize-google-section-intro h3 {
        margin: 0;
        font-size: 0.875rem;
        font-weight: 600;
      }

      .goosialize-google-section-intro p {
        margin: 0.15rem 0 0;
        font-size: 0.7rem;
        color: var(--muted-foreground);
      }

      .goosialize-google-links-chart {
        min-height: 270px;
        padding: 1rem 1.1rem;
        border: 1px solid var(--border);
        background: var(--card);
        border-radius: 0.5rem;
      }

      .goosialize-google-links-chart-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 1rem;
        margin-bottom: 0.5rem;
      }

      .goosialize-google-links-chart-header h3 {
        margin: 0;
        font-size: 0.875rem;
        font-weight: 600;
      }

      .goosialize-google-links-chart-header p {
        margin: 0.125rem 0 0;
        font-size: 0.6875rem;
        color: var(--muted-foreground);
      }

      .goosialize-google-chart-toggles {
        display: flex;
        flex-wrap: wrap;
        justify-content: flex-end;
        gap: 0.35rem;
      }

      .goosialize-google-chart-toggle {
        height: 1.8rem;
        padding: 0 0.55rem;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: transparent;
        font-size: 0.65rem;
        font-weight: 600;
        cursor: pointer;
        transition:
          opacity 120ms ease,
          border-color 120ms ease,
          color 120ms ease,
          background 120ms ease;
      }

      .goosialize-google-chart-toggle[aria-pressed="false"] {
        opacity: 0.42;
      }

      .goosialize-google-chart-toggle[aria-pressed="false"]:not(:disabled):is(:hover, :focus-visible) {
        opacity: 1;
      }

      .goosialize-google-chart-toggle:not(:disabled):is(:hover, :focus-visible) {
        background:
          color-mix(
            in srgb,
            var(--foreground)
            5%,
            transparent
          );
      }

      .goosialize-google-chart-legend {
        display: flex;
        gap: 0.75rem;
        font-size: 0.65rem;
        color: var(--muted-foreground);
      }

      .goosialize-google-chart-legend span {
        display: inline-flex;
        align-items: center;
        gap: 0.3rem;
      }

      .goosialize-google-chart-legend i {
        display: inline-block;
        width: 1rem;
        height: 2px;
      }

      .goosialize-google-links-chart-shell {
        position: relative;
        height: 230px;
      }

      .goosialize-google-links-chart-shell svg {
        width: 100%;
        height: 100%;
        display: block;
      }

      .goosialize-google-chart-tooltip {
        position: absolute;
        display: none;
        z-index: 20;
        min-width: 9rem;
        padding: 0.55rem 0.65rem;
        border: 1px solid var(--border);
        background: var(--popover);
        border-radius: 0.4rem;
        box-shadow:
          0 8px 24px
          rgba(0,0,0,.18);
        font-size: 0.65rem;
        pointer-events: none;
      }

      .goosialize-google-chart-tooltip strong {
        display: block;
        margin-bottom: 0.35rem;
      }

      .goosialize-google-chart-tooltip div {
        display: flex;
        justify-content: space-between;
        gap: 1rem;
        padding: 0.08rem 0;
      }

    `;

    document.head.append(style);
  }

  class GoosializeGooglePage
    extends HTMLElement {
    constructor() {
      super();

      this.product = 'analytics';
      this.analyticsCountry = 'all';
      this.analyticsReportingScope = null;
      this.properties = [];
      this.propertyId = '';
      this.days = 30;
      this.data = null;
      this.loading = false;
      this.loadingProgress = 0;
      this.loadingPreviousProgress = 0;
      this.loadingStatus = '';
      this.error = null;

      this.productStates = {
        analytics: {
          properties: [],
          propertyId: '',
          days: 30,
          data: null,
          error: null,
          loaded: false,
        },

        search_console: {
          properties: [],
          propertyId: '',
          days: 30,
          data: null,
          error: null,
          loaded: false,
        },
      };

    }

    connectedCallback() {
      ensureDashboardStyles();
      this.render();
      this.load();
    }

    disconnectedCallback() {
    }

    saveProductState(
      product = this.product
    ) {
      const state =
        this.productStates?.[product];

      if (!state) {
        return;
      }

      state.properties =
        Array.isArray(
          this.properties
        )
          ? [...this.properties]
          : [];

      state.propertyId =
        String(
          this.propertyId
          || ''
        );

      state.days =
        Number(
          this.days
          || 30
        );

      state.data =
        this.data;

      state.error =
        this.error;
    }

    restoreProductState(
      product
    ) {
      const state =
        this.productStates?.[product];

      if (!state) {
        return false;
      }

      this.properties =
        Array.isArray(
          state.properties
        )
          ? [...state.properties]
          : [];

      this.propertyId =
        String(
          state.propertyId
          || ''
        );

      this.days =
        Number(
          state.days
          || 30
        );

      this.data =
        state.data
        ?? null;

      this.error =
        state.error
        ?? null;

      this.loading = false;
      this.loadingProgress = 0;
      this.loadingPreviousProgress = 0;
      this.loadingStatus = '';

      return (
        state.loaded === true
      );
    }

    markProductLoaded(
      product = this.product
    ) {
      const state =
        this.productStates?.[product];

      if (!state) {
        return;
      }

      this.saveProductState(
        product
      );

      state.loaded = true;
    }

    async apiGet(path) {
      const response =
        await fetch(
          apiUrl(path),
          {
            method: 'GET',
            headers: apiHeaders(),
            credentials: 'same-origin',
            cache: 'no-store',
          }
        );

      let payload = null;

      try {
        payload =
          await response.json();
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const error =
          new Error(
            payload?.message
            || `Request failed with HTTP ${response.status}`
          );

        error.status =
          response.status;

        error.code =
          payload?.code
          ?? null;

        throw error;
      }

      return payload;
    }

    async load() {
      this.loading = true;
      this.loadingPreviousProgress = 0;
      this.loadingProgress = 0;
      this.loadingStatus =
        this.product === 'analytics'
          ? 'Loading available properties…'
          : 'Loading Search Console…';
      this.error = null;
      this.render();

      try {
        const propertiesPath =
          this.product === 'search_console'
            ? '/goosialize-google/search-console/properties'
            : '/goosialize-google/properties';

        const payload =
          await this.apiGet(
            propertiesPath
          );

        this.properties =
          Array.isArray(payload?.data)
            ? payload.data
            : [];

        if (
          this.product === 'analytics'
        ) {
          this.analyticsReportingScope = payload?.reporting_scope ?? null;
          const choices = this.analyticsReportingScope?.countries ?? [];
          if (!choices.some(choice => choice.id === this.analyticsCountry)) {
            this.analyticsCountry = 'all';
          }
          this.loadingPreviousProgress =
            this.loadingProgress;
          this.loadingProgress = 5;
          this.loadingStatus =
            'Preparing analytics dashboard…';
          this.render();
        } else if (
          this.product === 'search_console'
        ) {
          this.loadingPreviousProgress =
            this.loadingProgress;
          this.loadingProgress = 10;
          this.loadingStatus =
            'Preparing Search Console dashboard…';
          this.render();
        }

        if (
          this.propertyId === ''
          && this.properties.length > 0
        ) {
          this.propertyId =
            this.product === 'search_console'
              ? String(
                  this.properties[0]
                    .site_url
                  || ''
                )
              : String(
                  this.properties[0]
                    .property_id
                  || ''
                );
        }

        if (this.propertyId) {
          await this.loadDashboard(
            false
          );
        } else {
          this.data = null;
        }

        this.markProductLoaded();
      } catch (error) {
        this.error =
          error instanceof Error
            ? error.message
            : this.product
                === 'search_console'
              ? 'Google Search Console could not be loaded.'
              : 'Google Analytics could not be loaded.';
      } finally {
        this.loading = false;
        this.render();
      }
    }

    async loadDashboard(
      manageState = true
    ) {
      if (this.propertyId === '') {
        this.data = null;
        this.render();
        return;
      }

      if (manageState) {
        this.loading = true;
        this.loadingPreviousProgress = 0;
        this.loadingProgress =
          this.product === 'analytics'
            ? 5
            : 0;
        this.loadingStatus =
          this.product === 'analytics'
            ? 'Preparing analytics dashboard…'
            : 'Loading Search Console…';
        this.error = null;
        this.render();
      }

      try {
        const query =
          new URLSearchParams();

        if (
          this.product
          === 'search_console'
        ) {
          query.set(
            'site_url',
            this.propertyId
          );
        } else {
          query.set(
            'property_id',
            this.propertyId
          );
          query.set('country', this.analyticsCountry);
        }

        query.set(
          'days',
          String(this.days)
        );

        if (
          this.product === 'analytics'
        ) {
          const packages = [
            {
              id: 'overview',
              progress: 15,
              status:
                'Loading overview metrics…',
            },
            {
              id: 'trend',
              progress: 30,
              status:
                'Loading visitor trends…',
            },
            {
              id: 'top_pages',
              progress: 40,
              status:
                'Loading top pages…',
            },
            {
              id: 'audience',
              progress: 55,
              status:
                'Loading traffic and devices…',
            },
            {
              id: 'geo',
              progress: 70,
              status:
                'Loading visitor locations…',
            },
            {
              id: 'timing',
              progress: 82,
              status:
                'Loading busiest days and hours…',
            },
            {
              id: 'events',
              progress: 92,
              status:
                'Loading events…',
            },
            {
              id: 'demographics',
              progress: 97,
              status:
                'Loading optional demographics…',
            },
          ];

          this.data = {};

          for (
            const item
            of packages
          ) {
            this.loadingStatus =
              item.status;

            this.render();

            const packageQuery =
              new URLSearchParams(
                query
              );

            packageQuery.set(
              'package',
              item.id
            );

            const payload =
              await this.apiGet(
                `/goosialize-google/analytics?${packageQuery.toString()}`
              );

            const {
              ok,
              package:
                loadedPackage,
              ...packageData
            } = payload || {};

            this.data = {
              ...(this.data || {}),
              ...packageData,
            };

            this.loadingPreviousProgress =
              this.loadingProgress;

            this.loadingProgress =
              item.progress;

            this.render();

            if (
              item.id === 'overview'
              && packageData.empty === true
            ) {
              this.data = {
                ...(this.data || {}),
                empty: true,
              };

              this.loadingPreviousProgress =
                this.loadingProgress;

              this.loadingProgress = 100;
              this.loadingStatus =
                'No analytics data available';

              this.render();

              await new Promise(
                (resolve) =>
                  window.setTimeout(
                    resolve,
                    320
                  )
              );

              break;
            }
          }

          if (
            this.data?.empty !== true
          ) {
            this.data = {
            ...(this.data || {}),
            empty:
              Number(
                this.data
                  ?.overview
                  ?.activeUsers
                || 0
              ) === 0
              && (
                !Array.isArray(
                  this.data?.top_pages
                )
                || this.data
                    .top_pages
                    .length === 0
              )
              && (
                !Array.isArray(
                  this.data
                    ?.traffic_channels
                )
                || this.data
                    .traffic_channels
                    .length === 0
              ),
            };

            this.loadingPreviousProgress =
              this.loadingProgress;

            this.loadingProgress = 100;
            this.loadingStatus =
              'Dashboard ready';
          }

          this.render();

          await new Promise(
            (resolve) =>
              window.setTimeout(
                resolve,
                220
              )
          );
        } else {
          const packages = [
            {
              id: 'overview',
              progress: 25,
              status:
                'Loading search overview…',
            },
            {
              id: 'trend',
              progress: 50,
              status:
                'Loading daily search performance…',
            },
            {
              id: 'content',
              progress: 75,
              status:
                'Loading queries and pages…',
            },
            {
              id: 'breakdowns',
              progress: 95,
              status:
                'Loading devices and countries…',
            },
          ];

          this.data = {};

          for (
            const item
            of packages
          ) {
            this.loadingStatus =
              item.status;

            this.render();

            const packageQuery =
              new URLSearchParams(
                query
              );

            packageQuery.set(
              'package',
              item.id
            );

            const payload =
              await this.apiGet(
                `/goosialize-google/search-console/performance?${packageQuery.toString()}`
              );

            const {
              ok,
              package:
                loadedPackage,
              ...packageData
            } = payload || {};

            this.data = {
              ...(this.data || {}),
              ...packageData,
            };

            this.loadingPreviousProgress =
              this.loadingProgress;

            this.loadingProgress =
              item.progress;

            this.render();

            if (
              item.id === 'overview'
              && packageData.empty === true
            ) {
              this.data = {
                ...(this.data || {}),
                empty: true,
              };

              this.loadingPreviousProgress =
                this.loadingProgress;

              this.loadingProgress = 100;
              this.loadingStatus =
                'No Search Console data available';

              this.render();

              await new Promise(
                (resolve) =>
                  window.setTimeout(
                    resolve,
                    320
                  )
              );

              break;
            }
          }

          if (
            this.data?.empty !== true
          ) {
            this.data = {
              ...(this.data || {}),
              empty: false,
            };

            this.loadingPreviousProgress =
              this.loadingProgress;

            this.loadingProgress = 100;
            this.loadingStatus =
              'Dashboard ready';

            this.render();

            await new Promise(
              (resolve) =>
                window.setTimeout(
                  resolve,
                  220
                )
            );
          }
        }
      } catch (error) {
        this.data = null;

        this.error =
          error instanceof Error
            ? error.message
            : this.product
                === 'search_console'
              ? 'Google Search Console could not be loaded.'
              : 'Google Analytics could not be loaded.';
      } finally {
        if (manageState) {
          this.loading = false;
          this.loadingStatus = '';

          if (
            this.error === null
          ) {
            this.markProductLoaded();
          } else {
            this.saveProductState();
          }

          this.render();
        } else {
          if (
            this.error === null
          ) {
            this.markProductLoaded();
          } else {
            this.saveProductState();
          }
        }
      }
    }

    render() {
      this.replaceChildren();

      const root =
        element('section');

      root.className =
        'space-y-4 px-6 pb-6';

      const productNav =
        element('div');

      productNav.className =
        'flex gap-1 overflow-x-auto border-b border-border [scrollbar-width:none] [&::-webkit-scrollbar]:hidden';

      productNav.setAttribute(
        'aria-label',
        'Google product'
      );

      for (
        const [id, label]
        of [
          ['analytics', 'Google Analytics'],
          ['search_console', 'Search Console'],
        ]
      ) {
        const active =
          this.product === id;

        const button =
          element(
            'button',
            label
          );

        button.type = 'button';

        button.disabled =
          this.loading;

        button.className =
          active
            ? 'flex shrink-0 items-center whitespace-nowrap border-b-2 border-primary px-3 py-2 text-sm font-medium text-primary'
            : 'flex shrink-0 items-center whitespace-nowrap border-b-2 border-transparent px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:border-border hover:text-foreground';

        button.setAttribute(
          'aria-pressed',
          active
            ? 'true'
            : 'false'
        );

        button.addEventListener(
          'click',
          () => {
            if (
              this.product === id
              || this.loading
            ) {
              return;
            }

            this.saveProductState();

            this.product = id;

            const cached =
              this.restoreProductState(
                id
              );

            if (cached) {
              this.render();
              return;
            }

            this.properties = [];
            this.propertyId = '';
            this.days = 30;
            this.data = null;
            this.error = null;

            this.load();
          }
        );

        productNav.append(button);
      }

      root.append(productNav);

      const toolbar =
        element('section');

      toolbar.className =
        'flex flex-col gap-3 sm:flex-row sm:items-end';

      const propertyGroup =
        element('label');

      propertyGroup.className =
        'min-w-0 flex-1';

      const propertyLabel =
        element(
          'span',
          this.product === 'search_console'
            ? 'Search Console property'
            : 'Property'
        );

      propertyLabel.className =
        'block text-xs font-medium text-muted-foreground';

      const property =
        element('select');

      property.className =
        'mt-1 h-10 w-full rounded-lg border border-input bg-muted/50 px-3 py-2 text-sm text-foreground shadow-sm focus:outline-none focus:ring-1 focus:ring-ring';

      property.setAttribute(
        'aria-label',
        this.product === 'search_console'
          ? 'Search Console property'
          : 'GA4 property'
      );

      property.disabled =
        this.loading;

      if (
        this.properties.length === 0
      ) {
        const option =
          element(
            'option',
            this.product === 'search_console'
              ? 'No accessible Search Console properties'
              : 'No accessible properties'
          );

        option.value = '';
        property.append(option);
        property.disabled = true;
      } else {
        for (
          const item
          of this.properties
        ) {
          const optionLabel =
            this.product === 'search_console'
              ? String(
                  item.site_url
                  || ''
                )
              : `${item.property_name} — ${item.account_name}`;

          const optionValue =
            this.product === 'search_console'
              ? String(
                  item.site_url
                  || ''
                )
              : String(
                  item.property_id
                  || ''
                );

          const option =
            element(
              'option',
              optionLabel
            );

          option.value =
            optionValue;

          option.selected =
            option.value
              === this.propertyId;

          property.append(option);
        }
      }

      property.addEventListener(
        'change',
        () => {
          this.propertyId =
            property.value;

          this.loadDashboard();
        }
      );

      propertyGroup.append(
        propertyLabel,
        property
      );

      const periodGroup =
        element('div');

      periodGroup.className =
        'shrink-0';

      const periodLabel =
        element(
          'div',
          'Period'
        );

      periodLabel.className =
        'text-xs font-medium text-muted-foreground';

      const periodControls =
        element('div');

      periodControls.className =
        'inline-flex h-10 items-center rounded-md border border-border bg-background p-1 shadow-sm';

      periodControls.setAttribute(
        'role',
        'group'
      );

      periodControls.setAttribute(
        'aria-label',
        this.product === 'search_console'
          ? 'Search Console period'
          : 'Analytics period'
      );

      for (
        const days
        of [7, 30, 90]
      ) {
        const active =
          days === this.days;

        const button =
          element(
            'button',
            `${days} days`
          );

        button.type =
          'button';

        button.disabled =
          this.loading;

        button.className =
          active
            ? 'h-8 rounded-md bg-primary px-3 text-sm font-medium text-primary-foreground'
            : 'h-8 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground';

        button.setAttribute(
          'aria-pressed',
          active
            ? 'true'
            : 'false'
        );

        button.addEventListener(
          'click',
          () => {
            if (
              days === this.days
              || this.loading
            ) {
              return;
            }

            this.days = days;

            this.loadDashboard();
          }
        );

        periodControls.append(
          button
        );
      }

      periodGroup.append(
        periodLabel,
        periodControls
      );

      const refreshButton =
        element('button');

      refreshButton.type =
        'button';

      refreshButton.disabled =
        this.loading
        || this.propertyId === '';

      refreshButton.className =
        'goosialize-google-refresh-button';

      refreshButton.setAttribute(
        'aria-label',
        this.loading
          ? 'Refreshing data'
          : 'Refresh data'
      );

      refreshButton.title =
        this.loading
          ? 'Refreshing data…'
          : 'Refresh data';

      const refreshIcon =
        element('span', '↻');

      refreshIcon.className =
        'goosialize-google-refresh-icon';

      refreshIcon.setAttribute(
        'aria-hidden',
        'true'
      );

      refreshButton.append(
        refreshIcon
      );

      if (this.loading) {
        refreshButton.classList.add(
          'is-loading'
        );
      }

      refreshButton.addEventListener(
        'click',
        () => {
          if (
            this.loading
            || this.propertyId === ''
          ) {
            return;
          }

          this.saveProductState();
          this.loadDashboard();
        }
      );

      refreshButton.classList.add(
        'goosialize-google-period-refresh'
      );

      const periodRow =
        element('div');

      periodRow.className =
        'goosialize-google-period-row mt-1';

      periodRow.append(
        periodControls,
        refreshButton
      );

      periodGroup.replaceChildren(
        periodLabel,
        periodRow
      );

      toolbar.append(propertyGroup);

      if (this.product === 'analytics') {
        const choices = this.analyticsReportingScope?.countries ?? [];
        if (choices.length > 1) {
          const countryGroup = element('label');
          countryGroup.className = 'min-w-0 sm:shrink-0';
          const countryLabel = element('span', 'Country');
          countryLabel.className = 'block text-xs font-medium text-muted-foreground';
          const country = element('select');
          country.className = property.className;
          country.setAttribute('aria-label', 'Analytics country');
          country.disabled = this.loading;
          for (const choice of choices) {
            const option = element('option', String(choice.label));
            option.value = String(choice.id);
            option.selected = option.value === this.analyticsCountry;
            country.append(option);
          }
          country.addEventListener('change', () => {
            this.analyticsCountry = country.value;
            this.loadDashboard();
          });
          countryGroup.append(countryLabel, country);
          toolbar.append(countryGroup);
        }
      }
      toolbar.append(periodGroup);
      root.append(toolbar);

      if (this.product === 'analytics' && this.analyticsReportingScope) {
        const hosts = this.analyticsReportingScope.hostnames ?? [];
        const selected = (this.analyticsReportingScope.countries ?? [])
          .find(choice => choice.id === this.analyticsCountry);
        const scope = element('p', 'Reporting scope: ' +
          (hosts.length ? hosts.join(', ') : 'All property hostnames') +
          ' · ' + (selected?.label ?? 'All countries'));
        scope.className = 'text-xs text-muted-foreground';
        root.append(scope);
      }

      if (this.loading) {
        const progressPanel =
          element('section');

        progressPanel.className =
          'goosialize-google-loading-panel';

        progressPanel.setAttribute(
          'aria-live',
          'polite'
        );

        const progressHeader =
          element('div');

        progressHeader.className =
          'goosialize-google-loading-header';

        const status =
          element(
            'span',
            this.loadingStatus
            || (
              this.product
                === 'search_console'
                ? 'Loading Search Console…'
                : 'Loading Google Analytics…'
            )
          );

        const percentage =
          element(
            'strong',
            (
              this.product === 'analytics'
              || this.product === 'search_console'
            )
              ? `${Math.round(
                  this.loadingProgress
                )}% complete`
              : ''
          );

        progressHeader.append(
          status,
          percentage
        );

        const progress =
          element('div');

        progress.className =
          'goosialize-google-loading-track';

        progress.setAttribute(
          'role',
          'progressbar'
        );

        progress.setAttribute(
          'aria-busy',
          'true'
        );

        progress.setAttribute(
          'aria-label',
          this.product === 'search_console'
            ? 'Loading Search Console data'
            : 'Loading Google Analytics data'
        );

        const progressBar =
          element('div');

        progressBar.className =
          'goosialize-google-loading-value';

        if (
          this.product === 'analytics'
          || this.product === 'search_console'
        ) {
          progress.setAttribute(
            'aria-valuemin',
            '0'
          );

          progress.setAttribute(
            'aria-valuemax',
            '100'
          );

          progress.setAttribute(
            'aria-valuenow',
            String(
              Math.round(
                this.loadingProgress
              )
            )
          );

          const fromProgress =
            Math.max(
              0,
              Math.min(
                100,
                Number(
                  this.loadingPreviousProgress
                  || 0
                )
              )
            );

          const toProgress =
            Math.max(
              0,
              Math.min(
                100,
                Number(
                  this.loadingProgress
                  || 0
                )
              )
            );

          progressBar.style.width =
            `${toProgress}%`;

          if (
            toProgress !== fromProgress
          ) {
            progressBar.animate(
              [
                {
                  width:
                    `${fromProgress}%`,
                },
                {
                  width:
                    `${toProgress}%`,
                },
              ],
              {
                duration: 520,
                easing:
                  'cubic-bezier(0.22, 1, 0.36, 1)',
                fill: 'both',
              }
            );
          }
        } else {
          progressBar.classList.add(
            'is-indeterminate'
          );
        }

        progress.append(
          progressBar
        );

        const hint =
          element(
            'small',
            this.product === 'analytics'
              ? 'Loading live GA4 data. You can safely wait on this page.'
              : 'Loading live Search Console data…'
          );

        progressPanel.append(
          progressHeader,
          progress,
          hint
        );

        root.append(
          progressPanel
        );

        this.append(root);
        return;
      }

      if (this.error) {
        const panel =
          element('section');

        panel.className =
          'rounded-md border border-destructive/40 bg-destructive/10 p-4 text-sm';

        panel.setAttribute(
          'role',
          'alert'
        );

        const title =
          element(
            'strong',
            this.product === 'search_console'
              ? 'Google Search Console could not be loaded'
              : 'Google Analytics could not be loaded'
          );

        title.className =
          'block font-semibold text-destructive';

        const message =
          element(
            'p',
            this.error
          );

        message.className =
          'mt-1 text-sm text-muted-foreground';

        panel.append(
          title,
          message
        );

        root.append(panel);
        this.append(root);
        return;
      }

      if (
        this.properties.length === 0
      ) {
        const panel =
          element('section');

        panel.className =
          'rounded-lg border border-border bg-card p-5';

        const title =
          element(
            'strong',
            this.product === 'search_console'
              ? 'No accessible Search Console properties'
              : 'No accessible Google Analytics properties'
          );

        title.className =
          'font-semibold';

        const copy =
          element(
            'p',
            this.product === 'search_console'
              ? 'The configured Google account does not currently expose any Search Console properties.'
              : 'The configured Google account does not currently expose any GA4 properties.'
          );

        copy.className =
          'mt-1 text-sm text-muted-foreground';

        panel.append(
          title,
          copy
        );

        root.append(panel);
        this.append(root);
        return;
      }

      if (!this.data) {
        this.append(root);
        return;
      }

      const heading =
        element('header');

      heading.className =
        'space-y-0.5 pt-1';

      const title =
        element(
          'h2',
          this.product === 'search_console'
            ? (
                this.data?.property?.site_url
                || 'Google Search Console'
              )
            : (
                this.data?.property?.name
                || 'Google Analytics'
              )
        );

      title.className =
        'text-xl font-semibold tracking-tight text-foreground';

      const period =
        element(
          'p',
          `${this.data?.period?.start_date || ''} — ${this.data?.period?.end_date || ''}`
        );

      period.className =
        'text-sm text-muted-foreground';

      heading.append(
        title,
        period
      );

      root.append(heading);
      this.appendVideoSocialTools(root);

      if (
        this.data.empty === true
      ) {
        const panel =
          element('section');

        panel.className =
          'rounded-lg border border-border bg-card py-12 text-center';

        const title =
          element(
            'h3',
            this.product === 'search_console'
              ? 'No Search Console data'
              : 'No analytics data'
          );

        title.className =
          'text-sm font-medium text-foreground';

        const copy =
          element(
            'p',
            this.product === 'search_console'
              ? 'No Search Console data for this period.'
              : 'No analytics data for this period.'
          );

        copy.className =
          'mt-2 text-sm text-muted-foreground';

        const help =
          element(
            'p',
            this.product === 'search_console'
              ? 'Try another period or confirm that this property has search performance data.'
              : 'Try another period or confirm that this GA4 property is receiving traffic.'
          );

        help.className =
          'mt-1 text-sm text-muted-foreground';

        panel.append(
          title,
          copy,
          help
        );

        root.append(panel);
        this.append(root);
        return;
      }

      if (
        this.product === 'analytics'
      ) {
        this.appendAnalyticsTrendChart(
          root,
          this.data.trend
        );
      } else if (
        this.product === 'search_console'
      ) {
        this.appendSearchConsoleTrendChart(
          root,
          this.data.trend
        );
      }

      const metrics =
        this.data.overview
        || {};

      const cards =
        element('section');

      cards.className =
        'grid gap-4 sm:grid-cols-2 xl:grid-cols-4';

      cards.setAttribute(
        'aria-label',
        this.product === 'search_console'
          ? 'Search Console overview'
          : 'Analytics overview'
      );

      const definitions =
        this.product === 'search_console'
          ? [
              [
                'Clicks',
                formatInteger(
                  metrics.clicks
                ),
                'fa-arrow-pointer',
                'violet',
                '↗',
              ],
              [
                'Impressions',
                formatInteger(
                  metrics.impressions
                ),
                'fa-eye',
                'blue',
                '◉',
              ],
              [
                'CTR',
                formatPercent(
                  metrics.ctr
                ),
                'fa-percent',
                'teal',
                '%',
              ],
              [
                'Average position',
                formatDecimal(
                  metrics.position,
                  1
                ),
                'fa-ranking-star',
                'amber',
                '#',
              ],
            ]
          : [
              [
                'Active users',
                formatInteger(
                  metrics.activeUsers
                ),
                'fa-users',
                'violet',
                '●',
              ],
              [
                'New users',
                formatInteger(
                  metrics.newUsers
                ),
                'fa-user-plus',
                'violet',
                '+',
              ],
              [
                'Sessions',
                formatInteger(
                  metrics.sessions
                ),
                'fa-rotate',
                'blue',
                '↻',
              ],
              [
                'Views',
                formatInteger(
                  metrics.screenPageViews
                ),
                'fa-eye',
                'cyan',
                '◉',
              ],
              [
                'Engagement',
                formatPercent(
                  metrics.engagementRate
                ),
                'fa-bullseye',
                'green',
                '◆',
              ],
              [
                'Avg. session',
                formatDuration(
                  metrics.averageSessionDuration
                ),
                'fa-clock',
                'amber',
                '◷',
              ],
              [
                'Events',
                formatInteger(
                  metrics.eventCount
                ),
                'fa-bolt',
                'pink',
                'ϟ',
              ],
              [
                'Key events',
                formatInteger(
                  metrics.keyEvents
                ),
                'fa-star',
                'orange',
                '★',
              ],
            ];

      cards.replaceChildren();

      cards.className =
        this.product === 'search_console'
          ? 'goosialize-google-kpi-grid goosialize-google-search-kpi-grid'
          : 'goosialize-google-kpi-grid';

      cards.style.display = '';
      cards.style.gridTemplateColumns = '';
      cards.style.gap = '';

      for (
        const [
          label,
          value,
          iconClass,
          tone,
          fallback,
        ]
        of definitions
      ) {
        cards.append(
          googleMetricCard(
            label,
            value,
            iconClass,
            tone,
            fallback
          )
        );
      }

      for (
        const card
        of Array.from(
          cards.children
        )
      ) {
        const raw =
          String(
            card.textContent
            || ''
          );

        const label =
          Object.keys(
            GOOGLE_METRIC_HELP
          ).find(
            (candidate) =>
              raw.includes(candidate)
          );

        if (!label) {
          continue;
        }

        card.style.position =
          'relative';

        const info =
          googleInfoIcon(
            googleMetricHelp(label),
            `${label} information`
          );

        info.classList.add(
          'goosialize-google-kpi-info'
        );

        card.append(info);
      }

      root.append(cards);

      if (
        this.product === 'search_console'
        && this.data?.empty !== true
      ) {
        this.appendSearchConsoleHighlights(
          root
        );
      }

      if (
        this.product === 'analytics'
      ) {
        this.appendTable(
          root,
          'Top pages',
          this.data.top_pages,
          [['pagePath', 'Page']],
          [
            ['screenPageViews', 'Views'],
            ['activeUsers', 'Users'],
          ],
          10
        );
      }

      const tables =
        element('section');

      tables.className =
        'goosialize-google-detail-grid';

      if (
        this.product === 'search_console'
      ) {
        const searchMetrics = [
          [
            'clicks',
            'Clicks',
            formatInteger,
          ],
          [
            'impressions',
            'Impressions',
            formatInteger,
          ],
          [
            'ctr',
            'CTR',
            formatPercent,
          ],
          [
            'position',
            'Position',
            (value) =>
              formatDecimal(
                value,
                1
              ),
          ],
        ];

        const searchInsights =
          element('section');

        searchInsights.className =
          'goosialize-google-search-insight-layout';

        this.appendSearchConsoleInsight(
          searchInsights,
          'Top queries',
          this.data.top_queries,
          'query'
        );

        this.appendSearchConsoleDimensionVisual(
          searchInsights,
          'Search devices',
          this.data.devices,
          'device',
          true
        );

        this.appendSearchConsoleDimensionVisual(
          searchInsights,
          'Search countries',
          this.data.countries,
          'country',
          false
        );

        if (
          searchInsights.childElementCount > 0
        ) {
          root.append(
            searchInsights
          );
        }

        const searchPages =
          Array.isArray(
            this.data.top_pages
          )
            ? this.data.top_pages.map(
                (row) => ({
                  ...row,
                  page_display:
                    formatSearchPage(
                      row?.page
                    ),
                  page_full:
                    String(
                      row?.page
                      || ''
                    ),
                })
              )
            : [];

        this.appendSearchConsoleTable(
          root,
          'Search pages',
          searchPages,
          [['page_display', 'Page']],
          searchMetrics
        );
      } else {
        const audience =
          element('section');

        audience.className =
          'goosialize-google-admin-insight-grid';

        this.appendAdminInsight(
          audience,
          'Traffic channels',
          this.data.traffic_channels,
          'sessionDefaultChannelGroup',
          'sessions',
          'Sessions'
        );

        this.appendAdminInsight(
          audience,
          'Devices',
          this.data.devices,
          'deviceCategory',
          'sessions',
          'Sessions'
        );

        this.appendAdminInsight(
          audience,
          'Operating systems',
          this.data.operating_systems,
          'operatingSystem',
          'sessions',
          'Sessions'
        );

        this.appendAdminInsight(
          audience,
          'Top countries',
          this.data.countries,
          'country',
          'activeUsers',
          'Users'
        );

        if (
          audience.childElementCount > 0
        ) {
          root.append(audience);
        }

        this.appendVisitorLocations(
          root,
          this.data.countries,
          this.data.cities
        );

        const timing =
          element('section');

        timing.className =
          'goosialize-google-admin-insight-grid goosialize-google-timing-grid';

        this.appendBusiestDaysBars(
          timing,
          this.data.busy_days
        );

        this.appendBusiestHoursDonut(
          timing,
          this.data.busy_hours
        );

        if (
          timing.childElementCount > 0
        ) {
          root.append(timing);
        }

        const demographics =
          element('section');

        demographics.className =
          'goosialize-google-admin-insight-grid';

        this.appendAdminInsight(
          demographics,
          'Gender',
          this.data.gender,
          'userGender',
          'activeUsers',
          'Users'
        );

        this.appendAdminInsight(
          demographics,
          'Age',
          this.data.ages,
          'userAgeBracket',
          'activeUsers',
          'Users'
        );

        if (
          demographics.childElementCount > 0
        ) {
          const demoTitle =
            element('div');

          demoTitle.className =
            'goosialize-google-section-intro';

          demoTitle.append(
            element(
              'h3',
              'Audience demographics'
            ),
            element(
              'p',
              'Shown only when Google Analytics makes demographic data available.'
            )
          );

          root.append(
            demoTitle,
            demographics
          );
        }

        this.appendTable(
          root,
          'Events',
          this.data.events,
          [['eventName', 'Event']],
          [
            ['eventCount', 'Count'],
            ['totalUsers', 'Users'],
            ['keyEvents', 'Key events'],
          ]
        );
      }

      if (
        tables.childElementCount > 0
      ) {
        root.append(tables);
      }

      this.append(root);
    }

    appendVideoSocialTools(root) {
      if (!this.propertyId) return;
      const isSearch = this.product === 'search_console';
      const details = element('details');
      details.className = 'rounded-lg border border-border bg-card p-4';
      const summary = element('summary', isSearch ? 'Video SEO & indexing diagnostics' : 'Social SEO — organic traffic');
      summary.className = 'cursor-pointer text-sm font-semibold text-foreground';
      const body = element('section');
      body.className = 'mt-4 space-y-4';
      const info = element('p', isSearch
        ? 'Video search results for this property only. Google does not expose Instagram.com impressions or clicks here.'
        : 'Organic Social sessions reaching your website, grouped by source, medium, campaign and content. Not Instagram views or search impressions.');
      info.className = 'text-sm text-muted-foreground';
      body.append(info);
      const buttonClass = 'rounded-md border border-border bg-background px-3 py-2 text-sm font-medium hover:bg-accent disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-ring';
      const result = element('div');
      result.className = 'space-y-3';
      result.setAttribute('aria-live', 'polite');
      const report = element('button', isSearch ? 'Load video search report' : 'Load organic social report');
      report.type = 'button';
      report.className = buttonClass;
      const prop = this.propertyId;
      const days = this.days;
      const country = this.analyticsCountry;
      const paragraph = (parent, text) => {
        const node = element('p', text);
        node.className = 'text-sm text-muted-foreground';
        parent.append(node);
      };
      const table = (parent, title, columns, rows) => {
        const heading = element('h3', title);
        heading.className = 'text-sm font-semibold';
        parent.append(heading);
        if (!Array.isArray(rows) || rows.length === 0) {
          paragraph(parent, 'No data returned for this period.');
          return;
        }
        const wrapper = element('div');
        wrapper.className = 'overflow-x-auto';
        const grid = element('table');
        grid.className = 'w-full text-left text-sm';
        const head = element('thead');
        const headRow = element('tr');
        for (const [label] of columns) {
          const th = element('th', label);
          th.scope = 'col';
          th.className = 'border-b border-border p-2 text-xs font-medium text-muted-foreground';
          headRow.append(th);
        }
        head.append(headRow);
        grid.append(head);
        const tbody = element('tbody');
        for (const row of rows) {
          const tr = element('tr');
          for (const [, value] of columns) {
            const td = element('td', String(value(row) ?? '—'));
            td.className = 'border-b border-border p-2 break-all';
            tr.append(td);
          }
          tbody.append(tr);
        }
        grid.append(tbody);
        wrapper.append(grid);
        parent.append(wrapper);
      };
      report.addEventListener('click', async () => {
        report.disabled = true;
        result.replaceChildren(element('p', 'Loading report…'));
        const params = new URLSearchParams({ days: String(days), package: isSearch ? 'video' : 'organic_social' });
        params.set(isSearch ? 'site_url' : 'property_id', prop);
        if (!isSearch) params.set('country', country || 'all');
        try {
          const endpoint = isSearch ? '/goosialize-google/search-console/performance' : '/goosialize-google/analytics';
          const payload = await this.apiGet(endpoint + '?' + params);
          result.replaceChildren();
          if (isSearch) {
            if (payload?.overview) {
              const metrics = payload.overview;
              const kpis = element('div');
              kpis.className = 'grid grid-cols-2 gap-3 md:grid-cols-4';
              for (const [label, value] of [
                ['Clicks', formatInteger(metrics.clicks)],
                ['Impressions', formatInteger(metrics.impressions)],
                ['CTR', formatPercent(metrics.ctr)],
                ['Position', formatDecimal(metrics.position, 1)],
              ]) {
                const card = element('div'); card.className = 'rounded-md border border-border p-3';
                const caption = element('p', label); caption.className = 'text-xs text-muted-foreground';
                const metric = element('strong', value); metric.className = 'text-lg font-semibold';
                card.append(caption, metric); kpis.append(card);
              }
              result.append(kpis);
            } else paragraph(result, 'No video search results returned. This does not prove that videos are not indexed.');
            const columns = [['Clicks', r => formatInteger(r.clicks)], ['Impressions', r => formatInteger(r.impressions)],
              ['CTR', r => formatPercent(r.ctr)], ['Position', r => formatDecimal(r.position, 1)]];
            table(result, 'Video search pages', [['Page', r => r.page], ...columns], payload?.top_pages);
            table(result, 'Video search queries', [['Query', r => r.query], ...columns], payload?.top_queries);
          } else {
            const dim = field => row => row.dimensions?.[field];
            const metric = field => row => formatInteger(row.metrics?.[field]);
            table(result, 'Organic social acquisition', [
              ['Source', dim('sessionSource')], ['Medium', dim('sessionMedium')],
              ['Campaign', dim('sessionCampaignName')], ['Content', dim('sessionManualAdContent')],
              ['Sessions', metric('sessions')], ['Users', metric('activeUsers')], ['Key events', metric('keyEvents')]
            ], payload?.organic_social);
            paragraph(result, 'UTM content can identify a campaign link but is not proof of a specific Instagram view.');
          }
        } catch (error) {
          result.replaceChildren(element('p', error?.message || 'Report unavailable.'));
        } finally {
          report.disabled = false;
        }
      });
      body.append(report, result);

      const field = (label, placeholder, type = 'text') => {
        const group = element('label');
        group.className = 'block space-y-1 text-xs font-medium';
        const input = element('input');
        input.type = type;
        input.placeholder = placeholder;
        input.className = 'block w-full rounded-md border border-input bg-background px-3 py-2 text-sm';
        group.append(element('span', label), input);
        return [group, input];
      };
      if (isSearch) {
        const [group, input] = field('Inspect a URL in this property', 'https://example.com/videos/my-video', 'url');
        const status = element('div'); status.className = 'space-y-1'; status.setAttribute('aria-live', 'polite');
        const inspect = element('button', 'Inspect indexed URL');
        inspect.type = 'button'; inspect.className = buttonClass;
        inspect.addEventListener('click', async () => {
          if (!input.value.trim() || !input.checkValidity()) { status.textContent = 'Enter a valid absolute URL.'; return; }
          inspect.disabled = true;
          status.textContent = 'Inspecting indexed version…';
          try {
            const params = new URLSearchParams({site_url: prop, inspection_url: input.value.trim()});
            const data = await this.apiGet('/goosialize-google/search-console/inspect?' + params);
            status.replaceChildren();
            paragraph(status, 'Google indexed version only — not a live test or indexing request.');
            for (const [key,label] of Object.entries({
              verdict: 'Verdict', coverageState: 'Coverage', indexingState: 'Indexing state',
              robotsTxtState: 'Robots.txt', pageFetchState: 'Fetch state', lastCrawlTime: 'Last crawl',
              googleCanonical: 'Google canonical', userCanonical: 'Declared canonical'
            })) {
              if (data?.index_status?.[key] != null) {
                paragraph(status, label + ': ' + data.index_status[key]);
              }
            }
          } catch (error) {
            status.textContent = error?.message || 'Inspection unavailable.';
          } finally {
            inspect.disabled = false;
          }
        });
        body.append(group, inspect, status);
      } else {
        const [landingGroup, landing] = field('Website landing URL', 'https://example.com/videos/tutorial', 'url');
        const [reelGroup, reel] = field('Instagram Reel URL', 'https://www.instagram.com/reel/ABC123/', 'url');
        const [campaignGroup, campaign] = field('Campaign name', 'video-seo');
        const generated = element('input'); generated.readOnly = true; generated.setAttribute('aria-label', 'Generated UTM URL');
        generated.className = landing.className;
        const msg = element('p'); msg.setAttribute('aria-live','polite'); msg.className = 'text-sm text-muted-foreground';
        const generate = element('button', 'Generate trackable link'); generate.type = 'button'; generate.className = buttonClass;
        generate.addEventListener('click', () => {
          generated.value = '';
          try {
            const source = new URL(reel.value.trim());
            const target = new URL(landing.value.trim());
            const match = source.pathname.match(/^\/reels?\/([A-Za-z0-9_-]+)\/?$/);
            const hosts = this.analyticsReportingScope?.hostnames ?? [];
            if (source.protocol !== 'https:' || !['instagram.com','www.instagram.com'].includes(source.hostname)
              || !match || source.username || source.password
              || !['https:','http:'].includes(target.protocol) || target.username || target.password
              || (hosts.length && !hosts.includes(target.hostname.toLowerCase()))
              || !campaign.value.trim()) throw new Error('Use an eligible Instagram Reel, this website’s landing URL and a campaign name.');
            target.searchParams.set('utm_source','instagram');
            target.searchParams.set('utm_medium','social');
            target.searchParams.set('utm_campaign',campaign.value.trim());
            target.searchParams.set('utm_content','reel_' + match[1]);
            generated.value = target.toString();
            msg.textContent = 'Copy this link for an eligible Instagram link placement. Nothing is published automatically.';
          } catch (error) {
            msg.textContent = error?.message || 'Invalid link.';
          }
        });
        body.append(landingGroup, reelGroup, campaignGroup, generate, generated, msg);
      }
      details.append(summary, body);
      root.append(details);
    }

    appendSearchConsoleHighlights(
      root
    ) {
      const highlights = [];

      const query =
        Array.isArray(
          this.data?.top_queries
        )
          ? this.data.top_queries[0]
          : null;

      const page =
        Array.isArray(
          this.data?.top_pages
        )
          ? this.data.top_pages[0]
          : null;

      const device =
        Array.isArray(
          this.data?.devices
        )
          ? this.data.devices[0]
          : null;

      const country =
        Array.isArray(
          this.data?.countries
        )
          ? this.data.countries[0]
          : null;

      if (
        query?.query
      ) {
        highlights.push({
          title: 'Top query',
          value:
            String(query.query),
          meta:
            `${formatInteger(
              query.clicks || 0
            )} clicks · ${formatInteger(
              query.impressions || 0
            )} impressions`,
        });
      }

      if (
        page?.page
      ) {
        highlights.push({
          title: 'Best page',
          value:
            formatSearchPage(
              page.page
            ),
          meta:
            `${formatInteger(
              page.clicks || 0
            )} clicks · ${formatInteger(
              page.impressions || 0
            )} impressions`,
        });
      }

      if (
        device?.device
      ) {
        highlights.push({
          title: 'Top device',
          value:
            formatSearchDevice(
              device.device
            ),
          meta:
            `${formatInteger(
              device.impressions || 0
            )} impressions`,
        });
      }

      if (
        country?.country
      ) {
        highlights.push({
          title: 'Top country',
          value:
            formatSearchCountry(
              country.country
            ),
          meta:
            `${formatInteger(
              country.impressions || 0
            )} impressions`,
        });
      }

      if (
        highlights.length === 0
      ) {
        return;
      }

      const grid =
        element('section');

      grid.className =
        'goosialize-google-search-highlights';

      for (
        const item
        of highlights
      ) {
        const card =
          element('article');

        card.className =
          'goosialize-google-search-highlight';

        const titleNode =
          element(
            'small',
            item.title
          );

        const valueNode =
          element(
            'div',
            item.value
          );

        valueNode.className =
          'goosialize-google-search-highlight-value';

        valueNode.title =
          String(
            item.value
            || ''
          );

        const metaNode =
          element(
            'span',
            item.meta
          );

        card.append(
          titleNode,
          valueNode,
          metaNode
        );

        grid.append(card);
      }

      root.append(grid);
    }

    appendSearchConsoleTrendChart(
      root,
      rows
    ) {
      if (
        !Array.isArray(rows)
        || rows.length === 0
      ) {
        return;
      }

      const data =
        rows
          .map((row) => ({
            date:
              String(
                row?.date
                || ''
              ),
            clicks:
              Number(
                row?.clicks
                || 0
              ),
            impressions:
              Number(
                row?.impressions
                || 0
              ),
            ctr:
              Number(
                row?.ctr
                || 0
              ),
            position:
              Number(
                row?.position
                || 0
              ),
          }))
          .filter(
            (row) =>
              row.date !== ''
          )
          .sort(
            (a, b) =>
              a.date.localeCompare(
                b.date
              )
          );

      if (data.length === 0) {
        return;
      }

      const wrapper =
        element('section');

      wrapper.className =
        'goosialize-google-links-chart goosialize-google-search-chart';

      const header =
        element('div');

      header.className =
        'goosialize-google-links-chart-header';

      const headingBlock =
        element('div');

      const heading =
        element(
          'h3',
          'Search performance over time'
        );

      const period =
        element(
          'p',
          `${formatGaDate(data[0].date)} — ${formatGaDate(data[data.length - 1].date)}`
        );

      headingBlock.append(
        heading,
        period
      );

      const series = [
        {
          key: 'clicks',
          label: 'Clicks',
          color: '#8b5cf6',
          format: formatInteger,
          enabled: true,
        },
        {
          key: 'impressions',
          label: 'Impressions',
          color: '#3b82f6',
          format: formatInteger,
          enabled: true,
        },
        {
          key: 'ctr',
          label: 'CTR',
          color: '#14b8a6',
          format: formatPercent,
          enabled: false,
        },
        {
          key: 'position',
          label: 'Position',
          color: '#f59e0b',
          format:
            (value) =>
              formatDecimal(
                value,
                1
              ),
          enabled: false,
        },
      ];

      const active =
        new Set(
          series
            .filter(
              (item) =>
                item.enabled
            )
            .map(
              (item) =>
                item.key
            )
        );

      const toggles =
        element('div');

      toggles.className =
        'goosialize-google-chart-toggles';

      header.append(
        headingBlock,
        toggles
      );

      const chartShell =
        element('div');

      chartShell.className =
        'goosialize-google-links-chart-shell';

      wrapper.append(
        header,
        chartShell
      );

      const renderChart =
        () => {
          chartShell.replaceChildren();

          const ns =
            'http://www.w3.org/2000/svg';

          const svg =
            document.createElementNS(
              ns,
              'svg'
            );

          const width = 900;
          const height = 280;
          const left = 38;
          const right = 16;
          const top = 18;
          const bottom = 34;

          svg.setAttribute(
            'viewBox',
            `0 0 ${width} ${height}`
          );

          svg.setAttribute(
            'preserveAspectRatio',
            'xMidYMid meet'
          );

          svg.style.width =
            '100%';

          svg.style.height =
            '100%';

          svg.style.display =
            'block';

          const plotWidth =
            width - left - right;

          const plotHeight =
            height - top - bottom;

          const xFor =
            (index) =>
              left
              + (
                  data.length === 1
                    ? plotWidth / 2
                    : (
                        plotWidth
                        * index
                        / (
                          data.length - 1
                        )
                      )
                );

          const maxima = {};

          for (const item of series) {
            maxima[item.key] =
              Math.max(
                1,
                ...data.map(
                  (row) =>
                    Number(
                      row[item.key]
                      || 0
                    )
                )
              );
          }

          const yFor =
            (
              key,
              value
            ) =>
              top
              + plotHeight
              - (
                  Number(value || 0)
                  / maxima[key]
                  * plotHeight
                );

          for (
            let tick = 0;
            tick <= 4;
            tick += 1
          ) {
            const y =
              top
              + (
                  plotHeight
                  * tick
                  / 4
                );

            const line =
              document.createElementNS(
                ns,
                'line'
              );

            line.setAttribute(
              'x1',
              String(left)
            );

            line.setAttribute(
              'x2',
              String(
                width - right
              )
            );

            line.setAttribute(
              'y1',
              String(y)
            );

            line.setAttribute(
              'y2',
              String(y)
            );

            line.setAttribute(
              'stroke',
              'currentColor'
            );

            line.setAttribute(
              'stroke-opacity',
              '0.08'
            );

            line.setAttribute(
              'stroke-dasharray',
              '3 3'
            );

            svg.append(line);
          }

          const curve =
            (points) =>
              points
                .map(
                  (
                    point,
                    index
                  ) => {
                    if (index === 0) {
                      return (
                        `M ${point.x},${point.y}`
                      );
                    }

                    const previous =
                      points[index - 1];

                    const control =
                      (
                        previous.x
                        + point.x
                      ) / 2;

                    return (
                      `C ${control},${previous.y} ` +
                      `${control},${point.y} ` +
                      `${point.x},${point.y}`
                    );
                  }
                )
                .join(' ');

          for (const item of series) {
            if (
              !active.has(
                item.key
              )
            ) {
              continue;
            }

            const points =
              data.map(
                (
                  row,
                  index
                ) => ({
                  x:
                    xFor(index),
                  y:
                    yFor(
                      item.key,
                      row[item.key]
                    ),
                })
              );

            const path =
              document.createElementNS(
                ns,
                'path'
              );

            path.setAttribute(
              'd',
              curve(points)
            );

            path.setAttribute(
              'fill',
              'none'
            );

            path.setAttribute(
              'stroke',
              item.color
            );

            path.setAttribute(
              'stroke-width',
              '2'
            );

            path.setAttribute(
              'vector-effect',
              'non-scaling-stroke'
            );

            svg.append(path);

            points.forEach(
              (point) => {
                const marker =
                  document.createElementNS(
                    ns,
                    'circle'
                  );

                marker.setAttribute(
                  'cx',
                  String(point.x)
                );

                marker.setAttribute(
                  'cy',
                  String(point.y)
                );

                marker.setAttribute(
                  'r',
                  '4'
                );

                marker.setAttribute(
                  'fill',
                  item.color
                );

                marker.setAttribute(
                  'stroke',
                  item.color
                );

                marker.setAttribute(
                  'stroke-width',
                  '1.5'
                );

                svg.append(marker);
              }
            );
          }

          const tooltip =
            element('div');

          tooltip.className =
            'goosialize-google-chart-tooltip';

          data.forEach(
            (
              row,
              index
            ) => {
              const x =
                xFor(index);

              const hit =
                document.createElementNS(
                  ns,
                  'rect'
                );

              const previousX =
                index === 0
                  ? left
                  : (
                      xFor(index - 1)
                      + x
                    ) / 2;

              const nextX =
                index ===
                  data.length - 1
                  ? width - right
                  : (
                      x
                      + xFor(index + 1)
                    ) / 2;

              hit.setAttribute(
                'x',
                String(previousX)
              );

              hit.setAttribute(
                'y',
                String(top)
              );

              hit.setAttribute(
                'width',
                String(
                  Math.max(
                    1,
                    nextX - previousX
                  )
                )
              );

              hit.setAttribute(
                'height',
                String(plotHeight)
              );

              hit.setAttribute(
                'fill',
                'transparent'
              );

              hit.style.cursor =
                'crosshair';

              hit.addEventListener(
                'mouseenter',
                () => {
                  tooltip.replaceChildren();

                  tooltip.append(
                    element(
                      'strong',
                      formatGaDate(
                        row.date
                      )
                    )
                  );

                  for (
                    const item
                    of series
                  ) {
                    if (
                      !active.has(
                        item.key
                      )
                    ) {
                      continue;
                    }

                    const line =
                      element('div');

                    const label =
                      element(
                        'span',
                        item.label
                      );

                    label.style.color =
                      item.color;

                    line.append(
                      label,
                      element(
                        'b',
                        item.format(
                          row[item.key]
                        )
                      )
                    );

                    tooltip.append(line);
                  }

                  tooltip.style.display =
                    'block';

                  tooltip.style.left =
                    `${Math.min(
                      80,
                      Math.max(
                        6,
                        x / width * 100
                      )
                    )}%`;

                  tooltip.style.top =
                    '1rem';
                }
              );

              hit.addEventListener(
                'mouseleave',
                () => {
                  tooltip.style.display =
                    'none';
                }
              );

              svg.append(hit);
            }
          );

          chartShell.append(
            svg,
            tooltip
          );
        };

      const updateToggle =
        (
          button,
          item
        ) => {
          const enabled =
            active.has(
              item.key
            );

          button.setAttribute(
            'aria-pressed',
            enabled
              ? 'true'
              : 'false'
          );

          button.style.borderColor =
            enabled
              ? item.color
              : 'var(--border)';

          button.style.color =
            enabled
              ? item.color
              : 'var(--muted-foreground)';
        };

      for (const item of series) {
        const button =
          element(
            'button',
            item.label
          );

        button.type =
          'button';

        button.className =
          'goosialize-google-chart-toggle';

        updateToggle(
          button,
          item
        );

        button.addEventListener(
          'click',
          () => {
            if (
              active.has(
                item.key
              )
            ) {
              if (
                active.size === 1
              ) {
                return;
              }

              active.delete(
                item.key
              );
            } else {
              active.add(
                item.key
              );
            }

            updateToggle(
              button,
              item
            );

            renderChart();
          }
        );

        toggles.append(button);
      }

      renderChart();

      root.append(wrapper);
    }

    appendAnalyticsTrendChart(
      root,
      rows
    ) {
      if (
        !Array.isArray(rows)
        || rows.length === 0
      ) {
        return;
      }

      const data =
        rows
          .map((row) => ({
            date:
              String(
                row?.dimensions?.date
                || ''
              ),
            views:
              Number(
                row?.metrics?.screenPageViews
                || 0
              ),
            sessions:
              Number(
                row?.metrics?.sessions
                || 0
              ),
            events:
              Number(
                row?.metrics?.eventCount
                || 0
              ),
            engagement:
              Number(
                row?.metrics?.engagementRate
                || 0
              ),
            duration:
              Number(
                row?.metrics?.averageSessionDuration
                || 0
              ),
          }))
          .filter(
            (row) =>
              row.date !== ''
          )
          .sort(
            (a, b) =>
              a.date.localeCompare(
                b.date
              )
          );

      if (data.length === 0) {
        return;
      }

      const wrapper =
        element('section');

      wrapper.className =
        'goosialize-google-links-chart';

      const header =
        element('div');

      header.className =
        'goosialize-google-links-chart-header';

      const headingBlock =
        element('div');

      const heading =
        element(
          'h3',
          'Visitors over time'
        );

      const period =
        element(
          'p',
          `${formatGaDate(data[0].date)} — ${formatGaDate(data[data.length - 1].date)}`
        );

      headingBlock.append(
        heading,
        period
      );

      const series = [
        {
          key: 'views',
          label: 'Views',
          color: '#8b5cf6',
          format: formatInteger,
          enabled: true,
        },
        {
          key: 'sessions',
          label: 'Sessions',
          color: '#3b82f6',
          format: formatInteger,
          enabled: true,
        },
        {
          key: 'events',
          label: 'Events',
          color: '#ec4899',
          format: formatInteger,
          enabled: true,
        },
        {
          key: 'engagement',
          label: 'Engagement',
          color: '#22c55e',
          format: formatPercent,
          enabled: false,
        },
        {
          key: 'duration',
          label: 'Avg. session',
          color: '#f59e0b',
          format: formatDuration,
          enabled: false,
        },
      ];

      const active =
        new Set(
          series
            .filter(
              (item) =>
                item.enabled
            )
            .map(
              (item) =>
                item.key
            )
        );

      const toggles =
        element('div');

      toggles.className =
        'goosialize-google-chart-toggles';

      header.append(
        headingBlock,
        toggles
      );

      const chartShell =
        element('div');

      chartShell.className =
        'goosialize-google-links-chart-shell';

      wrapper.append(
        header,
        chartShell
      );

      const renderChart =
        () => {
          chartShell.replaceChildren();

          const ns =
            'http://www.w3.org/2000/svg';

          const svg =
            document.createElementNS(
              ns,
              'svg'
            );

          const width = 900;
          const height = 280;
          const left = 38;
          const right = 16;
          const top = 18;
          const bottom = 34;

          svg.setAttribute(
            'viewBox',
            `0 0 ${width} ${height}`
          );

          svg.setAttribute(
            'preserveAspectRatio',
            'xMidYMid meet'
          );

          svg.style.width =
            '100%';

          svg.style.height =
            '100%';

          svg.style.display =
            'block';

          const plotWidth =
            width - left - right;

          const plotHeight =
            height - top - bottom;

          const xFor =
            (index) =>
              left
              + (
                  data.length === 1
                    ? plotWidth / 2
                    : (
                        plotWidth
                        * index
                        / (
                          data.length - 1
                        )
                      )
                );

          const maxima = {};

          for (
            const item
            of series
          ) {
            maxima[item.key] =
              Math.max(
                1,
                ...data.map(
                  (row) =>
                    Number(
                      row[item.key]
                      || 0
                    )
                )
              );
          }

          const yFor =
            (
              key,
              value
            ) =>
              top
              + plotHeight
              - (
                  Number(value || 0)
                  / maxima[key]
                  * plotHeight
                );

          for (
            let tick = 0;
            tick <= 4;
            tick += 1
          ) {
            const y =
              top
              + (
                  plotHeight
                  * tick
                  / 4
                );

            const line =
              document.createElementNS(
                ns,
                'line'
              );

            line.setAttribute(
              'x1',
              String(left)
            );

            line.setAttribute(
              'x2',
              String(width - right)
            );

            line.setAttribute(
              'y1',
              String(y)
            );

            line.setAttribute(
              'y2',
              String(y)
            );

            line.setAttribute(
              'stroke',
              'currentColor'
            );

            line.setAttribute(
              'stroke-opacity',
              '0.08'
            );

            line.setAttribute(
              'stroke-dasharray',
              '3 3'
            );

            svg.append(line);
          }

          const buildCurve =
            (points) =>
              points
                .map(
                  (
                    point,
                    index
                  ) => {
                    if (index === 0) {
                      return (
                        `M ${point.x},${point.y}`
                      );
                    }

                    const previous =
                      points[index - 1];

                    const control =
                      (
                        previous.x
                        + point.x
                      ) / 2;

                    return (
                      `C ${control},${previous.y} ` +
                      `${control},${point.y} ` +
                      `${point.x},${point.y}`
                    );
                  }
                )
                .join(' ');

          for (
            const item
            of series
          ) {
            if (
              !active.has(
                item.key
              )
            ) {
              continue;
            }

            const points =
              data.map(
                (
                  row,
                  index
                ) => ({
                  x:
                    xFor(index),

                  y:
                    yFor(
                      item.key,
                      row[item.key]
                    ),
                })
              );

            const path =
              document.createElementNS(
                ns,
                'path'
              );

            path.setAttribute(
              'd',
              buildCurve(points)
            );

            path.setAttribute(
              'fill',
              'none'
            );

            path.setAttribute(
              'stroke',
              item.color
            );

            path.setAttribute(
              'stroke-width',
              '2'
            );

            path.setAttribute(
              'vector-effect',
              'non-scaling-stroke'
            );

            svg.append(path);

            points.forEach(
              (point) => {
                const marker =
                  document.createElementNS(
                    ns,
                    'circle'
                  );

                marker.setAttribute(
                  'cx',
                  String(point.x)
                );

                marker.setAttribute(
                  'cy',
                  String(point.y)
                );

                marker.setAttribute(
                  'r',
                  '4'
                );

                marker.setAttribute(
                  'fill',
                  item.color
                );

                marker.setAttribute(
                  'stroke',
                  item.color
                );

                marker.setAttribute(
                  'stroke-width',
                  '1.5'
                );

                marker.setAttribute(
                  'vector-effect',
                  'non-scaling-stroke'
                );

                svg.append(marker);
              }
            );
          }

          const guide =
            document.createElementNS(
              ns,
              'line'
            );

          guide.setAttribute(
            'y1',
            String(top)
          );

          guide.setAttribute(
            'y2',
            String(
              top + plotHeight
            )
          );

          guide.setAttribute(
            'stroke',
            'currentColor'
          );

          guide.setAttribute(
            'stroke-opacity',
            '0'
          );

          guide.setAttribute(
            'stroke-dasharray',
            '3 3'
          );

          svg.append(guide);

          const tooltip =
            element('div');

          tooltip.className =
            'goosialize-google-chart-tooltip';

          data.forEach(
            (
              row,
              index
            ) => {
              const x =
                xFor(index);

              const previous =
                index === 0
                  ? left
                  : (
                      xFor(
                        index - 1
                      )
                      + x
                    ) / 2;

              const next =
                index
                  === data.length - 1
                  ? width - right
                  : (
                      x
                      + xFor(
                        index + 1
                      )
                    ) / 2;

              const hit =
                document.createElementNS(
                  ns,
                  'rect'
                );

              hit.setAttribute(
                'x',
                String(previous)
              );

              hit.setAttribute(
                'y',
                String(top)
              );

              hit.setAttribute(
                'width',
                String(
                  Math.max(
                    1,
                    next - previous
                  )
                )
              );

              hit.setAttribute(
                'height',
                String(plotHeight)
              );

              hit.setAttribute(
                'fill',
                'transparent'
              );

              hit.style.cursor =
                'crosshair';

              hit.addEventListener(
                'mouseenter',
                () => {
                  guide.setAttribute(
                    'x1',
                    String(x)
                  );

                  guide.setAttribute(
                    'x2',
                    String(x)
                  );

                  guide.setAttribute(
                    'stroke-opacity',
                    '0.28'
                  );

                  tooltip.replaceChildren();

                  const title =
                    element(
                      'strong',
                      formatGaDate(
                        row.date
                      )
                    );

                  tooltip.append(
                    title
                  );

                  for (
                    const item
                    of series
                  ) {
                    if (
                      !active.has(
                        item.key
                      )
                    ) {
                      continue;
                    }

                    const line =
                      element('div');

                    const label =
                      element(
                        'span',
                        item.label
                      );

                    label.style.color =
                      item.color;

                    const value =
                      element(
                        'b',
                        item.format(
                          row[item.key]
                        )
                      );

                    line.append(
                      label,
                      value
                    );

                    tooltip.append(
                      line
                    );
                  }

                  tooltip.style.display =
                    'block';

                  tooltip.style.left =
                    `${Math.min(
                      80,
                      Math.max(
                        6,
                        x / width
                        * 100
                      )
                    )}%`;

                  tooltip.style.top =
                    '1rem';
                }
              );

              hit.addEventListener(
                'mouseleave',
                () => {
                  guide.setAttribute(
                    'stroke-opacity',
                    '0'
                  );

                  tooltip.style.display =
                    'none';
                }
              );

              svg.append(hit);
            }
          );

          chartShell.append(
            svg,
            tooltip
          );
        };

      const updateToggle =
        (
          button,
          item
        ) => {
          const enabled =
            active.has(
              item.key
            );

          button.dataset.active =
            enabled
              ? 'true'
              : 'false';

          button.setAttribute(
            'aria-pressed',
            enabled
              ? 'true'
              : 'false'
          );

          button.style.borderColor =
            enabled
              ? item.color
              : 'var(--border)';

          button.style.color =
            enabled
              ? item.color
              : 'var(--muted-foreground)';
        };

      for (
        const item
        of series
      ) {
        const button =
          element(
            'button',
            item.label
          );

        button.type =
          'button';

        button.className =
          'goosialize-google-chart-toggle';

        updateToggle(
          button,
          item
        );

        button.addEventListener(
          'click',
          () => {
            if (
              active.has(
                item.key
              )
            ) {
              if (
                active.size === 1
              ) {
                return;
              }

              active.delete(
                item.key
              );
            } else {
              active.add(
                item.key
              );
            }

            updateToggle(
              button,
              item
            );

            renderChart();
          }
        );

        toggles.append(
          button
        );
      }

      renderChart();

      root.append(wrapper);
    }

    appendBusiestDaysBars(
      root,
      rows
    ) {
      if (
        !Array.isArray(rows)
        || rows.length === 0
      ) {
        return;
      }

      const order = [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
      ];

      const data =
        rows
          .map((row) => ({
            label:
              String(
                row?.dimensions
                  ?.dayOfWeekName
                || ''
              ),
            value:
              Number(
                row?.metrics
                  ?.sessions
                || 0
              ),
          }))
          .filter(
            (item) =>
              item.label !== ''
          )
          .sort(
            (a, b) =>
              order.indexOf(a.label)
              - order.indexOf(b.label)
          );

      if (data.length === 0) {
        return;
      }

      const card =
        element('article');

      card.className =
        'goosialize-google-insight-card';

      const heading =
        element('h3');

      heading.append(
        googleInfoIcon(
          googleMetricHelp(
            'Busiest days'
          )
        ),
        document.createTextNode(
          'Busiest days'
        )
      );

      const chart =
        element('div');

      chart.className =
        'goosialize-google-day-bars';

      const max =
        Math.max(
          1,
          ...data.map(
            (item) =>
              item.value
          )
        );

      for (const item of data) {
        const column =
          element('div');

        column.className =
          'goosialize-google-day-column';

        const value =
          element(
            'strong',
            formatInteger(
              item.value
            )
          );

        const track =
          element('div');

        const fill =
          element('span');

        fill.style.height =
          `${
            Math.max(
              4,
              (
                item.value
                / max
              ) * 100
            )
          }%`;

        track.append(fill);

        const label =
          element(
            'small',
            item.label.slice(0, 3)
          );

        column.append(
          value,
          track,
          label
        );

        chart.append(column);
      }

      card.append(
        heading,
        chart
      );

      root.append(card);
    }

    appendBusiestHoursDonut(
      root,
      rows
    ) {
      if (
        !Array.isArray(rows)
        || rows.length === 0
      ) {
        return;
      }

      const data =
        rows
          .map((row) => ({
            hour:
              String(
                row?.dimensions?.hour
                || ''
              ),
            value:
              Number(
                row?.metrics?.sessions
                || 0
              ),
          }))
          .filter(
            (item) =>
              item.hour !== ''
              && item.value > 0
          )
          .sort(
            (a, b) =>
              b.value - a.value
          )
          .slice(0, 8);

      if (data.length === 0) {
        return;
      }

      const total =
        data.reduce(
          (sum, item) =>
            sum + item.value,
          0
        );

      const colors = [
        '#8b5cf6',
        '#3b82f6',
        '#14b8a6',
        '#ec4899',
        '#f59e0b',
        '#22c55e',
        '#f97316',
        '#6366f1',
      ];

      const card =
        element('article');

      card.className =
        'goosialize-google-insight-card';

      const heading =
        element('h3');

      heading.append(
        googleInfoIcon(
          googleMetricHelp(
            'Busiest hours'
          )
        ),
        document.createTextNode(
          'Busiest hours'
        )
      );

      const body =
        element('div');

      body.className =
        'goosialize-google-hour-donut-layout';

      const ns =
        'http://www.w3.org/2000/svg';

      const svg =
        document.createElementNS(
          ns,
          'svg'
        );

      svg.setAttribute(
        'viewBox',
        '0 0 140 140'
      );

      svg.classList.add(
        'goosialize-google-hour-donut'
      );

      const radius = 45;
      const circumference =
        2 * Math.PI * radius;

      let offset = 0;

      data.forEach(
        (item, index) => {
          const ratio =
            item.value / total;

          const circle =
            document.createElementNS(
              ns,
              'circle'
            );

          circle.setAttribute(
            'cx',
            '70'
          );

          circle.setAttribute(
            'cy',
            '70'
          );

          circle.setAttribute(
            'r',
            String(radius)
          );

          circle.setAttribute(
            'fill',
            'none'
          );

          circle.setAttribute(
            'stroke',
            colors[
              index % colors.length
            ]
          );

          circle.setAttribute(
            'stroke-width',
            '16'
          );

          circle.setAttribute(
            'stroke-dasharray',
            `${ratio * circumference} ${circumference}`
          );

          circle.setAttribute(
            'stroke-dashoffset',
            String(
              -offset
              * circumference
            )
          );

          circle.setAttribute(
            'transform',
            'rotate(-90 70 70)'
          );

          const title =
            document.createElementNS(
              ns,
              'title'
            );

          title.textContent =
            `${String(item.hour).padStart(2, '0')}:00 — ${formatInteger(item.value)} sessions`;

          circle.append(title);
          svg.append(circle);

          offset += ratio;
        }
      );

      const center =
        document.createElementNS(
          ns,
          'text'
        );

      center.setAttribute(
        'x',
        '70'
      );

      center.setAttribute(
        'y',
        '74'
      );

      center.setAttribute(
        'text-anchor',
        'middle'
      );

      center.setAttribute(
        'fill',
        'currentColor'
      );

      center.setAttribute(
        'font-size',
        '18'
      );

      center.setAttribute(
        'font-weight',
        '700'
      );

      center.textContent =
        formatInteger(total);

      svg.append(center);

      const legend =
        element('div');

      legend.className =
        'goosialize-google-hour-legend';

      data.forEach(
        (item, index) => {
          const row =
            element('div');

          const dot =
            element('i');

          dot.style.background =
            colors[
              index % colors.length
            ];

          const label =
            element(
              'span',
              `${String(item.hour).padStart(2, '0')}:00`
            );

          const value =
            element(
              'strong',
              formatInteger(
                item.value
              )
            );

          row.append(
            dot,
            label,
            value
          );

          legend.append(row);
        }
      );

      body.append(
        svg,
        legend
      );

      card.append(
        heading,
        body
      );

      root.append(card);
    }

    appendVisitorLocations(
      root,
      countryRows,
      cityRows
    ) {
      // A progressive report may not have loaded its geo package yet.
      if (!Array.isArray(countryRows) && !Array.isArray(cityRows)) {
        return;
      }

      const locationName = (value) => {
        const name = String(value ?? '').trim();
        return /^(?:\(not set\)|not set)$/i.test(name)
          ? ''
          : name;
      };

      const locations = (rows, key) =>
        (Array.isArray(rows) ? rows : [])
          .map((row) => {
            const name = locationName(row?.dimensions?.[key]);
            const country = key === 'city'
              ? locationName(row?.dimensions?.country)
              : '';
            const count = Number(row?.metrics?.activeUsers ?? NaN);
            return {
              name: country && name ? name + ', ' + country : name,
              count
            };
          })
          .filter(({ name, count }) =>
            name !== '' && Number.isFinite(count) && count >= 0
          )
          .sort((a, b) => b.count - a.count)
          .slice(0, 8);

      const validCountries = locations(countryRows, 'country');
      const validCities = locations(cityRows, 'city');

      const card = element('section');
      card.className = 'goosialize-google-geo-card';

      const heading = element('h3');
      heading.append(
        googleInfoIcon(googleMetricHelp('Visitor locations')),
        document.createTextNode('Visitor locations')
      );

      const body = element('div');
      body.className = 'goosialize-google-geo-body';

      const appendLocations = (title, rows, emptyMessage) => {
        const list = element('section');
        list.className = 'goosialize-google-location-list';

        list.append(element('h4', title));

        if (rows.length === 0) {
          const note = element('p', emptyMessage);
          note.className = 'goosialize-google-location-note';
          list.append(note);
        } else {
          const legend = element('div');
          legend.className = 'goosialize-google-location-legend';
          legend.append(element('span', 'Location'), element('span', 'Active users'));
          list.append(legend);

          rows.forEach(({ name, count }) => {
            const item = element('div');
            item.className = 'goosialize-google-location-row';
            item.append(element('span', name), element('strong', formatInteger(count)));
            list.append(item);
          });
        }

        body.append(list);
      };

      appendLocations(
        'Top countries',
        validCountries,
        'Google Analytics did not report country-level data for this period.'
      );
      appendLocations(
        'Top cities',
        validCities,
        'Google Analytics did not report city-level data for this period.'
      );

      card.append(heading, visitorCountryMap(countryRows), body);
      root.append(card);
    }

    appendAdminInsight(
      root,
      title,
      rows,
      dimensionKey,
      metricKey,
      metricLabel,
      labelFormatter = null
    ) {
      if (
        !Array.isArray(rows)
        || rows.length === 0
      ) {
        return;
      }

      const values =
        rows
          .map((row) => ({
            label:
              String(
                row?.dimensions?.[
                  dimensionKey
                ]
                || '(not set)'
              ),
            value:
              Number(
                row?.metrics?.[
                  metricKey
                ]
                || 0
              ),
          }))
          .filter(
            (item) =>
              item.value > 0
              && item.label !== '(not set)'
          )
          .sort(
            (a, b) =>
              b.value - a.value
          )
          .slice(0, 8);

      if (values.length === 0) {
        return;
      }

      const max =
        Math.max(
          1,
          ...values.map(
            (item) =>
              item.value
          )
        );

      const total =
        values.reduce(
          (sum, item) =>
            sum + item.value,
          0
        );

      const card =
        element('article');

      card.className =
        'goosialize-google-insight-card';

      const heading =
        element('h3');

      heading.append(
        googleInfoIcon(
          googleMetricHelp(title),
          `${title} information`
        ),
        document.createTextNode(
          title
        )
      );

      const list =
        element('div');

      list.className =
        'goosialize-google-insight-list';

      for (
        const item
        of values
      ) {
        const row =
          element('div');

        row.className =
          'goosialize-google-insight-row';

        const top =
          element('div');

        const label =
          element(
            'span',
            labelFormatter
              ? labelFormatter(
                  item.label
                )
              : item.label
          );

        const number =
          element(
            'strong',
            formatInteger(
              item.value
            )
          );

        top.append(
          label,
          number
        );

        const track =
          element('div');

        track.className =
          'goosialize-google-insight-track';

        const fill =
          element('span');

        fill.style.width =
          `${
            item.value
            / max
            * 100
          }%`;

        track.append(fill);

        const meta =
          element(
            'small',
            `${(
              item.value
              / total
              * 100
            ).toFixed(1)}% · ${metricLabel}`
          );

        row.append(
          top,
          track,
          meta
        );

        list.append(row);
      }

      card.append(
        heading,
        list
      );

      root.append(card);
    }

    appendTable(
      root,
      title,
      rows,
      dimensions,
      metrics,
      pageSize = 0
    ) {
      if (
        !Array.isArray(rows)
        || rows.length === 0
      ) {
        return;
      }

      const section =
        element('article');

      section.className =
        'overflow-hidden border border-border bg-card';

      section.style.borderRadius =
        '0.5rem';

      const heading =
        element('h3');

      heading.append(
        googleInfoIcon(
          googleMetricHelp(title),
          `${title} information`
        ),
        document.createTextNode(
          title
        )
      );

      heading.className =
        'border-b border-border px-4 py-2.5 font-semibold';

      heading.style.fontSize =
        '0.875rem';

      section.append(heading);

      const scroll =
        element('div');

      scroll.className =
        'overflow-x-auto';

      const table =
        element('table');

      table.className =
        'w-full text-sm';

      const head =
        element('thead');

      head.className =
        'bg-muted/50 text-left text-muted-foreground';

      const headRow =
        element('tr');

      for (
        const [, label]
        of [...dimensions, ...metrics]
      ) {
        const th =
          element(
            'th',
            label
          );

        th.className =
          'px-3 py-2 text-left text-xs font-medium';

        headRow.append(th);
      }

      head.append(headRow);
      table.append(head);

      const body =
        element('tbody');

      let displayed = 0;
      const appendRows = (limit) => {
        for (const row of rows.slice(displayed, limit)) {
          const tr =
            element('tr');

          tr.className =
            'border-t border-border';

          for (
            const [key]
            of dimensions
          ) {
            const td =
              element(
                'td',
                row?.dimensions?.[key]
                ?? ''
              );

            td.className =
              'px-3 py-2';

            tr.append(td);
          }

          for (
            const [key]
            of metrics
          ) {
            const td =
              element(
                'td',
                formatInteger(
                  row?.metrics?.[key]
                )
              );

            td.className =
              'px-3 py-2 text-right tabular-nums';

            tr.append(td);
          }

          body.append(tr);
        }
        displayed = limit;
      };

      appendRows(pageSize > 0 ? Math.min(pageSize, rows.length) : rows.length);
      table.append(body);
      scroll.append(table);
      section.append(scroll);

      if (pageSize > 0 && rows.length > pageSize) {
        const footer = element('div');
        footer.className = 'flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3';
        const count = element('span', `Showing ${displayed} of ${rows.length} pages`);
        count.className = 'text-xs text-muted-foreground';
        count.setAttribute('aria-live', 'polite');
        const more = element('button', 'Load more');
        more.type = 'button';
        more.className = 'rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
        more.setAttribute('aria-label', 'Load more top pages');
        more.addEventListener('click', () => {
          appendRows(Math.min(displayed + pageSize, rows.length));
          count.textContent = `Showing ${displayed} of ${rows.length} pages`;
          if (displayed >= rows.length) {
            more.textContent = 'All pages shown';
            more.disabled = true;
          }
        });
        footer.append(count, more);
        section.append(footer);
      }
      root.append(section);
    }

    appendSearchConsoleDimensionVisual(
      root,
      title,
      rows,
      dimensionKey,
      forceDonut = false
    ) {
      if (
        !Array.isArray(rows)
        || rows.length === 0
      ) {
        return;
      }

      const data =
        rows
          .map(
            (row) => ({
              label:
                dimensionKey === 'device'
                  ? formatSearchDevice(
                      row?.[dimensionKey]
                    )
                  : formatSearchCountry(
                      row?.[dimensionKey]
                    ),
              clicks:
                Number(
                  row?.clicks
                  || 0
                ),
              impressions:
                Number(
                  row?.impressions
                  || 0
                ),
            })
          )
          .filter(
            (item) =>
              item.label !== ''
              && item.label !== '(not set)'
              && item.impressions > 0
          )
          .sort(
            (a, b) =>
              b.impressions
              - a.impressions
          )
          .slice(0, 6);

      if (data.length === 0) {
        return;
      }

      const total =
        data.reduce(
          (sum, item) =>
            sum + item.impressions,
          0
        );

      const card =
        element('article');

      card.className =
        'goosialize-google-insight-card goosialize-google-search-insight-card is-compact';

      const heading =
        element('h3');

      heading.append(
        googleInfoIcon(
          googleMetricHelp(title),
          `${title} information`
        ),
        document.createTextNode(
          title
        )
      );

      if (
        !forceDonut
        && data.length === 1
      ) {
        const item =
          data[0];

        const body =
          element('div');

        body.className =
          'goosialize-google-search-country-single';

        body.append(
          element(
            'strong',
            item.label
          ),
          element(
            'span',
            `${formatInteger(
              item.impressions
            )} impressions`
          ),
          element(
            'small',
            `${formatInteger(
              item.clicks
            )} clicks · 100% share`
          )
        );

        card.append(
          heading,
          body
        );

        root.append(card);
        return;
      }

      const colors = [
        '#8b5cf6',
        '#3b82f6',
        '#14b8a6',
        '#f59e0b',
        '#ec4899',
        '#22c55e',
      ];

      const body =
        element('div');

      body.className =
        'goosialize-google-search-donut-layout';

      const ns =
        'http://www.w3.org/2000/svg';

      const svg =
        document.createElementNS(
          ns,
          'svg'
        );

      svg.setAttribute(
        'viewBox',
        '0 0 120 120'
      );

      svg.classList.add(
        'goosialize-google-search-donut'
      );

      const radius = 38;
      const circumference =
        2 * Math.PI * radius;

      const background =
        document.createElementNS(
          ns,
          'circle'
        );

      background.setAttribute(
        'cx',
        '60'
      );

      background.setAttribute(
        'cy',
        '60'
      );

      background.setAttribute(
        'r',
        String(radius)
      );

      background.setAttribute(
        'fill',
        'none'
      );

      background.setAttribute(
        'stroke',
        'currentColor'
      );

      background.setAttribute(
        'stroke-opacity',
        '0.08'
      );

      background.setAttribute(
        'stroke-width',
        '14'
      );

      svg.append(background);

      let offset = 0;

      data.forEach(
        (item, index) => {
          const ratio =
            item.impressions
            / total;

          const circle =
            document.createElementNS(
              ns,
              'circle'
            );

          circle.setAttribute(
            'cx',
            '60'
          );

          circle.setAttribute(
            'cy',
            '60'
          );

          circle.setAttribute(
            'r',
            String(radius)
          );

          circle.setAttribute(
            'fill',
            'none'
          );

          circle.setAttribute(
            'stroke',
            colors[
              index % colors.length
            ]
          );

          circle.setAttribute(
            'stroke-width',
            '14'
          );

          circle.setAttribute(
            'stroke-dasharray',
            `${
              ratio * circumference
            } ${circumference}`
          );

          circle.setAttribute(
            'stroke-dashoffset',
            String(
              -offset
              * circumference
            )
          );

          circle.setAttribute(
            'transform',
            'rotate(-90 60 60)'
          );

          const tooltip =
            document.createElementNS(
              ns,
              'title'
            );

          tooltip.textContent =
            `${item.label} — ${
              formatInteger(
                item.impressions
              )
            } impressions (${
              (
                ratio * 100
              ).toFixed(1)
            }%)`;

          circle.append(tooltip);
          svg.append(circle);

          offset += ratio;
        }
      );

      const center =
        document.createElementNS(
          ns,
          'text'
        );

      center.setAttribute(
        'x',
        '60'
      );

      center.setAttribute(
        'y',
        '58'
      );

      center.setAttribute(
        'text-anchor',
        'middle'
      );

      center.setAttribute(
        'fill',
        'currentColor'
      );

      center.setAttribute(
        'font-size',
        '17'
      );

      center.setAttribute(
        'font-weight',
        '700'
      );

      center.textContent =
        formatInteger(total);

      const centerLabel =
        document.createElementNS(
          ns,
          'text'
        );

      centerLabel.setAttribute(
        'x',
        '60'
      );

      centerLabel.setAttribute(
        'y',
        '72'
      );

      centerLabel.setAttribute(
        'text-anchor',
        'middle'
      );

      centerLabel.setAttribute(
        'fill',
        'currentColor'
      );

      centerLabel.setAttribute(
        'fill-opacity',
        '0.55'
      );

      centerLabel.setAttribute(
        'font-size',
        '7'
      );

      centerLabel.textContent =
        'impressions';

      svg.append(
        center,
        centerLabel
      );

      const legend =
        element('div');

      legend.className =
        'goosialize-google-search-donut-legend';

      data.forEach(
        (item, index) => {
          const row =
            element('div');

          const dot =
            element('i');

          dot.style.background =
            colors[
              index % colors.length
            ];

          const label =
            element(
              'span',
              item.label
            );

          const value =
            element(
              'strong',
              formatInteger(
                item.impressions
              )
            );

          row.title =
            `${item.label}: ${
              formatInteger(
                item.clicks
              )
            } clicks · ${
              formatInteger(
                item.impressions
              )
            } impressions`;

          row.append(
            dot,
            label,
            value
          );

          legend.append(row);
        }
      );

      body.append(
        svg,
        legend
      );

      card.append(
        heading,
        body
      );

      root.append(card);
    }

    appendSearchConsoleInsight(
      root,
      title,
      rows,
      dimensionKey
    ) {
      if (
        !Array.isArray(rows)
        || rows.length === 0
      ) {
        return;
      }

      const data =
        rows
          .map(
            (row) => ({
              label:
                dimensionKey === 'device'
                  ? formatSearchDevice(
                      row?.[dimensionKey]
                    )
                  : dimensionKey === 'country'
                    ? formatSearchCountry(
                        row?.[dimensionKey]
                      )
                    : String(
                        row?.[dimensionKey]
                        || ''
                      ),
              clicks:
                Number(
                  row?.clicks
                  || 0
                ),
              impressions:
                Number(
                  row?.impressions
                  || 0
                ),
            })
          )
          .filter(
            (item) =>
              item.label !== ''
              && item.label
                !== '(not set)'
          )
          .sort(
            (a, b) =>
              b.impressions
              - a.impressions
          )
          .slice(
            0,
            title === 'Top queries'
              ? 5
              : 4
          );

      if (data.length === 0) {
        return;
      }

      const card =
        element('article');

      card.className =
        'goosialize-google-insight-card goosialize-google-search-insight-card';

      card.classList.add(
        title === 'Top queries'
          ? 'is-query'
          : 'is-compact'
      );

      const heading =
        element('h3');

      heading.append(
        googleInfoIcon(
          googleMetricHelp(title),
          `${title} information`
        ),
        document.createTextNode(
          title
        )
      );

      const max =
        Math.max(
          1,
          ...data.map(
            (item) =>
              item.impressions
          )
        );

      for (const item of data) {
        const row =
          element('div');

        row.className =
          'goosialize-google-insight-row';

        const top =
          element('div');

        top.className =
          'goosialize-google-insight-row-top';

        top.append(
          element(
            'span',
            item.label
          ),
          element(
            'strong',
            formatInteger(
              item.impressions
            )
          )
        );

        const track =
          element('div');

        track.className =
          'goosialize-google-insight-track';

        const fill =
          element('span');

        fill.style.width =
          `${
            item.impressions
            / max
            * 100
          }%`;

        track.append(fill);

        row.append(
          top,
          track,
          element(
            'small',
            `${formatInteger(
              item.clicks
            )} clicks · ${formatInteger(
              item.impressions
            )} impressions`
          )
        );

        card.append(row);
      }

      root.append(card);
    }

    appendSearchConsoleTable(
      root,
      title,
      rows,
      dimensions,
      metrics
    ) {
      if (
        !Array.isArray(rows)
        || rows.length === 0
      ) {
        return;
      }

      const section =
        element('article');

      section.className =
        'overflow-hidden rounded-lg border border-border bg-card';

      if (
        title === 'Search pages'
      ) {
        section.classList.add(
          'goosialize-google-search-pages-table'
        );
      }

      const heading =
        element(
          'h3',
          title
        );

      heading.className =
        'border-b border-border px-4 py-2.5 font-semibold';

      section.append(heading);

      const scroll =
        element('div');

      scroll.className =
        'overflow-x-auto';

      const table =
        element('table');

      table.className =
        'w-full text-sm';

      const head =
        element('thead');

      head.className =
        'bg-muted/50 text-left text-muted-foreground';

      const headRow =
        element('tr');

      for (
        const [, label]
        of [...dimensions, ...metrics]
      ) {
        const th =
          element(
            'th',
            label
          );

        th.className =
          'px-3 py-2 text-left text-xs font-medium';

        headRow.append(th);
      }

      head.append(headRow);
      table.append(head);

      const body =
        element('tbody');

      for (const row of rows) {
        const tr =
          element('tr');

        tr.className =
          'border-t border-border';

        for (
          const [key]
          of dimensions
        ) {
          const td =
            element(
              'td',
              row?.[key]
              ?? ''
            );

          td.className =
            'px-3 py-2';

          if (
            title === 'Search pages'
            && key === 'page_display'
            && row?.page_full
          ) {
            td.title =
              String(
                row.page_full
              );
          }

          tr.append(td);
        }

        for (
          const [
            key,
            ,
            formatter,
          ]
          of metrics
        ) {
          const td =
            element(
              'td',
              formatter(
                row?.[key]
                ?? 0
              )
            );

          td.className =
            'px-3 py-2 text-right tabular-nums';

          tr.append(td);
        }

        body.append(tr);
      }

      table.append(body);
      scroll.append(table);
      section.append(scroll);
      root.append(section);
    }

  }

  customElements.define(
    TAG,
    GoosializeGooglePage
  );
})();
