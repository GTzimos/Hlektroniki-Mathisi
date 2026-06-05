# e-Portfolio — Φοιτητικός Ψηφιακός Φάκελος

Ολοκληρωμένη διαδικτυακή πλατφόρμα ψηφιακού φακέλου για φοιτητές τριτοβάθμιας εκπαίδευσης. Υποστηρίζει τεκμήρια, αναστοχασμό, αξιολόγηση Bloom και παρακολούθηση μαθησιακών στόχων.

---

## Περιεχόμενα

- [Τεχνολογίες](#τεχνολογίες)
- [Λειτουργίες](#λειτουργίες)
- [Εκκίνηση](#εκκίνηση)
- [Δομή Αρχείων](#δομή-αρχείων)
- [Contributors](#contributors)

---

## Τεχνολογίες

| Στρώμα | Τεχνολογία |
|---|---|
| Frontend | HTML5, CSS3, JavaScript ES6+, React 18 (CDN) |
| Backend | Python 3 — Standard Library μόνο |
| Database | SQLite3 (eportfolio.db) |
| Auth | SHA-256 password hashing |
| Storage | localStorage (portfolio data per user) |

> **Zero dependencies** — δεν απαιτείται `npm install` ή `pip install`.

---

## Λειτουργίες

- **Dashboard** — Stat cards, quick actions, deadline warnings, recent activity, onboarding checklist
- **Τεκμήρια** — 3 κατηγορίες (Ακαδημαϊκά / Πρακτική / Ψηφιακά), file attachment, competency tags
- **Αναστοχασμός** — 3 επίπεδα βάθους Gibbs Cycle (Περιγραφικός / Αναλυτικός / Κριτικός)
- **Αξιολόγηση Bloom** — Πυραμίδα 6 επιπέδων, ρουμπρίκα 4 κριτηρίων, SVG radar chart
- **Μαθησιακοί Στόχοι** — Status tracking + deadline warnings
- **Χρονολόγιο** — Timeline όλων των εγγραφών ανά μήνα
- **Export** — Standalone HTML portfolio + JSON backup
- **UI/UX** — Dark/Light mode, mobile responsive, campus background

---

## Εκκίνηση

```bash
# 1. Κλωνοποίηση
git clone https://github.com/GTzimos/Hlektroniki-Mathisi.git
cd Hlektroniki-Mathisi

# 2. Εκκίνηση server (Python 3 μόνο)
python server.py

# 3. Άνοιγμα browser
# http://127.0.0.1:5500
```

**Απαιτήσεις:** Python 3.x (standard library μόνο) · Σύγχρονος browser

---

## Δομή Αρχείων

```
Hlektroniki-Mathisi/
├── index.html          # Κύρια εφαρμογή (SPA)
├── auth.html           # Σελίδα αυθεντικοποίησης
├── styles.css          # Design system — brand palette & components
├── script.js           # Λογική εφαρμογής & data management
├── react-buttons.js    # React 18 animated header buttons
├── auth-page.js        # Auth flow logic
├── server.py           # Python backend — REST API + static server
├── campus.jpg          # Background image (not tracked)
└── eportfolio.db       # SQLite database — auto-created on first run
```

---

## Contributors

| Avatar | Username | Ρόλος | Αρμοδιότητες |
|--------|----------|-------|--------------|
| [@GTzimos](https://github.com/GTzimos) | **GTzimos** | 🔵 Full Stack Developer | SPA architecture, dashboard, timeline, artifact management, data persistence, file handling |
| [@Karajohn-john](https://github.com/Karajohn-john) | **Karajohn-john** | 🟠 Backend / Database | Python server, SQLite auth, REST API endpoints, SHA-256 hashing, session management |
| [@KimonasSimitsis](https://github.com/KimonasSimitsis) | **KimonasSimitsis** | 🟢 UI/UX Designer | Design system, color palette, Bloom pyramid visuals, dark mode, icon system, header UX |

---

## Χρωματική Παλέτα

| Χρώμα | Hex | RGB | Χρήση |
|---|---|---|---|
| Primary Blue | `#67ADE0` | R103 G173 B224 | Interactive elements, active states |
| Dark Navy | `#123C64` | R18 G60 B100 | Headers, brand panel, deep accents |
| Warm Gray | `#9D9D88` | R157 G157 B136 | Neutral text, borders |

---

## Άδεια

Ακαδημαϊκό project — Τμήμα Ηλεκτρονικής Μάθησης
