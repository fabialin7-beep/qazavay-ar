# qazavay 大葉楠 AR 立體卡

打開立體卡，用手機鏡頭對準立起來的大葉楠枝條，枝端會抽出花序、開花、結果，果實最後轉為黑紫色。

- 網頁版 AR，不用安裝 App。手機瀏覽器打開網址，按「開始 AR」並允許使用相機即可。
- 沒有鏡頭的時候，可以在網址後面加上 `?demo=1` 看動畫預覽。

## 檔案

| 檔案 | 用途 |
| --- | --- |
| `index.html` | 主頁面：MindAR 圖片辨識加上 Three.js 顯示 |
| `bloom.js` | 花序、花、果實的生長動畫（用 canvas 畫，再當成貼圖） |
| `assets/target.png` | 辨識圖：設計師「大葉楠去背」圖的葉冠部分 |
| `assets/target.mind` | 由 `target.png` 編譯出來的 MindAR 辨識檔 |
| `compile.html` | 重新編譯辨識檔用（需要搭配本機的上傳伺服器） |

## 可以調整的地方

- `index.html` 的 `ANCHOR`：花序長出來的位置，也就是枝條頂端，以辨識圖寬度 = 1 為單位。
- `index.html` 的 `TRACK`：追蹤平滑度的三種模式。開始畫面可以切換，也可以用網址參數 `?track=steady|balanced|responsive` 指定。
- `bloom.js` 的 `SIZE_BOOST`：花和果的放大倍率，1 是實際比例。
- `bloom.js` 的 `TIMELINE`：各階段的字幕和時間。

## 形態依據

- 《臺灣植物誌》第二版（Liao 1996），經[台灣植物資訊整合查詢系統](https://tai2.ntu.edu.tw/species/333%20010%2001%202)查詢：
  - 花序為聚繖狀圓錐花序，頂生或近頂生；總花梗約 15 cm。
  - 花黃綠色，直徑約 7 mm，花被片 6 枚。
  - 果實扁球形，直徑約 1.2 cm，基部有宿存、反捲的花被片。
  - 花期 1–4 月，果熟 8–9 月。
- 另參考 iNaturalist 的野外照片，以及林業試驗所的果實照片。

使用的函式庫：[MindAR](https://github.com/hiukim/mind-ar-js) 1.2.5、[three.js](https://threejs.org) 0.160。
