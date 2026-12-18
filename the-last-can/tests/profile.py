"""Reale JSON-Sicherung, Bestätigungen und Einmalbuchung mit einem gespielten Sieg."""
from browser import web, sync_playwright, ROOT
from pathlib import Path
import json
import subprocess

KEY = 'nassfutter.the-last-can.v2'
WIN = """
import {simulate} from './tools/simulate.js'
import {profile,settle} from './progress.js'
import {decode} from './storage.js'
const p=profile()
p.nodes=[0,10,20,30,40,41,42,43,44,45,46,47,50]
simulate(96,20261218,50,1,s=>{
  if(s.phase==='win'){
    s.silent=false
    settle(p,s)
    console.log(JSON.stringify(decode(JSON.stringify(p))))
  }
},p.nodes)
"""

def upload(page, name, contents):
    with page.expect_file_chooser() as picker:
        page.locator('[data-do="import"]').click()
    picker.value.set_files(dict(name=name,mimeType='application/json',buffer=contents))

if __name__=='__main__':
    payload=subprocess.check_output(['node','--input-type=module','-e',WIN],cwd=ROOT/'the-last-can')
    original=json.loads(payload)
    assert original['victories']==1 and original['run']['completed']==50
    with web() as base, sync_playwright() as pw:
        b=pw.chromium.launch(channel='chrome')
        p=b.new_page(viewport={'width':1366,'height':768},reduced_motion='reduce')
        p.set_default_timeout(7000)
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        def act(op):p.locator('[data-do="'+op+'"]').first.click()
        def read():return p.evaluate('k=>JSON.parse(localStorage.getItem(k))',KEY)
        def confirm(yes=True):p.once('dialog',lambda d:d.accept() if yes else d.dismiss())
        p.goto(base+'the-last-can/')
        act('settings')
        confirm()
        upload(p,'kampagne.json',payload)
        p.locator('[data-do="continue"]').wait_for()
        assert read()==original
        act('continue')
        p.locator('[data-do="endless"]').wait_for()
        for _ in range(2):
            p.reload()
            act('continue')
            p.locator('[data-do="endless"]').wait_for()
            assert read()['gold']==original['gold'] and read()['victories']==1
        act('leave')
        act('settings')
        with p.expect_download() as saving:
            act('export')
        download=saving.value
        assert download.suggested_filename=='the-last-can.json'
        contents=Path(download.path()).read_bytes()
        assert json.loads(contents)==read()
        confirm(False)
        act('reset')
        assert read()['victories']==1
        confirm()
        act('reset')
        assert read()['run'] is None and read()['gold']==0
        act('settings')
        upload(p,'kaputt.json',b'{"version":2}')
        p.wait_for_function('document.querySelector("#toast").textContent.includes("Import nicht")')
        assert read()['gold']==0
        confirm()
        upload(p,'sicherung.json',contents)
        p.locator('[data-do="continue"]').wait_for()
        assert read()==json.loads(contents)
        act('research')
        act('buy:1')
        assert 1 in read()['nodes'] and read()['gold']==original['gold']-5
        act('back')
        act('continue')
        act('endless')
        assert read()['run']['wave']==51 and read()['victories']==1
        assert read()['gold']==original['gold']-5
        assert not errors,errors
        b.close()
        print('Sieg, Einmalbuchung, Export, Rückfrage, Reset, ungültiger und gültiger Import, Forschung und Welle 51 OK.')
