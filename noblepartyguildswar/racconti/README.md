# Racconti NPGW

1. Crea una cartella con nome semplice in `racconti/chronicles/<id>/` oppure `racconti/leggende/<Giocatore>/<id>/`.
2. Copia il modello `TEMPLATE-racconto.md` e rinominalo `racconto.md`.
3. Compila il titolo, il tipo e il testo. Per **Intermezzo** indica la data; per **Guerra** indica il capitolo identico a quello del CSV.
4. Metti le immagini nella stessa cartella del racconto. Una immagine Markdown è singola, immagini consecutive formano un carosello.
5. Se vuoi, inserisci video nella testata `video:`.
   Questa funzione vale **identicamente per Chronicles e Leggende**: ogni
   racconto può avere zero, uno o più video (Highlights, Teaser, PoV ecc.).
6. In `home-gallery.md` specifica le immagini che vuoi nel carosello della Home.
7. Genera gli indici con `node racconti/generate.mjs`, dalla cartella `noblepartyguildswar`. Lo stesso comando è eseguito da GitHub Actions.

Il generatore produce `racconti/racconti.json` e `racconti/home-gallery.json`.
La lista Home contiene inizialmente 14 nomi di immagini senza percorsi: il
generatore le cercherà in tutte le sottocartelle dei racconti. Le immagini non
sono distribuite in questo pacchetto: spostale tu, mantenendo i nomi esatti.
Fino a quel momento la Home mostrerà il placeholder di file mancante.
I problemi di caricamento e i file mancanti vengono mostrati anche nelle pagine.

I 13 racconti storici di Chronicles sono stati convertiti in Markdown puro:
contengono soltanto il testo italiano, senza tag HTML, e conservano tutti
i 54 riferimenti alle immagini nello stesso ordine e negli stessi gruppi.
Metti le immagini nelle rispettive cartelle mantenendo i nomi indicati.


## Nomi delle cartelle e nuove Side Quest

Il nome della cartella è libero: usa minuscole e trattini, per esempio `racconti/chronicles/la-tempesta/`. Il collegamento alla Guerra dipende esclusivamente da `capitolo:` dentro `racconto.md`, che deve coincidere con il CSV. Il titolo mostrato dipende da `titolo:`. Per Leggende usa `racconti/leggende/<autore>/<cartella>/`. Dopo la pubblicazione mantieni stabile il nome della cartella per conservare i collegamenti.

## Errata Corrige per partita

Crea un solo file `racconti/errata-corrige/<nome-libero>.md` per Guerra, copiando TEMPLATE.md (rinomina la copia). Nel frontmatter indica `capitolo: "Nome esatto dal CSV"`. Aggiungi una sezione `## Partita 123` per ogni partita da spiegare: 123 è il numero globale `match n.` del CSV, non la posizione nella Guerra. Il generatore controlla l'associazione Guerra/partita e segnala eventuali duplicati.

Scrivi solo le motivazioni. Nomi, Gilde e importi EC arrivano dal CSV e i punti non sono ricalcolati. Per una nota che riguarda tutta la Guerra usa `## Guerra`: comparirà in ogni partita della Guerra. Scrivi il testo solo in italiano, senza sezioni IT/EN. Come nei racconti, le motivazioni restano italiane anche selezionando EN: il pulsante cambia soltanto le etichette dell'interfaccia.

Il generatore `node racconti/generate.mjs` inserisce le note nella proprietà `errataCorrige` del consueto `racconti.json`. Non devi compilare JSON. Le note usano paragrafi, a capo ed enfasi **grassetto**. Non scrivere HTML.

La tabella EC è visualizzata solo quando esistono importi non zero. Se manca la motivazione, la tabella resta visibile con il messaggio previsto. Le note informative senza EC vengono comunque mostrate. Le note storiche già presenti nel sito sono state trasferite in questa cartella.
