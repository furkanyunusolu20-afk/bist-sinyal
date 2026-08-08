# BIST Sinyal — Vercel + TradingView

Bu proje Next.js ile hazırlanmıştır.

## Özellikler
- TradingView Advanced Chart
- BIST sembolleri (`BIST:YAPRK` vb.)
- Server-side veri proxy
- RSI, EMA20/50/200, MACD, hacim ve momentum
- 0-100 sinyal skoru
- AL / BEKLE / SAT

## Yerelde çalıştırma
Node.js 18+ gerekir:
```bash
npm install
npm run dev
```
Sonra http://localhost:3000

## Vercel
Projeyi GitHub'a yükleyip Vercel'e import edin. Build komutu `npm run build` olarak otomatik algılanır.

## Veri notu
Demo backend Yahoo Finance chart endpoint'ini server-side çağırır. Ticari/yüksek hacimli kullanım öncesinde lisanslı BIST veri sağlayıcısı (ör. Finnet/Data Feed veya uygun başka bir sağlayıcı) ile değiştirilmelidir.

## TradingView
Grafik TradingView embeddable Advanced Chart widget ile gösterilir. Ticari dağıtımda TradingView'in güncel kullanım/branding/lisans şartları kontrol edilmelidir.

Bu proje yatırım tavsiyesi vermez.
