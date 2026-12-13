# Pubblicare i quattro QR 0.1.26 dal proprio PC Windows

Occorrono Node.js già usato per l’aggiornatore e GitHub CLI (`gh`), con accesso ad Apgeo77/WearGYM-phone e WearGYM-downloads.
Il programma recupera esclusivamente i pacchetti della build verificata 49045752868, commit e5bc0d6687cc53f8357942c14308c5437cd5a724. Non ricompila, non legge codici di associazione e non installa nulla.

1. Aprire **Prompt dei comandi** sul proprio PC e verificare l’accesso:

   ```bat
   gh auth status
   ```

   Se manca l’accesso, usare `gh auth login` e completare l’accesso nel browser con Apgeo77. Se `gh` non è riconosciuto, installarlo con `winget install --id GitHub.cli --exact`, poi chiudere e riaprire il Prompt.

2. Scaricare il programma aggiornato:

   ```bat
   curl.exe -fL "https://raw.githubusercontent.com/Apgeo77/WearGYM-downloads/main/Upload-WearGYM-Testers.mjs" -o "%TEMP%\Upload-WearGYM-Testers.mjs"
   ```

3. Eseguirlo:

   ```bat
   node "%TEMP%\Upload-WearGYM-Testers.mjs"
   ```

   Crea una release di prova, carica i quattro pacchetti e i QR, quindi rende pubblica la release. Se fallisce prima di completare il caricamento, resta in bozza. Una release già pubblicata non viene sovrascritta automaticamente.

4. Dopo il messaggio **Pronto**, aprire e condividere la [pagina con tutti e quattro i QR](INSTALLAZIONE-0.1.26.md). I tester devono usare solo i due del proprio modello da Zepp → Modalità sviluppatore → + → Scan.

La build è stata compilata il 13 dicembre 2026 intorno alle 00:37 UTC. I preview scadono dopo 48 ore dalla compilazione; il programma controlla il timestamp reale del pacchetto e rifiuta quelli scaduti. Pubblicare oggi non fa ripartire le 48 ore. Dopo la scadenza serve una nuova compilazione verificata e una nuova consegna: non modificare i timestamp.

Conservare l’output finale se compare un errore, senza condividere password o codici di accesso. I file preparati restano in `%LOCALAPPDATA%\WearGYM\TesterUpload\0.1.26`.
