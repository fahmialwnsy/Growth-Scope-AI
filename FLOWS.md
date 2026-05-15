# GrowthScope AI — Mermaid Diagrams

---

## 1. User Flow Utama (End-to-End)

```mermaid
flowchart TD
    A([🏠 Landing Page]) --> B[Klik 'Hitung Profit Saya']
    A --> C[Klik 'Coba Data Sample']

    B --> D[/diagnosis — Smart Business Input Form/]
    C --> D

    D --> E{Form Valid?}
    E -- Tidak --> F[❌ Tampilkan Error Validasi]
    F --> D

    E -- Ya --> G[Kalkulasi Profit Lokal\ncalculateProfit]
    G --> H[POST /api/diagnose]

    H --> I[Loading Screen\nProgress Bar + Steps]

    I --> J{API Response OK?}
    J -- Error --> K[❌ Tampilkan Error Message]
    K --> D

    J -- Sukses --> L[Simpan ke localStorage\ninput · profit · diagnosis]
    L --> M[/result — Diagnosis Result Dashboard/]

    M --> N[Lihat Business Health Score]
    M --> O[Lihat Campaign Readiness Verdict]
    M --> P[Lihat Profit Leak Detector]
    M --> Q[Lihat AI Priority Fixes]
    M --> R[Lihat Action Plan 7 Hari]
    M --> S[Lihat Review Radar Lite]

    M --> T[Klik 'Generate Final Report']
    T --> U[/report — Final Growth Report/]

    U --> V[Print / Save PDF]
    U --> W[Kembali ke /result]
    U --> X[Diagnosis Bisnis Lain → /diagnosis]
```

---

## 2. Data Flow (Teknikal)

```mermaid
flowchart LR
    subgraph CLIENT["🖥️ Client (Browser)"]
        F[Business Input Form]
        LP[calculateProfit\nlib/profit.ts]
        LS[(localStorage)]
        UI[Result Dashboard]
    end

    subgraph SERVER["⚙️ Next.js Server"]
        API[POST /api/diagnose\nroute.ts]
        PB[buildDiagnosisPrompt\nlib/gemini.ts]
    end

    subgraph AI["🤖 AI Layer"]
        OR[OpenRouter API\nopenrouter.ai/api/v1]
        GM[google/gemini-2.0-flash-001]
    end

    F -->|BusinessInput| LP
    LP -->|ProfitResult preview| F
    F -->|Submit: BusinessInput| API
    API -->|calculateProfit| LP
    LP -->|ProfitResult| API
    API -->|input + profit| PB
    PB -->|Prompt string| OR
    OR -->|Route to| GM
    GM -->|JSON response| OR
    OR -->|DiagnosisResult JSON| API
    API -->|profit + diagnosis| CLIENT
    CLIENT -->|Simpan| LS
    LS -->|Baca| UI
```

---

## 3. API Diagnose — Route Handler Flow

```mermaid
sequenceDiagram
    participant U as User Browser
    participant R as /api/diagnose
    participant P as lib/profit.ts
    participant G as lib/gemini.ts
    participant O as OpenRouter API

    U->>R: POST {BusinessInput}
    R->>R: Validasi required fields
    alt Field tidak lengkap
        R-->>U: 400 {error: "Data tidak lengkap"}
    end
    R->>P: calculateProfit(input)
    P-->>R: ProfitResult
    R->>G: buildDiagnosisPrompt(input, profit)
    G-->>R: prompt string
    R->>O: POST /chat/completions\n{model, messages, temperature}
    alt API Error
        O-->>R: HTTP error
        R-->>U: 500 {error: "OpenRouter error"}
    end
    O-->>R: {choices[0].message.content}
    R->>R: Strip markdown fences\nJSON.parse
    R-->>U: 200 {profit, diagnosis}
```

---

## 4. AI Chat Widget — Streaming Flow

```mermaid
sequenceDiagram
    participant U as User
    participant W as AIChatWidget
    participant R as /api/chat
    participant O as OpenRouter API

    U->>W: Ketik pesan / klik chip
    W->>W: Tambah userMsg ke state
    W->>W: Tambah assistantMsg (isStreaming: true)
    W->>R: POST {messages: history[]}
    R->>O: POST stream: true
    O-->>R: SSE stream chunks
    R-->>W: ReadableStream (text/event-stream)
    loop Setiap chunk SSE
        W->>W: Parse delta content
        W->>W: Update assistantMsg.content
        W->>W: Re-render bubble
    end
    W->>W: isStreaming: false
    W->>W: saveHistory ke localStorage
```

---

## 5. Business Health Score — Komponen & Bobot

```mermaid
flowchart TD
    S([Business Health Score\n0 – 100])

    S --> A[Profit Health\n30 poin]
    S --> B[Campaign Readiness\n30 poin]
    S --> C[Offer Strength\n20 poin]
    S --> D[Review Signal\n20 poin]

    A --> A1{Margin > 25%?}
    A1 -- Ya --> A2[30 poin]
    A1 -- Tidak --> A3{Margin > 18%?}
    A3 -- Ya --> A4[20 poin]
    A3 -- Tidak --> A5{Margin > 8%?}
    A5 -- Ya --> A6[10 poin]
    A5 -- Tidak --> A7[0 poin]

    B --> B1[Dinilai AI\nberdasarkan margin\n+ copy iklan\n+ data order]

    C --> C1[Dinilai AI\nberdasarkan\ncopy iklan\n+ deskripsi produk]

    D --> D1{Ada review?}
    D1 -- Ya --> D2[Dinilai AI\nberdasarkan sentimen]
    D1 -- Tidak --> D3[Default: 10 poin]

    A2 & A4 & A6 & A7 --> T
    B1 --> T
    C1 --> T
    D2 & D3 --> T

    T([Total Score]) --> V{Nilai}
    V -- 80–100 --> V1[✅ Siap Scale]
    V -- 60–79 --> V2[🟡 Hampir Siap]
    V -- 40–59 --> V3[🟠 Perlu Diperbaiki]
    V -- 0–39  --> V4[🔴 Tidak Siap]
```

---

## 6. Campaign Readiness Verdict — Decision Tree

```mermaid
flowchart TD
    Start([Data Bisnis + Profit + AI Analysis]) --> M{Margin > 18%?}

    M -- Ya --> O{Offer Kuat?}
    M -- Tidak --> P{Margin > 8%?}

    P -- Ya --> Q{Ada perbaikan\nyang bisa dilakukan?}
    P -- Tidak --> STOP

    Q -- Ya --> FIX
    Q -- Tidak --> STOP

    O -- Ya --> R{Copy & CTA\nSudah Jelas?}
    O -- Tidak --> FIX

    R -- Ya --> S{Review Signal\nPositif?}
    R -- Tidak --> FIX

    S -- Ya --> READY
    S -- Tidak --> FIX

    READY([🚀 Ready to Scale\nAman naikkan budget iklan])
    FIX([🔧 Fix Before Launch\nPerbaiki offer / CTA / margin dulu])
    STOP([🛑 Stop & Repair Offer\nJangan tambah budget sebelum margin sehat])
```

---

## 7. localStorage State Machine

```mermaid
stateDiagram-v2
    [*] --> Empty : Pertama kali buka

    Empty --> DraftSaved : User mulai isi form\ngrowthscope_draft

    DraftSaved --> DraftSaved : User edit field\n(auto-save tiap perubahan)

    DraftSaved --> Diagnosed : Submit berhasil\ngrowthscope_input\ngrowthscope_profit\ngrowthscope_diagnosis\ngrowthscope_diagnosed_at

    DraftSaved --> Empty : User klik Reset\n(konfirmasi dulu)

    Diagnosed --> ResultVisible : Buka /result

    Diagnosed --> ReportVisible : Buka /report

    ResultVisible --> ReportVisible : Klik Generate Final Report

    ReportVisible --> ResultVisible : Klik Kembali ke Hasil

    Diagnosed --> DraftSaved : Mulai diagnosis baru\n(draft baru, hasil lama tetap)

    Diagnosed --> Empty : Diagnosis baru + Reset
```

---

## 8. Demo Flow (untuk Video Submission)

```mermaid
flowchart LR
    subgraph T1["0:00 – 0:25\nHook"]
        S1[Landing Page\nHero Section]
        S2[Scroll — tunjukkan\nfloating chips animasi]
    end

    subgraph T2["0:25 – 0:50\nInput Data"]
        S3[Klik 'Hitung Profit Saya']
        S4[Pilih Data Sample\nKopi Susu Lokal]
        S5[Tunjukkan\nLive Profit Preview]
    end

    subgraph T3["0:50 – 1:20\nAI Diagnosis"]
        S6[Pilih Masalah Utama]
        S7[Klik 'Diagnosa\nBisnis Sekarang']
        S8[Loading Screen\nProgress Bar]
    end

    subgraph T4["1:20 – 1:55\nHasil"]
        S9[Business Health Score\n68/100]
        S10[Hover Tooltip\nScore Breakdown]
        S11[Campaign Readiness\nFix Before Launch]
        S12[Profit Leak Detector\nMax Ads Rp8.400]
        S13[AI Priority Fixes\n3 rekomendasi]
    end

    subgraph T5["1:55 – 2:25\nReport"]
        S14[Action Plan 7 Hari]
        S15[Klik Generate\nFinal Report]
        S16[Final Growth Report]
        S17[Tunjukkan\nPrint / Save PDF]
    end

    subgraph T6["2:25 – 2:45\nClosing"]
        S18[Kembali ke\nLanding Page]
        S19[End Card + URL]
    end

    T1 --> T2 --> T3 --> T4 --> T5 --> T6
```
