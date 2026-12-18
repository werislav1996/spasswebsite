"""Leeres Testprofil auf eigenem localhost-Port. Kein Zugriff auf den Spielstand im normalen Browser."""
import argparse
import json
from pathlib import Path
from threading import Thread
from browser import Server, ThreadingHTTPServer, sync_playwright


TEST = """async legacy => {
  const s = await import('./core/storage.js');
  const {furniture} = await import('./rooms/furniture.js');
  const result = {};
  function check(condition, label) { if (!condition) throw new Error(label); }
  const fail = async (promise, match) => {
    try { await promise; } catch (e) { check(match.test(e.message), e.message); return; }
    throw new Error('Fehlender Abbruch ' + match);
  };
  check(!localStorage.length && (!indexedDB.databases || !(await indexedDB.databases()).length), 'Testprofil muss leer sein');
  const empty = await s.albumPage(21);
  check(empty.total === 0 && empty.page === 0 && !empty.rows.length, 'Leeres Album');
  const request = indexedDB.open('nintenteds.album');
  const db = await new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  check(db.version === 1 && db.objectStoreNames.length === 1 && db.objectStoreNames[0] === 'photos', 'Datenbankversion');
  result.dbVersion = db.version;
  function seed(rows) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction('photos', 'readwrite'), store = tx.objectStore('photos');
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error);
      store.clear();
      for (const row of rows) store.add(row);
    });
  }

  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 3;
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  const bytes = await blob.arrayBuffer();
  const row = i => ({
    id: 'bild_' + String(i).padStart(3, '0'), date: 100 + Math.floor(i / 2),
    title: 'Bild ' + i, room: 0, activity: 'Spielen', favorite: i % 4 === 0,
    ...(!legacy || i % 2 ? {bytes} : {blob})
  });
  const rows = Array.from({length: 13}, (_, i) => row(i));
  await seed(rows);
  const idList = rows => rows.map(r => r.id).join(',');
  const all = await s.photos();
  check(all.length === 13 && all[0].id === row(12).id && all[1].id === row(10).id, 'Reihenfolge photos()');
  const sorted = all.sort((a, b) => Number(b.favorite) - Number(a.favorite));
  const store = IDBObjectStore.prototype, getAll = store.getAll, get = store.get;
  let reads = 0, wholeAlbumReads = 0, conversions = 0;
  store.getAll = function() { wholeAlbumReads++; throw new Error('Vollständiger Albumzugriff'); };
  store.get = function(...args) { reads++; return get.apply(this, args); };
  const NativeBlob = window.Blob;
  window.Blob = new Proxy(NativeBlob, {
    construct(target, args) { conversions++; return new target(...args); }
  });
  const pages = [];
  for (const [requested, expected] of [[-3,0], [1.8,1], [999,2], [NaN,0]]) {
    reads = conversions = 0;
    const {rows: found, total, page} = await s.albumPage(requested);
    const reference = sorted.slice(expected * 6, expected * 6 + 6);
    check(page === expected && total === 13 && idList(reference) === idList(found), 'Reihenfolge oder Seitengrenze');
    check(found.every(p => p.blob instanceof Blob && p.blob.size === blob.size && !p.bytes), 'PNG-Ausgabe');
    check(reads === found.length && conversions === (legacy ? reference.filter(p => Number(p.id.slice(-3))%2).length : reference.length),
      'Nur sichtbare Daten laden und umwandeln');
    pages.push({page, rows: found.length, reads, conversions});
  }
  window.Blob = NativeBlob;
  result.pages = pages;
  const last = (await s.albumPage(2)).rows[0];
  await s.updatePhoto({...last, favorite: true, title:'Lieblingsbild'});
  check((await s.albumPage()).rows.some(p => p.id === last.id && p.title === 'Lieblingsbild'), 'Favorit neu sortiert');
  await s.removePhoto(last.id);
  check((await s.albumPage(2)).page === 1, 'Letzte Seite nach Löschung');

  await seed(Array.from({length: 99}, (_, i) => row(i)));
  const parallel = await Promise.allSettled([s.addPhoto({blob}), s.addPhoto({blob})]);
  const rejected = parallel.filter(p => p.status === 'rejected');
  const full = await s.albumPage(999);
  check(rejected.length === 1 && /Album ist voll/.test(rejected[0].reason.message) &&
    full.total === 100 && full.page === 16 && full.rows.length === 4, 'Zwei Schreibvorgänge bei 99 Fotos');
  result.photoLimit = {total:full.total, lastPage:full.page, lastRows:full.rows.length, rejected:rejected.length};

  const MiB = 1024 ** 2;
  // Echte PNG-Kopfzeile, mit Nullbytes bis zur Grenze aufgefüllt. Kein Dekodieren grosser Bilder nötig.
  const eight = new Blob([bytes, new Uint8Array(8 * MiB - bytes.byteLength)], {type:'image/png'});
  const buffer = await eight.arrayBuffer();
  await seed(Array.from({length:7}, (_, i) => ({
    id: 'gross_' + i, date: i, favorite: false, ...(!legacy || i % 2 ? {bytes:buffer} : {blob:eight})
  })));
  await fail(s.addPhoto({blob: new Blob([eight,'a'], {type:'image/png'})}), /8 MiB/);
  const saved = await s.addPhoto({blob:eight});
  await fail(s.addPhoto({blob:new Blob(['a'], {type:'image/png'})}), /Album ist voll/);
  const big = await s.albumPage();
  check(big.total === 8 && big.rows[0].id === saved.id && big.rows.every(p => p.blob.size === 8 * MiB),
    'Exakt 64 MiB, 1 Byte darüber zurückgewiesen');
  result.byteLimit = {total:big.total, bytes:8*eight.size, extraBytesRefused:1, legacyBlobs:legacy?4:0};
  check(wholeAlbumReads === 0, 'Unnötiges getAll()');
  result.getAllDuringPagingAndAdd = wholeAlbumReads;
  store.getAll = getAll;
  store.get = get;

  const fixed = furniture.filter(f => f.mount);
  const state = s.defaultState();
  state.unlocked = furniture.map(f => f.id);
  const place = item => ({id:item.id, x:item.mount.x, z:item.mount.z});
  const floating = {id:'f01', x:1.5, z:-2};
  for (const item of fixed) {
    const correct = place(item);
    const bad = [{...correct, x:correct.x + 1e-10}, {...correct, z:correct.z - 1e-10}, {...correct, x:String(correct.x)}];
    const checked = s.validate({...state, layout:[...bad, correct]});
    check(checked.layout.length === 1 && JSON.stringify(checked.layout[0]) === JSON.stringify(correct), 'Einbauort ' + item.id);
    check(!s.validate({...state, unlocked:[], layout:[correct]}).layout.length, 'Besitz ' + item.id);
  }
  const unique = s.validate({...state, layout:[...fixed.map(place), floating, {id:'f99', x:1,z:1}]});
  check(idList(unique.layout) === 'f51,f56,f61,f01', 'Höchstens eine Variante je Einbauort');
  result.mounts = {tested:fixed.length, retained:unique.layout.map(p => p.id)};

  await seed([row(0), row(1)]);
  const original = await s.exportGame(unique);
  const backup = JSON.parse(await original.text());
  check(backup.album.length === 2 && backup.album.every(p => p.data.startsWith('data:image/png;base64,') && !p.bytes),
    'Unverändertes Sicherungsformat');
  const old = {version:1, coins:123, needs:{hunger:22}, items:['f01'], layout:[floating]};
  const makeFile = data => new Blob([JSON.stringify(data)], {type:'application/json'});
  const migrated = await s.importGame(makeFile({game:'nintenteds',state:old}));
  check(migrated.coins === 123 && migrated.layout[0].id === 'f01' && (await s.albumPage()).total === 2,
    'Alte Sicherung ohne Album erhält Fotos');
  const previous = localStorage.getItem(s.KEY);
  const assertIntact = async () => check(localStorage.getItem(s.KEY) === previous &&
    idList((await s.albumPage()).rows) === 'bild_000,bild_001', 'Originale müssen erhalten bleiben');
  await fail(s.importGame(makeFile({game:'nintenteds',state:old,album:[{id:'defekt',data:'data:image/png;base64,xxx'}]})),
    /Ungültiger/);
  await assertIntact();
  // Erzwungener Datenbankabbruch nach erfolgreichem localStorage-Schreibzugriff.
  const add = store.add;
  store.add = function(value) {
    const req = add.call(this, value);
    if (value.id === 'abbruch') queueMicrotask(() => this.transaction.abort());
    return req;
  };
  await fail(s.importGame(makeFile({...backup, album:[{...backup.album[0], id:'abbruch'}]})), /Import abgebrochen/);
  store.add = add;
  await assertIntact();
  await s.reset();
  const restored = await s.importGame(original);
  check(idList(restored.layout) === idList(unique.layout) && (await s.albumPage()).total === 2, 'Rücksicherung');
  result.backup = {version1:true, invalidPNGRejected:true, abortRolledBack:true, roundTrip:true};
  db.close();
  return result;
}"""


def main():
    cli = argparse.ArgumentParser()
    cli.add_argument('--output', type=Path, required=True)
    cli.add_argument('--webkit',action='store_true',help='Aktuelles PNG-Format ohne die alten Blob-Datensätze')
    args = cli.parse_args()
    output = args.output.resolve()
    output.mkdir(parents=True, exist_ok=True)
    with ThreadingHTTPServer(('127.0.0.1', 0), Server) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.webkit.launch() if args.webkit else pw.chromium.launch(channel='chrome', args=['--mute-audio'])
        try:
            page = browser.new_page(viewport={'width':390, 'height':844}, is_mobile=True, has_touch=True)
            errors = []
            page.on('pageerror', lambda err: errors.append(str(err)))
            page.route('**/albumtest', lambda r: r.fulfill(content_type='text/html', body='<!doctype html><title>Album</title>'))
            page.goto(f'http://127.0.0.1:{server.server_port}/spasswebsite/nintenteds/albumtest')
            result = page.evaluate(TEST, not args.webkit)
            assert not errors, errors
            result.update(browser=browser.version, errors=errors)
            report = json.dumps(result, ensure_ascii=False, indent=2)
            (output / ('webkit.json' if args.webkit else 'bericht.json')).write_text(report + '\n', encoding='utf-8')
            print(report)
        finally:
            browser.close()
            server.shutdown()


if __name__ == '__main__':
    main()
