# Fantasy Card Game Scraper

Uno scraper per il gioco Fantasy Card Game che analizza le opportunità di trading.

## Miglioramenti apportati

### Sistema di Logging con Pino

Il codice è stato migliorato sostituendo i `console.log` con un sistema di logging strutturato basato su **Pino**:

#### Caratteristiche principali:

1. **Logging strutturato**: Tutti i log sono in formato JSON con metadati utili
2. **Livelli di log configurabili**: debug, info, warn, error
3. **Output colorato in sviluppo**: Usa `pino-pretty` per output leggibile durante lo sviluppo
4. **Retry logging**: Traccia automaticamente i tentativi di retry delle API
5. **Context logging**: Ogni operazione include informazioni di contesto (hero, rarity, progress, ecc.)

#### Configurazione livelli di log:

- **debug**: Informazioni dettagliate su ogni operazione API
- **info**: Informazioni generali sul processo (default)
- **warn**: Avvisi
- **error**: Errori con stack trace completo

#### Esempi di utilizzo:

```bash
# Modalità sviluppo con log dettagliati
npm run dev

# Modalità produzione con log essenziali
npm run prod

# Modalità standard
npm start

# Con livello custom
LOG_LEVEL=warn node index.js
```

#### Struttura dei log:

```json
{
  "level": "info",
  "time": "02-09-2025 10:30:45",
  "msg": "Trading opportunity found",
  "hero": "elonmusk",
  "rarity": 4,
  "buyValue": 0.05,
  "sellValue": 0.08,
  "profit": 0.03,
  "progress": "15/120"
}
```

### Miglioramenti del codice:

1. **Gestione errori migliorata**: Ogni funzione ora gestisce gli errori in modo strutturato
2. **Logging delle performance**: Tracciamento delle operazioni API con timing
3. **Context awareness**: Ogni log include informazioni di contesto rilevanti
4. **Retry logging**: Monitoraggio automatico dei tentativi di retry
5. **Progress tracking**: Tracciamento del progresso dell'analisi

### File modificati:

- `index.js`: Sostituiti tutti i console.log con logging strutturato
- `api/*.js`: Aggiunto logging per tutte le chiamate API
- `logger.js`: Logger semplificato
- `config/logger.js`: Configurazione avanzata del logger
- `package.json`: Aggiunti script per diversi ambienti

### Variabili d'ambiente supportate:

- `NODE_ENV`: `development` o `production`
- `LOG_LEVEL`: `debug`, `info`, `warn`, `error`

Il sistema è ora molto più professionale e facilita il debugging e il monitoraggio delle performance.
