/* Shranjevanje stanja v localStorage + izvoz/uvoz JSON. */
(function (root) {
  'use strict';

  const S = (typeof module !== 'undefined' && module.exports) ? require('./scheduler.js') : root.KSScheduler;
  const KEY = 'kopalniSeznam.v1';
  const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

  function empty() {
    return { version: 1, corridors: [], persons: [], schedules: {}, ui: {} };
  }

  // Starejši format (capacityPerDay, excludedWeekdays, skipHolidays, extraExcludedDates)
  // → kapaciteta po vrsti dneva + izjeme po datumih.
  function normalizeCorridor(c) {
    const out = Object.assign({}, c);
    // Najmanj kopanj na mesec na osebo (celo število 0–31); manjkajoče ali neveljavno → privzeto.
    out.minPerMonth = S.corridorMinPerMonth(c);
    if (c.capacity && c.dayOverrides) return out;
    if (!out.capacity) {
      const per = parseInt(c.capacityPerDay, 10);
      const excl = c.excludedWeekdays || [];
      out.capacity = Number.isFinite(per)
        ? {
            weekday: per,
            saturday: excl.includes(6) ? 0 : per,
            sundayHoliday: (excl.includes(0) || c.skipHolidays !== false) ? 0 : per
          }
        : Object.assign({}, S.DEFAULT_CAPACITY);
    }
    if (!out.dayOverrides) {
      out.dayOverrides = {};
      (c.extraExcludedDates || []).forEach(d => { out.dayOverrides[d] = 0; });
    }
    ['capacityPerDay', 'excludedWeekdays', 'skipHolidays', 'extraExcludedDates'].forEach(k => delete out[k]);
    return out;
  }

  // Besedilna polja oseb so vedno nizi (JSON, pripravljen zunaj aplikacije, ima lahko npr. "room": 202).
  function normalizePerson(p) {
    const out = Object.assign({}, p);
    ['name', 'room', 'note'].forEach(k => { if (out[k] != null && typeof out[k] !== 'string') out[k] = String(out[k]); });
    // Dnevi, ko se oseba ne more kopati: urejeno polje veljavnih ISO datumov brez podvojitev.
    const blocked = Array.isArray(p.blockedDates) ? p.blockedDates : [];
    out.blockedDates = Array.from(new Set(blocked.filter(d => typeof d === 'string' && ISO_DATE.test(d)))).sort();
    // Dovoljeni dnevi v tednu so števila 0–6 (JSON od drugod ima lahko nize, npr. ["1", "3"]).
    if (Array.isArray(p.allowedWeekdays)) {
      out.allowedWeekdays = Array.from(new Set(p.allowedWeekdays.map(Number)
        .filter(w => Number.isInteger(w) && w >= 0 && w <= 6)));
    } else if ('allowedWeekdays' in p) {
      // Npr. niz "1,3" bi z .includes() napačno ujemal; prazno polje = vsi dnevi (kot pri novi osebi).
      out.allowedWeekdays = [];
    }
    // Pomembnost: 'high' | 'contract'; običajna (ali neveljavna) se ne shrani.
    if (p.priority === 'high' || p.priority === 'contract') out.priority = p.priority;
    else delete out.priority;
    // Prepis minimuma na mesec (0–31); neveljaven se izbriše (velja hodnik).
    const min = S.toMin(p.minPerMonth);
    if (min === null) delete out.minPerMonth;
    else out.minPerMonth = min;
    return out;
  }

  // { 'YYYY-MM-DD': [id oseb] } iz poljubne vrednosti: samo ISO datumi, polja in nizi; drugo se izpusti.
  function dateLists(obj) {
    const out = {};
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return out;
    Object.keys(obj).forEach(d => {
      if (ISO_DATE.test(d) && Array.isArray(obj[d])) out[d] = obj[d].filter(id => typeof id === 'string');
    });
    return out;
  }

  // Razpored meseca ima vedno objekt `days` s polji id-jev (sicer bi koledar, analiza in urejanje ob uvozu
  // okvarjene datoteke padli); enako `locked`, ki se brez zaklepov pobriše (kot v setLocked).
  function normalizeSchedules(s) {
    const out = {};
    if (!s || typeof s !== 'object') return out;
    Object.keys(s).forEach(k => {
      const v = s[k];
      if (!v || typeof v !== 'object') return;
      const sched = Object.assign({}, v, { days: dateLists(v.days) });
      if ('locked' in v) {
        const locked = dateLists(v.locked);
        Object.keys(locked).forEach(d => { if (!locked[d].length) delete locked[d]; });
        if (Object.keys(locked).length) sched.locked = locked;
        else delete sched.locked;
      }
      out[k] = sched;
    });
    return out;
  }

  function normalize(s) {
    if (!s || typeof s !== 'object') return empty();
    return {
      version: 1,
      corridors: Array.isArray(s.corridors) ? s.corridors.map(normalizeCorridor) : [],
      persons: Array.isArray(s.persons) ? s.persons.map(normalizePerson) : [],
      schedules: normalizeSchedules(s.schedules),
      ui: (s.ui && typeof s.ui === 'object') ? s.ui : {}
    };
  }

  function load() {
    try {
      const raw = root.localStorage.getItem(KEY);
      return raw ? normalize(JSON.parse(raw)) : empty();
    } catch (e) {
      console.error('Napaka pri nalaganju podatkov', e);
      return empty();
    }
  }

  function save(state) {
    try {
      root.localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      console.error('Napaka pri shranjevanju podatkov', e);
      return false;
    }
  }

  // Lokalni datum in čas za ime datoteke, npr. 2026-10-07_14-05-09 (dvopičja v imenih datotek niso dovoljena).
  function fileStamp(d) {
    const p = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) +
      '_' + p(d.getHours()) + '-' + p(d.getMinutes()) + '-' + p(d.getSeconds());
  }

  function exportJSON(state) {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'plan-kopanja-' + fileStamp(new Date()) + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Prebere izbrano datoteko in vrne Promise z normaliziranim stanjem.
  function importFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Datoteke ni mogoče prebrati.'));
      reader.onload = () => {
        let data;
        try { data = JSON.parse(reader.result); } catch (e) {
          reject(new Error('Datoteka ni veljaven JSON.'));
          return;
        }
        if (!data || !Array.isArray(data.corridors) || !Array.isArray(data.persons)) {
          reject(new Error('Datoteka ne vsebuje podatkov Plana kopanja.'));
          return;
        }
        resolve(normalize(data));
      };
      reader.readAsText(file);
    });
  }

  const api = { KEY, empty, normalize, load, save, exportJSON, importFile };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KSStorage = api;
})(this);
