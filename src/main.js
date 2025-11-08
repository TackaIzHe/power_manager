const {app, BrowserWindow, ipcMain, screen} = require('electron')
const { exec } = require('node:child_process')
const path = require('node:path')
let power;

exec('upower -b | grep percentage: | cut -d " " -f 15', (err, stdout,stderr)=>{
  power = stdout;

})

const createWindow = ()=>{
    const win = new BrowserWindow({
        frame: false,
        height: 80,
        width: 100,
        focusable:false,
        clickThrough: 'pointer-events',
        transparent:true,
        alwaysOnTop: true,
        webPreferences: {
            preload: path.join(__dirname, 'preload.js')
        }
        
    })
    win.setIgnoreMouseEvents(true);
    win.loadFile(path.join(__dirname,'static/index.html'))

    ipcMain.handle('timer',()=>{
      exec('upower -b | grep percentage: | cut -d " " -f 15', (err, stdout,stderr)=>{
        power = stdout;

      })
      win.webContents.send('sendProcent',power);
    })
    win.webContents.once('did-finish-load',()=>{
      let pos={
        x: screen.getPrimaryDisplay().size.width,
        y: screen.getPrimaryDisplay().size.height
      }
      win.setPosition(pos.x-win.getSize()[0],pos.y-win.getSize()[1])
    })
}

app.applicationMenu = null;
app.whenReady().then(() => {
  
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})
