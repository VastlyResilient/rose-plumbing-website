/* Rose Plumbing & Heating: seasonal rule (Bobby's principle 04).
 *
 * A transparent calendar rule, not prediction: the visitor's own clock picks the season for
 * Connecticut, and nothing about the visitor is stored or sent anywhere.
 *   Dec, Jan, Feb  -> winter  (no heat, boilers and furnaces, frozen pipes, 24/7 help)
 *   Mar, Apr, May  -> spring  (sump pumps, drains, water heaters, a look at the system)
 *   Jun, Jul, Aug  -> summer  (water heaters, drains, pipes; cooling only once its licence scope is confirmed)
 *   Sep, Oct, Nov  -> fall    (heating ready before the first cold night)
 * Preview any season with ?season=winter|spring|summer|fall .
 *
 * Every line below uses only the company's own words and facts (CLAIMS.md). No prices, no
 * response-time promises. Pages mark elements with data-season="<key>" and, for imagery,
 * data-season-src / data-season-srcset; only the winter imagery exists so far, so other
 * seasons keep the winter images until their own scenes are made (listed in STATUS.md).
 */
(function () {
  var COPY = {
    winter: {
      eyebrow: 'Plumbing & heating · Hamden, CT · Open 24 hours',
      headline: 'No heat tonight? Call Dave.',
      headlineShort: 'Warm again.',
      sub: 'Boilers, furnaces, frozen pipes and no hot water. Rose Plumbing & Heating answers 24 hours a day, 7 days a week, across Hamden and New Haven County.',
      focus: ['boiler-furnace', 'emergency', 'water-heater', 'pipes', 'drains', 'plumbing', 'hvac'],
      cta: 'Call now, day or night'
    },
    spring: {
      eyebrow: 'Plumbing & heating · Hamden, CT · Open 24 hours',
      headline: 'Thaw, rain and a busy sump pump.',
      headlineShort: 'Dry again.',
      sub: 'Drains, sump pumps, water heaters and a careful look at the heating system after a long winter, from a licensed local contractor.',
      focus: ['drains', 'plumbing', 'water-heater', 'boiler-furnace', 'pipes', 'emergency', 'hvac'],
      cta: 'Call or book a visit'
    },
    summer: {
      eyebrow: 'Plumbing & heating · Hamden, CT · Open 24 hours',
      headline: 'Hot water, clear drains, sound pipes.',
      headlineShort: 'Running right.',
      sub: 'Water heaters, drains and pipe replacement for Hamden and New Haven County homes, with the owner on the job.',
      focus: ['water-heater', 'drains', 'pipes', 'plumbing', 'emergency', 'boiler-furnace', 'hvac'],
      cta: 'Call or book a visit'
    },
    fall: {
      eyebrow: 'Plumbing & heating · Hamden, CT · Open 24 hours',
      headline: 'Ready before the first cold night.',
      headlineShort: 'Ready for winter.',
      sub: 'Boiler and furnace service and heating diagnostics before Connecticut turns cold, from a licensed contractor who answers his own phone.',
      focus: ['boiler-furnace', 'water-heater', 'pipes', 'drains', 'plumbing', 'emergency', 'hvac'],
      cta: 'Book a heating visit'
    }
  };

  function pick() {
    var q = (location.search.match(/[?&]season=(winter|spring|summer|fall)/) || [])[1];
    if (q) return q;
    var m = new Date().getMonth(); // 0 = January
    return m === 11 || m <= 1 ? 'winter' : m <= 4 ? 'spring' : m <= 7 ? 'summer' : 'fall';
  }

  var season = pick();
  var copy = COPY[season];
  window.ROSE_SEASON = { season: season, copy: copy, all: COPY };
  document.documentElement.setAttribute('data-rose-season', season);

  function apply() {
    var els = document.querySelectorAll('[data-season]');
    for (var i = 0; i < els.length; i++) {
      var k = els[i].getAttribute('data-season');
      if (copy[k] && typeof copy[k] === 'string') els[i].textContent = copy[k];
    }
    // Order service lists marked data-season-list by this season's focus.
    var lists = document.querySelectorAll('[data-season-list]');
    for (var j = 0; j < lists.length; j++) {
      var list = lists[j], items = Array.prototype.slice.call(list.querySelectorAll('[data-svc]'));
      items.sort(function (a, b) {
        return copy.focus.indexOf(a.getAttribute('data-svc')) - copy.focus.indexOf(b.getAttribute('data-svc'));
      });
      items.forEach(function (it) { it.parentNode.appendChild(it); });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply); else apply();
})();
