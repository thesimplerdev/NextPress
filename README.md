# NextPress Studio v0.2

**Write once, publish everywhere.**

Electron + Next.js + TipTap + SQLite + Zustand + Tailwind v4

## Kurulum

```bash
# Bagimliliklari kur
npm install

# Gelistirme modunda calistir
npm run dev
```

## Yeni Ozellikler (v0.2)

- **Bubble Menu** — Metin sectignizde kayan bicimlendirme aracligi
- **Komut Paleti** — Cmd+P ile tum komutlara hizli erisim
- **Dokuman Anahatti** — Basliklardan otomatik icerik haritasi
- **Disa Aktarim Paneli** — MD, PDF, EPub, DOCX, HTML formatlari
- **Odak Modu** — Cmd+Shift+F ile dikkat dagitmayan yazim
- **Daktilo Modu** — Cmd+Shift+T ile ortaya hizali akici yazim
- **Durum Cubugu** — Kelime, karakter, okuma suresi sayaclari
- **Klavye Kisayollari** — Tam kisayol paneli
- **Zengin Bicimlendirme** — Underline, highlight, task list, link, text-align, typography
- **Akilli Tipografi** — Otomatik akilli tirnaklar ve em-dash donusumu

## Dosya Yapisi

```
nextpress-studio/
├── main/               # Electron ana sureci
│   ├── main.ts         # Pencere olusturma, IPC
│   ├── db.ts           # SQLite veritabani
│   └── preload.ts      # Context bridge
├── renderer/           # Next.js frontend
│   └── src/
│       ├── app/
│       │   ├── page.tsx
│       │   ├── layout.tsx
│       │   └── globals.css
│       ├── components/
│       │   ├── EditorArea.tsx      # Ana editor
│       │   ├── CommandPalette.tsx   # Cmd+P
│       │   ├── ExportPanel.tsx      # Disa aktarim
│       │   ├── ShortcutsPanel.tsx   # Kisayollar
│       │   ├── Sidebar.tsx          # Kutuphane
│       │   └── SheetList.tsx        # Sayfa listesi
│       └── lib/
│           ├── store.ts            # Zustand store
│           └── utils.ts            # Yardimci fonksiyonlar
├── package.json
└── tsconfig.json
```

## Klavye Kisayollari

| Kisayol | Islem |
|---------|-------|
| Cmd+B | Kalin |
| Cmd+I | Italik |
| Cmd+U | Alti Cizili |
| Cmd+P | Komut Paleti |
| Cmd+Shift+F | Odak Modu |
| Cmd+Shift+T | Daktilo Modu |
| Cmd+Shift+O | Dokuman Anahatti |
| Cmd+Shift+E | Disa Aktar |
| Cmd+Z | Geri Al |
| Cmd+Shift+Z | Yinele |
