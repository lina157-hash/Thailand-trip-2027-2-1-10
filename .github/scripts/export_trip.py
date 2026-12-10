"""把 Firebase 上的共同行程（Firestore trip/current）備份成儲存庫裡的 trip.json。

共同行程由主辦人在網站上用 Google 登入編輯，存在 Firebase；trip.json 是給連不到 Firebase 時用的備份，
也讓「全行程地圖」的座標腳本（geocode.py）知道有哪些地點。trip/current 本來就是公開可讀的，所以不需要金鑰。
雲端的版本比 trip.json 新才會寫入。"""
import json
import sys
import urllib.error
import urllib.request

URL = 'https://firestore.googleapis.com/v1/projects/thai-trip-2027/databases/(default)/documents/trip/current'

try:
    with urllib.request.urlopen(urllib.request.Request(URL, headers={'User-Agent': 'thai-days-export/1.0'}), timeout=30) as r:
        doc = json.load(r)
except urllib.error.HTTPError as e:
    if e.code == 404:
        print('Firebase 上還沒有共同行程，不用備份。')
        sys.exit(0)
    raise

f = doc['fields']
rev = int(f['revision']['integerValue'])
updated = f.get('updatedAt', {}).get('stringValue')
data = json.loads(f['json']['stringValue'])

with open('trip.json', encoding='utf-8') as fh:
    current = json.load(fh)
if int(current.get('revision', 0)) >= rev:
    print(f'trip.json 已經是第 {current.get("revision")} 版，不用更新。')
    sys.exit(0)

with open('trip.json', 'w', encoding='utf-8') as fh:
    fh.write(json.dumps({'revision': rev, 'data': data, 'updatedAt': updated}, ensure_ascii=False, indent=2) + '\n')
print(f'trip.json 更新到第 {rev} 版。')
