use tauri::{AppHandle, Manager, WebviewUrl, WebviewWindowBuilder};

#[tauri::command]
fn open_projector_window(app: AppHandle, fullscreen: bool) -> Result<(), String> {
    if let Some(existing) = app.get_webview_window("projector") {
        existing.set_fullscreen(fullscreen).map_err(|e| e.to_string())?;
        existing.set_focus().map_err(|e| e.to_string())?;
        return Ok(());
    }

    let window = WebviewWindowBuilder::new(
        &app,
        "projector",
        WebviewUrl::App("index.html?view=projector".into()),
    )
    .title("JUKWAA LIVE — Projector Output")
    .inner_size(1280.0, 720.0)
    .decorations(!fullscreen)
    .fullscreen(fullscreen)
    .build()
    .map_err(|e| e.to_string())?;

    window.set_focus().map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
fn close_projector_window(app: AppHandle) -> Result<(), String> {
    if let Some(win) = app.get_webview_window("projector") {
        win.close().map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            open_projector_window,
            close_projector_window
        ])
        .run(tauri::generate_context!())
        .expect("error while running JUKWAA LIVE");
}
