# Reference likeness check

Measures how close the scene's colours are to the reference diorama photo.

1. Start the dev server:

   ```bash
   npm run dev
   ```

2. Render the top and three-quarter views with the UI hidden:

   ```bash
   node tools/reference-likeness/render-views.cjs http://localhost:5173/ /tmp/ours
   ```

3. Compare the top view with the reference top-view photo (needs Python 3 with numpy and Pillow):

   ```bash
   python3 -I tools/reference-likeness/likeness.py path/to/reference-top.jpg /tmp/ours-top.png
   ```

For layout, compare where things sit on the board:

```bash
python3 -I tools/reference-likeness/layout.py path/to/reference-top.jpg /tmp/ours-top.png
```

It fits a homography from eight compound corners, projected through the known render camera, to the same corners marked on the photo, and reports the fit error. It then warps the render onto the photo and compares mean colour cell by cell over a 12 × 8 grid (ΔE76). The same score is printed for a deliberately shifted and a mirrored alignment as controls. The aligned score should be clearly lower than both.

The colour script reports the mean CIE Lab colour of the town and of the river strip and their ΔE76 distance from the reference. It also reports the overlap of the town's Lab colour histograms, where 1.0 means identical. As a rough guide, ΔE under about 3–4 is hard to tell apart at a glance.

Results when the current palette was tuned against the top-view reference photo:

| Version | ΔE town | ΔE river | Histogram overlap |
| --- | --- | --- | --- |
| First reference-style pass | 9.4 | 10.4 | 0.52 |
| Current | 3.4 | 4.1 | 0.70 |
