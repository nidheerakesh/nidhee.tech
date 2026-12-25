"""Models and renders the cake with Blender's Python module.

    pip install bpy==5.3.1 numpy pillow
    python art/cake.py <shot> <side> <output.png> [quality] [frames]

`turn` and `slice` are moving shots: their output is a folder, and `frames` picks some of them, as start:stop:step.
Shots: cake, near, close, turn, slice, gauge, sponge-a, sponge-b, seam, base, raspberry, blackberry
Sides: sweet, dark
"""
import math
import sys

import bpy
import numpy as np

shot, side, out = sys.argv[1:4]
quality = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
rng = np.random.default_rng(7)

LAYERS, SPONGE, CREAM = 6, 0.27, 0.062
STEP = SPONGE + CREAM
TOP = LAYERS * STEP
# Every colour as (sweet, dark). One cake wears both: sweet on its front half, dark on its back.
PALETTE = {
    "a": ((0.235, 0.092, 0.044), (0.014, 0.0062, 0.0055)),
    "b": ((0.058, 0.019, 0.011), (0.045, 0.0135, 0.012)),
    "cream": ((0.93, 0.56, 0.60), (0.72, 0.13, 0.33)),
    "icing": ((0.86, 0.33, 0.43), (0.012, 0.005, 0.005)),
    "plate": ((0.90, 0.86, 0.85), (0.03, 0.026, 0.032)),
}
TURNING = shot in ("cake", "near", "close", "turn", "slice")
FRAMES = {"turn": 48, "slice": 44}.get(shot, 1)
# The slice is cut between the rosettes, a little left of the middle, on whichever half faces the camera.
CUT = [math.radians(d) + (math.pi if side == "dark" else 0) for d in (-127.55, -67.55)]


# ---- Surfaces ----

def noise(n, low, high):
    """Smooth noise that wraps around, so textures repeat without a visible edge."""
    freq = np.hypot(np.fft.fftfreq(n)[:, None], np.fft.fftfreq(n)[None]) * n
    band = np.exp(-((freq / high) ** 2)) * (1 - np.exp(-((freq / low) ** 2))) / np.maximum(freq, 1)
    field = np.fft.ifft2(np.fft.fft2(rng.standard_normal((n, n))) * band).real
    return field / field.std()


def crumb(n=1024):
    """Baked sponge: a soft uneven surface, torn open by air bubbles of many sizes."""
    height = 0.0036 * noise(n, 3, 14) + 0.0028 * noise(n, 14, 50) + 0.0011 * noise(n, 60, 200)
    yy, xx = np.mgrid[0:n, 0:n] / n
    for count, small, big, depth in ((5200, 0.0016, 0.0042, 1.1), (1300, 0.004, 0.0085, 0.95), (170, 0.0085, 0.017, 0.75)):
        for _ in range(count):
            cx, cy, r = rng.random(), rng.random(), rng.uniform(small, big)
            stretch, turn = rng.uniform(0.5, 1), rng.uniform(0, math.pi)
            reach = int(r * n * 1.6) + 2
            ix = (np.arange(int(cx * n) - reach, int(cx * n) + reach)) % n
            iy = (np.arange(int(cy * n) - reach, int(cy * n) + reach)) % n
            dx = (xx[np.ix_(iy, ix)] - cx + 0.5) % 1 - 0.5
            dy = (yy[np.ix_(iy, ix)] - cy + 0.5) % 1 - 0.5
            u = (dx * math.cos(turn) + dy * math.sin(turn)) / r
            v = (-dx * math.sin(turn) + dy * math.cos(turn)) / (r * stretch)
            d = u * u + v * v
            height[np.ix_(iy, ix)] -= depth * r * np.sqrt(np.clip(1 - d, 0, 1))
    return height


def sample(field, u, v):
    n = field.shape[0]
    x, y = (u % 1) * n, (v % 1) * n
    x0, y0 = x.astype(int) % n, y.astype(int) % n
    fx, fy = x - np.floor(x), y - np.floor(y)
    x1, y1 = (x0 + 1) % n, (y0 + 1) % n
    return (field[y0, x0] * (1 - fx) + field[y0, x1] * fx) * (1 - fy) + (field[y1, x0] * (1 - fx) + field[y1, x1] * fx) * fy


def grid(name, x, y, z, material, shade=None):
    rows, cols = x.shape
    i = np.arange(rows * cols).reshape(rows, cols)
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    mesh = bpy.data.meshes.new(name)
    mesh.vertices.add(rows * cols)
    mesh.vertices.foreach_set("co", np.stack([x, y, z], -1).astype("f").ravel())
    mesh.loops.add(faces.size)
    mesh.loops.foreach_set("vertex_index", faces.ravel().astype("i"))
    mesh.polygons.add(len(faces))
    mesh.polygons.foreach_set("loop_start", np.arange(0, faces.size, 4, dtype="i"))
    mesh.update(calc_edges=True)
    mesh.shade_smooth()
    if shade is not None:
        layer = mesh.attributes.new("shade", "FLOAT", "POINT")
        layer.data.foreach_set("value", shade.astype("f").ravel())
    mesh.materials.append(material)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def ring(name, a, x, y, z, material, shade=None):
    """A band around the cake. For the slice shot it comes apart where the knife goes."""
    if shot != "slice":
        return grid(name, x, y, z, material, shade)
    lo, hi = (int(np.abs(a - c).argmin()) for c in CUT)
    RIMS[name] = [(z[:, i], np.hypot(x[:, i], y[:, i])) for i in (lo, hi)]
    for part, holder in ((slice(0, lo + 1), None), (slice(lo, hi + 1), SLICE), (slice(hi, None), None)):
        obj = grid(name, x[:, part], y[:, part], z[:, part], material, None if shade is None else shade[:, part])
        obj.parent = holder


RIMS = {}  # The outline of each band where it is cut, so the cut faces meet it exactly.


def in_slice(x, y):
    return shot == "slice" and CUT[0] < math.atan2(y, x) < CUT[1]


def material(name, color, rough=0.5, sss=0.0, radius=(1, 0.4, 0.3), scale=0.03, coat=0.0, shade=False, bump=0.0, bump_scale=60.0):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes["Principled BSDF"]
    if len(color) == 2 and not TURNING:
        color = color[side == "dark"]
    pair = color if len(color) == 2 else (color, color)
    bsdf.inputs["Base Color"].default_value = (*pair[0], 1)

    def split(make):
        """The sweet colour in front of the turntable's middle line and the dark one behind it."""
        coord, axes = nodes.new("ShaderNodeTexCoord"), nodes.new("ShaderNodeSeparateXYZ")
        coord.object = TURNTABLE
        back, pick = nodes.new("ShaderNodeMath"), nodes.new("ShaderNodeMix")
        back.operation, back.inputs[1].default_value = "GREATER_THAN", 0
        pick.data_type = "RGBA"
        links.new(coord.outputs["Object"], axes.inputs[0])
        links.new(axes.outputs["Y"], back.inputs[0])
        links.new(back.outputs[0], pick.inputs["Factor"])
        pick.inputs["A"].default_value, pick.inputs["B"].default_value = (*make(pair[0]), 1), (*make(pair[1]), 1)
        return pick.outputs["Result"]

    if len(color) == 2:
        links.new(split(lambda c: c), bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Subsurface Weight"].default_value = sss
    bsdf.inputs["Subsurface Radius"].default_value = radius
    bsdf.inputs["Subsurface Scale"].default_value = scale
    bsdf.inputs["Coat Weight"].default_value = coat
    bsdf.inputs["Coat Roughness"].default_value = 0.08
    if shade:  # Pits hold less light and a moister colour than the torn edges around them.
        attr = nodes.new("ShaderNodeAttribute")
        attr.attribute_name = "shade"
        mix = nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        low, high = (lambda c: [v * 0.45 for v in c]), (lambda c: [min(1, v * 1.25 + 0.006) for v in c])
        mix.inputs["A"].default_value, mix.inputs["B"].default_value = (*low(pair[0]), 1), (*high(pair[0]), 1)
        if len(color) == 2:
            links.new(split(low), mix.inputs["A"])
            links.new(split(high), mix.inputs["B"])
        links.new(attr.outputs["Fac"], mix.inputs["Factor"])
        links.new(mix.outputs["Result"], bsdf.inputs["Base Color"])
    if bump:
        tex, bmp = nodes.new("ShaderNodeTexNoise"), nodes.new("ShaderNodeBump")
        coord = nodes.new("ShaderNodeTexCoord")
        tex.inputs["Scale"].default_value = bump_scale
        tex.inputs["Detail"].default_value = 5
        bmp.inputs["Strength"].default_value = bump
        bmp.inputs["Distance"].default_value = 0.01
        links.new(coord.outputs["Object"], tex.inputs["Vector"])
        links.new(tex.outputs["Fac"], bmp.inputs["Height"])
        links.new(bmp.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def shade_of(h):
    return np.clip(0.62 + (h - np.median(h)) / 0.022, 0, 1)


bpy.ops.wm.read_factory_settings(use_empty=True)
TURNTABLE = bpy.data.objects.new("turntable", None)
bpy.context.collection.objects.link(TURNTABLE)
SLICE = bpy.data.objects.new("slice", None)
bpy.context.collection.objects.link(SLICE)
CRUMB = crumb()
sponge = {t: material(f"sponge-{t}", PALETTE[t], 0.82, 0.12, scale=0.02, shade=True, bump=0.25, bump_scale=140) for t in "ab"}
for mat in sponge.values():
    mat.node_tree.nodes["Principled BSDF"].inputs["Specular IOR Level"].default_value = 0.2
PIT = material("pit", PALETTE["b"], 0.9)
cream = material("cream", PALETTE["cream"], 0.42, 0.35, (1, 0.7, 0.5), 0.03, bump=0.10, bump_scale=22)
icing = material("icing", PALETTE["icing"], 0.2, 0.12, (1, 0.5, 0.5), 0.03, coat=0.7)


def drips(angle, seed, count, short, long, repeat=1):
    """How far icing has run down at each point along the edge. Wraps around at 1."""
    r = np.random.default_rng(seed)
    angle = (angle * repeat) % 1
    length = np.zeros_like(angle)
    for k in range(count):
        at = (k + r.uniform(-0.25, 0.25)) / count
        d = np.abs((angle - at + 0.5) % 1 - 0.5) * count
        reach = r.uniform(0.12, 1) ** 1.3 * (long - short)
        neck = r.uniform(0.17, 0.25)
        # A wide shoulder where the icing gathers, then a narrow run below it.
        length += (reach * (0.72 * np.exp(-((d / neck) ** 4)) + 0.28 * np.exp(-((d / (neck * 2.1)) ** 2)))) ** 4
    return short + length ** 0.25


def rounded(run, d, step_x, step_y, width):
    """Turns the outline of a drip into a plump, evenly rounded body, the way surface tension does."""
    soft = 1 / (1 + np.exp(-(run - d) / (step_y * 1.5)))
    pad = int(width * 4 / step_y)
    tall = np.concatenate([np.ones((pad, d.shape[1])), soft, np.zeros((pad, d.shape[1]))])
    fy, fx = np.fft.fftfreq(tall.shape[0], step_y)[:, None], np.fft.fftfreq(tall.shape[1], step_x)[None]
    blur = np.fft.ifft2(np.fft.fft2(tall) * np.exp(-2 * (math.pi * width) ** 2 * (fx**2 + fy**2))).real[pad:-pad]
    return np.clip((blur - 0.42) / 0.58, 0, 1) ** 0.5


# ---- Pieces ----

def raspberry(at, size, color, seed, dark=False):
    r = np.random.default_rng(seed)
    mat = material(f"berry-{seed}", color, 0.24 if dark else 0.34, 0.15 if dark else 0.45, (1, 0.15, 0.2), 0.05, coat=0.55 if dark else 0.3)
    root = bpy.data.objects.new("berry", None)
    bpy.context.collection.objects.link(root)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=18, radius=1)
    seedling = bpy.context.object
    bpy.ops.object.shade_smooth()
    seedling.data.materials.append(mat)
    row = 0
    for z in np.linspace(-0.72, 0.98, 8):
        ring = math.sqrt(max(0, 1 - (z * 0.93) ** 2)) * (0.92 - 0.2 * max(z, 0))
        n = max(1, round(ring * 13))
        for k in range(n):
            a = (k + 0.5 * (row % 2)) / n * math.tau + r.uniform(-0.06, 0.06)
            s = 0.235 * r.uniform(0.92, 1.1)
            obj = seedling.copy()
            obj.location = (math.cos(a) * ring * 0.82, math.sin(a) * ring * 0.82, z * 0.95)
            obj.scale = (s, s, s * r.uniform(0.95, 1.12))
            obj.parent = root
            bpy.context.collection.objects.link(obj)
        row += 1
    core = seedling
    core.scale = (0.74, 0.74, 0.85)
    core.parent = root
    root.location, root.scale = at, (size,) * 3
    root.rotation_euler = (r.uniform(-0.5, 0.5), r.uniform(-0.5, 0.5), r.uniform(0, 6))
    return root


def leaf(at, size, turn, lift):
    u, v = np.meshgrid(np.linspace(0, 1, 60), np.linspace(-1, 1, 31))
    half = 0.32 * np.sin(np.pi * u**0.8) ** 0.8 * (1 + 0.07 * np.sin(u * 75) * np.abs(v))
    veins = 0.012 * np.cos((u * 9 - np.abs(v) * 2.2) * math.tau)
    x, y = u, v * half
    z = lift * np.sin(u * 1.9) + 0.32 * np.abs(v) * half - 0.03 * np.exp(-(v / 0.1) ** 2) + veins * (1 - np.abs(v))
    obj = grid("leaf", x, y, z, LEAF)
    obj.location, obj.scale, obj.rotation_euler = at, (size,) * 3, (0, 0, turn)


def dollop(at, size, seed):
    r = np.random.default_rng(seed)
    h, a = np.meshgrid(np.linspace(0, 1, 90), np.linspace(0, math.tau, 181), indexing="ij")
    body = (1 - h) ** 0.62 * (1 + 0.10 * np.sin(h * 16))
    ridge = 1 + 0.15 * np.cos(8 * (a + h * 2.6)) * (1 - h * 0.6)
    obj = grid("dollop", np.cos(a) * body * ridge, np.sin(a) * body * ridge, h * 1.25, cream)
    obj.location, obj.scale, obj.rotation_euler = at, (size,) * 3, (0, 0, r.uniform(0, 6))
    return obj


# Stills only need the half that faces the camera.
SWEEP = {"turn": (-math.pi, math.pi)}.get(shot, (0, math.pi) if side == "dark" and TURNING else (-math.pi, 0))


def build_cake(topping=True, fine=False):
    for i in range(LAYERS):
        z0 = TOP - (i + 1) * STEP
        detailed = fine and i < 2
        cols, rows = (5200, 420) if detailed else (2600, 170)
        a, t = np.meshgrid(np.linspace(*SWEEP, cols), np.linspace(0, 1, rows))
        h = sample(CRUMB, a / math.tau * 6 + i * 0.37, t * SPONGE + i * 0.29)
        rounding = 0.018 * (np.abs(t - 0.5) * 2) ** 6
        wobble = 0.008 * np.sin(a * 2 + i * 2) + 0.005 * np.sin(a * 6 + i)
        r = 1 + h * 1.25 - rounding + wobble
        z = z0 + CREAM + t * SPONGE + 0.004 * np.sin(a * 4 + i)
        ring(f"sponge{i}", a[0], r * np.cos(a), r * np.sin(a), z, sponge["b" if i % 2 else "a"], shade_of(h))
        # Cream pressed out between the layers, a little uneven.
        a, t = np.meshgrid(np.linspace(*SWEEP, 1400), np.linspace(-math.pi / 2, math.pi / 2, 40))
        u = a / math.tau
        push = 0.022 + 0.012 * sample(noise_soft, u * 2 + i * 0.3, u * 0 + i * 0.17) + 0.004 * sample(noise_soft, u * 8, t * 0.15 + i * 0.2)
        thick = CREAM / 2 * (1.12 + 0.09 * sample(noise_soft, u * 4 + 0.5, u * 0 + i * 0.31))
        r = 0.985 + push * np.cos(t) ** 0.6
        ring(f"cream{i}", a[0], r * np.cos(a), r * np.sin(a), z0 + CREAM / 2 + thick * np.sin(t), cream)
    if shot == "slice":  # A core just under the surface, for the same reason as the backing in cut_faces.
        a, z = np.meshgrid(np.linspace(*SWEEP, 400), np.linspace(0.01, TOP, 20))
        ring("core", a[0], 0.93 * np.cos(a), 0.93 * np.sin(a), z, PIT)
    if not topping:
        return
    # The icing: a pool on top that rounds the edge and runs down the side.
    cols = 2600
    a, d = np.meshgrid(np.linspace(-math.pi, math.pi, cols), np.linspace(0, 0.40, 330))
    run = drips(a / math.tau + 0.5, 11, 13, 0.05, 0.31, repeat=2)
    body = rounded(run, d, math.tau / (cols - 1), 0.40 / 329, 0.016)
    r = np.where(body > 0, 1.0 + 0.046 * body, 0.95)
    ring("run", a[0], r * np.cos(a), r * np.sin(a), TOP - d, icing)
    s, a = np.meshgrid(np.linspace(0, 1, 160), np.linspace(-math.pi, math.pi, 721), indexing="ij")
    edge = 0.045
    rr = np.where(s < 0.7, s / 0.7 * (1.049 - edge), 1.049 - edge + edge * np.sin(np.clip((s - 0.7) / 0.3, 0, 1) * math.pi / 2))
    zz = TOP + edge * np.cos(np.clip((s - 0.7) / 0.3, 0, 1) * math.pi / 2) + 0.004 * sample(noise_soft, rr * np.cos(a) * 0.4, rr * np.sin(a) * 0.4) * (s < 0.7)
    ring("pool", a[0], rr * np.cos(a), rr * np.sin(a), zz, icing)

    top = TOP + 0.045
    for k in range(12):
        t = k / 12 * math.tau + 0.13
        rosette = dollop((0.80 * math.cos(t), 0.80 * math.sin(t), top - 0.01), 0.135, k % 6)
        kind = k % 2
        berry = raspberry((0.80 * math.cos(t), 0.80 * math.sin(t), top + 0.235), 0.098, BLACK if kind else RED, 40 + k % 6, bool(kind))
        if in_slice(math.cos(t), math.sin(t)):
            rosette.parent = berry.parent = SLICE
    pile = [(0, 0, 0.1), (0.24, 0.06, 0.1), (-0.22, 0.1, 0.1), (0.08, -0.25, 0.1), (-0.17, -0.2, 0.1), (0.1, 0.26, 0.1), (-0.05, 0.02, 0.3), (0.17, -0.09, 0.28), (-0.2, -0.05, 0.27), (0.3, -0.24, 0.09), (-0.38, -0.08, 0.09)]
    for k, (x, y, z) in enumerate(pile):
        berry = raspberry((x, y, top + z), 0.13, BLACK if k in (1, 4, 6, 10) else RED, 80 + k, k in (1, 4, 6, 10))
        if in_slice(x, y) and math.hypot(x, y) > 0.2:
            berry.parent = SLICE
    for x, y, turn in ((0.2, -0.36, -0.7), (-0.33, -0.28, 3.7), (0.02, 0.1, 1.2), (-0.1, -0.05, 2.6)):
        leaf((x, y, top + (0.05 if y < -0.2 else 0.36)), 0.3, turn, 0.3)


def cut_faces():
    """The inside of the cake: what the knife leaves on either side of each cut."""
    made = []
    for end, (angle, toward) in enumerate(((CUT[0], 1), (CUT[1], -1))):
        out, across = np.array((math.cos(angle), math.sin(angle))), np.array((-math.sin(angle), math.cos(angle)))
        for holder, way in ((None, toward), (SLICE, -toward)):
            def face(name, rim, start, reach, lift, mat, shade=None):
                """`reach` runs from `start` (0) to the outline (1). The surface lies flat again where it meets the outline."""
                z, edge = rim
                r = start + reach * (edge[:, None] - start)
                lift = way * lift * np.clip((1 - reach) * 40, 0, 1)
                obj = grid(name, r * out[0] + lift * across[0], r * out[1] + lift * across[1], np.repeat(z[:, None], reach.shape[1], 1), mat, shade)
                obj.parent = holder
                made.append(obj)

            def finer(rim, rows):
                at = np.linspace(0, len(rim[0]) - 1, rows)
                return tuple(np.interp(at, np.arange(len(rim[0])), v) for v in rim)

            for i in range(LAYERS):
                seed = i * 0.23 + angle + (0.4 if holder else 0)
                rim = finer(RIMS[f"sponge{i}"][end], 420)
                reach = np.repeat(np.linspace(0, 1, 1500)[None], 420, 0)
                h = sample(CRUMB, reach * 1.03 + seed, rim[0][:, None] + seed * 1.7)
                face(f"inside{i}", rim, -0.03, reach, h * 1.1, sponge["b" if i % 2 else "a"], shade_of(h))
                rim = finer(RIMS[f"cream{i}"][end], 40)
                reach = np.repeat(np.linspace(0, 1, 700)[None], 40, 0)
                t = np.linspace(-1, 1, 40)[:, None]
                face(f"filling{i}", rim, -0.03, reach, 0.004 + 0.007 * np.sqrt(1 - t**2) + 0.003 * sample(noise_soft, reach * 4 + seed, t * 0.1), cream)
            # A dark sheet just behind the face, so no light shows through where layers meet.
            face("backing", (np.linspace(0.01, TOP, 40), np.full(40, 0.92)), -0.03, np.repeat(np.linspace(0, 1, 40)[None], 40, 0), np.full((40, 40), -0.04), PIT)
            # The icing is solid: a slab on top, and the thickness of any drip the knife went through.
            z, edge = RIMS["pool"][end]
            z = np.concatenate([[TOP - 0.004], z[::-1]])
            face("glaze", (z, np.concatenate([edge[-1:], edge[::-1]])), -0.03, np.repeat(np.linspace(0, 1, 60)[None], len(z), 0), np.zeros((len(z), 60)), icing)
            z, edge = RIMS["run"][end]
            z, edge = z[edge > 0.96], edge[edge > 0.96]
            face("drip", (z, edge), 0.98, np.repeat(np.linspace(0, 1, 12)[None], len(z), 0), np.full((len(z), 12), 0.008), icing)
    return made


def steel():
    mat = material("steel", (0.62, 0.61, 0.65), 0.2)
    mat.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value = 1
    return mat


def solid(name, outline, thick, mat, bevel=0.004):
    """A flat shape given a thickness, standing in the x-z plane."""
    mesh = bpy.data.meshes.new(name)
    n = len(outline)
    points = [(x, y, z) for y in (-thick / 2, thick / 2) for x, z in outline]
    mesh.from_pydata(points, [], [range(n), range(2 * n - 1, n - 1, -1), *[(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]])
    mesh.materials.append(mat)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    soften = obj.modifiers.new("soften", "BEVEL")
    soften.width, soften.segments = bevel, 3
    return obj


def knife():
    """Lies along x, tip at the middle of the cake, edge down."""
    root = bpy.data.objects.new("knife", None)
    bpy.context.collection.objects.link(root)
    solid("blade", [(0.05, 0.16), (0.16, 0.05), (0.32, 0), (1.62, 0), (1.62, 0.24), (0.2, 0.24)], 0.014, steel(), 0.005).parent = root
    solid("handle", [(1.6, 0.045), (1.75, 0.03), (2.35, 0.02), (2.42, 0.06), (2.42, 0.15), (2.35, 0.19), (1.6, 0.19)], 0.075, material("handle", (0.10, 0.028, 0.022), 0.3, coat=0.5), 0.025).parent = root
    return root


def plate():
    mat = material("plate", PALETTE["plate"][0], 0.18, coat=0.6)
    profile = np.array([(0, 0), (1.22, 0), (1.34, 0.045), (1.37, 0.05), (1.375, 0.035), (1.33, 0.0), (1.2, -0.05), (0.4, -0.06), (0.22, -0.12), (0.17, -0.3), (0.2, -0.42), (0.62, -0.5), (0.63, -0.53)])
    a = np.linspace(0, math.tau, 361)
    grid("plate", profile[:, :1] * np.cos(a), profile[:, :1] * np.sin(a), np.repeat(profile[:, 1:], 361, 1) - 0.002, mat)


noise_soft = noise(512, 1, 7)
RED = (0.62, 0.02, 0.07)
BLACK = (0.018, 0.004, 0.022)
LEAF = material("leaf", (0.07, 0.20, 0.035), 0.45, 0.15, (0.3, 1, 0.2), 0.02)


# ---- Light and camera ----

def light(at, to, size, power, color=(1, 1, 1)):
    data = bpy.data.lights.new("light", "AREA")
    data.size, data.energy, data.color = size, power, color
    obj = bpy.data.objects.new("light", data)
    obj.location = at
    bpy.context.collection.objects.link(obj)
    aim(obj, to)


def glide(keys, t):
    """A smooth path through (time, *values) keys, easing in at the first and out at the last."""
    times, values = np.array([k[0] for k in keys]), np.array([k[1:] for k in keys], float)
    slope = np.zeros_like(values)
    for i in range(1, len(keys) - 1):
        before, after = ((values[j + 1] - values[j]) / (times[j + 1] - times[j]) for j in (i - 1, i))
        slope[i] = np.where(before * after > 0, 2 * before * after / np.where(before + after == 0, 1, before + after), 0)
    i = int(np.clip(np.searchsorted(times, t, "right") - 1, 0, len(keys) - 2))
    span = times[i + 1] - times[i]
    u = min(1, max(0, (t - times[i]) / span))
    return (2 * u**3 - 3 * u**2 + 1) * values[i] + (u**3 - 2 * u**2 + u) * span * slope[i] + (3 * u**2 - 2 * u**3) * values[i + 1] + (u**3 - u**2) * span * slope[i + 1]


def aim(obj, to):
    from mathutils import Vector
    obj.rotation_euler = (Vector(to) - obj.location).to_track_quat("-Z", "Y").to_euler()


def studio(night):
    """Daylight for the sweet side, a pinker and moodier light for the dark one. `night` runs from 0 to 1."""
    cool = [a + (b - a) * night for a, b in zip((0.93, 0.92, 1), (1, 0.55, 0.8))]
    k = 1.15 + 1.15 * night
    for lamp in [o for o in bpy.data.objects if o.type == "LIGHT"]:
        bpy.data.objects.remove(lamp)
    light((-4.2, -3.6, 5.0), (0, 0, 1.1), 2.6, 420 * k, (1, 0.93, 0.86))
    light((4.5, -3.0, 2.2), (0, 0, 1.0), 3.5, 110 * k, cool)
    light((2.0, 4.5, 4.2), (0, 0, 1.4), 2.5, 330 * k, cool)
    if "plate" in bpy.data.materials:
        bright, dim = PALETTE["plate"]
        bpy.data.materials["plate"].node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*[a + (b - a) * night for a, b in zip(bright, dim)], 1)
    back = world.node_tree.nodes["Background"].inputs
    back[0].default_value = (*[a + (b - a) * night for a, b in zip((1, 0.95, 0.96), (0.55, 0.4, 0.5))], 1)
    back[1].default_value = 0.42 - 0.12 * night


def camera(at, to, lens=None, ortho=None):
    data = bpy.data.cameras.new("camera")
    obj = bpy.data.objects.new("camera", data)
    obj.location = at
    bpy.context.collection.objects.link(obj)
    aim(obj, to)
    if ortho:
        data.type, data.ortho_scale = "ORTHO", ortho
    else:
        data.lens = lens
    bpy.context.scene.camera = obj
    return data


scene = bpy.context.scene
world = bpy.data.worlds.new("world")
scene.world = world
world.use_nodes = True
world.node_tree.nodes["Background"].inputs[1].default_value = 0.4


def entry_point():
    """Bare sponge near the front of the top layer, in the widest gap between two drips."""
    turn = np.linspace(-0.4, 0.4, 400) - math.pi / 2
    run = drips(turn / math.tau + 0.5, 11, 13, 0.05, 0.31, repeat=2)
    room = np.array([run[max(0, i - 25) : i + 25].max() for i in range(400)])
    a = turn[room.argmin()]
    return math.cos(a), math.sin(a), TOP - 0.19


samples, size = 32, (1200, 1400)
if TURNING:
    zoom = {"near": 2.5, "close": 6}.get(shot, 1)
    build_cake(fine=zoom > 1)
    plate()
    if shot == "slice":
        INSIDES = cut_faces()
    for obj in list(bpy.context.collection.objects):
        if obj is not TURNTABLE and not obj.parent:
            obj.parent = TURNTABLE
    TURNTABLE.rotation_euler.z = math.pi if side == "dark" else 0
    studio(side == "dark")
    data = camera((0, -11.5, 3.6), (0, 0, 1.0), lens=112)
    if zoom > 1:  # The same camera, cropped tighter, so each picture sits exactly inside the last.
        from bpy_extras.object_utils import world_to_camera_view
        from mathutils import Vector
        scene.render.resolution_x, scene.render.resolution_y = size
        bpy.context.view_layer.update()
        x, y, _ = world_to_camera_view(scene, scene.camera, Vector(entry_point()))
        longest = max(size)
        data.lens *= zoom
        data.shift_x = (x - 0.5) * size[0] / longest * zoom
        data.shift_y = (y - 0.5) * size[1] / longest * zoom
        print("ENTRY", round(x, 5), round(1 - y, 5))
        samples = 24
        if shot == "close":
            size = (1500, 1750)
    if shot == "turn":
        samples, size = 24, (760, 887)
    if shot == "slice":  # Same view as the still, only wider, so the first frame lands exactly on it.
        samples, size = 14, (1280, 800)
        data.sensor_fit, data.sensor_height, data.clip_start = "VERTICAL", 36, 0.01
        KNIFE = knife()
elif shot == "gauge":
    build_cake(topping=False)
    studio(side == "dark")
    size = (416, 416)
    camera((0, -9, TOP / 2), (0, 0, TOP / 2), ortho=2.06)
elif shot.startswith("sponge"):
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.8
    n, size, samples = 1024, (1024, 1024), 32
    y, x = np.mgrid[0 : n + 1, 0 : n + 1] / n
    h = np.pad(CRUMB, (0, 1), mode="wrap") * 1.2
    tile = grid("tile", x - 0.5, h, y - 0.5, sponge[shot[-1]], shade_of(h / 1.2))
    for v in (0, 1):  # Neighbours on every side, so light and shadow wrap around too.
        for dx in (-1, 0, 1):
            for dz in (-1, 0, 1):
                if v and (dx or dz):
                    copy = tile.copy()
                    copy.location = (dx, 0, dz)
                    bpy.context.collection.objects.link(copy)
    tile.scale = (1, -1, 1)
    for obj in bpy.context.collection.objects:
        obj.scale = (1, -1, 1)
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy, sun.angle, sun.color = (3.6 if side == "sweet" else 6), 0.35, (1, 0.94, 0.88)
    lamp = bpy.data.objects.new("sun", sun)
    lamp.location = (-1.3, -1.6, 1.7)
    bpy.context.collection.objects.link(lamp)
    aim(lamp, (0, 0, 0))
    camera((0, -3, 0), (0, 0, 0), ortho=1)
elif shot == "seam":
    size, samples = (2000, 320), 48
    cols, rows, tall = 2000, 360, 0.16
    x, d = np.meshgrid(np.linspace(-1, 2, cols * 3 // 2), np.linspace(0, tall, rows))
    run = drips(x % 1, 5, 9, 0.034, 0.145)
    body = rounded(run, d, 3 / (cols * 3 // 2 - 1), tall / (rows - 1), 0.009)
    lumps = 0.004 * sample(noise_soft, x * 2, d * 2)
    y = -np.where(body > 0, 0.027 * body + lumps * body, -0.05)
    grid("seam", x - 0.5, y, 0.08 - d, cream)
    bpy.ops.mesh.primitive_plane_add(size=6, rotation=(math.pi / 2, 0, 0), location=(0, 0, 0))
    bpy.context.object.is_shadow_catcher = True
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy, sun.angle, sun.color = (5.6 if side == "sweet" else 4.6), 0.3, (1, 0.94, 0.88)
    lamp = bpy.data.objects.new("sun", sun)
    lamp.location = (-1.3, -1.6, 2.0)
    bpy.context.collection.objects.link(lamp)
    aim(lamp, (0, 0, 0))
    camera((0, -3, 0), (0, 0, 0), ortho=1)
elif shot == "base":  # The foot of the cake on its board, straight across the page.
    size, samples = (2000, 460), 48
    x, t = np.meshgrid(np.linspace(-1, 1, 3000), np.linspace(0.03, 0.4, 420))
    h = sample(CRUMB, x, t)
    grid("wall", x, -h * 1.2, t, sponge["b"], shade_of(h))
    x, t = np.meshgrid(np.linspace(-1, 1, 1600), np.linspace(-math.pi / 2, math.pi / 2, 40))
    push = 0.018 + 0.006 * sample(noise_soft, x * 2, x * 0) + 0.003 * sample(noise_soft, x * 7, t * 0.2)
    grid("foot", x, -push * np.cos(t) ** 0.6, 0.016 + 0.018 * np.sin(t), cream)
    a = np.linspace(0, math.pi / 2, 14)
    front = [(0.3, 0), *[(-0.20 - 0.012 * math.sin(v), -0.012 + 0.012 * math.cos(v)) for v in a], (-0.212, -0.03)]
    x, k = np.meshgrid(np.linspace(-1, 1, 3), range(len(front)))
    grid("board", x, np.array(front)[k, 0], np.array(front)[k, 1], material("board", PALETTE["plate"], 0.16, coat=0.6))
    light((-1.2, -1.4, 1.7), (0, 0, 0.05), 0.9, 34 if side == "sweet" else 60, (1, 0.94, 0.88))
    light((1.4, -1.6, 0.8), (0, 0, 0.05), 1.2, 10, (1, 0.85, 0.92))
    camera((0, -3, 1.05), (0, -0.05, 0.045), ortho=1)
else:
    size = (420, 420)
    black = shot == "blackberry"
    berry = raspberry((0, 0, 0), 1, BLACK if black else RED, 3 if black else 5, black)
    berry.rotation_euler = (0.9, 0.3, 0.4) if black else (0.75, -0.35, 1)
    light((-4, -4, 5), (0, 0, 0), 3, 620, (1, 0.94, 0.88))
    light((4, 2, 2), (0, 0, 0), 2, 260, (1, 0.8, 0.9))
    camera((0, -9, 0), (0, 0, 0), ortho=2.4)

scene.render.engine = "CYCLES"
scene.cycles.samples = max(8, int(samples * quality))
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 6
scene.render.film_transparent = True
scale = min(1, 0.35 + 0.65 * quality)
scene.render.resolution_x, scene.render.resolution_y = (round(v * scale) for v in size)
scene.view_settings.view_transform = "Filmic"
scene.view_settings.look = "Medium High Contrast"
scene.view_settings.exposure = 0.35
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"


def turn_to(t):
    """Half a turn on the stand: a small wind-up, the turn, a small settle. The same forwards and backwards."""
    swing = 0.035 * (math.sin(math.pi * min(1, t / 0.22)) ** 2 - math.sin(math.pi * min(1, (1 - t) / 0.22)) ** 2)
    u = min(1, max(0, (t - 0.1) / 0.8))
    TURNTABLE.rotation_euler.z = math.pi * (u**3 * (u * (6 * u - 15) + 10)) - swing
    studio(u * u * (3 - 2 * u))


def slice_to(t):
    """Two cuts, the slice drawn out, then the camera goes in through the gap to the sponge."""
    flip = -1 if side == "dark" else 1
    up = TOP + 1.9
    for obj in INSIDES:  # Nothing shows on the outside until the knife is through.
        obj.hide_render = t < 0.38
    height, which = glide([(0, up, 0), (0.13, 0.02, 0), (0.17, 0.02, 0), (0.23, TOP + 0.75, 0.6), (0.27, TOP + 0.6, 1), (0.37, 0.02, 1), (0.40, 0.02, 1), (0.52, up + 0.6, 1)], t)
    angle = math.radians(-127.55 + 60 * which)
    KNIFE.location, KNIFE.rotation_euler = (0, 0, height), (0, 0, angle)
    x, y, z, twist = glide([(0, 0, 0, 0, 0), (0.40, 0, 0, 0, 0), (0.56, -0.12, -0.85, 0.05, -0.05), (0.70, -1.2, -2.0, 0.05, -0.5), (0.84, -3.6, -3.4, -0.1, -0.9), (1, -5, -4.5, -0.1, -1)], t)
    SLICE.location, SLICE.rotation_euler.z = (flip * x, flip * y, z), twist
    ax, ay, az, bx, by, bz, zoom = glide(CAMERA, t)
    scene.camera.location = (ax, ay, az)
    aim(scene.camera, (bx, by, bz))
    scene.camera.data.lens = math.exp(zoom)


LENS = lambda mm: math.log(mm)
CAMERA = [
    (0, 0, -11.5, 3.6, 0, 0, 1.0, LENS(112)),
    (0.40, 0.1, -9.2, 3.5, 0, 0, 1.05, LENS(104)),
    (0.66, 0.42, -4.6, 3.0, -0.12, -0.35, 1.35, LENS(72)),
    (0.86, 0.2, -1.55, 2.12, -0.3, -0.42, 1.72, LENS(48)),
    (1, -0.176, -0.558, 1.89, -0.335, -0.436, 1.872, LENS(40)),
]
if FRAMES > 1:
    pose = {"turn": turn_to, "slice": slice_to}[shot]
    chosen = range(FRAMES)[slice(*[int(v) if v else None for v in sys.argv[5].split(":")])] if len(sys.argv) > 5 else range(FRAMES)
    scene.render.use_persistent_data = True
    if shot == "turn":  # Real motion blur, so the fast middle of the turn stays smooth.
        scene.render.use_motion_blur, scene.render.motion_blur_shutter = True, 0.35
    for frame in chosen:
        if shot == "turn":
            for at in (frame - 1, frame + 1, frame):
                pose(min(1, max(0, at / (FRAMES - 1))))
                TURNTABLE.keyframe_insert("rotation_euler", frame=at)
            scene.frame_set(frame)
        pose(frame / (FRAMES - 1))
        scene.render.filepath = f"{out}/{frame:02}.png"
        bpy.ops.render.render(write_still=True)
else:
    scene.render.filepath = out
    bpy.ops.render.render(write_still=True)
