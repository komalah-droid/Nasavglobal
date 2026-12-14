"""
Nasav Global — Isometric Malaysian City Neighborhood Diorama (Blender 3.6 / 4.x)
================================================================================
Generates the full miniature Malaysian residential neighborhood matching the
website's Emons-style full-canvas scroll-glide 3D experience (`home-diorama.js`):

  - Paved Main Avenue, side streets, crosswalks, sidewalks, trees & streetlamps
  - Central Pocket Park with Nasav Global signboard & cruising blue Nasav sedan car
  - 5 distinct cutaway Malaysian homes (each named for automatic click detection):
      * Zone_Kitchen   (Culinary Villa — realistic kitchen + 3 busy maids)
      * Zone_Cleaning  (Terrace Residence — cozy living room + 2 cleaning maids)
      * Zone_Laundry   (Laundry Courtyard — spinning washer, drying rack + maid)
      * Zone_Childcare (Family Nursery — rocking baby cradle + infant maid + toddler & nanny)
      * Zone_Elderly   (Heritage Garden Bungalow — grandparent w/ glasses + caregiver)

How to use:
  1. Open Blender 3.6 or 4.x -> switch to the 'Scripting' workspace tab.
  2. Open `blender/build_nasav_home.py` and click 'Run Script' (▶).
  3. Press Numpad 0 for the isometric camera & Spacebar to preview looping animations.
  4. Export to `assets/models/nasav-home.glb` (glTF Binary + Draco + Animations).
"""

import bpy
import math
from mathutils import Vector

# ------------------------------------------------------------------------------
# 1. Reset Scene & Setup Collections
# ------------------------------------------------------------------------------
bpy.ops.wm.read_factory_settings(use_empty=True)

scene = bpy.context.scene
scene.frame_start = 1
scene.frame_end = 60
scene.render.fps = 24
scene.render.engine = 'BLENDER_EEVEE_NEXT' if bpy.app.version >= (4, 2, 0) else 'BLENDER_EEVEE'


def get_or_create_collection(name):
    if name in bpy.data.collections:
        return bpy.data.collections[name]
    col = bpy.data.collections.new(name)
    scene.collection.children.link(col)
    return col


col_city = get_or_create_collection("City_Neighborhood")
col_kitchen = get_or_create_collection("Zone_Kitchen")
col_cleaning = get_or_create_collection("Zone_Cleaning")
col_laundry = get_or_create_collection("Zone_Laundry")
col_childcare = get_or_create_collection("Zone_Childcare")
col_elderly = get_or_create_collection("Zone_Elderly")
col_lights = get_or_create_collection("Camera_And_Lighting")


def link_to(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)


# ------------------------------------------------------------------------------
# 2. Material & Primitive Helpers
# ------------------------------------------------------------------------------
MAT_CACHE = {}


def clay_mat(name, hex_color, roughness=0.84, metallic=0.02, emission_strength=0.0):
    if name in MAT_CACHE:
        return MAT_CACHE[name]
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")

    hex_clean = hex_color.lstrip("#")
    r = int(hex_clean[0:2], 16) / 255.0
    g = int(hex_clean[2:4], 16) / 255.0
    b = int(hex_clean[4:6], 16) / 255.0
    lin = tuple(pow(c, 2.2) for c in (r, g, b)) + (1.0,)

    bsdf.inputs["Base Color"].default_value = lin
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission_strength > 0.0:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = lin
            bsdf.inputs["Emission Strength"].default_value = emission_strength
        elif "Emission" in bsdf.inputs:
            bsdf.inputs["Emission"].default_value = lin
    MAT_CACHE[name] = mat
    return mat


def add_box(name, loc, size, mat, col, rot=(0, 0, 0), bevel=0.03, parent=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if bevel > 0:
        mod = obj.modifiers.new(name="Bevel", type='BEVEL')
        mod.width = bevel
        mod.segments = 2
    obj.data.materials.append(mat)
    link_to(obj, col)
    if parent:
        obj.parent = parent
    return obj


def add_cylinder(name, loc, radius, depth, mat, col, rot=(0, 0, 0), verts=18, parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    link_to(obj, col)
    if parent:
        obj.parent = parent
    return obj


def add_sphere(name, loc, radius, mat, col, scale=(1, 1, 1), parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=radius, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    bpy.ops.object.shade_smooth()
    obj.data.materials.append(mat)
    link_to(obj, col)
    if parent:
        obj.parent = parent
    return obj


# ------------------------------------------------------------------------------
# 3. Chibi Character & Cutaway House Builders
# ------------------------------------------------------------------------------
def create_chibi(name, loc, rot_z, col, shirt_hex, pants_hex, hair_hex="#241812",
                 skin_hex="#F0C09B", has_apron=True, glasses=False, scale=1.0, seated=False, parent=None):
    root = bpy.data.objects.new(name, None)
    root.empty_display_size = 0.35
    root.location = loc
    root.rotation_euler = (0, 0, rot_z)
    root.scale = (scale, scale, scale)
    link_to(root, col)
    if parent:
        root.parent = parent

    m_skin = clay_mat(f"Skin_{skin_hex}", skin_hex, 0.78)
    m_hair = clay_mat(f"Hair_{hair_hex}", hair_hex, 0.88)
    m_shirt = clay_mat(f"Shirt_{shirt_hex}", shirt_hex, 0.84)
    m_pants = clay_mat(f"Pants_{pants_hex}", pants_hex, 0.88)
    m_white = clay_mat("Apron_White", "#FFFFFF", 0.85)
    m_eye = clay_mat("Eye_Dark", "#1E1B2E", 0.4)

    z_base = 0.35 if seated else 0.50

    add_cylinder(f"{name}_Torso", (0, 0, z_base + 0.28), 0.27, 0.54, m_shirt, col, parent=root)
    if has_apron:
        add_box(f"{name}_Apron", (0, -0.22, z_base + 0.23), (0.38, 0.12, 0.42), m_white, col, bevel=0.03, parent=root)

    head = add_sphere(f"{name}_Head", (0, 0, z_base + 0.84), 0.36, m_skin, col, parent=root)
    add_sphere(f"{name}_EyeL", (-0.11, -0.33, z_base + 0.86), 0.042, m_eye, col, parent=head)
    add_sphere(f"{name}_EyeR", (0.11, -0.33, z_base + 0.86), 0.042, m_eye, col, parent=head)

    if glasses:
        m_frame = clay_mat("Glasses_Frame", "#334155", 0.4, 0.4)
        for side, gx in (("L", -0.11), ("R", 0.11)):
            bpy.ops.mesh.primitive_torus_add(
                major_radius=0.075, minor_radius=0.012,
                location=(gx, -0.355, z_base + 0.86),
                rotation=(math.radians(90), 0, 0)
            )
            ring = bpy.context.active_object
            ring.name = f"{name}_Glass{side}"
            ring.data.materials.append(m_frame)
            link_to(ring, col)
            ring.parent = head

    add_sphere(f"{name}_Hair", (0, 0.04, z_base + 0.92), 0.37, m_hair, col, scale=(1.0, 1.0, 0.88), parent=head)
    add_sphere(f"{name}_HairBun", (0, 0.34, z_base + 1.04), 0.14, m_hair, col, parent=head)
    add_cylinder(f"{name}_ArmL", (-0.33, -0.05, z_base + 0.36), 0.075, 0.36, m_shirt, col, rot=(0.4, 0, 0.15), parent=root)
    add_cylinder(f"{name}_ArmR", (0.33, -0.05, z_base + 0.36), 0.075, 0.36, m_shirt, col, rot=(0.4, 0, -0.15), parent=root)

    leg_rot = (math.radians(82), 0, 0) if seated else (0, 0, 0)
    leg_y = -0.18 if seated else 0.0
    leg_z = z_base - 0.04 if seated else 0.24
    add_cylinder(f"{name}_LegL", (-0.12, leg_y, leg_z), 0.08, 0.38, m_pants, col, rot=leg_rot, parent=root)
    add_cylinder(f"{name}_LegR", (0.12, leg_y, leg_z), 0.08, 0.38, m_pants, col, rot=leg_rot, parent=root)
    return root


def create_cutaway_house(prefix, loc_xy, size_wd, wall_h, wall_hex, roof_hex, floor_hex, col):
    root = bpy.data.objects.new(f"{prefix}_HouseRoot", None)
    root.location = (loc_xy[0], loc_xy[1], 0.05)
    link_to(root, col)

    w, d = size_wd
    m_lawn = clay_mat("Yard_Grass", "#A7D79B", 0.92)
    m_slab = clay_mat("House_Slab", "#CBD5E1", 0.82)
    m_floor = clay_mat(f"Floor_{floor_hex}", floor_hex, 0.74)
    m_wall = clay_mat(f"Wall_{wall_hex}", wall_hex, 0.86)
    m_roof = clay_mat(f"Roof_{roof_hex}", roof_hex, 0.74)

    add_box(f"{prefix}_Lawn", (0, 0, 0.04), (w + 1.5, d + 1.5, 0.14), m_lawn, col, bevel=0.02, parent=root)
    add_box(f"{prefix}_Foundation", (0, 0, 0.14), (w + 0.24, d + 0.24, 0.22), m_slab, col, bevel=0.02, parent=root)
    add_box(f"{prefix}_Floor", (0, 0, 0.26), (w, d, 0.08), m_floor, col, bevel=0.01, parent=root)

    # Two Cutaway Back Walls (North +Y, West -X) + Partial Sloped Malaysian Tiled Roof Overhang
    add_box(f"{prefix}_WallNorth", (0, d / 2 + 0.06, 0.26 + wall_h / 2), (w + 0.24, 0.24, wall_h), m_wall, col, bevel=0.02, parent=root)
    add_box(f"{prefix}_WallWest", (-w / 2 - 0.06, 0, 0.26 + wall_h / 2), (0.24, d + 0.24, wall_h), m_wall, col, bevel=0.02, parent=root)
    add_box(f"{prefix}_RoofNorth", (0.08, d / 2 + 0.18, 0.26 + wall_h + 0.14), (w + 0.85, 1.35, 0.22), m_roof, col, rot=(0.22, 0, 0), bevel=0.02, parent=root)
    add_box(f"{prefix}_RoofWest", (-w / 2 - 0.18, 0.08, 0.26 + wall_h + 0.14), (1.35, d + 0.85, 0.22), m_roof, col, rot=(0, -0.22, 0), bevel=0.02, parent=root)
    return root


def add_tree(name, x, y, sc=1.0):
    t = bpy.data.objects.new(name, None)
    t.location = (x, y, 0.05)
    t.scale = (sc, sc, sc)
    link_to(t, col_city)
    add_cylinder(f"{name}_Trunk", (0, 0, 0.68), 0.18, 1.35, clay_mat("Wood_Trunk", "#8C5A3C", 0.9), col_city, verts=10, parent=t)
    add_sphere(f"{name}_Canopy", (0, 0, 1.65), 0.82, clay_mat("Tree_Green", "#22C55E", 0.86), col_city, scale=(1.1, 1.1, 0.9), parent=t)
    return t


# ------------------------------------------------------------------------------
# 4. City Plinth, Paved Avenue, Crosswalks, Pocket Park & Cruising Sedan Car
# ------------------------------------------------------------------------------
add_box("City_Plinth", (0, 0, -0.40), (33.6, 22.8, 0.80), clay_mat("City_Base", "#D8DCE3", 0.88), col_city, bevel=0.08)
add_box("City_Grass", (0, 0, 0.02), (32.8, 22.0, 0.10), clay_mat("City_Lawn", "#CBE7BC", 0.94), col_city, bevel=0.01)

m_road = clay_mat("City_Asphalt", "#475569", 0.86)
m_walk = clay_mat("City_Sidewalk", "#E2E8F0", 0.85)
m_stripe = clay_mat("City_Stripe", "#F8FAFC", 0.7)

# Main Avenue (y = -0.55 in Blender matches z = +0.55 in Three.js)
add_box("Road_MainSidewalk", (0, -0.55, 0.05), (32.8, 4.35, 0.12), m_walk, col_city, bevel=0.01)
add_box("Road_MainAvenue", (0, -0.55, 0.055), (32.8, 3.15, 0.14), m_road, col_city, bevel=0.01)

for rx in range(-14, 16, 2):
    add_box(f"Road_Dash_{rx}", (rx, -0.55, 0.13), (1.1, 0.12, 0.02), m_stripe, col_city, bevel=0)

# Two North Side Streets
for sx in (-6.0, 6.0):
    add_box(f"Road_SideWalk_{sx}", (sx, 5.6, 0.05), (2.75, 10.6, 0.12), m_walk, col_city, bevel=0.01)
    add_box(f"Road_SideRoad_{sx}", (sx, 5.6, 0.055), (1.9, 10.6, 0.14), m_road, col_city, bevel=0.01)

# Central Pocket Park + Nasav Global Signpost (x: 0, y: -6.4)
add_cylinder("Park_Plaza", (0, -6.4, 0.08), 2.8, 0.09, clay_mat("Park_Stone", "#F1F5F9", 0.86), col_city, verts=28)
add_cylinder("Park_Lawn", (0, -6.4, 0.12), 1.9, 0.12, clay_mat("Park_Grass", "#86EFAC", 0.92), col_city, verts=24)
add_box("Park_NasavSign", (0, -6.25, 1.5), (2.15, 0.14, 0.82), clay_mat("Nasav_Navy", "#1E3A8A", 0.45), col_city, bevel=0.03)

# Trees along Avenue
for idx, (tx, ty) in enumerate(((-15.2, 1.6), (-7.3, 1.5), (4.6, 1.5), (15.2, 1.6), (-2.7, -4.5), (2.7, -4.5))):
    add_tree(f"City_Tree_{idx}", tx, ty, 1.0)

# Cruising Blue Nasav Sedan Car
car = bpy.data.objects.new("City_NasavCar", None)
car.location = (-13.0, -1.15, 0.14)
link_to(car, col_city)
m_car_blue = clay_mat("Car_Blue", "#2563EB", 0.32, 0.14)
m_car_glass = clay_mat("Car_Glass", "#93C5FD", 0.16, 0.22)
m_car_trim = clay_mat("Car_Trim", "#1E293B", 0.75)
add_box("Car_LowerBody", (0, 0, 0.38), (2.06, 0.94, 0.34), m_car_blue, col_city, bevel=0.06, parent=car)
add_box("Car_Cabin", (-0.12, 0, 0.69), (1.02, 0.84, 0.32), m_car_blue, col_city, bevel=0.07, parent=car)
add_box("Car_Windows", (-0.12, 0, 0.69), (0.86, 0.86, 0.24), m_car_glass, col_city, bevel=0.03, parent=car)
for wx, wy in ((-0.62, -0.45), (0.62, -0.45), (-0.62, 0.45), (0.62, 0.45)):
    w = add_cylinder(f"Car_Wheel_{wx}_{wy}", (wx, wy, 0.21), 0.21, 0.15, m_car_trim, col_city, verts=18, parent=car)
    w.rotation_euler.x = math.radians(90)
car.keyframe_insert(data_path="location", frame=1)
car.location.x = 13.0
car.keyframe_insert(data_path="location", frame=60)


# ------------------------------------------------------------------------------
# 5. HOUSE 01: CULINARY VILLA — REALISTIC KITCHEN + 3 MAIDS (x: 0.0, y: +6.2)
# ------------------------------------------------------------------------------
h1 = create_cutaway_house("Zone_Kitchen", (0.0, 6.2), (7.4, 5.8), 3.35, "#FFF8EE", "#C2410C", "#FAF7F2", col_kitchen)
m_cab = clay_mat("Kitchen_Cab", "#D8B589", 0.74)
m_marble = clay_mat("Kitchen_Marble", "#F8FAFC", 0.25, 0.08)
m_steel = clay_mat("Kitchen_Steel", "#CBD5E1", 0.26, 0.72)
m_dark = clay_mat("Kitchen_Dark", "#334155", 0.35, 0.65)

add_box("Zone_Kitchen_BaseCab", (0.7, 2.26, 0.79), (5.2, 1.02, 0.98), m_cab, col_kitchen, parent=h1)
add_box("Zone_Kitchen_MarbleTop", (0.7, 2.24, 1.32), (5.3, 1.1, 0.09), m_marble, col_kitchen, bevel=0.015, parent=h1)
add_box("Zone_Kitchen_Fridge", (-2.75, 2.22, 1.49), (1.12, 1.02, 2.38), m_steel, col_kitchen, bevel=0.04, parent=h1)
add_box("Zone_Kitchen_Stove", (0.45, 2.22, 1.38), (1.4, 0.86, 0.04), m_dark, col_kitchen, bevel=0.01, parent=h1)
add_box("Zone_Kitchen_RangeHood", (0.45, 2.35, 2.68), (1.48, 0.84, 0.2), m_steel, col_kitchen, parent=h1)
add_box("Zone_Kitchen_Island", (0.2, -1.05, 0.78), (3.4, 1.2, 0.96), clay_mat("Island_Navy", "#1E3A8A", 0.82), col_kitchen, parent=h1)
add_box("Zone_Kitchen_IslandTop", (0.2, -1.05, 1.30), (3.56, 1.38, 0.1), clay_mat("Island_Wood", "#E3B688", 0.65), col_kitchen, parent=h1)

k_m1 = create_chibi("Zone_Kitchen_MaidChef", (0.25, 1.05, 0.3), math.radians(180), col_kitchen, "#EA580C", "#1E293B", hair_hex="#FEF3C7", parent=h1)
k_m2 = create_chibi("Zone_Kitchen_MaidPrep", (-0.55, 0.05, 0.3), math.radians(5), col_kitchen, "#2563EB", "#0F172A", parent=h1)
k_m3 = create_chibi("Zone_Kitchen_MaidDish", (2.25, 1.08, 0.3), math.radians(165), col_kitchen, "#0D9488", "#134E4A", parent=h1)
for frame, dz in ((1, 0.3), (30, 0.37), (60, 0.3)):
    for m in (k_m1, k_m2, k_m3):
        m.location.z = dz
        m.keyframe_insert(data_path="location", frame=frame)


# ------------------------------------------------------------------------------
# 6. HOUSE 02: TERRACE RESIDENCE — CLEANING + 2 MAIDS (x: -8.8, y: -6.5)
# ------------------------------------------------------------------------------
h2 = create_cutaway_house("Zone_Cleaning", (-8.8, -6.5), (7.0, 5.4), 3.1, "#F4F8FF", "#1D4ED8", "#F6F1EA", col_cleaning)
add_box("Zone_Cleaning_Sofa", (-2.45, -0.1, 0.56), (1.18, 3.0, 0.52), clay_mat("Sofa_Navy", "#1E40AF", 0.88), col_cleaning, bevel=0.06, parent=h2)
add_box("Zone_Cleaning_Coffee", (-0.1, -1.15, 0.52), (1.5, 0.85, 0.44), clay_mat("Wood_Coffee", "#C68B59", 0.78), col_cleaning, parent=h2)
add_box("Zone_Cleaning_TVStand", (0.9, 2.2, 0.56), (2.1, 0.58, 0.52), clay_mat("Wood_TV", "#8C5A3C", 0.8), col_cleaning, parent=h2)

c_m1 = create_chibi("Zone_Cleaning_MaidSweep", (-0.2, 0.2, 0.3), math.radians(25), col_cleaning, "#3B82F6", "#1E3A8A", parent=h2)
c_m2 = create_chibi("Zone_Cleaning_MaidDust", (1.55, 1.35, 0.3), math.radians(160), col_cleaning, "#0EA5E9", "#1E293B", parent=h2)
for frame, dx in ((1, -0.65), (30, 0.25), (60, -0.65)):
    c_m1.location.x = dx
    c_m1.keyframe_insert(data_path="location", frame=frame)


# ------------------------------------------------------------------------------
# 7. HOUSE 03: LAUNDRY COURTYARD HOME (x: -11.4, y: +6.2)
# ------------------------------------------------------------------------------
h3 = create_cutaway_house("Zone_Laundry", (-11.4, 6.2), (6.2, 5.6), 3.1, "#F0FDFA", "#0F766E", "#E6F4F7", col_laundry)
add_box("Zone_Laundry_Washer", (-1.95, 2.05, 0.98), (1.18, 1.04, 1.36), clay_mat("Washer_White", "#FFFFFF", 0.45), col_laundry, parent=h3)
add_box("Zone_Laundry_Bench", (0.25, 2.1, 0.81), (1.85, 0.96, 1.02), clay_mat("Laundry_Wood", "#E6C9A8", 0.8), col_laundry, parent=h3)
create_chibi("Zone_Laundry_Maid", (-0.2, 0.75, 0.3), math.radians(165), col_laundry, "#0D9488", "#134E4A", parent=h3)


# ------------------------------------------------------------------------------
# 8. HOUSE 04: FAMILY NURSERY HOME — BABY ON CRADLE + 2 MAIDS (x: +11.4, y: +6.2)
# ------------------------------------------------------------------------------
h4 = create_cutaway_house("Zone_Childcare", (11.4, 6.2), (6.6, 5.8), 3.15, "#FFFBEB", "#D97706", "#F5E6CF", col_childcare)

cradle = bpy.data.objects.new("Zone_Childcare_CradlePivot", None)
cradle.location = (1.05, 1.45, 0.3)
link_to(cradle, col_childcare)
cradle.parent = h4
add_box("Zone_Childcare_CradleBody", (0, 0, 0.42), (1.64, 0.98, 0.45), clay_mat("Cradle_Wood", "#D9A06B", 0.78), col_childcare, parent=cradle)
add_box("Zone_Childcare_Blanket", (0.18, 0, 0.68), (0.92, 0.76, 0.24), clay_mat("Blanket_Pink", "#F9A8D4", 0.92), col_childcare, parent=cradle)
add_sphere("Zone_Childcare_BabyHead", (-0.34, 0, 0.78), 0.24, clay_mat("Skin_Baby", "#F7D2B4", 0.76), col_childcare, parent=cradle)
for frame, rx in ((1, -7), (30, 7), (60, -7)):
    cradle.rotation_euler.x = math.radians(rx)
    cradle.keyframe_insert(data_path="rotation_euler", frame=frame)

create_chibi("Zone_Childcare_InfantMaid", (-0.35, 1.35, 0.3), math.radians(-85), col_childcare, "#EC4899", "#475569", hair_hex="#FCE7F3", parent=h4)
create_chibi("Zone_Childcare_ReadingNanny", (-0.95, -0.95, 0.3), math.radians(-135), col_childcare, "#F59E0B", "#475569", parent=h4)
toddler = create_chibi("Zone_Childcare_Toddler", (0.25, -1.35, 0.3), math.radians(45), col_childcare, "#38BDF8", "#0284C7", has_apron=False, scale=0.66, parent=h4)
for frame, dz in ((1, 0.3), (15, 0.44), (30, 0.3), (45, 0.44), (60, 0.3)):
    toddler.location.z = dz
    toddler.keyframe_insert(data_path="location", frame=frame)


# ------------------------------------------------------------------------------
# 9. HOUSE 05: HERITAGE GARDEN BUNGALOW — ELDERLY CARE (x: +8.8, y: -6.5)
# ------------------------------------------------------------------------------
h5 = create_cutaway_house("Zone_Elderly", (8.8, -6.5), (7.0, 5.4), 3.1, "#FFF5F7", "#BE185D", "#FAF2ED", col_elderly)
add_box("Zone_Elderly_Armchair", (1.1, 0.35, 0.68), (1.22, 1.12, 0.85), clay_mat("Chair_Terracotta", "#D97757", 0.88), col_elderly, rot=(0, 0, math.radians(-38)), bevel=0.07, parent=h5)
add_cylinder("Zone_Elderly_TeaTable", (0.0, -1.2, 0.62), 0.6, 0.08, clay_mat("Wood_TeaTable", "#C68B59", 0.76), col_elderly, parent=h5)
create_chibi("Zone_Elderly_Grandparent", (1.05, 0.28, 0.6), math.radians(-38), col_elderly, "#A78BFA", "#475569", hair_hex="#E2E8F0", has_apron=False, glasses=True, seated=True, parent=h5)
create_chibi("Zone_Elderly_Caregiver", (-0.55, 0.25, 0.3), math.radians(-85), col_elderly, "#1E3A8A", "#0F172A", parent=h5)


# ------------------------------------------------------------------------------
# 10. Isometric Orthographic Camera & Bright Architectural Studio Lighting
# ------------------------------------------------------------------------------
cam_data = bpy.data.cameras.new("Isometric_City_Camera")
cam_data.type = 'ORTHO'
cam_data.ortho_scale = 34.0
cam_obj = bpy.data.objects.new("Isometric_City_Camera", cam_data)
cam_obj.location = (34.0, -34.0, 30.5)
direction = Vector((0, 0, 0.5)) - cam_obj.location
cam_obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
link_to(cam_obj, col_lights)
scene.camera = cam_obj

sun_data = bpy.data.lights.new(name="Studio_Sun", type='SUN')
sun_data.energy = 3.0
sun_data.color = (1.0, 0.96, 0.90)
sun_obj = bpy.data.objects.new("Studio_Sun", sun_data)
sun_obj.location = (22, -18, 30)
sun_obj.rotation_euler = (math.radians(48), math.radians(15), math.radians(38))
link_to(sun_obj, col_lights)

area_data = bpy.data.lights.new(name="Studio_Fill", type='AREA')
area_data.energy = 520
area_data.size = 24.0
area_data.color = (0.88, 0.94, 1.0)
area_obj = bpy.data.objects.new("Studio_Fill", area_data)
area_obj.location = (-20, -22, 24)
area_obj.rotation_euler = (math.radians(52), 0, math.radians(-40))
link_to(area_obj, col_lights)

print("✅ Isometric Malaysian City Neighborhood (5 Cutaway Homes) generated in Blender!")
