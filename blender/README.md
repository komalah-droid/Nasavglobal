# Nasav Global — Blender → Interactive 3D City Neighborhood Guide

Your homepage ([index.html](../index.html)) already renders an interactive **Isometric Malaysian City Neighborhood** out of the box using Three.js (`assets/js/home-diorama.js`) with 5 separate cutaway homes, roads, a cruising Nasav van, and animated maids inside every home — **and** it automatically upgrades to your custom sculpted Blender scene as soon as you export `assets/models/nasav-home.glb`.

---

## Step 1: Generate the City Neighborhood in Blender
1. Open **Blender 3.6 or 4.x**.
2. Click the **Scripting** workspace tab in the top bar.
3. Click **Open** and choose `blender/build_nasav_home.py`.
4. Click **Run Script** (▶).
5. Press **Numpad 0** to preview the orthographic isometric city camera and **Spacebar** to watch the cruising van, rocking baby cradle, and helper animations.

---

## Step 2: Polish Your Miniature Neighborhood
- **Architectural details:** Add sculpted terracotta roof tiles, Malaysian house numbers, flowering hedges, street signs, kitchen props, or custom chibi hairstyles.
- **Smooth animations:**
  - Keep animation loops seamless (`Frame 1` = `Frame 60`).
  - Open the **Nonlinear Animation (NLA)** editor and click **Push Down** on each animated object/character so every loop exports together.
- **Keep it web-fast:**
  - Aim for **under 50,000 triangles** total for the neighborhood block.
  - Use matte `Principled BSDF` materials (`Roughness 0.78–0.90`) or small `512×512` / `1024×1024` baked textures.

---

## Step 3: Keep These Object Prefixes for Clickable Homes
Our website script (`assets/js/home-diorama.js`) automatically detects clicks on meshes whose names contain:
- `Zone_Kitchen` → 01 Culinary Villa (3 kitchen maids)
- `Zone_Cleaning` → 02 Terrace Residence (2 cleaning maids)
- `Zone_Laundry` → 03 Courtyard Laundry Home (laundry maid)
- `Zone_Childcare` → 04 Family Nursery Home (baby on cradle + 2 nannies)
- `Zone_Elderly` → 05 Heritage Garden Bungalow (elderly caregiver & grandparent)

*(The starter script already names every house & prop with these prefixes!)*

---

## Step 4: Export to the Website (`.glb`)
1. Go to **File → Export → glTF 2.0 (.glb/.gltf)**.
2. Save to:
   ```
   assets/models/nasav-home.glb
   ```
3. Export settings:
   - **Format:** `glTF Binary (.glb)`
   - **Include:** Visible Objects (uncheck Cameras & Lights so the website's scroll-glide camera and Studio/Evening lighting toggle stay in control)
   - **Transform:** `+Y Up` (checked)
   - **Geometry:** Apply Modifiers (checked), **Compression (Draco)** (checked)
   - **Animation:** Animation (checked), Group by NLA Track (checked)
4. Refresh your homepage — the Three.js viewer will automatically detect `assets/models/nasav-home.glb`, play all Blender animations, and keep the scroll-glide camera, clickable home labels, and bottom-left service cards working seamlessly!
