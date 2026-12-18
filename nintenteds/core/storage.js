// Spielstand und Album bleiben auf diesem Gerät und diesem Web-Ursprung.
import {basics} from '../rooms/basics.js';
import {furniture} from '../rooms/furniture.js';

const furnitureById = new Map(furniture.map(item => [item.id, item]));
export const KEY = 'nintenteds.save.v2';
const BACKUP = KEY + '.backup', OLD = 'nintenteds.save.v1', DAMAGED = KEY + '.damaged';
const DB = 'nintenteds.album', STORE = 'photos', MiB = 1024 ** 2;
const isDict = v => !!v && typeof v === 'object' && !Array.isArray(v);
const number = (v, min, max, fallback = min) => Number.isFinite(v) ? Math.max(min, Math.min(max, v)) : fallback;
const text = (v, limit = 120) => typeof v === 'string' ? v.trim().slice(0, limit) : '';
const choice = (v, options) => options.includes(v) ? v : options[0];
const invalid = () => new Error('Ungültiger oder inkompatibler NINTENTEDS-Spielstand.');

export function defaultState(now = Date.now()) {
  return {
    version: 2, visits: 1, lastVisit: now, coins: 25, trust: 0,
    needs: {hunger: 32, thirst: 25, energy: 86, play: 65, curiosity: 76, social: 75, comfort: 82},
    preferences: {food: {}, toys: {}, spots: {}},
    tricks: {}, unlocked: [], layout: [], stored: [], achievements: [], memories: [], scores: {},
    food: 0, foodType: 0, water: 1, litter: 1,
    settings: {
      quality: 'auto', time: 'real', weather: 'Sonne',
      volumes: {master: .8, voice: .85, purr: .9, ambience: .55, toys: .75, music: .35, ui: .6}
    }
  };
}

function counts(obj) {
  const out = {};
  if (isDict(obj)) {
    for (const [key, v] of Object.entries(obj).slice(0, 500)) {
      if (key && key.length <= 100 && !(key in Object.prototype) && Number.isFinite(v)) out[key] = number(v, 0, 1e9);
    }
  }
  return out;
}

function ids(a) {
  return Array.isArray(a) ? [...new Set(a.slice(0, 500).map(v => Number.isSafeInteger(v) ? v : text(v)).filter(v => v !== ''))] : [];
}

export function validate(input) {
  if (!isDict(input) || ![1, 2].includes(input.version) || !isDict(input.needs)
      || !Object.values(input.needs).some(Number.isFinite)) throw invalid();
  const s = defaultState();
  if (!Object.keys(s.needs).some(k => Number.isFinite(input.needs[k]))) throw invalid();
  s.lastVisit = number(input.lastVisit, 0, Number.MAX_SAFE_INTEGER, s.lastVisit);
  s.visits = Math.floor(number(input.visits, 1, 1e8));
  s.trust = number(input.trust, 0, 100);
  s.coins = Math.floor(number(input.coins, 0, 1e9, s.coins));
  for (const k of Object.keys(s.needs)) s.needs[k] = number(input.needs[k], 0, 100, s.needs[k]);
  for (const k of ['food', 'water', 'litter']) s[k] = number(input[k], 0, 1, s[k]);
  if (Number.isInteger(input.foodType)) s.foodType = number(input.foodType, 0, 5);
  for (const k of ['tricks', 'scores']) s[k] = counts(input[k]);
  for (const k of Object.keys(s.preferences)) s.preferences[k] = counts(input.preferences?.[k]);
  s.unlocked = ids(input.unlocked ?? (input.version === 1 ? input.items : null));
  // Alte Spielstände haben die ganze Erstausstattung. Nur bekannte
  // Grundmöbel dürfen durch den Import aus dem Grundriss verschwinden.
  s.stored = ids(input.stored).filter(id => basics.some(item => item.id === id));
  s.achievements = ids(input.achievements);
  if (Array.isArray(input.layout)) {
    const seen = new Set(), mounted = new Set();
    for (const p of input.layout.slice(0, 100)) {
      const item = isDict(p) && furnitureById.get(p.id);
      if (!item || seen.has(p.id) || !s.unlocked.includes(p.id)) continue;
      const {mount} = item;
      if (mount) {
        // Die Varianten teilen sich denselben Einbauort. Der erste gültige Eintrag gewinnt.
        if (p.x !== mount.x || p.z !== mount.z || mounted.has(mount)) continue;
        mounted.add(mount);
      } else if (!Number.isFinite(p.x) || !Number.isFinite(p.z) || Math.abs(p.x) > 10.5 || p.z < -3 || p.z > 9) continue;
      seen.add(p.id);
      s.layout.push({id: p.id, x: p.x, z: p.z});
    }
  }
  if (Array.isArray(input.memories)) {
    for (const m of input.memories.slice(0, 500)) {
      if (typeof m === 'string') s.memories.push(text(m, 300));
      else if (isDict(m)) {
        const entry = {};
        for (const k of ['id','title','name','label','text','room','at','date','time','timestamp','activity']) {
          if (typeof m[k] === 'string') entry[k] = text(m[k], 300);
          if (Number.isFinite(m[k])) entry[k] = m[k];
        }
        if (Object.keys(entry).length) s.memories.push(entry);
      }
    }
  }
  const settings = input.settings || {};
  s.settings.quality = choice(settings.quality, ['auto','low','medium','high']);
  s.settings.time = choice(settings.time, ['real','fast']);
  s.settings.weather = choice(settings.weather, ['Sonne','Wolken','Regen','Wind','Gewitter','Schnee']);
  const levels = settings.volumes || (input.version === 1 ? input.volumes : {});
  for (const k of Object.keys(s.settings.volumes)) s.settings.volumes[k] = number(levels?.[k], 0, 1, s.settings.volumes[k]);
  return s;
}

// Höchstens acht Stunden nachholen. Kein Verlust von Vertrauen oder bereits erreichter Ruhe.
export function afterAbsence(s, now = Date.now()) {
  const h = number((now - s.lastVisit) / 3600000, 0, 8), n = s.needs;
  n.hunger = Math.max(n.hunger, Math.min(82, n.hunger + h * 4));
  n.thirst = Math.max(n.thirst, Math.min(80, n.thirst + h * 3.5));
  n.energy = Math.min(100, n.energy + h * 6);
  n.play = Math.min(100, n.play + h * 2);
  n.social = Math.max(Math.min(n.social, 35), n.social - h * 2);
  s.visits++;
  return s;
}

function read(raw) { return validate(JSON.parse(raw)); }
export function load(now = Date.now()) {
  for (const key of [KEY, BACKUP, OLD]) {
    try {
      const raw = localStorage.getItem(key);
      if (raw) return afterAbsence(read(raw), now);
    } catch { /* Die unabhängige Sicherung kann noch intakt sein. */ }
  }
  return defaultState(now);
}

function write(state) {
  const raw = JSON.stringify(validate({...state, lastVisit: Date.now()}));
  const previous = localStorage.getItem(KEY);
  if (previous !== null) {
    let valid = true;
    try { read(previous); } catch { valid = false; }
    // Bei Platzmangel bleibt das Original erhalten.
    localStorage.setItem(valid ? BACKUP : DAMAGED, previous);
  }
  localStorage.setItem(KEY, raw);
}

export function save(state) {
  try { write(state); return true; }
  catch { return false; }
}

function withAlbum(mode, action) {
  return new Promise((resolve, reject) => {
    let open;
    try { open = indexedDB.open(DB, 1); }
    catch { reject(new Error('Für das Fotoalbum muss der lokale Browserspeicher verfügbar sein.')); return; }
    let blocked = false;
    open.onblocked = () => { blocked = true; reject(new Error('Bitte schliesse andere Tabs mit dem Fotoalbum.')); };
    open.onerror = () => reject(new Error('Das lokale Fotoalbum konnte nicht geöffnet werden.'));
    open.onupgradeneeded = () => open.result.createObjectStore(STORE, {keyPath: 'id'});
    open.onsuccess = () => {
      const db = open.result;
      if (blocked) { db.close(); return; }
      let tx, result, failure;
      try {
        tx = db.transaction(STORE, mode);
        tx.oncomplete = () => { db.close(); resolve(result); };
        tx.onabort = () => {
          db.close();
          reject(failure || new Error('Das Album konnte nicht gespeichert werden. Prüfe den freien Speicherplatz.'));
        };
        action(tx.objectStore(STORE), v => { result = v; }, err => { failure = err; tx.abort(); });
      } catch (e) {
        if (tx) tx.abort();
        db.close();
        reject(e);
      }
    };
  });
}

function photoData(p) {
  if (!isDict(p) || !(p.blob instanceof Blob) || p.blob.type !== 'image/png' || !p.blob.size
       || p.blob.size > 8 * MiB || !/^[a-zA-Z0-9_-]{1,80}$/.test(p.id) || typeof p.id !== 'string') {
    throw new Error('Das Foto muss eine PNG-Datei mit höchstens 8 MiB sein.');
  }
  return {
    id: p.id, date: number(p.date, 0, 8e15, Date.now()), title: text(p.title),
    favorite: p.favorite === true, activity: text(p.activity),
    room: Number.isInteger(p.room) ? number(p.room, 0, 5) : text(p.room, 80), blob: p.blob
  };
}

// Einige WebKit-Ports können Blobs lesen, scheitern aber beim Schreiben des ersten Blob-Datensatzes.
// Die Datenbank speichert PNG-Bytes. Die öffentliche Schnittstelle arbeitet weiterhin mit Blobs.
async function pack({blob,...fields}) {
  return {...fields, bytes: await blob.arrayBuffer()};
}
function unpack({bytes,...fields}) {
  return bytes ? {...fields, blob:new Blob([bytes], {type:'image/png'})} : fields;
}

function photoSize(item) {
  return item.bytes?.byteLength ?? item.blob.size;
}

function limits(count, bytes) {
  if (count > 100 || bytes > 64 * MiB)
    throw new Error('Das Album ist voll (100 Fotos oder 64 MiB). Sichere deine Lieblingsbilder und lösche einzelne Fotos.');
}

export async function addPhoto(data) {
  const id = globalThis.crypto?.randomUUID?.() || (Date.now() + '-' + Math.random().toString(36).slice(2));
  const photo = photoData({...data, id, date: Date.now()});
  const row = await pack(photo);
  return withAlbum('readwrite', (store, done, fail) => {
    // Prüfung und Einfügen teilen eine Schreibtransaktion, auch bei zwei offenen Tabs.
    let count = 1, bytes = photoSize(row);
    store.openCursor().onsuccess = e => {
      const cursor = e.target.result;
      try {
        if (cursor) {
          bytes += photoSize(cursor.value);
          limits(++count, bytes);
          cursor.continue();
        } else {
          store.add(row);
          done(photo);
        }
      }
      catch (error) { fail(error); }
    };
  });
}

export function photos() {
  return withAlbum('readonly', (store, done) => {
    store.getAll().onsuccess = e => done(e.target.result.map(unpack).sort((a, b) => b.date - a.date));
  });
}

// Die erste Datenbankversion hat keinen Sortierindex. Nur die drei Sortierfelder
// behalten und im selben Lesestand gezielt die sichtbaren PNGs nachladen.
export async function albumPage(page = 0) {
  return withAlbum('readonly', (store, done) => {
    const entries = [];
    store.openCursor().onsuccess = e => {
      const cursor = e.target.result;
      if (cursor) {
        const {id, favorite, date} = cursor.value;
        entries.push({id, favorite: favorite === true, date});
        cursor.continue();
        return;
      }
      entries.sort((a, b) => b.favorite - a.favorite || b.date - a.date);
      const total = entries.length;
      page = Math.floor(number(page, 0, Math.max(0, Math.ceil(total / 6) - 1)));
      const rows = [];
      entries.slice(page * 6, page * 6 + 6).forEach(({id}, i) => {
        store.get(id).onsuccess = event => { rows[i] = unpack(event.target.result); };
      });
      // withAlbum liefert das Ergebnis erst nach Abschluss aller Leseanfragen.
      done({rows, total, page});
    };
  });
}

export function updatePhoto(p) {
  return withAlbum('readwrite', (store, done, fail) => {
    store.get(p.id).onsuccess = e => {
      const prev = e.target.result;
      if (!prev) return fail(new Error('Dieses Foto ist nicht mehr im Album.'));
      const row = {...prev, title:text(p.title ?? prev.title), favorite:(p.favorite ?? prev.favorite) === true};
      store.put(row);
      done(unpack(row));
    };
  });
}

export function removePhoto(id) {
  return withAlbum('readwrite', store => store.delete(id));
}

function encode(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Ein Albumfoto konnte nicht gelesen werden.'));
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
}

export async function exportGame(state) {
  const parts = ['{"game":"nintenteds","state":', JSON.stringify(validate({...state, lastVisit: Date.now()})), ',"album":['];
  const album = await photos();
  for (const [i, {blob, ...fields}] of album.entries()) {
    if (i) parts.push(',');
    parts.push(JSON.stringify({...fields, data: await encode(blob)}));
  }
  return new Blob([...parts, ']}'], {type: 'application/json'});
}

async function decode(p) {
  if (!isDict(p) || typeof p.data !== 'string' || !p.data.startsWith('data:image/png;base64,') || p.data.length > 11.2 * MiB)
    throw invalid();
  const raw = atob(p.data.slice(22));
  const bytes = new Uint8Array(raw.length);
  for (let j = 0; j < bytes.length; j++) bytes[j] = raw.charCodeAt(j);
  const view = new DataView(bytes.buffer);
  if (raw.length < 33 || view.getUint32(0) !== 0x89504e47 || view.getUint32(4) !== 0x0d0a1a0a ||
      view.getUint32(16) * view.getUint32(20) > 16e6) throw invalid();
  const photo = photoData({...p, blob: new Blob([bytes], {type: 'image/png'})});
  if (globalThis.createImageBitmap) (await createImageBitmap(photo.blob)).close();
  return photo;
}

// Alle Daten vor dem ersten Schreibzugriff prüfen. IndexedDB ersetzt alle Fotos in einer Transaktion.
export async function importGame(file) {
  if (!(file instanceof Blob) || file.size > 90 * MiB) throw invalid();
  let state, data;
  const album = [];
  try {
    data = JSON.parse(await file.text());
    if (data?.game !== 'nintenteds') throw invalid();
    state = validate(data.state);
    if (data.album !== undefined) {
      if (!Array.isArray(data.album) || data.album.length > 100) throw invalid();
      for (const p of data.album) album.push(await pack(await decode(p)));
      if (new Set(album.map(p => p.id)).size !== album.length) throw invalid();
      limits(album.length, album.reduce((sum, row) => sum + photoSize(row), 0));
    }
  } catch { throw invalid(); }
  if (data.album === undefined) {
    if (!save(state)) throw new Error('Der Spielstand konnte nicht gespeichert werden.');
    return state;
  }
  let previous, changed = false;
  try {
    await withAlbum('readwrite', store => {
      previous = localStorage.getItem(KEY);
      store.clear();
      for (const p of album) store.add(p);
      write(state);
      changed = true;
    });
  } catch (e) {
    if (changed) {
      if (previous === null) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, previous);
    }
    throw new Error('Import abgebrochen. Prüfe die Speicherberechtigung und den freien Platz.', {cause: e});
  }
  return state;
}

export async function reset() {
  await withAlbum('readwrite', store => store.clear());
  for (const key of [KEY, BACKUP, OLD, DAMAGED]) localStorage.removeItem(key);
  return defaultState();
}
