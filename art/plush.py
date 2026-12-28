"""Models and renders the six plush toys that sit beside the sections on the sweet side.

    pip install bpy==5.3.1 numpy pillow scikit-image
    python art/plush.py <bear|bunny|octopus|cat|star|strawberry> <output.png> [quality]
"""
import sys
from pathlib import Path

toy, OUT = sys.argv[1:3]
amount = sys.argv[3] if len(sys.argv) > 3 else "1"
sys.argv = ["doll.py", "baker", OUT, amount]
doll = (Path(__file__).parent / "doll.py").read_text()
exec(doll[: doll.index("def doll(")].replace("Path(__file__).parent", "Path(__file__).resolve().parent"))

rng = np.random.default_rng(4)


def fur(name, color, sheen=0.5):
    m = material(name, color, 0.85, 0.08, bump=0.0)
    m.node_tree.nodes["Principled BSDF"].inputs["Sheen Weight"].default_value = sheen
    return m


def plush(fn, lo, hi, mat, length=0.036, dense=26000, res=0.016):
    """A soft shape with short fur combed slightly down."""
    obj = mesh(fn, lo, hi, mat, res)
    v = np.array([c.co for c in obj.data.vertices])
    f = np.array([p.vertices[:] for p in obj.data.polygons])
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
    n = np.cross(b - a, c - a)
    area = np.linalg.norm(n, axis=1) / 2
    count = int(area.sum() * dense)
    pick = rng.choice(len(f), count, p=area / area.sum())
    u, w = np.sort(rng.random((2, count)), axis=0)
    root = a[pick] * u[:, None] + b[pick] * (w - u)[:, None] + c[pick] * (1 - w)[:, None]
    e = 0.004  # The way out of the shape, from the shape itself.
    q = [root[:, i] for i in range(3)]
    out = np.stack([fn([q[j] + e * (j == i) for j in range(3)]) - fn([q[j] - e * (j == i) for j in range(3)]) for i in range(3)], 1)
    out /= np.linalg.norm(out, axis=1)[:, None] + 1e-9
    clump = np.sin(root * 31) * np.cos(root[:, [1, 2, 0]] * 27)
    way = out + 0.42 * clump + rng.normal(0, 0.28, out.shape) + np.array([0, 0, -0.35])
    way /= np.linalg.norm(way, axis=1)[:, None]
    tall = length * rng.uniform(0.6, 1.15, count)[:, None]
    points = np.stack([root - out * 0.006, root + (out * 0.6 + way * 0.4) * tall * 0.5, root + (out * 0.3 + way * 0.7) * tall], 1)
    curves = bpy.data.hair_curves.new("fur")
    curves.add_curves([3] * count)
    curves.points.foreach_set("position", points.ravel().astype("f"))
    radius = curves.attributes.get("radius") or curves.attributes.new("radius", "FLOAT", "POINT")
    radius.data.foreach_set("value", np.tile([0.0036, 0.0030, 0.0010], count).astype("f"))
    curves.materials.append(mat)
    hair = bpy.data.objects.new("fur", curves)
    bpy.context.collection.objects.link(hair)
    hair.parent = ROOT


def front(fn, x, z):
    """How far forward the shape reaches at this spot."""
    y = np.linspace(-1.2, 0.3, 1501)
    d = fn([np.full(1501, x), y, np.full(1501, z)])
    return y[np.argmax(d < 0)]


bead = material("bead", (0.012, 0.006, 0.006), 0.08, coat=1.0)
thread = material("thread", (0.10, 0.03, 0.03), 0.6)
rose = fur("rose", (0.90, 0.24, 0.34))


def ball(at, r, mat):
    mesh(lambda p: ell(p, at, r), [at[i] - r[i] - 0.03 for i in range(3)], [at[i] + r[i] + 0.03 for i in range(3)], mat, 0.007)


def stitch(fn, points, mat=thread, r=0.011):
    path = [(x, front(fn, x, z) - 0.030, z) for x, z in points]
    xs, ys, zs = zip(*path)
    mesh(lambda p: tube(p, path, r), (min(xs) - 0.03, min(ys) - 0.03, min(zs) - 0.03), (max(xs) + 0.03, max(ys) + 0.03, max(zs) + 0.03), mat, 0.006)


def face(fn, z, wide=0.19, eye=0.047, smile=0.055, cheek=True):
    for s in (-1, 1):
        ball((s * wide, front(fn, s * wide, z) - 0.022, z), (eye, 0.034, eye * 1.12), bead)
        if cheek:
            x, y = s * (wide + 0.105), z - 0.105
            at = front(fn, x, y)
            plush(lambda p: np.maximum(fn(p) - 0.006, ell(p, (x, at, y), (0.066, 0.09, 0.046))), (x - 0.09, at - 0.12, y - 0.07), (x + 0.09, at + 0.12, y + 0.07), rose, 0.034, 30000, 0.008)
    a = np.linspace(math.pi, 2 * math.pi, 9)
    for s in (-1, 1):
        stitch(fn, [(s * smile + smile * math.cos(t), z - 0.105 + smile * 0.8 * math.sin(t)) for t in a])


def sitting(head=(0.52, 0.45, 0.44), high=1.33):
    """The body most of them share: a big head, a round tummy, stubby arms and legs stuck out in front."""

    def shape(p):
        x = [np.abs(p[0]), p[1], p[2]]
        d = su(ell(p, (0, 0, high), head), ell(p, (0, 0.03, 0.56), (0.41, 0.36, 0.46)), 0.08)
        d = su(d, cap(x, (0.33, -0.05, 0.83), (0.47, -0.27, 0.58), 0.115, 0.125), 0.05)
        return su(d, cap(x, (0.20, -0.05, 0.22), (0.32, -0.50, 0.18), 0.15, 0.165), 0.05)

    return shape


def heart(at, size, mat):
    def shape(p):
        x, y, z = (p[0] - at[0]) / size, (p[1] - at[1]) / size, (p[2] - at[2]) / size
        return ((x * x + 2.2 * y * y + z * z - 1) ** 3 - x * x * z**3 - 0.12 * y * y * z**3) * size * 0.12

    plush(shape, [at[i] - size * 1.35 for i in range(3)], [at[i] + size * 1.35 for i in range(3)], mat, 0.022, 40000, 0.012)


def bow(at, size, mat):
    x, y, z = at

    def shape(p):
        side = [np.abs(p[0] - x), p[1], p[2]]
        d = ell(side, (0.62 * size, y, z), (0.55 * size, 0.2 * size, 0.40 * size)) + 0.02 * size * np.sin((p[2] - z) / size * 14)
        d = np.maximum(d, 0.32 * size + 0 * d - side[0] - 0.3 * size)
        d = np.minimum(d, cap(side, (0.08 * size, y, z), (0.45 * size, y - 0.03, z - 0.85 * size), 0.12 * size, 0.17 * size))
        return su(d, ell(p, at, (0.2 * size, 0.24 * size, 0.2 * size)), 0.03 * size)

    mesh(shape, (x - 1.3 * size, y - 0.35 * size, z - 1.15 * size), (x + 1.3 * size, y + 0.35 * size, z + 0.6 * size), mat, 0.009)


BOX = ((-0.85, -0.85, -0.05), (0.85, 0.75, 2.0))
satin = material("satin", (0.78, 0.07, 0.24), 0.45, 0.1)

if toy == "bear":
    brown, cream = fur("brown", (0.46, 0.215, 0.095)), fur("cream", (0.86, 0.66, 0.47))
    body = sitting()
    whole = lambda p: su(body(p), ell([np.abs(p[0]), p[1], p[2]], (0.37, 0.03, 1.68), (0.165, 0.10, 0.165)), 0.04)
    plush(whole, *BOX, brown)
    muzzle = lambda p: ell(p, (0, -0.40, 1.21), (0.185, 0.13, 0.135))
    plush(muzzle, (-0.25, -0.6, 1.0), (0.25, -0.2, 1.42), cream, dense=30000, res=0.01)
    for s in (-1, 1):
        plush(lambda p: ell(p, (s * 0.37, -0.055, 1.68), (0.095, 0.05, 0.095)), (s * 0.37 - 0.13, -0.15, 1.55), (s * 0.37 + 0.13, 0.03, 1.81), cream, 0.024, 30000, 0.01)
        plush(lambda p: ell(p, (s * 0.335, -0.66, 0.175), (0.09, 0.03, 0.095)), (s * 0.335 - 0.13, -0.72, 0.04), (s * 0.335 + 0.13, -0.6, 0.3), cream, 0.02, 30000, 0.009)
        ball((s * 0.20, front(whole, s * 0.20, 1.37) - 0.022, 1.37), (0.047, 0.034, 0.053), bead)
    ball((0, -0.545, 1.265), (0.055, 0.035, 0.038), bead)
    stitch(muzzle, [(0, 1.23), (0, 1.17)])
    stitch(muzzle, [(-0.07, 1.17), (-0.035, 1.145), (0, 1.17), (0.035, 1.145), (0.07, 1.17)])
    bow((0, -0.40, 0.90), 0.23, satin)
elif toy == "bunny":
    white = fur("white", (0.90, 0.80, 0.76))
    body = sitting()

    def whole(p):
        d = su(body(p), cap(p, (-0.18, 0.02, 1.65), (-0.27, 0.05, 2.23), 0.10, 0.125), 0.05)
        return su(d, np.minimum(cap(p, (0.18, 0.02, 1.65), (0.30, 0.0, 2.05), 0.10, 0.12), cap(p, (0.30, 0.0, 2.05), (0.56, -0.10, 1.86), 0.12, 0.115)), 0.05)

    plush(whole, BOX[0], (0.85, 0.75, 2.5), white)
    plush(lambda p: np.maximum(whole(p) - 0.008, cap(p, (-0.19, -0.12, 1.80), (-0.265, -0.10, 2.22), 0.052, 0.06)), (-0.4, -0.3, 1.65), (-0.1, 0.05, 2.36), rose, 0.022, 30000, 0.009)
    face(whole, 1.34)
    ball((0, front(whole, 0, 1.275) - 0.025, 1.275), (0.035, 0.024, 0.026), satin)
    heart((0, -0.50, 0.60), 0.21, fur("heart", (0.80, 0.05, 0.17)))
elif toy == "octopus":
    lilac, pale = fur("lilac", (0.60, 0.36, 0.72)), fur("pale", (0.90, 0.72, 0.88))
    arms = []
    for k in range(8):
        t = math.tau * (k + 0.5) / 8
        out = lambda r, z, turn=0: (r * math.sin(t + turn), -r * math.cos(t + turn), z)
        arms.append([out(0.28, 0.52), out(0.50, 0.24), out(0.74, 0.13, 0.08), out(0.92, 0.20, 0.22), out(0.90, 0.36, 0.32)])

    def whole(p):
        d = ell(p, (0, 0, 1.02), (0.62, 0.54, 0.60))
        for arm in arms:
            for i, (a, b) in enumerate(zip(arm, arm[1:])):
                d = su(d, cap(p, a, b, 0.17 - 0.026 * i, 0.144 - 0.026 * i), 0.05)
        return d

    plush(whole, (-1.15, -1.15, -0.05), (1.15, 1.15, 1.75), lilac, res=0.02, dense=20000)
    face(whole, 1.0, 0.21, 0.055)
    bow((0.30, -0.18, 1.56), 0.19, satin)
elif toy == "cat":
    black, pink = fur("black", (0.055, 0.042, 0.050), 0.8), fur("pink", (0.88, 0.36, 0.42))
    white = fur("white", (0.88, 0.78, 0.74))
    body = sitting()

    def whole(p):
        x = [np.abs(p[0]), p[1], p[2]]
        d = su(body(p), cap(x, (0.30, 0.02, 1.60), (0.40, 0.02, 1.88), 0.17, 0.035), 0.04)
        return su(d, tube(p, [(0.25, 0.35, 0.2), (0.62, 0.35, 0.22), (0.78, 0.25, 0.5), (0.70, 0.22, 0.76)], 0.075), 0.03)

    plush(whole, BOX[0], (0.95, 0.75, 2.05), black)
    for s in (-1, 1):
        plush(lambda p: np.maximum(whole(p) - 0.010, cap(p, (s * 0.31, -0.16, 1.66), (s * 0.385, -0.10, 1.80), 0.07, 0.02)), (s * 0.35 - 0.15, -0.3, 1.52), (s * 0.35 + 0.15, 0.05, 1.9), pink, 0.02, 30000, 0.009)
        plush(lambda p: np.maximum(whole(p) - 0.010, ell(p, (s * 0.325, -0.62, 0.18), (0.13, 0.10, 0.13))), (s * 0.325 - 0.18, -0.75, 0.0), (s * 0.325 + 0.18, -0.48, 0.36), white, 0.03, 30000, 0.01)
    muzzle = lambda p: ell(p, (0, -0.39, 1.20), (0.17, 0.105, 0.105))
    plush(muzzle, (-0.22, -0.55, 1.05), (0.22, -0.2, 1.36), white, 0.03, 30000, 0.01)
    gold = material("frame", (0.86, 0.42, 0.40), 0.22, coat=0.8)
    lens = material("lens", (0.9, 0.9, 0.9), 0.4)
    for s in (-1, 1):
        at = front(whole, s * 0.20, 1.38)
        ball((s * 0.20, at - 0.018, 1.38), (0.075, 0.032, 0.080), material("eye", (0.72, 0.60, 0.20), 0.15, coat=1.0))
        ball((s * 0.20, at - 0.040, 1.38), (0.036, 0.022, 0.062), bead)
        ring = [(s * 0.20 + 0.150 * math.cos(t), at - 0.085, 1.375 + 0.140 * math.sin(t)) for t in np.linspace(0, math.tau, 40)]
        mesh(lambda p: tube(p, ring, 0.014), (s * 0.20 - 0.2, at - 0.13, 1.19), (s * 0.20 + 0.2, at - 0.04, 1.56), gold, 0.007)
    bridge = [(-0.052, -0.54, 1.40), (0, -0.55, 1.415), (0.052, -0.54, 1.40)]
    mesh(lambda p: tube(p, bridge, 0.013), (-0.1, -0.62, 1.35), (0.1, -0.48, 1.46), gold, 0.006)
    ball((0, -0.505, 1.245), (0.032, 0.024, 0.024), satin)
    stitch(muzzle, [(-0.06, 1.185), (-0.03, 1.165), (0, 1.19), (0.03, 1.165), (0.06, 1.185)])
elif toy == "star":
    yellow = fur("yellow", (0.93, 0.56, 0.12))

    def whole(p):
        x, z = p[0], p[2] - 0.92
        a = np.arctan2(x, z)
        part = math.tau / 5
        a = np.abs((a + part / 2) % part - part / 2)
        r = np.hypot(x, z)
        px, pz = r * np.sin(a), r * np.cos(a)
        tip, dip = np.array([0, 0.80]), 0.46 * np.array([math.sin(part / 2), math.cos(part / 2)])
        way = dip - tip
        flat = ((px - tip[0]) * way[1] - (pz - tip[1]) * way[0]) / -np.linalg.norm(way)
        inside = np.maximum(-flat, 0)
        puff = 0.10 + 0.235 * np.sqrt(np.clip(1 - (1 - np.clip(inside / 0.42, 0, 1)) ** 2, 0, 1))
        edge = np.maximum(flat, 0)
        return np.where(flat > 0, np.hypot(edge, p[1]) - 0.10, np.abs(p[1]) - puff) * 0.75

    plush(whole, (-1.05, -0.5, -0.05), (1.05, 0.5, 1.95), yellow)
    face(whole, 0.98, 0.16)
elif toy == "strawberry":
    red, leaf = fur("red", (0.80, 0.06, 0.11)), fur("leaf", (0.16, 0.36, 0.09))
    berry = lambda p: ell([p[0] / (0.74 + 0.26 * np.clip((p[2] - 0.1) / 1.0, 0, 1)), p[1] / (0.74 + 0.26 * np.clip((p[2] - 0.1) / 1.0, 0, 1)), p[2]], (0, 0, 0.88), (0.66, 0.56, 0.72)) * 0.85

    def whole(p):
        x = [np.abs(p[0]), p[1], p[2]]
        d = su(berry(p), cap(x, (0.52, -0.1, 0.92), (0.73, -0.26, 0.78), 0.085, 0.095), 0.04)
        return su(d, cap(x, (0.18, -0.12, 0.26), (0.24, -0.46, 0.13), 0.11, 0.12), 0.04)

    plush(whole, (-0.95, -0.75, -0.05), (0.95, 0.75, 1.7), red)
    blades = [(math.tau * k / 6 + 0.25) for k in range(6)]

    def crown(p):
        d = ell(p, (0, 0, 1.58), (0.2, 0.2, 0.07))
        for t in blades:
            sx, sy_ = math.sin(t), -math.cos(t)
            d = su(d, tube(p, [(0, 0, 1.60), (0.27 * sx, 0.25 * sy_, 1.60), (0.50 * sx, 0.45 * sy_, 1.42)], 0.075), 0.03)
        return np.minimum(d, cap(p, (0, 0, 1.6), (0.05, 0, 1.82), 0.045, 0.05))

    plush(crown, (-0.7, -0.7, 1.25), (0.7, 0.7, 1.95), leaf, 0.024, 26000, 0.012)
    cream = material("seed", (0.94, 0.78, 0.50), 0.6)
    for x, z in ((-0.40, 1.28), (0.0, 1.30), (0.40, 1.28), (-0.20, 0.52), (0.20, 0.52), (0, 0.36), (-0.44, 0.70), (0.44, 0.70), (-0.2, 1.18), (0.2, 1.18)):
        ball((x, front(whole, x, z) - 0.030, z), (0.020, 0.014, 0.034), cream)
    face(whole, 0.93, 0.18)

ROOT.rotation_euler.z = {"cat": 0.12, "bunny": -0.10, "star": 0.14}.get(toy, -0.12)
studio(0)
for lamp in [o for o in bpy.data.objects if o.type == "LIGHT"]:
    lamp.data.energy *= 1.15
camera((0, -11.5, 2.9), (0, 0, 1.02), lens=126)
scene.render.engine = "CYCLES"
scene.cycles.samples = int(72 * Q)
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scale = min(1, 0.4 + 0.6 * Q)
scene.render.resolution_x = scene.render.resolution_y = round(1100 * scale)
scene.view_settings.view_transform = "Filmic"
scene.view_settings.look = "Medium High Contrast"
scene.view_settings.exposure = 0.45
scene.render.filepath = OUT
bpy.ops.render.render(write_still=True)
