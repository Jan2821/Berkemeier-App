
const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1300,
    height: 900,
    title: "Autohaus Berkemeier - Rechnungsprogramm",
    backgroundColor: '#f3f3f3',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      webSecurity: false 
    }
  });

  // Pfad zur gebündelten index.html im dist-Ordner
  const indexPath = path.join(__dirname, 'dist', 'index.html');
  
  win.loadFile(indexPath).catch(err => {
    console.error("Fehler beim Laden der Datei:", err);
  });

  // Menüleiste ausblenden
  win.setMenu(null);
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
