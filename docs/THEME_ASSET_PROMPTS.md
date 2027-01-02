# Panduan Prompt AI Image Generator — Aset Default Theme (`Classic Casino Hijau`)

Gunakan prompt di bawah ini di Midjourney, Flux, Leonardo, ChatGPT Image, atau Gemini Imagen untuk membuat **7 aset visual** tema bawaan **FeltCrew (`classic-green`)**. Setelah jadi, unggah langsung di **Portal Admin → Toko & Tema → Edit `Classic Casino Hijau (Default)`** — gambar otomatis dikonversi ke **WebP** & di-resize optimal oleh browser sebelum masuk ke Supabase Storage.

> **Tips Konsistensi:** Buat **Background Ruangan** dulu, lalu gunakan palet warnanya (emerald gelap `#0c3525`, hijau felt `#14533a`, emas antik `#d4af37`, kayu mahoni `#3a2618`) sebagai acuan gaya di aset lainnya. Hindari teks/huruf di dalam gambar agar rapi di semua ukuran layar.

---

### 1. Background Ruangan (`roomBgImageUrl`)
- **Folder upload:** `themes/room-bg`
- **Ukuran rekomendasi:** `1920×1080` (`16:9`, otomatis di-resize ke max `1920px` WebP)
- **Prompt:**
```text
Luxury private classic casino lounge background seen from a slightly elevated wide angle, deep emerald green ambient lighting, dark mahogany wood paneling softly blurred in the far background, subtle warm golden bokeh lights, calm uncluttered center area for UI overlay, refined understated atmosphere, rich shadows around edges (vignette), ultra clean digital game art, no people, no cards, no chips, no text, no watermark, 16:9 widescreen
```

### 2. Tekstur Meja Desktop (`tableSurfaceDesktopImageUrl`)
- **Folder upload:** `themes/table-desktop`
- **Ukuran rekomendasi:** `1600×800` (`2:1`, oval horizontal)
- **Prompt:**
```text
Top-down seamless texture of a premium emerald green casino poker table felt surface, wide horizontal composition, subtle woven wool micro-texture, soft warm overhead spotlight glow at center fading smoothly to deep dark forest green at edges, very faint minimalist gold hairline oval trim pattern near inner margin, crisp clean flat 2D game asset, no playing cards, no chips, no text, no logo, no wood rail, 2:1 aspect ratio
```

### 3. Tekstur Meja Mobile (`tableSurfaceMobileImageUrl`)
- **Folder upload:** `themes/table-mobile`
- **Ukuran rekomendasi:** `900×1200` (`3:4`, vertikal portrait)
- **Prompt:**
```text
Top-down texture of a premium emerald green casino card game table felt surface, vertical portrait orientation for mobile screen, subtle woven baize wool fabric grain, gentle spotlight glow at center fading smoothly to deep forest green vignette around edges, delicate minimalist antique gold inner border line, flat 2D UI game background texture, no cards, no chips, no text, no watermark, 3:4 aspect ratio
```

### 4. Belakang Kartu / Card Back (`cardBackImageUrl`)
- **Folder upload:** `themes/card-back`
- **Ukuran rekomendasi:** `480×680` (`5:7`, vertikal kartu remi)
- **Prompt:**
```text
Ornate classic casino playing card back design, rich deep crimson red background with intricate symmetrical antique gold filigree geometric pattern, thin crisp ivory outer border framing the design, subtle luxury spade emblem woven delicately at the exact center, high contrast, flat orthographic top-down illustration, crisp vector-like edges, no text, no numbers, no shadows, 5:7 vertical ratio
```

### 5. Thumbnail Preview Toko (`previewImageUrl`)
- **Folder upload:** `themes/preview`
- **Ukuran rekomendasi:** `800×450` (`16:9`, kartu toko)
- **Prompt:**
```text
Stylish game shop promotional showcase banner featuring a sleek wide emerald green casino card table with antique gold rim under soft warm dramatic lighting, a fanned pair of crimson-and-gold playing cards resting near the corner, dark moody emerald velvet lounge backdrop, clean glossy mobile-game UI art style, leaving subtle breathing room for title text, no text, no logos, no watermarks, 16:9
```

### 6. Banner Action / Callout (`actionBannerImageUrl`) *(Opsional)*
- **Folder upload:** `themes/banner`
- **Ukuran rekomendasi:** `900×200` (PNG transparan, rasio lebar)
- **Prompt:**
```text
Wide horizontal sleek casino victory banner ribbon frame, dark emerald and burnished antique gold metallic bevel border, subtle warm golden light gleam across edges, minimalist art-deco corner accents, completely clean empty dark-gold interior space for overlay text, isolated on solid transparent background, crisp modern game UI asset, no text, no letters, no watermark
```

### 7. Frame / Border Avatar (`avatarFrameImageUrl`) *(Opsional)*
- **Folder upload:** `themes/avatar-frame`
- **Ukuran rekomendasi:** `256×256` (PNG transparan, `1:1`)
- **Prompt:**
```text
Circular luxury casino avatar frame ring ornament, burnished antique gold metallic beveled circle with delicate emerald jewel accents at top and bottom, completely hollow empty transparent center for player avatar portrait, isolated on transparent background, crisp flat 2D game UI icon asset, balanced symmetrical design, no text, no face, no watermark, 1:1 square
```

### 8. Background Kartu Share IG Story / WA (`shareCardBgImageUrl`) *(Opsional)*
- **Folder upload:** `themes/share-card`
- **Ukuran rekomendasi:** `1080×1350` (`4:5`, vertikal)
- **Prompt:**
```text
Luxury vertical mobile card game victory poster background, deep emerald green velvet felt gradient fading to dark vignette borders, subtle antique gold art-deco corner filigree framing, calm uncluttered dark center area designed for leaderboard and match stats overlay text, soft warm top spotlight, refined understated casino mood, no people, no cards, no text, no numbers, no watermark, 4:5 vertical portrait
```

---

### Palet Warna Fallback Rekomendasi (`Classic Casino Hijau`)
| Token | Hex |
|---|---|
| Latar Luar (`bgOuter`) | `#071913` |
| Meja Tengah (`feltCenter`) | `#14533a` |
| Meja Tepi (`feltEdge`) | `#0c3525` |
| Rail Meja (`railBorder`) | `#6b4c33` |
| Warna Aksen (`accent`) | `#d4af37` |
| Kertas Kartu (`cardBg`) | `#fffdf7` |
| Border Kartu (`cardBorder`) | `#d6cfc0` |
