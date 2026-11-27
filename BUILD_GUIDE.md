# JUKWAA LIVE — Step 1 Build & Run Guide (Windows)

> **Every Stage. One App. Live to the World.**

## Prerequisites (Windows 10 / 11)

1. **Node.js (v20+ LTS)**  
   Download and install from https://nodejs.org/
2. **Rust & Cargo**  
   Download and run `rustup-init.exe` from https://rustup.rs/
3. **Microsoft C++ Build Tools & WebView2**  
   - Install **Visual Studio Build Tools 2022** with the **"Desktop development with C++"** workload.
   - Windows 11 includes WebView2; on Windows 10, install the **Microsoft Edge WebView2 Runtime** if needed.

---

## 1. Install Dependencies

Open PowerShell in the project folder:

```powershell
cd D:\XAMPP\htdocs\knpcba2026\jukwaa-live
npm install
```

---

## 2. Run in Desktop App Mode (Tauri + Rust)

```powershell
npm run tauri dev
```

This launches the native **JUKWAA LIVE** Windows desktop app. Clicking **Open Window** or **GO LIVE + PROJECT** opens a dedicated native **Projector Output** window (`?view=projector`) with zero UI controls.

---

## 3. Quick UI Preview in Browser (Optional)

If you want to test the UI, Webcam, Screen Share, and Dual Output popup in Chrome/Edge before compiling Rust:

```powershell
npm run dev
```

Then open `http://localhost:1420`.

---

## 4. Build Windows Installer (`.exe` / `.msi`)

```powershell
npm run tauri build
```

The compiled Windows installer will be generated in:
`src-tauri/target/release/bundle/msi/` and `src-tauri/target/release/bundle/nsis/`.
