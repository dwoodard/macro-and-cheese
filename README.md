# Macro & Cheese

A static offline-first food diary. Serve this directory over HTTPS or run `python3 -m http.server 8000` and open http://localhost:8000/.

## GitHub Pages

Publish main from /(root) in Settings → Pages. Open the published address in Safari, use Share → Add to Home Screen, and start logging in the installed app. Load once online before using offline.

## Storage and maintenance

No account, trackers or backend. Diary entries, favorites and targets use browser localStorage. Other scripts hosted on the same origin can access that storage. Use a dedicated domain for isolation. Clearing site data, browser eviction or switching browser profiles may lose access. Export JSON in Goals before moving or resetting. Backups are unencrypted. Shared links contain only a recipe index. Append recipes without reordering existing entries to keep links and favorites stable. Increment the cache version in sw.js when changing any assets.

Foods are approximate per listed quantity, including cooked protein weights. Totals exclude optional seasonings and added cooking fats. Check product labels and use Quick add for different values. The app makes no calorie prescriptions. Focus labels do not calculate targets.
