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
