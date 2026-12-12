# WearGYM 0.1.25 — prova installazione da GitHub

Pacchetti candidati di test. La build verificata è passata; il nuovo percorso QR esterno deve ancora essere confermato su Zepp reale.

## Balance originale

Aprire questa pagina sul PC e scansionare dal telefono con **Zepp → Modalità sviluppatore → + → Scan**.
Non usare la fotocamera generica del telefono. Non disinstallare app o quadrante esistenti.

### 1. Mini app WearGYM — palestra inclusa

![QR mini app Balance](https://github.com/Apgeo77/WearGYM-downloads/releases/download/zepp-v0.1.25-test1/QR-balance-app-0.1.25.png)

[Apri QR mini app Balance](https://github.com/Apgeo77/WearGYM-downloads/releases/download/zepp-v0.1.25-test1/QR-balance-app-0.1.25.png)

### 2. Quadrante Monitor

![QR Monitor Balance](https://github.com/Apgeo77/WearGYM-downloads/releases/download/zepp-v0.1.25-test1/QR-balance-monitor-0.1.25.png)

[Apri QR Monitor Balance](https://github.com/Apgeo77/WearGYM-downloads/releases/download/zepp-v0.1.25-test1/QR-balance-monitor-0.1.25.png)

Confermare l'installazione di entrambi; se Zepp mostra Install per il quadrante, premere Install e selezionare Monitor sull'orologio. La versione delle due installazioni deve risultare 0.1.25.

## Active 3 Premium

Usare questi QR soltanto con Active 3 Premium collegato in Zepp:

- [Mini app WearGYM](https://github.com/Apgeo77/WearGYM-downloads/releases/download/zepp-v0.1.25-test1/QR-active3premium-app-0.1.25.png)
- [Quadrante Monitor](https://github.com/Apgeo77/WearGYM-downloads/releases/download/zepp-v0.1.25-test1/QR-active3premium-monitor-0.1.25.png)

## Phone

Se WearGYM Phone 8.02.72 è già installato, non serve aggiornarlo.
Per un nuovo tester Android è disponibile [l'APK firmato Phone 8.02.72](https://github.com/Apgeo77/WearGYM-downloads/releases/download/zepp-v0.1.24-test1/WearGYM-Phone-8.02.72-100085.apk). Il problema del vecchio test QR non riguarda questo APK. Associare usando esclusivamente il codice del proprio Phone nelle impostazioni della mini app in Zepp.

## Cosa provare

1. Verificare che Zepp riconosca il QR e completi il download/installazione della mini app.
2. Installare anche Monitor senza cambiare associazione.
3. Ricevere una notifica, aprirla da Monitor, eliminarla e tornare al quadrante: controllare testo e icona senza cambiare quadrante.

Se il QR fallisce, riportare il messaggio esatto e quale dei due è stato usato. Non è necessario disinstallare nulla. I QR usano lo schema zpkd1 del preview locale ufficiale, con download pubblico GitHub: redirect e accettazione del server esterno sono parte della prova e non sono ancora certificati sui telefoni.

Non pubblicare qui codici di associazione o diagnostica personale. Hash e provenienza sono in SHA256SUMS.txt e packages.json. I file ZIP contengono i pacchetti ZPK originali del modello (rinominati ZIP come nel preview locale Zeus), senza modifica ai binari.

Il formato preview è stato verificato nei manifest del pacchetto. Il packager Zepp indica una validità di 48 ore dalla compilazione per i pacchetti preview; non usare un pacchetto scaduto.
